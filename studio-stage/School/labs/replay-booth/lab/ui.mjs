const glyphs = {
  play:"M6 4v16l14-8Z",pause:"M8 5v14M16 5v14",before:"M6 5v14M18 5v14L8 12Z",
  after:"M18 5v14M6 5v14l10-7Z",arrow:"M4 12h16m-6-6 6 6-6 6",
  book:"M6 3h13v18H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2M4 19c0-2 1-2 3-2h12M9 3v14",
  folder:"M3 18V5h6l2 3h10v3m-18 8 3-8h16l-3 8Z",close:"M6 6l12 12M6 18 18 6",
  flag:"M4 3v18m0-17h16l-4 5 4 5H4",download:"M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5",
  bell:"M6 10a6 6 0 0 1 12 0v3l2 4H4l2-4ZM10 20a3 3 0 0 0 4 0M12 2V4",
  rewind:"M4 6v5h5m-5 0a8 8 0 1 1 2 7",hint:"M9 18h6M11 21h2M9 15c0-4-4-3-4-8 0-8 14-8 14 0 0 5-4 4-4 8Z",
  check:"M4 13l5 5L20 6",down:"M6 9l6 6 6-6",
};
export const $ = id=>document.getElementById(id);
export function icon(name) {
  return '<svg class="icon '+name+'" aria-hidden="true" viewBox="0 0 24 24"><path d="'+glyphs[name]+'"/></svg>';
}
export function toggle(button,active) {
  button.setAttribute("aria-pressed",String(active));
}
export function go(id) {
  const section = $(id);
  section.focus({preventScroll:true});
  section.scrollIntoView({block:"start"});
}
export function say(text) {
  $("status").textContent = text;
}
export function note(text="") {
  $("notice").textContent = text;
  $("notice").hidden = !text;
}
export function modal(title,html) {
  $("sheet-title").textContent=title;
  const box = $("sheet-body");
  box.innerHTML=html;
  $("sheet").showModal();
  $("sheet").scrollTop=0;
  return box;
}
export function download(name,text,type="application/json") {
  const a = document.createElement("a");
  a.download=name;
  a.href=URL.createObjectURL(new Blob([text],{type}));
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
export function setTitle(title,intro) {
  $("title").textContent=title;
  $("intro").textContent=intro;
}
export function connect() {
  document.querySelectorAll("[data-icon]").forEach(el=>el.innerHTML=icon(el.dataset.icon));
  $("close").onclick=()=>$("sheet").close();
  document.querySelector(".skip").onclick=e=>{e.preventDefault();go("main");};
}
