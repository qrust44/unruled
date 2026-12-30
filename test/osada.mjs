// Osada, která roste, příběh Osmá loď od začátku do konce, směna u stánku a jejich opravy po poškození.  node test/osada.mjs [krajina] [semínko 0–1]
import * as S from '../js/sim.js';import * as Pt from '../js/pout.js';import * as Os from '../js/osada.js';import * as J from '../js/jinam.js';
let zle=0;const ok=(v,c)=>{if(!v){zle++;console.log('CHYBA',c)}};
for(const typ of (process.argv[2]||'udoli,ostrov,vysocina,les').split(','))for(const sd of [3,71].slice(...(process.argv[3]?[+process.argv[3],+process.argv[3]+1]:[0]))){const s=S.novy(sd,{jm:'A',nes:'sekera',n:224,typ}),j=S.ja(s);for(let i=0;i<1440*6;i++){j.hlad=5;j.zdravi=100;S.krok(s)}ok(s.pout,'začne '+typ);j.ma.zelezo=5;j.ma.krystal=5;j.ma.jidlo=20;j.zdravi=100;
for(let g=0;g<20&&!s.pout.kon;g++){const K=Pt.krokC(s),k0=s.pout.krok;const c=K.kde||'';if(K.typ==='kdo'){s.jinde=null;const p=Pt.pametnik(s);ok(p&&Pt.promluvC(s,p.id),'řeč');}
else if(K.typ==='volba'){ok(Pt.rozhodniC(s,sd%3),'volba')}
else{if(c[0]==='p')J.doPodzemi(s,+c[1],0);else if(c[0]==='o')J.naOstrov(s,+c[1]);else s.jinde=null;const M=Pt.mistoC(s);ok(M,'místo '+k0);if(K.noc){ok(!(S.hod(s)>6&&S.hod(s)<19)||!Pt.najdiC(s),'ve dne ne');while(S.hod(s)<22)s.t+=10}j.x=j.px=M.x;j.z=j.pz=M.z;const w=J.Wj(s);if(!M.dej)ok(w.dal[Math.floor(M.z)*w.n+Math.floor(M.x)]>=0,'dostupné '+k0);ok(Pt.najdiC(s),'krok '+k0)}if(s.pout.krok===k0&&!s.pout.kon)break}
s.jinde=null;ok(s.pout.kon,'konec '+typ);
s.rpg.hot=5;for(let i=0;i<12;i++)s.ciny['x'+i]=1;for(const p of s.lide)if(p!==j){const v=S.vz(p,j.id);p.vzt[j.id]={n:60,zn:60}}for(let i=0;i<5;i++)s.stavby.push({id:7000+i,k:'studna',x:30+i*4,z:60,hot:1,ry:0,kdo:j.id});
for(let i=0;i<1440*12;i++){{const q=S.ja(s);if(q){q.x=q.px=s.ohen.x+2;q.z=q.pz=s.ohen.z+3;q.zdravi=100;q.hlad=5;q.sila=90;q.teplo=100}}S.krok(s)}const n=(k)=>s.stavby.filter(b=>b.k===k&&b.os).length;console.log(typ,sd,'st',s.osd.st,'lampy',n('lampa'),'cesta',n('cesta'),'stánek',n('stanek'),'lavice',n('lavice'),'záhon',n('zahon'),'lidí',s.lide.length,s.pout.kon,s.lide.filter(p=>['Wren','Corin'].includes(p.jm)).length);ok(s.osd.st===6,'stupeň');
const N=S.nacti(JSON.stringify(s));ok(N&&N.osd.st===6&&N.pout.kon,'uložení');const q=Os.nabidka(s);for(const k of S.VECI)S.ja(s).ma[k]=30;ok(q.length===4&&Os.smenS(s,q[0])&&!Os.smenS(s,q[0]),'směna');
for(const z of [5,'x',[],{krok:99},{krok:3,kon:'x'},{krok:-1}]){const o=JSON.parse(JSON.stringify(s));o.pout=z;o.osd=z;const m=S.nacti(JSON.stringify(o));ok(m,'poškozené');for(let i=0;i<1500;i++)S.krok(m)}}
console.log(zle?'ZLE':'ok');
process.exit(zle?1:0);
