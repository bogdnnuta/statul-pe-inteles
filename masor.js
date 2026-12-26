// Numărătoarea vizitelor. Nu pune cookie-uri, nu scrie nimic în browser și nu trimite cine ești: doar „încă o vizită”, „încă o deschidere a paginii X”.
// În Supabase se adună numere pe oră (supabase-vizite.sql). Nu numără când browserul cere să nu fie urmărit și nici pe administrator.
{
const G=window.CONT_CFG??{},n=navigator,local=/^(localhost|127\.|\[::1\])/.test(location.hostname);
let eu=false;try{eu=localStorage.getItem('nu-numara')=='1'}catch{}
const on=!!(G.masor&&G.url&&G.cheie&&!window.claude&&!local&&!eu&&!n.webdriver&&n.doNotTrack!='1'&&!n.globalPrivacyControl);
let Q=[],t=0,vazut=0,de=document.hidden?0:performance.now();
const pleaca=()=>{clearTimeout(t);t=0;if(!Q.length)return;const l=Q.splice(0,12);fetch(G.url+'/rest/v1/rpc/numara',{method:'POST',keepalive:true,headers:{apikey:G.cheie,'Content-Type':'application/json'},body:JSON.stringify({l})}).catch(()=>{});if(Q.length)pleaca()};
window.MASOR=(fel,cheie)=>{if(!on)return;Q.push([fel,String(cheie).toLowerCase().slice(0,60)]);t||=setTimeout(pleaca,2500)};
if(on){
  let r='direct';try{const h=document.referrer&&new URL(document.referrer).hostname.replace(/^(www|m|l|lm|ro-ro|out)\./,'');if(h&&h!=location.hostname)r=h}catch{}
  MASOR('vizita','site');MASOR('sursa',r);MASOR('aparat',matchMedia('(max-width:700px)').matches?'telefon':matchMedia('(pointer:coarse)').matches?'tableta':'calculator');
  let ult='';const p=id=>{if(id&&id!=ult){ult=id;MASOR('pagina',id)}};addEventListener('pagina',e=>p(e.detail));p(window.STAT?.pagina);
  // Cât a stat, doar pe trepte. Se trimite o singură dată, când pagina se ascunde
  let gata=false;document.addEventListener('visibilitychange',()=>{if(document.hidden){if(de)vazut+=performance.now()-de;de=0;if(!gata){gata=true;const s=vazut/1e3;MASOR('durata',s<10?'sub-10s':s<60?'sub-1min':s<300?'1-5min':'peste-5min')}pleaca()}else de=performance.now()});
  document.addEventListener('click',e=>{const b=e.target.closest?.('#codg,.da2');if(!b)return;if(b.id=='codg')MASOR('apas','intrare-google');else if(b.closest('#codm'))MASOR('apas','intrare-email')});
}
}
