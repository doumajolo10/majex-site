// Gera a imagem de compartilhamento da página inicial (1200x630): og.jpg (português) e og-en.jpg (inglês).
// Uso: node .ferramentas/gerar-og-home.js   (na pasta majex-site-repo)
const puppeteer = require("C:/Users/Douglas/Desktop/CLAUDE/majex-produtos/node_modules/puppeteer-core");
const fs = require("fs"), path = require("path");
const RAIZ = path.join(__dirname, "..");
const b64 = (f) => "data:" + (f.endsWith(".woff2") ? "font/woff2" : "image/webp") + ";base64," + fs.readFileSync(path.join(RAIZ, f)).toString("base64");
const LOGO = '<svg viewBox="0 0 48 48" width="50" height="50"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#22E7CE"/><stop offset=".55" stop-color="#3FD6E8"/><stop offset="1" stop-color="#8B6BFF"/></linearGradient></defs><rect x="3" y="3" width="42" height="42" rx="13" fill="#0A0B12" stroke="url(#g)" stroke-width="1.6"/><g stroke-linecap="round" stroke-width="4.4" fill="none"><path d="M17 16 L31 32" stroke="#8B6BFF" opacity=".85" transform="translate(2 -1)"/><path d="M31 16 L17 32" stroke="#8B6BFF" opacity=".85" transform="translate(2 -1)"/><path d="M17 16 L31 32" stroke="url(#g)"/><path d="M31 16 L17 32" stroke="#22E7CE"/></g><circle cx="24" cy="24" r="1.7" fill="#EAFBF8"/></svg>';
const TEXTOS = {
  "og.jpg": { k: "Sites · sistemas · fiscal · automação", h: "Sites e sistemas<br>sob medida.", p: "Do site que vende ao sistema que confere o fiscal.", a: ["Sites", "Sistemas de gestão", "Conferência fiscal", "Automações"] },
  "og-en.jpg": { k: "Websites · software · tax · automation", h: "Custom websites<br>and software.", p: "From the website that sells to the system that runs the back office.", a: ["Websites", "Management software", "Tax compliance", "Automation"] },
};
(async () => {
  const b = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true, args: ["--no-sandbox"] });
  const p = await b.newPage(); await p.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
  for (const [arq, t] of Object.entries(TEXTOS)) {
    const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:C;src:url(${b64("fonts/chakra-petch-700-latin.woff2")})}
@font-face{font-family:M;src:url(${b64("fonts/jetbrains-mono-500-latin.woff2")})}
@font-face{font-family:B;src:url(${b64("fonts/manrope-400-latin.woff2")})}
*{margin:0;box-sizing:border-box} body{width:1200px;height:630px;background:#07080D;color:#EEF1FA;overflow:hidden;position:relative;font-family:B}
.grade{position:absolute;inset:0;background-image:linear-gradient(rgba(34,231,206,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(34,231,206,.06) 1px,transparent 1px);background-size:48px 48px;-webkit-mask-image:linear-gradient(90deg,#000 30%,transparent 95%)}
.tx{position:absolute;left:64px;top:58px;width:520px}
.marca{display:flex;align-items:center;gap:14px;font:700 25px/1 C;letter-spacing:.14em}
.k{margin-top:62px;font:500 16px/1.4 M;letter-spacing:.12em;text-transform:uppercase;color:#22E7CE}
h1{margin-top:16px;font:700 64px/1 C;letter-spacing:-.01em}
.p{margin-top:22px;font-size:24px;line-height:1.38;color:#B4BCD4;max-width:470px}
.areas{position:absolute;left:64px;bottom:96px;display:flex;gap:8px}
.areas span{font:500 13px/1 M;letter-spacing:.06em;text-transform:uppercase;color:#C9D0E4;border:1px solid #2A2F4A;border-radius:999px;padding:8px 12px;background:rgba(255,255,255,.03)}
.url{position:absolute;left:64px;bottom:48px;font:500 17px/1 M;color:#8A91A8;letter-spacing:.06em}
.jan{position:absolute;border-radius:16px;overflow:hidden;border:1px solid #262A44;background:#0b0d16;box-shadow:0 40px 90px -30px rgba(0,0,0,.95)}
.bar{height:30px;background:#10121c;display:flex;align-items:center;gap:7px;padding:0 13px}.bar i{width:9px;height:9px;border-radius:50%;background:#ff5f57}.bar i:nth-child(2){background:#febc2e}.bar i:nth-child(3){background:#28c840}
.bar b{margin-left:10px;font:500 11px/1 M;color:#8A91A8;font-weight:500}
.jan img{display:block;width:100%;aspect-ratio:16/10;object-fit:cover;object-position:top}
.j1{left:640px;top:62px;width:520px;opacity:.9}
.j2{left:700px;top:262px;width:470px}
.cel{position:absolute;left:600px;top:300px;width:138px;border-radius:20px;overflow:hidden;border:4px solid #0b0d16;outline:1px solid #262A44;transform:rotate(-5deg);box-shadow:0 30px 60px -20px rgba(0,0,0,.95)}
.cel img{display:block;width:100%}
</style></head><body><div class="grade"></div>
<div class="jan j1"><div class="bar"><i></i><i></i><i></i><b>imobiliariakiesel.com.br</b></div><img src="${b64("img/kiesel-desk-1280.webp")}"></div>
<div class="jan j2"><div class="bar"><i></i><i></i><i></i><b>conferência fiscal</b></div><img src="${b64("img/sis-fiscal-1280.webp")}"></div>
<div class="cel"><img src="${b64("img/schlosser-cel-600.webp")}"></div>
<div class="tx"><div class="marca">${LOGO}MAJEX</div><div class="k">${t.k}</div><h1>${t.h}</h1><div class="p">${t.p}</div></div>
<div class="url">majexsites.com.br</div></body></html>`;
    await p.setContent(html, { waitUntil: "load" }); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(RAIZ, arq), type: "jpeg", quality: 84 });
    console.log(arq, Math.round(fs.statSync(path.join(RAIZ, arq)).size / 1024) + " KB");
  }
  await b.close();
})();
