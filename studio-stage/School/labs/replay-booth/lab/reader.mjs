// The course guide uses a small fixed subset of Markdown. Learner files never reach it.
function rich(node,text) {
  for (const span of text.split(/(`[^`]+`|\*\*[^*]+\*\*)/)) {
    const code=span.startsWith("`"),bold=span.startsWith("**");
    if(!code && !bold) {node.append(span);continue;}
    const el=document.createElement(code?"code":"strong");
    el.textContent=span.slice(code?1:2,code?-1:-2);
    node.append(el);
  }
}

export async function guide(container,number) {
  const name=String(number).padStart(2,"0");
  const url=new URL("../lessons/"+name+".md",import.meta.url);
  try {
    const response=await fetch(url);
    if(!response.ok) throw Error("Missing lesson");
    const md=await response.text();
    const fragment=document.createDocumentFragment();
    let i=0;
    for(const block of md.trim().split(/\n\s*\n/)) {
      if(block.startsWith("# "))continue;
      const picture=block.match(/^!\[([^\]]+)\]\((figures\/\d\d\.svg)\)$/);
      if(picture) {
        const img=document.createElement("img");
        img.alt=picture[1];img.src=new URL(picture[2],url).href;
        img.width=660;img.height=388;
        const holder=document.createElement("figure");
        holder.className="plate";
        holder.innerHTML='<details><summary><span>Enlarge diagram</span><span>Fit diagram to page</span></summary>Scroll sideways or focus the drawing and use the arrow keys.</details><div role="region" aria-label="Lesson diagram" tabindex="0"></div>';
        holder.lastElementChild.append(img);
        fragment.append(holder);
        continue;
      }
      const code=block.startsWith("```"), heading=block.startsWith("## ");
      const node=document.createElement(code?"pre":heading?"h3":"p");
      if(heading) {node.tabIndex=-1;node.id="part-"+(++i);}
      if(code) node.textContent=block.split("\n").slice(1,-1).join("\n");
      else rich(node,block.replace(/^## /,"").replaceAll("\n"," "));
      fragment.append(node);
    }
    container.replaceChildren(fragment);
  }catch{
    container.textContent="This guide could not load. Open lessons/"+name+".md in your course folder.";
  }
}
