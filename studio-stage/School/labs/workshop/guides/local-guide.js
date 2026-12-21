(()=>{var b={"guide.css":`:root{
  --ink:#142e32;--paper:#fbf6e9;--teal:#00695f;--line:#c1c7b4;--red:#ac381c;
  --soft:#385251;--coral:#ff9169;--mint:#8ee6cb;--gold:#ffe3a3;
  --mono:ui-monospace,Consolas,"Liberation Mono",monospace;
  font:18px/1.57 "Helvetica Neue",Helvetica,Arial,sans-serif;
  background:var(--paper);color:var(--ink);text-rendering:optimizeLegibility
}
*{box-sizing:border-box}
body,h1,h2,h3,p,figure,aside,article,nav,button{margin:0}
body{width:min(90%,1050px);margin:auto}
main{width:min(100%,748px);margin:3rem auto 2rem}
a,button,summary{font:inherit;font-weight:650;color:var(--teal);text-underline-offset:.24em;cursor:pointer}
:focus-visible{outline:3px solid #3667b2;outline-offset:3px}
button{color:var(--paper);border:0;background:var(--ink);padding:.6em 1em;border-radius:8px}
button:hover,button:focus-visible{background:var(--teal)}
nav,footer,.folio{display:flex;align-items:center;gap:.7rem;flex-wrap:wrap;justify-content:space-between}
nav,footer{border-bottom:1px solid var(--line);min-height:76px;padding-block:.7rem;font-size:.89rem}
nav a,footer a{line-height:1.3;display:flex;align-items:center;min-height:44px}
.folio{margin-bottom:1rem;color:var(--teal);justify-content:flex-start;gap:1rem}
.folio,.folio span,aside b,.tag,figcaption b{
  font:700 .75rem/1.4 var(--mono);text-transform:uppercase;letter-spacing:.055em
}
.folio span{background:var(--coral);color:var(--ink);padding:.33em .64em;line-height:1.3}
h1,h2,h3{line-height:1.07;letter-spacing:-.045em;text-wrap:balance}
h1{font-size:clamp(2.3rem,5vw,3.9rem);letter-spacing:-.064em;margin-bottom:.34em}
h2{font-size:clamp(1.6rem,3.5vw,2.1rem);margin:1.28em 0 .48em}
h3{font-size:1.36rem;letter-spacing:-.026em;margin-bottom:.5em}
p{max-width:69ch}
p+p,details p:first-of-type{margin-top:.78em}
.lead{font-size:1.14rem;color:var(--soft);line-height:1.48}
figure{margin:1.7rem auto 1.4rem}
figure svg{display:block;width:100%;max-width:100%;border-radius:15px;background:#19393c}
figcaption{font-size:.93rem;color:var(--soft);margin-top:.7em}
figcaption b{display:inline-block;margin-right:.5em;color:var(--teal)}
svg text{font:600 23px/1.2 "Helvetica Neue",Arial,sans-serif;fill:var(--paper)}
svg .small{font:600 19px var(--mono);fill:#d6e8de;letter-spacing:.02em}
svg .bold{font-weight:750;font-size:27px}
svg .mono{font:600 24px var(--mono)}
svg .ink{fill:var(--ink)}
svg .mint{fill:var(--mint)}
svg .coral{fill:var(--coral)}
svg .gold{fill:var(--gold)}
svg .paper{fill:var(--paper)}
svg .thread{fill:none;stroke:#afc9c1;stroke-width:2}
svg .dash{stroke-dasharray:5 5;stroke-width:2}
details{
  margin:1rem 0 1.25rem;padding:.15rem 1rem;border:1px solid var(--line);
  border-radius:11px;background:#fffdf6
}
details[open]{padding-bottom:1rem}
summary{line-height:1.37;min-height:48px;padding:.72rem 0}
summary::marker{color:var(--teal)}
summary:hover{text-decoration:underline}
aside{margin-top:1.45rem;border-left:4px solid var(--coral);padding:.1rem 0 .1rem 1rem}
aside b{display:block;color:var(--red);margin-bottom:.4em}
pre,code{overflow-wrap:anywhere;white-space:pre-wrap;font:500 .88em/1.5 var(--mono)}
pre{background:#eeeade;padding:.75em 1em;border-radius:7px}
table{border-collapse:collapse;width:100%;margin:1rem 0}
caption{text-align:left;font-weight:600;padding-bottom:.55em}
th,td{padding:.58em .38em;border-top:1px solid var(--line);line-height:1.27;text-align:right}
th:first-child{text-align:left;padding-left:0}
td:last-child,th:last-child{padding-right:0}
thead th{color:var(--teal);font-size:.9em}
tr:last-child{border-bottom:1px solid var(--line)}
tfoot,tbody{font-variant-numeric:tabular-nums}
.close{margin-top:2rem;padding-top:1.4rem;border-top:1px solid var(--ink)}
footer{border-top:1px solid var(--line);border-bottom:none;margin:2rem 0}
#status{margin:.6rem auto;color:var(--red);font-weight:600;font-size:.9rem}
@media(max-width:650px){
  :root{font-size:17px}
  body{width:92%}
  main{margin-top:1.7rem}
  nav{min-height:60px;padding-block:.46rem;gap:.4rem}
  nav button{padding:.65em .7em;min-height:44px}
  .folio{gap:.62rem;margin-bottom:.82rem}
  .folio,.folio span{font-size:.7rem}
  h1{font-size:clamp(34px,9.2vw,48px)}
  .lead{font-size:1.02rem}
  h2{font-size:1.55rem}
  figure{margin-block:1.2rem}
  figure svg{border-radius:11px}
  figcaption{font-size:16px}
  details{padding-inline:.76rem}
  table{font-size:clamp(14px,3.9vw,17px)}
  th,td{padding:.63em .32em}
}
@media(max-width:360px){nav{font-size:.83rem}.folio{letter-spacing:0}}
@media print{
  :root{color:black;background:white;font-size:11pt;line-height:1.4}
  [data-online]{display:none}
  body,main{width:100%;margin:0}
  figure,aside,details,table,tr,pre,.close{break-inside:avoid}
  figure{width:74%;margin-block:.8rem}
  details figure{width:66%}
  p+p,details p:first-of-type{margin-top:.55rem}
  table{margin-block:.7rem}
  th,td{padding-block:.38rem}
  .close{margin-top:1.1rem;padding-top:.8rem}
  h1,h2,h3,summary,aside{break-after:avoid}
  h1{font-size:28pt}
  h2{font-size:18pt;margin-block:.85em .42em}
  p{max-width:none}
  details::details-content{content-visibility:visible;display:block}
  details,details[open]{background:transparent;padding:.25rem .85rem .65rem;margin-block:.8rem}
  summary{list-style:none;min-height:0;padding:.25rem 0 0}
  figure svg,.folio span{print-color-adjust:exact;-webkit-print-color-adjust:exact}
  svg{background:none}
}
`},p=new URL("guide.mjs",document.baseURI).href,a=new Map(Object.entries(b).map(([e,n])=>[new URL(e,document.baseURI).href,n])),g=location.protocol==="file:"||document.documentElement.hasAttribute("data-bundled-readings");g&&document.addEventListener("click",e=>{let n=e.target.closest?.("a[download][href]");if(!n||e.defaultPrevented||!a.has(n.href))return;e.preventDefault();let t=document.createElement("a");t.download=n.download||n.pathname.split("/").at(-1);let o=URL.createObjectURL(new Blob([a.get(n.href)],{type:"application/octet-stream"}));t.href=o,document.body.append(t),t.click(),t.remove(),setTimeout(()=>URL.revokeObjectURL(o),3e4)});async function f(e,n){if(!g)return globalThis.fetch(e,n);let t=new URL(e,document.baseURI).href;if(n?.method&&n.method!=="GET")throw Error("Open the Studio player to connect a terminal.");return a.has(t)?new Response(a.get(t)):new Response("Missing reading",{status:404})}var i=document.querySelector("#save"),h=document.querySelector("#status"),s=[...document.querySelectorAll("details")],d;addEventListener("beforeprint",()=>{d=s.map(e=>e.open),s.forEach(e=>e.open=!0)});addEventListener("afterprint",()=>{d&&s.forEach((e,n)=>e.open=d[n])});async function v(){let e=await f(new URL("guide.css",p));if(!e.ok)throw Error("Missing guide stylesheet.");let n=(await e.text()).replace(/\r\n?/g,`
`),t=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(n)),o=btoa(String.fromCharCode(...new Uint8Array(t))),r=document.documentElement.cloneNode(!0);for(let u of r.querySelectorAll("[data-online],script,link"))u.remove();r.querySelector("meta[http-equiv]").content="default-src 'none'; style-src 'sha256-"+o+"'; object-src 'none'; base-uri 'none'; form-action 'none'";let m=document.createElement("style");m.textContent=n,r.querySelector("head").append(m);let c=URL.createObjectURL(new Blob([`<!doctype html>
`,r.outerHTML],{type:"text/html;charset=utf-8"})),l=document.createElement("a");l.href=c,l.download="specialist-"+document.body.dataset.lesson+".html",l.click(),setTimeout(()=>URL.revokeObjectURL(c),1500)}i.hidden=!1;i.onclick=async()=>{i.disabled=!0;try{await v(),h.textContent="Your reading copy includes the pictures and examples. Open it offline in a browser."}catch{h.textContent="The download could not be built. Use Print and save this guide as a PDF."}finally{i.disabled=!1}};})();
