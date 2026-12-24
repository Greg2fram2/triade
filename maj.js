/* Onglet resté ouvert pendant une mise à jour : la page se recharge toute seule, jamais en pleine partie.
   Sans ça, de vieilles coordonnées pourraient découper les nouvelles images de travers. */
{let last=0;
window.majJeu=async(force)=>{const t=Date.now();if(!force&&t-last<60000||window.jeuOccupe&&jeuOccupe())return;last=t;
  try{const r=await fetch(location.pathname,{cache:'no-store'});if(!r.ok)return;const L=s=>(s.match(/<script src="[^"]+"/g)||[]).join(),a=L(await r.text()),b=[...document.querySelectorAll('script[src]')].map(e=>'<script src="'+e.getAttribute('src')+'"').join();
    if(!a||!force&&a===b||window.jeuOccupe&&jeuOccupe())return;if(t-(+sessionStorage.majJeu||0)<60000)return;sessionStorage.majJeu=t;location.reload()}catch(e){}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)majJeu()});addEventListener('focus',()=>majJeu());setInterval(()=>{if(!document.hidden)majJeu()},300000);setTimeout(()=>majJeu(),4000)}
