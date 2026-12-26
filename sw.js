// Primește notificările. Nu păstrează pagini și nu urmărește nimic.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch{}e.waitUntil(self.registration.showNotification(d.t||'Statul, pe înțeles',{body:d.b||'Sunt știri noi pe site.',icon:'foto/icon-192.png',badge:'foto/insigna.png',tag:d.tag||'stiri',data:{id:d.id||''}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();if(e.notification.tag=='proba')return;const id=String(e.notification.data?.id??'');
  e.waitUntil(self.clients.openWindow(self.registration.scope+(/^[0-9a-f]{10}$/.test(id)?'?st='+id:'')+'#stiri'))});
