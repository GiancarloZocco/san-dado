import subprocess
subprocess.run(['npx','esbuild','src/main.js','--bundle','--minify','--format=iife','--outfile=dist/app.js','--log-level=warning'],check=True)
js=open('dist/app.js').read().replace('</script','<\\/script')
html='''<!DOCTYPE html>
<html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover">
<title>Arena di prova Feccia</title>
<meta name="claude:search" content="Prototipo 3D di combattimento a turni: un astrologo affronta un orco in un'arena sotterranea. Si provano attacco, fuoco, buco nero e ragdoll, con contatore fps.">
<style>html,body{margin:0;height:100%;background:#14101c;overflow:hidden;font-family:system-ui,sans-serif;color:#fff;touch-action:manipulation;-webkit-user-select:none;user-select:none}
.banda{position:fixed;left:0;right:0;height:11vh;background:#000;z-index:5;pointer-events:none;transition:transform .45s}.su{top:0;transform:translateY(-101%)}.giu{bottom:0;transform:translateY(101%)}body.cine .banda{transform:none}body.cine #ui,body.cine #top{opacity:0}#lampo{position:fixed;inset:0;background:#e8dcff;opacity:0;pointer-events:none;z-index:4}#lampo.on{animation:lp .8s ease-out}@keyframes lp{0%{opacity:0}18%{opacity:.32}100%{opacity:0}}#stage{position:fixed;inset:0}#vig{position:fixed;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 55%,transparent 45%,#05030acc 100%)}#top{position:fixed;top:calc(10px + env(safe-area-inset-top));left:12px;right:12px;display:flex;gap:10px;align-items:center;font-size:13px}
#bar{flex:1;height:16px;background:#0008;border:1px solid #fff5;border-radius:9px;overflow:hidden;position:relative}#hp{height:100%;width:100%;background:linear-gradient(#ff6a5a,#c8302a);transition:width .25s}#hpn{position:absolute;inset:0;text-align:center;font-size:11px;line-height:16px}
#fps{min-width:48px;text-align:right;font-variant-numeric:tabular-nums}
#ui{position:fixed;left:10px;right:10px;bottom:calc(12px + env(safe-area-inset-bottom));display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px}
button{font:600 15px system-ui;color:#fff;background:#2c2440ee;border:1px solid #b79cff88;border-radius:12px;padding:14px 4px}button:disabled{opacity:.4}button.s{padding:8px;font-size:13px;background:#0009}#row{grid-column:1/-1;display:flex;gap:8px}#row button{flex:1}
.num{position:fixed;transform:translate(-50%,-50%);font-weight:800;text-shadow:0 2px 4px #000;pointer-events:none;animation:up .9s ease-out forwards}@keyframes up{to{margin-top:-60px;opacity:0}}
#msg{position:fixed;top:12%;width:100%;text-align:center;font:800 24px Georgia,serif;color:#ffd98a;text-shadow:0 2px 8px #000;opacity:0;pointer-events:none}#msg.on{animation:m 1.6s}@keyframes m{10%,75%{opacity:1}100%{opacity:0}}
#load{position:fixed;inset:0;display:grid;place-items:center}</style></head><body>
<div id="stage"></div><div id="vig"></div><div class="banda su"></div><div class="banda giu"></div><div id="lampo"></div><div id="top"><span>Orco</span><div id="bar"><div id="hp"></div><div id="hpn"></div></div><span id="fps">– fps</span></div><div id="msg"></div><div id="load">Carico l'arena…</div>
<div id="ui"><button class="mv" id="a">⚔️ Attacco</button><button class="mv" id="f">🔥 Fuoco</button><button class="mv" id="h">🌀 FINALE</button><div id="zr" style="grid-column:1/-1;display:flex;flex-wrap:wrap;gap:6px;justify-content:center"><button class="mv s" id="z1">Fiammifero</button><button class="mv s" id="z2">Lanciafiamme</button><button class="mv s" id="z3">Acido</button><button class="mv s" id="z4">Scoppia</button><button class="mv s" id="z5">Colpo</button><button class="mv s" id="z6">Goccia</button><button class="mv s" id="z7">⭐ Grande Opera</button></div><div id="row"><button class="s" id="n">↻ Nuovo orco</button><button class="s" id="e">Effetti: sì</button></div></div>
<script>'''+js+'</script></body></html>'
open('dist/index.html','w').write(html); print(len(html))
