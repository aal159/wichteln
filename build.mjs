// Liest config.source.json, verschlüsselt alle Texte -> data.js
// und erzeugt die Druckvorlage in print/ (QR-Sticker für die Flasche).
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
const { geschenkBrav, geschenkKrampus, quiz } = cfg;
if (!geschenkBrav || !geschenkKrampus) throw new Error('geschenkBrav oder geschenkKrampus fehlt in config.source.json');
if (!quiz?.length) throw new Error('Keine Quizfragen in config.source.json');
quiz.forEach((q, i) => {
  if (!q.frage || !(q.antworten?.length >= 2)) throw new Error(`Quizfrage ${i + 1}: braucht "frage" und mindestens 2 "antworten"`);
});

const lock = await encrypt(cfg.lockCode, { geschenkBrav, geschenkKrampus, quiz });
const data = { iter: ITER, lock };
await writeFile(new URL('./data.js', import.meta.url),
  `// automatisch erzeugt von build.mjs – nicht von Hand bearbeiten\nwindow.WICHTEL = ${JSON.stringify(data, null, 1)};\n`);

// ---------- Druckvorlagen ----------
await mkdir(new URL('./print/', import.meta.url), { recursive: true });
const qrPng = await bwipjs.toBuffer({ bcid: 'qrcode', text: cfg.baseUrl, scale: 10, eclevel: 'M', paddingwidth: 4, paddingheight: 4, backgroundcolor: 'FFFFFF' });
await writeFile(new URL('./print/qr-bier.png', import.meta.url), qrPng);
const qrSvg = bwipjs.toSVG({ bcid: 'qrcode', text: cfg.baseUrl, eclevel: 'M' });

await writeFile(new URL('./print/barcodes.html', import.meta.url), `<!doctype html>
<html lang="de"><meta charset="utf-8"><title>Druckvorlage Wichteln</title>
<style>
 body{font-family:system-ui,sans-serif;margin:16mm;color:#111}
 h1{font-size:16pt}
 .qr{width:25mm;height:25mm;display:inline-block;margin:0 6mm 6mm 0} .qr svg{width:100%;height:100%}
 .qrbig{width:40mm;height:40mm}
 .hint{font-size:9pt;color:#555}
 @media print{.hint{display:none}}
</style>
<h1>QR-Sticker für die Bierflasche</h1>
<p class="hint">URL: ${escapeHtml(cfg.baseUrl)} – je nach Sticker-Größe eine Variante ausschneiden. Unter 2 cm wird das Scannen unzuverlässig.</p>
<div class="qr" style="width:20mm;height:20mm">${qrSvg}</div><div class="qr">${qrSvg}</div><div class="qr qrbig">${qrSvg}</div>
</html>`);

console.log(`✔ data.js geschrieben (${quiz.length} Quizfragen)`);
console.log('✔ print/qr-bier.png und print/barcodes.html erzeugt');
console.log(`  QR zeigt auf: ${cfg.baseUrl}`);

function escapeHtml(s) { return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
