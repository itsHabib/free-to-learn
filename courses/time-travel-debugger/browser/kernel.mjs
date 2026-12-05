import { CourseBuffer } from './buffer.mjs';
export const moduleURL=text=>'data:text/javascript;charset=utf-8,'+encodeURIComponent(text);
function rewrite(source,runtimeURL,runtimeName){
  if(/\bimport\s*\(/.test(source))throw Error('Browser route: dynamic imports are unsupported. Use the Node route for custom modules.');
  const imports=[...source.matchAll(/\bfrom\s*(['"])([^'"]+)\1/g)];
  for(const match of imports)if(match[2]!=='./'+runtimeName)throw Error('Browser route supports only the supplied '+runtimeName+' import. Use Node for '+match[2]);
  return 'const Buffer=globalThis.CourseBuffer;\n'+source.replace(/\bfrom\s*(['"])([^'"]+)\1/g,()=> 'from '+JSON.stringify(runtimeURL));
}
export async function runSource({source,stage,runtime,runtimeName,checks,expectedCount}){
  globalThis.CourseBuffer=CourseBuffer;
  const runtimeURL=moduleURL('const Buffer=globalThis.CourseBuffer;\n'+runtime);
  const api=await import(moduleURL(rewrite(source,runtimeURL,runtimeName)));
  const grader=await import(moduleURL(rewrite(checks,runtimeURL,runtimeName)));
  const results=grader.suite(api,stage);
  if(results.length!==expectedCount||!results.every(x=>typeof x.pass==='boolean'))throw Error('Incomplete browser check report.');
  const compatibilityError=results.some(x=>/^Browser |is not a function/.test(x.actual?.error??'')||(x.actual?.error??'').includes('is not a function'));
  return {verdict:results.every(x=>x.pass)?'pass':compatibilityError?'execution_error':'fail',results};
}
