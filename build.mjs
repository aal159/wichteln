// Liest config.source.json, verschlüsselt alle Texte -> data.js
// und erzeugt Druckvorlagen in print/ (QR-Sticker + Barcodes).
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import bwipjs from 'bwip-js';

const ITER = 150000;
const { subtle } = globalThis.crypto;
const enc = new TextEncoder();
const b64 = (buf) => Buffer.from(buf).toString('base64');

// Muss identisch zu normalize() in index.html sein
const normalize = (s) => String(s).trim().toUpperCase().replace(/\s+/g, '');

async function encrypt(code, payload) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const base = await subtle.importKey('raw', enc.encode(normalize(code)), 'PBKDF2', false, ['deriveKey']);
  const key = await subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' },
    base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
  const ct = await subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(payload)));
  return { s: b64(salt), i: b64(iv), c: b64(ct) };
}

const cfg = JSON.parse(await readFile(new URL('./config.source.json', import.meta.url), 'utf8'));
const st = cfg.stationen;
if (!st?.length) throw new Error('Keine Stationen in config.source.json');
const words = st.map((s) => normalize(s.codewort));
if (new Set(words).size !== words.length) throw new Error('Codewörter müssen eindeutig sein');
for (const w of words) if (!/^[A-Z0-9\-.]+$/.test(w)) throw new Error(`Codewort "${w}": bitte nur A-Z, 0-9, - und . verwenden`);

// Schloss -> Himmel-Text + erster Hinweis
const lock = await encrypt(cfg.lockCode, { himmel: cfg.himmel, hint: st[0].hinweis });
// Codewort der Station i -> Hinweis i+1 (bzw. Finale nach der letzten)
const stages = [];
for (let i = 0; i < st.length; i++) {
  const next = i + 1 < st.length ? { hint: st[i + 1].hinweis } : { final: cfg.finale };
  stages.push(await encrypt(st[i].codewort, next));
}

const data = { v: 1, iter: ITER, total: st.length, lock, stages };
await writeFile(new URL('./data.js', import.meta.url),
  `// automatisch erzeugt von build.mjs – nicht von Hand bearbeiten\nwindow.HUNT = ${JSON.stringify(data, null, 1)};\n`);

// ---------- Druckvorlagen ----------
await mkdir(new URL('./print/', import.meta.url), { recursive: true });
const qrPng = await bwipjs.toBuffer({ bcid: 'qrcode', text: cfg.baseUrl, scale: 10, eclevel: 'M', paddingwidth: 4, paddingheight: 4, backgroundcolor: 'FFFFFF' });
await writeFile(new URL('./print/qr-bier.png', import.meta.url), qrPng);
const qrSvg = bwipjs.toSVG({ bcid: 'qrcode', text: cfg.baseUrl, eclevel: 'M' });

const cards = st.map((s, i) => {
  const svg = bwipjs.toSVG({ bcid: 'qrcode', text: `${cfg.baseUrl}#c=${words[i]}`, eclevel: 'M' });
  return `<div class="card"><div class="bc">${svg}</div><div class="lbl">${words[i]}</div><div class="nr">Station ${i + 1} · Versteck: ${escapeHtml(s._ort || s.hinweis.slice(0, 60) + "…")}</div></div>`;
}).join('\n');

await writeFile(new URL('./print/barcodes.html', import.meta.url), `<!doctype html>
<html lang="de"><meta charset="utf-8"><title>Druckvorlage Wichtel-Schnitzeljagd</title>
<style>
 body{font-family:system-ui,sans-serif;margin:16mm;color:#111}
 h1{font-size:16pt} h2{font-size:12pt;margin-top:10mm}
 .qr{width:25mm;height:25mm;display:inline-block;margin:0 6mm 6mm 0} .qr svg{width:100%;height:100%}
 .qrbig{width:40mm;height:40mm}
 .grid{display:flex;flex-wrap:wrap;gap:8mm}
 .card{border:1px dashed #aaa;padding:5mm;width:75mm;text-align:center;break-inside:avoid}
 .card{width:55mm} .bc svg{width:35mm;height:35mm}
 .lbl{font:bold 9pt monospace;letter-spacing:2px;margin-top:1mm}
 .nr{font-size:7pt;color:#888;margin-top:2mm}
 .hint{font-size:9pt;color:#555}
 @media print{.hint{display:none}}
</style>
<h1>QR-Sticker für die Bierflasche</h1>
<p class="hint">URL: ${escapeHtml(cfg.baseUrl)} – je nach Sticker-Größe eine Variante ausschneiden. Unter 2 cm wird das Scannen unzuverlässig.</p>
<div class="qr" style="width:20mm;height:20mm">${qrSvg}</div><div class="qr">${qrSvg}</div><div class="qr qrbig">${qrSvg}</div>
<h2>QR-Codes für die Stationen</h2>
<p class="hint">Die graue Zeile „Station … · Versteck“ vor dem Aufkleben abschneiden! Das Codewort darunter darf bleiben (falls die Kamera streikt, kann er es abtippen). Mindestgröße ca. 2,5 cm.</p>
<div class="grid">${cards}</div>
</html>`);

console.log(`✔ data.js geschrieben (${st.length} Stationen)`);
console.log('✔ print/qr-bier.png und print/barcodes.html erzeugt');
console.log(`  QR zeigt auf: ${cfg.baseUrl}`);

function escapeHtml(s) { return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
