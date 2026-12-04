// Minimal Chrome DevTools Protocol client: real keyboard/mouse input plus Runtime.evaluate for reading state.
export async function connect(){const r=await (await fetch(process.env.CDP_HTTP+'/json/version')).json();const ws=new WebSocket(r.webSocketDebuggerUrl);await new Promise(o=>ws.onopen=o);
 let id=0;const pend=new Map();ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&pend.has(d.id)){pend.get(d.id)(d);pend.delete(d.id)}};
 const send=(method,params={},sessionId)=>new Promise(res=>{const i=++id;pend.set(i,res);ws.send(JSON.stringify({id:i,method,params,sessionId}))});
 const {result:{targetInfos}}=await send('Target.getTargets');const page=targetInfos.find(t=>t.type==='page'&&t.url.includes('index.html'));
 const {result:{sessionId}}=await send('Target.attachToTarget',{targetId:page.targetId,flatten:true});
 const ev=async expr=>{const r=await send('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true},sessionId);if(r.result?.exceptionDetails)throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0,400));return r.result?.result?.value};
 const K={' ':['Space',32]};const kd=(k,type)=>{const [code,vk]=K[k]||['Key'+k.toUpperCase(),k.toUpperCase().charCodeAt(0)];return send('Input.dispatchKeyEvent',{type,key:k,code,windowsVirtualKeyCode:vk,nativeVirtualKeyCode:vk,...(type==='keyDown'&&k.length===1?{text:k}:{})},sessionId)};
 const click=async(x,y)=>{for(const type of ['mouseMoved','mousePressed','mouseReleased'])await send('Input.dispatchMouseEvent',{type,x,y,button:'left',clickCount:1},sessionId)};
 return {ev,kd,click,close:()=>ws.close()}}
