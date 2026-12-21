import {notebook} from "./notebook.mjs";
import {study} from "./study.mjs";
import {race} from "./race.mjs";
import {ocean} from "./sea.mjs";
import {CAP_BYTES,decode,example} from "./tape.mjs";
import {createViewer} from "./viewer.mjs";
import {$,connect,go,note} from "./ui.mjs";

async function boot() {
  connect();
  const draw=await ocean($("water"));
  const booth=createViewer(draw,example());
  let route,leave;
  function enter() {
    const name=location.hash.slice(1).split("/")[0];
    const next=["race","learn"].includes(name)?name:"replay";
    const first=!route;
    leave?.(); leave=null;
    booth.detach();
    route=next;
    document.body.dataset.page=route;
    $("lower").hidden=false;
    $("learning").hidden=route!=="learn";
    $("frame-info").hidden=route!=="learn";
    document.querySelectorAll(".mast nav a").forEach(a=>{
      if(a.hash==="#"+route) a.setAttribute("aria-current","page");
      else a.removeAttribute("aria-current");
    });
    if(route==="race") leave=race(draw,booth.load,location.hash.split("/")[1]);
    else if(route==="learn") leave=study(booth,Number(location.hash.split("/")[1]));
    else booth.attach();
    if (!first) {go("main");scrollTo(0,0);}
  }
  $("open").onclick=()=>$("file").click();
  $("file").onchange=async e=>{
    const file=e.target.files[0];
    if(!file) return;
    e.target.value="";
    try{
      if(file.size>CAP_BYTES) throw Error("Choose a replay under 128 KB.");
      const tape=decode(await file.text());
      note();
      booth.load(tape);
      if(location.hash==="#replay") enter(); else location.hash="replay";
    }catch(error){
      note(error.message+" Your current race is unchanged.");
    }
  };
  $("notebook").onclick=notebook;
  addEventListener("hashchange",enter);
  enter();
}

boot().catch(e=>note("The race could not open. "+e.message));
