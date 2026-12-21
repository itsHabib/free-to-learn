export const roomPattern=/^[A-Z2-9]{6}$/;
export const relay = new URLSearchParams(location.search).get("relay")==="1";

export function ticket() {
  const letters="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from(crypto.getRandomValues(new Uint8Array(6)),x=>letters[x%32]).join("");
}

// The optional local server forwards these same race messages between two devices.
export function link(code,receive,fail) {
  if(!roomPattern.test(code)) throw Error("Enter the six characters shown by rider A.");
  if(!relay) {
    if(!window.BroadcastChannel) throw Error("Two windows need BroadcastChannel. Share this keyboard instead.");
    const channel=new BroadcastChannel("ftl-race-"+code);
    channel.onmessage=e=>receive(e.data);
    return {send:data=>channel.postMessage(data),close:()=>channel.close()};
  }
  const url="./room/"+code;
  const events=new EventSource(url);
  let closed=false;
  events.onmessage=e=>{
    try {receive(JSON.parse(e.data));} catch {fail("A message from the race could not be read.");}
  };
  events.onerror=()=>{if(!closed)fail("Lost the local connection. Rejoin the race.");};
  const send=async data=>{
    try {
      const res=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
      if(!res.ok) throw Error();
    }catch{
      if(!closed)fail("Could not reach the other rider. Rejoin the race.");
    }
  };
  return {send,close(){closed=true;events.close();}};
}
