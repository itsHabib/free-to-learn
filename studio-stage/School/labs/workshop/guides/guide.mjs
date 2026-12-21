// Export a self-contained reading copy. The guide never needs to execute a script in that copy.
const button = document.querySelector("#save");
const status = document.querySelector("#status");
const details = [...document.querySelectorAll("details")];
let previous;
addEventListener("beforeprint",()=>{
  previous = details.map(d=>d.open);
  details.forEach(d=>d.open=true);
});
addEventListener("afterprint",()=>{
  if (previous) details.forEach((d,i)=>d.open=previous[i]);
});

async function portable() {
  const response = await fetch(new URL("guide.css",import.meta.url));
  if (!response.ok) throw Error("Missing guide stylesheet.");
  const css = (await response.text()).replace(/\r\n?/g,"\n");
  const digest = await crypto.subtle.digest("SHA-256",new TextEncoder().encode(css));
  const hash = btoa(String.fromCharCode(...new Uint8Array(digest)));
  const page = document.documentElement.cloneNode(true);
  for (const el of page.querySelectorAll("[data-online],script,link")) el.remove();
  page.querySelector("meta[http-equiv]").content =
    "default-src 'none'; style-src 'sha256-"+hash+"'; object-src 'none'; base-uri 'none'; form-action 'none'";
  const style = document.createElement("style");
  style.textContent = css;
  page.querySelector("head").append(style);
  const url = URL.createObjectURL(new Blob(["<!doctype html>\n",page.outerHTML],{type:"text/html;charset=utf-8"}));
  const a = document.createElement("a");
  a.href = url;
  a.download = "specialist-"+document.body.dataset.lesson+".html";
  a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1500);
}

button.hidden = false;
button.onclick = async()=>{
  button.disabled=true;
  try {
    await portable();
    status.textContent="Your reading copy includes the pictures and examples. Open it offline in a browser.";
  } catch {
    status.textContent="The download could not be built. Use Print and save this guide as a PDF.";
  } finally {
    button.disabled=false;
  }
};
