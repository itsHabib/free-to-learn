#!/usr/bin/env node
import {readFile,writeFile,mkdir} from "node:fs/promises";
import {tasks,check} from "./cases.mjs";

const args=process.argv.slice(2);
const lesson=args.find(a=>/^[1-6]$/.test(a));
if(!lesson && !args.includes("--all")) {
  console.error("Choose a lesson from 1 to 6, or --all. Add --keep to save a checked copy.");
  process.exit(2);
}
const url=new URL("./rules.mjs",import.meta.url);
const text=await readFile(url,"utf8");
const rules=await import(url);
const selected=lesson?[tasks[Number(lesson)-1]]:tasks;
for(const task of selected) {
  const number=tasks.indexOf(task)+1;
  const result=check(task,rules[task.name]);
  if(result.ok) {
    console.log("Lesson "+number+" · "+task.name+" passed "+result.passed+" examples.");
    continue;
  }
  console.error("Lesson "+number+" · "+result.call);
  console.error("Received "+JSON.stringify(result.actual)+". Expected "+JSON.stringify(result.expected)+".");
  console.error(result.why+" Check lessons/0"+number+".md.");
  process.exitCode=1;
}
if(!process.exitCode && args.includes("--keep")) {
  const folder=new URL("./checkpoints/",import.meta.url);
  const name="rules-"+Date.now()+".mjs";
  await mkdir(folder,{recursive:true});
  await writeFile(new URL(name,folder),text,{flag:"wx"});
  console.log("Saved a copy in starter/checkpoints/"+name+".");
}
