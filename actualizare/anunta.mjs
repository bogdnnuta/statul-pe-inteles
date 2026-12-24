// Notificări despre știri. node anunta.mjs alege → hotărăște ce se trimite; node anunta.mjs trimite → trimite.
// Întâi se salvează hotărârea, abia apoi se trimite: mai bine lipsește o notificare decât să vină de două ori.
import crypto from'node:crypto';import fs from'node:fs';import{pathToFileURL}from'node:url';
const R=f=>JSON.parse(fs.readFileSync(f,'utf8')),ORE=36e5;
export const PUBLICATII=6,FEREASTRA=3*ORE,PE_ZI=3;
const ora=t=>+new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Bucharest',hour:'2-digit',hourCycle:'h23'}).format(t),ziua=t=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Bucharest'}).format(t);
const de=(n,p,s)=>n==1?`1 ${s}`:`${n} ${n%100>19||n%100==0?'de ':''}${p}`,taie=(t,n)=>t.length>n?t.slice(0,n-1).trimEnd()+'…':t;
const surse=g=>new Set(g.map(x=>x.s)).size;
// Titlul arătat: unul neutru, dacă există, cu publicația care l-a scris
const titlu=(g,note)=>[...g].sort((a,b)=>a.d.localeCompare(b.d)).find(x=>!note?.[x.id])??g.at(-1);
export function alege(stiri,st,acum=Date.now()){
  const g=stiri.grupuri,note=stiri.bias?.note,prima=!st,out=[];st??={vazute:{},importante:[]};
  const imp=g.filter(x=>{const t=x.map(a=>[Date.parse(a.d),a.s]).filter(([d])=>acum-d<10*ORE);return t.some(([d])=>new Set(t.filter(([e])=>e<=d&&d-e<=FEREASTRA).map(a=>a[1])).size>=PUBLICATII)});
  const azi=ziua(acum),importante=st.importante.filter(x=>acum-x.la<72*ORE).map(x=>{const y=g.find(z=>z.some(a=>x.ids.includes(a.id)));return y?{...x,ids:[...new Set([...x.ids,...y.map(a=>a.id)])]}:x}),trimise=new Set();
  for(const x of imp.sort((a,b)=>surse(b)-surse(a))){const ids=x.map(a=>a.id);if(importante.some(y=>y.ids.some(i=>ids.includes(i))))continue;
    const loc=importante.filter(y=>y.zi==azi&&y.dus).length<PE_ZI;importante.push({ids,la:acum,zi:azi,dus:!prima&&loc});
    if(!prima&&loc){const t=titlu(x,note);trimise.add(x);out.push({fel:'importante',t:taie(t.t,110),b:`Scriu despre asta ${de(surse(x),'publicații','publicație')}. Titlul e din ${t.s}.`,tag:'i-'+t.id,id:t.id})}}
  const vazute={...st.vazute},noapte=ora(acum)>=22||ora(acum)<7;
  if(prima||!noapte){const noi=prima?[]:g.filter(x=>!trimise.has(x)&&!importante.some(y=>y.dus&&x.some(a=>y.ids.includes(a.id)))&&!x.some(a=>vazute[a.id])&&x.some(a=>acum-Date.parse(a.d)<10*ORE)).sort((a,b)=>surse(b)-surse(a));
    for(const x of g)for(const a of x)vazute[a.id]??=acum;
    if(noi.length==1){const t=titlu(noi[0],note);out.push({fel:'toate',t:taie(t.t,110),b:t.s,tag:'stiri',id:t.id})}
    else if(noi.length){const l=noi.slice(0,3).map(x=>titlu(x,note));out.push({fel:'toate',t:de(noi.length,'subiecte noi','subiect nou'),b:l.map(t=>taie(t.t,90)).join('\n'),tag:'stiri',id:''})}}
  const vii=new Set(g.flat().map(a=>a.id));for(const k in vazute)if(!vii.has(k)&&acum-vazute[k]>240*ORE)delete vazute[k];
  return{stare:{vazute,importante},out}}
