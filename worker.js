/* fil de calcul de l'IA Expert */
const v=self.location.search;importScripts('engine.js'+v,'bot.js'+v);
onmessage=e=>{const{id,view,i,jobs}=e.data;postMessage({id,r:jobs.map(j=>simulate(view,i,j.o,j.m,j.seed))})};