/* Web Push: criptare aes128gcm (RFC 8291) și semnătură VAPID (RFC 8292) */
const b=t=>Buffer.from(t,'base64url'),hk=(s,ikm,info,n)=>Buffer.from(crypto.hkdfSync('sha256',ikm,s,info,n));
export function cripteaza(text,p256dh,auth,cheie,sare=crypto.randomBytes(16)){
  const e=crypto.createECDH('prime256v1');cheie?e.setPrivateKey(cheie):e.generateKeys();const pub=e.getPublicKey(),om=b(p256dh);
  const ikm=hk(b(auth),e.computeSecret(om),Buffer.concat([Buffer.from('WebPush: info\0'),om,pub]),32),k=hk(sare,ikm,'Content-Encoding: aes128gcm\0',16),n=hk(sare,ikm,'Content-Encoding: nonce\0',12);
  const c=crypto.createCipheriv('aes-128-gcm',k,n),cap=Buffer.alloc(21);sare.copy(cap);cap.writeUInt32BE(4096,16);cap[20]=65;
  return Buffer.concat([cap,pub,c.update(Buffer.concat([Buffer.from(text),Buffer.from([2])])),c.final(),c.getAuthTag()])}
export function vapid(origine,priv,pub,sub,exp=Math.floor(Date.now()/1e3)+12*3600){const P=b(pub),key=crypto.createPrivateKey({format:'jwk',key:{kty:'EC',crv:'P-256',d:priv,x:P.subarray(1,33).toString('base64url'),y:P.subarray(33).toString('base64url')}});
  const j=o=>Buffer.from(JSON.stringify(o)).toString('base64url'),t=j({typ:'JWT',alg:'ES256'})+'.'+j({aud:origine,exp,sub});return`vapid t=${t}.${crypto.sign('sha256',Buffer.from(t),{key,dsaEncoding:'ieee-p1363'}).toString('base64url')}, k=${pub}`}
const PERMIS=/^https:\/\/(fcm\.googleapis\.com|web\.push\.apple\.com|[a-z0-9.-]+\.push\.services\.mozilla\.com|[a-z0-9.-]+\.notify\.windows\.com)\//;
export async function trimite(lista,C,E,cere=fetch){
  const rpc=async(n,o)=>{const r=await cere(`${C.url}/rest/v1/rpc/${n}`,{method:'POST',headers:{apikey:C.cheie,'Content-Type':'application/json'},body:JSON.stringify(o),signal:AbortSignal.timeout(2e4)});if(!r.ok)throw Error(n+' '+r.status);return r.status==204?null:r.json()};
  for(const m of lista){const l=(await rpc('robot_push',{k:E.ROBOT,doar_toate:m.fel=='toate'})).filter(d=>PERMIS.test(d.endpoint)),morti=[];let bune=0,rele=0,i=0;
    const text=JSON.stringify({t:m.t,b:m.b,tag:m.tag,id:m.id});
    await Promise.all(Array.from({length:12},async()=>{while(i<l.length){const d=l[i++];try{const r=await cere(d.endpoint,{method:'POST',headers:{TTL:'14400',Urgency:m.fel=='importante'?'high':'normal','Content-Encoding':'aes128gcm','Content-Type':'application/octet-stream',Authorization:vapid(new URL(d.endpoint).origin,E.VAPID,C.vapid,'mailto:'+C.contact)},body:cripteaza(text,d.p256dh,d.auth),redirect:'error',signal:AbortSignal.timeout(15e3)});
      if(r.status==404||r.status==410)morti.push(d.endpoint);else r.ok?bune++:rele++}catch{rele++}}}));
    if(morti.length)await rpc('robot_mort',{k:E.ROBOT,e:morti});console.log(`${m.fel}: ${bune} trimise, ${rele} nereușite, ${morti.length} dispozitive dispărute`)}}
if(import.meta.url==pathToFileURL(process.argv[1]??'').href){
  if(process.argv[2]=='alege'){const st=fs.existsSync('anunturi.json')?R('anunturi.json'):null,{stare,out}=alege(R('stiri.json'),st);fs.writeFileSync('anunturi.json',JSON.stringify(stare));fs.writeFileSync('de_trimis.json',JSON.stringify(out));console.log('De trimis:',out.map(o=>o.fel+': '+o.t))}
  else{const window={};new Function('window',fs.readFileSync(process.argv[3],'utf8'))(window);const C=window.CONT_CFG,l=R('de_trimis.json');
    if(!C.anunturi||!process.env.ROBOT||!process.env.VAPID)console.log('Notificările nu sunt pornite încă.');else await trimite(l,C,process.env)}}
