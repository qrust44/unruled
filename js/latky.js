// Světlo a látky světa: málo tónů, velké tvary, mlha do dálky a nízké teplé slunce. Mlha, neobjevený kraj i ohně se počítají přímo v každé látce.
import * as T from './three.js';
import { TEX, TEXL } from './modely.js';
T.ColorManagement.enabled = false;
export const B = (c) => new T.Color(c);
/** Druhy krajiny v pořadí, v jakém leží ve dvou obrázcích s podíly (plaz, mokrad, prameny, louka | brizy, vres, lava, hory). */
export const VRSTVY = [['plaz', '#aa9a74'], ['mokrad', '#4b6048'], ['prameny', '#98714c'], ['louka', '#69743f'], ['brizy', '#56683f'], ['vres', '#80607a'], ['lava', '#3f3f46'], ['hory', '#858780']];
const u = (value) => ({ value });
/** Vrstvený šum spočítaný jednou do obrázku (opakuje se po 32 jednotkách): látky ho jen čtou, místo aby ho počítaly pro každý bod. */
let sumO = null; function sumT() { if (sumO) return sumO; const N = 512, P = 32, d = new Uint8Array(N * N * 4), h = (x, y, k) => { const v = Math.sin(x * 127.1 + y * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); }, mr = [32, 64, 128, 256].map((n, k) => Float32Array.from({ length: n * n }, (_, i) => h(i % n, Math.floor(i / n), k))), va = [.5, .27, .15, .08];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let s = 0; for (let k = 0; k < 4; k++) { const n = P << k, X = x / N * n, Y = y / N * n, a = Math.floor(X), b = Math.floor(Y); let f = X - a, g = Y - b; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const m = mr[k], a1 = (a + 1) % n, b1 = (b + 1) % n; s += va[k] * ((m[b * n + a] * (1 - f) + m[b * n + a1] * f) * (1 - g) + (m[b1 * n + a] * (1 - f) + m[b1 * n + a1] * f) * g); } const i = (y * N + x) * 4; d[i] = d[i + 1] = d[i + 2] = Math.round(s * 255); d[i + 3] = 255; }
  sumO = new T.DataTexture(d, N, N, T.RGBAFormat, T.UnsignedByteType); sumO.wrapS = sumO.wrapT = 1000; sumO.magFilter = T.LinearFilter; sumO.minFilter = T.LinearMipmapLinearFilter; sumO.generateMipmaps = true; sumO.needsUpdate = true; return sumO; }
/** Nová sada hodnot pro shadery; svět má svou a podobizny také. */
export const uniformy = () => ({ uCas: u(0), uVitr: u(.5), uSnih: u(0), uPodzim: u(0), uHolo: u(0), uStin: u(B('#66726f')), uSl: u(B('#ffd6a8')), uSila: u(1), uSun: u(new T.Vector3(.4, .5, .6).normalize()), uNebe: u(B('#8b9a94')), uObz: u(B('#f0c8a0')), uMlha: u(B('#d0b090')), uHust: u(.009), uOdst: u(12), uJed: u(B('#9a9384')), uSkala: u(B('#5b5e59')), uObj: u(null), uOhne: u(Array.from({ length: 10 }, () => new T.Vector4(0, 0, 0, 0))), uOkna: u(0), uMokro: u(0), uVse: u(0), uN: u(160), uK1: u(null), uK2: u(null), uSlap: u(null), uCol: u(VRSTVY.map((v) => B(v[1]))), uStart: u(new T.Vector2()), uPok: u(new T.Vector4(0, 0, 1, 0)), uPok2: u(new T.Vector4(0, 0, 0, 0)), uHrac: u(new T.Vector4(0, -99, 0, 0)), uSken: u(new T.Vector4(0, 0, -1, 0)), uSnMez: u(24), uRez: u(0), uKlip: u(-999), uKosti: u(null), uStred: u(new T.Vector4(0, 0, 0, 60)), uPodz: u(0), uTon: u(1), uZr: u(null), uZm: u(new T.Matrix4()), uZrJ: u(0), uNoc: u(0), uPosun: u(new T.Vector2()), uSum: u(sumT()), uTex: TEX, uTexL: TEXL });
const SUMY = `float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float sm(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
uniform sampler2D uSum;
float fb(vec2 p){return texture2D(uSum,p/32.).r;}`;
const SPOL = `uniform float uCas,uSnih,uPodzim,uHolo,uOkna,uMokro,uVse,uN,uHust,uOdst,uSila,uKlip,uPodz,uTon,uNoc;uniform vec3 uStin,uSl,uSun,uNebe,uObz,uMlha,uJed;uniform vec4 uOhne[10],uPok,uPok2,uSken,uHrac;uniform sampler2D uObj;
${SUMY}
/* vlna skeneru: prstenec, který se rozbíhá, a za ním jemná síť v barvě b */
vec3 skener(vec3 c,vec3 P,vec3 b){if(uSken.w<=0.)return c;float d=distance(P.xz,uSken.xy);if(d>uSken.z+.5)return c;float pr=smoothstep(3.2,0.,uSken.z-d)*smoothstep(-.4,.1,uSken.z-d);vec2 g=abs(fract(P.xz*.5)-.5)*2.;float px=max(fwidth(P.x),fwidth(P.z));float s=max(smoothstep(.06+px,.01,1.-g.x),smoothstep(.06+px,.01,1.-g.y));return mix(c,b,(pr*.75+s*.5+.16)*uSken.w);}
/* pokoj: jak daleko od jeho stěn bod leží (záporné uvnitř); co je venku, ztmavne */
float mimo(vec3 P){vec2 q=P.xz-uPok.xy;vec2 l=vec2(q.x*uPok.z-q.y*uPok.w,q.x*uPok.w+q.y*uPok.z);return max(abs(l.x)-uPok2.x,abs(l.y)-uPok2.y);}
float videt(vec3 P){if(uVse>.5||(uPok2.z>0.&&mimo(P)<.3))return 1.;vec2 q=P.xz;vec2 m=vec2(sm(q*.09),sm(q*.09+31.))*10.-5.;return smoothstep(.06,.94,texture2D(uObj,(q+m*.5)/uN).r);}
float rimK=1.;vec3 svetlo(vec3 D,vec3 n,float li,vec3 P){vec3 X=normalize(cameraPosition-P);float hem=.5+.5*n.y;vec3 c=D*uStin*(.76+.50*hem)+D*uSl*li*uSila;float rim=pow(1.-max(0.,dot(n,X)),3.)*(dot(-X,uSun)*.5+.5);c+=uSl*rim*.11*rimK*uSila*(1.-uPodz);
for(int i=0;i<10;i++){vec4 o=uOhne[i];if(o.w<=0.)break;vec3 q=o.xyz-P;float d=length(q);if(d>o.w)continue;float f=1.-d/o.w;c+=D*vec3(1.,.62,.32)*f*f*2.3*(.4+.6*max(0.,dot(n,q/max(d,.01))))*(.95+.05*sin(uCas*11.+float(i)*2.));}return c;}
/* mlha: houstne s dálkou, dole je hustší než nahoře a proti slunci svítí. Neobjevený kraj je celý v mlze a prosvítají jen siluety. */
vec3 mlz(vec3 c,vec3 P){vec3 r=P-cameraPosition;float L=length(r);vec3 d=r/L;float z=max(0.,L-uOdst),h=exp(-max(0.,P.y)*.03);vec3 f=mix(uMlha,uObz,.3)+uSl*pow(max(0.,dot(d,uSun)),5.)*.16*(1.-uPodz);
float a=1.-exp(-z*uHust*(.35+.65*h));float pri=sm(P.xz*.045+vec2(uCas*.03,uCas*.011))*exp(-max(0.,P.y)*.30);a=1.-(1.-a)*(1.-pri*.16*smoothstep(12.,50.,L)*(1.-uPodz)*(1.-uPok2.z));
c=mix(c,f,a);float v=videt(P);if(v<1.){float t=fb(P.xz*.05+vec2(uCas*.02,-uCas*.013));vec3 j=mix(uJed,f,.35+.4*smoothstep(20.,140.,L))*(.86+.28*t);c=mix(c,j,(1.-v)*mix(.90,.965,smoothstep(.3,.7,t)));}if(uPok2.z>0.)c=mix(c,c*.10+vec3(.006,.008,.009),smoothstep(.13,.19,mimo(P))*uPok2.z);return c;}`;
const ZAKL = `attribute float l;attribute vec3 t;varying float vL;varying vec3 vP,vNw,vO,vT;uniform float uCas,uVitr,uSnih;uniform vec4 uStred;
#ifdef KOSTI
attribute vec4 b;uniform highp sampler2D uKosti;mat4 kst(float k){int i=int(k+.5)*3,r=int(b.y+.5);vec4 a=texelFetch(uKosti,ivec2(i,r),0),c=texelFetch(uKosti,ivec2(i+1,r),0),d=texelFetch(uKosti,ivec2(i+2,r),0);return mat4(vec4(a.x,c.x,d.x,0.),vec4(a.y,c.y,d.y,0.),vec4(a.z,c.z,d.z,0.),vec4(a.w,c.w,d.w,1.));}mat4 kost(){mat4 a=kst(b.x);return b.w<.004?a:a*(1.-b.w)+kst(b.z)*b.w;}
#endif
#ifdef ZVER
attribute vec4 b,e;attribute vec4 iA;vec3 otX(vec3 p,float a){float s=sin(a),c=cos(a);return vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c);}vec3 otY(vec3 p,float a){float s=sin(a),c=cos(a);return vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s);}vec3 otZ(vec3 p,float a){float s=sin(a),c=cos(a);return vec3(p.x*c-p.y*s,p.x*s+p.y*c,p.z);}
/* b: druh dílu (1 přední noha, 2 zadní, 3 krk a hlava, 4 ocas, 5 křídlo), jak moc patří ke kloubu 1 a 2, fáze; e: výška a místo obou kloubů. n = 0 pro normály. */
vec3 zver(vec3 p,float n){float f=iA.x+b.w;vec3 q1=vec3(0.,e.x,e.y)*n,q2=vec3(0.,e.z,e.w)*n;
if(b.x>4.5){float s=b.w;q1=vec3(s*.03,.04,0.)*n;p=otZ(p-q1,sin(iA.x)*iA.y*s*b.y)+q1;}
else if(b.x>3.5){p=otX(p-q1,-iA.y*.5*b.y);p=otY(p,sin(uCas*(1.6+iA.y*5.)+iA.x*.0)*(.16+iA.y*.3)*b.y)+q1;}
else if(b.x>2.5){p=otX(p-q2,-iA.z*.35*b.z)+q2;p=otX(p-q1,(iA.z+sin(iA.x*2.)*iA.y*.10)*b.y)+q1;}
else if(b.x>.5){float zad=step(1.5,b.x),zv=max(0.,-cos(f));p=otX(p-q2,(zad>.5?-.9:1.75)*zv*iA.y*b.z)+q2;p=otX(p-q1,(sin(f)*(zad>.5?.95:.85)+(zad>.5?.30:-.35)*zv)*iA.y*b.y)+q1;}
if(n>.5&&iA.w==0.)p.y+=abs(sin(iA.x))*iA.y*.035;return iA.w==0.?p:otZ(p,iA.w);}
#endif`;
const NORM = `#include <beginnormal_vertex>
#ifdef KOSTI
mat4 kM=kost();objectNormal=mat3(kM)*objectNormal;
#endif
#ifdef ZVER
objectNormal=zver(objectNormal,0.);
#endif`;
const POS = `#include <begin_vertex>
vL=l;vO=position;vT=t;
#ifdef KOSTI
transformed=(kost()*vec4(transformed,1.)).xyz;if(l>4.5&&l<5.5)transformed+=vec3(sin(uCas*3.1+position.y*4.+position.x*3.),0.,cos(uCas*2.6+position.y*5.))*uVitr*.012*max(0.,(1.3-position.y)*2.);
#endif
#ifdef ZVER
transformed=zver(transformed,1.);
#endif
#ifdef USE_INSTANCING
vec3 iS=instanceMatrix[3].xyz;
#else
vec3 iS=modelMatrix[3].xyz;
#endif
#ifndef KOSTI
if(l>4.5&&l<5.5)transformed.z+=sin(uCas*4.+position.x*5.+position.y*3.)*uVitr*.06;
if((l>.5&&l<1.5)||(l>5.5&&l<6.5))transformed.xz+=vec2(sin(uCas*1.1+iS.x*.3+position.y*.6),cos(uCas*.9+iS.z*.3+position.y*.5))*uVitr*.018*max(0.,position.y-.6)*.55;
if(l>6.5&&l<7.5){float o=position.y*position.y;transformed.x+=o*(sin(uCas*1.7+iS.x*.35+iS.z*.2)*.24+sin(uCas*3.9+iS.z)*.07)*uVitr;transformed*=(1.-smoothstep(uStred.w*.72,uStred.w,distance(iS.xz,uStred.xz)))*(1.-uSnih*.55);}
#endif`;
const PROJ = `#include <project_vertex>
{vec4 wp=vec4(transformed,1.);vec3 wn=objectNormal;
#ifdef USE_INSTANCING
wp=instanceMatrix*wp;wn=mat3(instanceMatrix)*wn;
#endif
vP=(modelMatrix*wp).xyz;vNw=normalize(mat3(modelMatrix)*wn);}`;
const vert = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + ZAKL).replace('#include <beginnormal_vertex>', NORM).replace('#include <begin_vertex>', POS).replace('#include <project_vertex>', PROJ); };
const VON = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <tonemapping_fragment>', '').replace('#include <colorspace_fragment>', ''); };
/** Látka věcí, lidí, zvířat a rostlin. kosti: lidé, zver: zvířata, pruhled: před hráčem zprůhlední, vnitrek: zařízení pokoje, cista: bez světla (kroužek pod hráčem). */
export function latka(U, { dvoji = 0, kosti = 0, zver = 0, pruhled = 0, vnitrek = 0, cista = 0, foto = 0 } = {}) {
  const m = new T.MeshLambertMaterial({ vertexColors: true, side: dvoji ? T.DoubleSide : T.FrontSide }); m.defines = {}; if (kosti) m.defines.KOSTI = 1; if (zver) m.defines.ZVER = 1;
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U); vert(s); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vL;varying vec3 vP,vNw,vO,vT;uniform highp sampler2DArray ' + (kosti ? 'uTexL' : 'uTex') + ';' + SPOL).replace('#include <opaque_fragment>', `
if(vP.y<uKlip)discard;${pruhled ? `if(uHrac.w>.5){vec3 s=uHrac.xyz-cameraPosition;float LL=length(s);s/=LL;vec3 b=vP-cameraPosition;float k=dot(b,s);if(k<LL-.9${pruhled > 1 ? '||length(b)<LL*.8' : ''}){float z=smoothstep(${pruhled > 1 ? '1.25,1.6' : '.7,2.1'},length(b-s*k)*(LL/max(k,1.))*.8);${pruhled > 1 ? 'z=min(z,smoothstep(.66,.70,length(b)/LL));' : 'if(LL<34.&&vNw.y>-2.)z=min(z,smoothstep(.76,.84,length(b)/LL));'}if(z<.99&&z<.01+.99*fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584)))))discard;}}` : ''}
vec3 n=normalize(vNw);if(!gl_FrontFacing&&(vL<.5||(vL>1.5&&vL<5.5)))n=-n;vec3 A=diffuseColor.rgb;float li=reflectedLight.directDiffuse.g/max(A.g,.004);bool tx=vT.z>.5;${kosti ? 'if(tx){vec4 q=texture(uTexL,vec3(vT.xy,floor(vT.z-.5)));A*=q.rgb;}' : 'if(tx){vec4 q=texture(uTex,vec3(vT.xy,floor(vT.z-.5)));if(q.a<.42)discard;A*=q.rgb*1.35;}'}bool list=vL>.5&&vL<1.5,jeh=vL>5.5&&vL<6.5,tr=vL>6.5;
if(list){A=mix(A,mix(vec3(.62,.36,.13),vec3(.55,.24,.12),h21(floor(vO.xz*2.3)))*(.55+dot(A,vec3(1.))*.62),uPodzim*.85);}
if(tr)A=mix(A,vec3(.50,.40,.24)*(.5+dot(A,vec3(.5))),clamp(uPodzim*.75+uHolo*.7,0.,.85)*step(A.b,A.g));
${foto ? 'A=mix(vec3(dot(A,vec3(.3,.59,.11))),A,.86);' : `float lu=dot(A,vec3(.3,.59,.11));A=mix(vec3(lu),A,${kosti ? '.96' : '.92'})*uTon;`}
{float vl=sm(vec2((vO.x+vO.z)*13.,vO.y*2.1))*.6+sm(vec2((vO.x-vO.z)*31.,vO.y*5.))*.4;float sk=smoothstep(.25,.6,abs(n.y));A*=(tx||list||tr||jeh||${kosti || zver ? 'true' : 'false'})?1.:mix(.84+.30*vl,.86+.28*fb(vO.xz*3.),sk);}
${vnitrek || kosti || zver ? '' : `if((vL<1.5||vL>4.5)&&uSnih>.02){float q=smoothstep(.98-uSnih*.98,1.06-uSnih*.98,clamp(smoothstep(.15,.62,n.y+(sm(vP.xz*1.7)-.5)*.3),0.,1.)*.999);A=mix(A,vec3(.58,.62,.66),q*(jeh||list?.75:1.));}`}
if(list||tr||jeh)li=min(1.05,li+max(0.,dot(normalize(vP-cameraPosition),uSun))*.22*step(.03,li));
vec3 c=svetlo(A,n,li,vP);${kosti ? 'c+=A*(uStin*.34+uSl*uSila*.10);' : zver ? 'c+=A*uStin*.14;' : ''}c*=1.-uMokro*.10;
if(uPok2.z>0.&&mimo(vP)<.3&&vP.y>uPok2.w-.3){vec3 k=A*vec3(1.,.86,.70)*(.30+.24*max(0.,n.y)+.12*max(0.,n.x*.5+n.z*.7)+.08*max(0.,-n.x));vec3 z=c-svetlo(A,n,li,vP);vec3 o=vec3(0.);for(int i=0;i<4;i++){vec4 e=uOhne[i];if(e.w<=0.)break;vec3 q=e.xyz-vP;float d=length(q);if(d<e.w){float f=1.-d/e.w;o+=A*vec3(1.,.62,.32)*f*f*1.9*(.4+.6*max(0.,dot(n,q/max(d,.01))));}}c=mix(c,k+o,uPok2.z);}
if(vL>1.5&&vL<2.5)c=mix(c,vec3(1.45,.86,.40)*(.9+.1*sin(uCas*3.+vP.x)),uOkna);if(vL>3.5&&vL<4.5)c=diffuseColor.rgb*mix(1.,1.35,uNoc)*(1.+.05*sin(uCas*7.+vP.y*4.));
${cista ? 'c=diffuseColor.rgb;' : ''}
gl_FragColor=vec4(${foto ? 'c' : 'mlz(c,vP)'},1.);`); VON(s); };
  m.customProgramCacheKey = () => `l${dvoji}${kosti}${zver}${pruhled}${vnitrek}${cista}${foto}`; return m; }
/** Stejný tvar pro mapu stínů: kosti a nohy zvířat se musí hýbat i ve stínu. */
export function stinova(U, { kosti = 0, zver = 0 } = {}) { const m = new T.MeshDepthMaterial(); m.side = T.DoubleSide; m.defines = {}; if (kosti) m.defines.KOSTI = 1; if (zver) m.defines.ZVER = 1; m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + ZAKL).replace('#include <begin_vertex>', POS); if (!kosti && !zver) s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vT;uniform highp sampler2DArray uTex;').replace('#include <map_fragment>', 'if(vT.z>.5&&texture(uTex,vec3(vT.xy,floor(vT.z-.5))).a<.42)discard;'); }; m.customProgramCacheKey = () => `s${kosti}${zver}`; return m; }
/** Krajina: měkké přechody druhů země, skála ve svazích, písek u vody, sníh nahoře a vyšlapané cesty. */
export function zemMat(U) { const m = new T.MeshLambertMaterial({ color: '#ffffff' }); m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP,vNw;').replace('#include <project_vertex>', '#include <project_vertex>\nvP=(modelMatrix*vec4(transformed,1.)).xyz;vNw=normalize(mat3(modelMatrix)*objectNormal);');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP,vNw;uniform sampler2D uK1,uK2,uSlap;uniform highp sampler2DArray uTex;uniform float uSnMez,uRez;uniform vec3 uCol[8],uSkala;uniform vec2 uStart;' + SPOL).replace('#include <opaque_fragment>', `
if(vP.y<uKlip)discard;if(uPok2.z>0.&&mimo(vP)<.25)discard;float rezU=0.;if(uRez>.5&&uHrac.w>.5&&vP.y>uHrac.y+.1){vec3 k=uHrac.xyz-cameraPosition,o=vP-cameraPosition;float L=length(k),t=dot(o,k)/L,r=length(o-k/L*t)-3.1*(.4+.6*t/L)-(sm(vP.xy*1.3+vP.z)-.5)*.6;if(t<L-.9){if(r<0.)discard;rezU=smoothstep(.45,.0,r);}}
vec3 n=normalize(vNw);float li=reflectedLight.directDiffuse.g;vec2 q=vP.xz;float px=max(fwidth(vP.x),fwidth(vP.z)),bl=smoothstep(.35,.05,px);vec2 p=(q+vec2(sm(q*.35),sm(q*.35+31.))*5.-2.5+vec2(sm(q*1.4+7.),sm(q*1.4+53.))*1.2-.6)/uN;
vec4 a1=texture2D(uK1,p),a2=texture2D(uK2,p);float w[8];w[0]=a1.r;w[1]=a1.g;w[2]=a1.b;w[3]=a1.a;w[4]=a2.r;w[5]=a2.g;w[6]=a2.b;w[7]=a2.a;vec3 D=vec3(0.);float W=0.,tra=0.;for(int i=0;i<8;i++){float v=w[i]*w[i];D+=uCol[i]*v;W+=v;if(i==1||i==3||i==4||i==5)tra+=v;}D/=max(W,.001);tra/=max(W,.001);float ska=(w[6]*w[6]+w[7]*w[7])/max(W,.001);
float n1=fb(q*.16+11.),n2=fb(q*.9+3.),n3=mix(.5,fb(q*5.),bl);D*=.74+.30*n1+.26*n2;D=mix(D,D*vec3(1.16,.98,.72),smoothstep(.45,.75,fb(q*.07+60.))*.55*tra);D*=mix(1.,.72+.56*n3,.7);
D=mix(D,mix(vec3(.50,.40,.24),vec3(.44,.27,.17),smoothstep(.4,.6,n1))*(.62+.6*n2),uPodzim*tra*.62);D=mix(D,vec3(.42,.36,.26)*(.7+.5*n2),uHolo*tra*.6);
float sk=smoothstep(.84,.66,n.y+(fb(q*.35)-.5)*.24);vec3 gx=dFdx(vP)*.17,gy=dFdy(vP)*.17;if(sk>.02||ska>.06){vec3 bv=max(pow(abs(n),vec3(4.))-.06,0.);bv/=bv.x+bv.y+bv.z+.0001;vec3 rt=vec3(1.),z=vP*.17;float rd=smoothstep(95.,65.,distance(cameraPosition,vP));if(rd>0.){rt=vec3(0.);if(bv.x>0.)rt+=textureGrad(uTex,vec3(z.zy,14.),gx.zy,gy.zy).rgb*bv.x;if(bv.y>0.)rt+=textureGrad(uTex,vec3(z.xz,14.),gx.xz,gy.xz).rgb*bv.y;if(bv.z>0.)rt+=textureGrad(uTex,vec3(z.xy,14.),gx.xy,gy.xy).rgb*bv.z;rt=mix(vec3(1.),rt/max(textureLod(uTex,vec3(0.,0.,14.),9.).rgb,.05),rd);}float rl=dot(rt,vec3(.333));D=mix(D,D*(.50+.52*rl),ska*(1.-sk)*.9);if(sk>.02){float vv=fb(vec2(vP.x*.10+vP.z*.13,vP.y*.8));vec3 R=uSkala*(.60+.62*vv)*mix(vec3(rl),rt,.35)*mix(1.,.72+.5*fb(vec2((vP.x+vP.z)*.4,vP.y*4.)),.6);D=mix(D,R,sk);}}
D=mix(D,vec3(.52,.47,.37)*(.72+.5*n2),smoothstep(.62,.18,vP.y+(n1-.5)*.7)*(1.-sk));D=mix(D,D*vec3(.60,.62,.60),smoothstep(.16,-.10,vP.y+(n1-.5)*.2));
{float ds=distance(q,uStart),sl=texture2D(uSlap,(q+vec2(sm(q*.9),sm(q*.9+17.))*.9-.45)/uN).r;float c=max(smoothstep(6.4,2.6,ds+(n1-.5)*5.),smoothstep(.12,.62,sl+(n2-.5)*.4));D=mix(D,vec3(.46,.39,.29)*(.68+.55*n2),c*.85*(1.-sk));}
float sn=smoothstep(-2.,3.,vP.y-uSnMez+(n1-.5)*11.)*smoothstep(.40,.60,n.y+(n2-.5)*.30+clamp((vP.y-uSnMez)*.012,0.,.22));if(uSnih>.02)sn=max(sn,smoothstep(0.,.5,uSnih*1.7-.75+(n1-.5)*1.3+(n2-.5)*.7+(n.y-.86)*1.2-smoothstep(.55,.1,vP.y)*.9));D=mix(D,vec3(.56,.605,.645)*(.80+.18*n1+.22*n2),sn);
rimK=.12;vec3 c=svetlo(D,n,li,vP);c*=1.-uMokro*.13;c=skener(c,vP,n.y>.8?vec3(.62,.92,.78):n.y>.62?vec3(.95,.78,.36):vec3(.92,.36,.34));c=mix(c,c*.55+vec3(.012,.013,.014),rezU);gl_FragColor=vec4(mlz(c,vP),1.);`); VON(s); }; m.customProgramCacheKey = () => 'zem'; return m; }
/** Voda: tmavá hladina, ve které se odráží obloha i břeh; u kraje mělčina a tichý lem. */
export const vodaMat = (U) => new T.ShaderMaterial({ uniforms: { ...U }, vertexShader: 'attribute float hl;varying vec3 vP;varying float vHl;void main(){vP=(modelMatrix*vec4(position,1.)).xyz;vHl=hl;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}', fragmentShader: `varying vec3 vP;varying float vHl;uniform vec2 uPosun;uniform sampler2D uZr;uniform mat4 uZm;uniform float uZrJ;
${SPOL}
void main(){float d=-vHl;vec2 q=vP.xz+uPosun;vec3 X=normalize(cameraPosition-vP);float dist=distance(cameraPosition,vP),px=max(fwidth(q.x),fwidth(q.y)),dal=smoothstep(.6,.08,px);
vec2 w1=vec2(q.x*.65+uCas*.22,q.y*1.7-uCas*.30);float r1=sm(w1)-.5,r2=sm(w1*2.6+vec2(uCas*.3,-uCas*.5)+9.)-.5,r3=sm(q*vec2(5.,9.)+vec2(uCas*.7,-uCas*1.1))-.5;vec3 n=normalize(vec3((r1*.10+r2*.07+r3*.05)*dal,1.,(r1*.16+r2*.12+r3*.08)*dal));
float h=d+(sm(q*.5+3.)-.5)*.3;vec3 A=mix(vec3(.36,.34,.26),vec3(.20,.26,.25),smoothstep(.05,.7,h));A=mix(A,vec3(.085,.13,.14),smoothstep(.6,2.4,h));vec3 c=svetlo(A,vec3(0.,1.,0.),.75,vP);
float F=pow(1.-clamp(dot(n,X),0.,1.),3.);vec3 ref=normalize(reflect(-X,n));vec3 zc=mix(uObz,uNebe,smoothstep(0.,.45,ref.y));if(uZrJ>.5){vec4 zp=uZm*vec4(vP,1.);vec2 zu=zp.xy/zp.w*.5+.5+n.xz*vec2(.12,.26)*(1.+4./(4.+dist));zc=texture2D(uZr,clamp(zu,.002,.998)).rgb;}
c=mix(c,zc,clamp(F*.95+.20,0.,.92)*smoothstep(-.02,.30,d)*(1.-uPodz*.4));c+=uSl*pow(max(0.,dot(ref,uSun)),120.)*.8*uSila*(1.-uPodz);
float vl=.07+.11*(.5+.5*sin(uCas*.55+sm(q*.16)*7.)),sh=(sm(q*1.5+uCas*.05)-.5)*.16+(sm(q*4.6)-.5)*.07;c=mix(c,mix(uObz,vec3(.85),.4)*(uStin+uSl*uSila*.6),max(smoothstep(.05+px*.3,0.,abs(d+sh-vl))*.45,smoothstep(.05,.01,d+sh*.4)*.35));
if(uSnih>.6)c=mix(c,svetlo(vec3(.62,.69,.72)*(.9+.14*fb(q*1.2)),vec3(0.,1.,0.),.8,vP),smoothstep(.6,.85,uSnih)*smoothstep(1.4,1.25,d+sm(q*.8)*.5)*step(q.y,uN*.72));
c=skener(c,vP,d<.35?vec3(.55,.92,.80):d<.8?vec3(.93,.86,.40):d<1.4?vec3(.96,.56,.28):vec3(.93,.28,.30));gl_FragColor=vec4(mlz(c,vP),1.);}` });
/** Vodopád: provazce vody, které padají dolů. u napříč, v v metrech po proudu. */
export const padMat = (U) => new T.ShaderMaterial({ uniforms: { ...U }, side: T.DoubleSide, vertexShader: 'attribute vec2 uu;varying vec3 vP;varying vec2 vU;uniform float uCas;void main(){vU=uu;vec3 p=position;p.z+=sin(uu.y*1.7-uCas*7.+uu.x*9.)*.05;vP=(modelMatrix*vec4(p,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}', fragmentShader: `varying vec3 vP;varying vec2 vU;
${SPOL}
void main(){float okr=min(vU.x,1.-vU.x)+(sm(vec2(vU.y*.9-uCas*1.6,vU.x*3.))-.5)*.16+(sm(vec2(vU.y*9.-uCas*9.,vU.x*30.))-.5)*.05;if(okr<.03)discard;float x=vU.x*4.+(sm(vec2(vU.y*.8-uCas,3.))-.5)*.3;float t=sm(vec2(x*3.,vU.y*.32-uCas*1.3))*.45+sm(vec2(x*8.,vU.y*.7-uCas*2.6))*.33+sm(vec2(x*19.,vU.y*1.3-uCas*4.))*.22;
vec3 D=mix(vec3(.40,.46,.46),vec3(.70,.74,.73),smoothstep(.20,.95,t+.10*sin(vU.x*3.14)));gl_FragColor=vec4(mlz(svetlo(D,vec3(0.,.6,.8),.7,vP),vP),1.);}` });
/** Déšť a sníh: skutečné kapky a vločky v prostoru kolem hráče. */
export const pocasiMat = (U) => new T.ShaderMaterial({ uniforms: { ...U, uKolem: u(new T.Vector3()), uSilaP: u(0), uDruh: u(0) }, transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: `attribute vec4 iS;varying vec2 vU;varying float vA;uniform float uCas,uVitr,uSilaP,uDruh;uniform vec3 uKolem;
void main(){vU=uv*2.-1.;vec3 B=vec3(46.,18.,46.);float r=mix(13.+iS.w*4.,1.1+iS.w*.7,uDruh);vec3 w=vec3(uVitr*mix(1.1,.75,uDruh),-r,.25*uVitr);vec3 p=iS.xyz*B+w*uCas;if(uDruh>.5)p.xz+=vec2(sin(uCas*.9+iS.w*40.),cos(uCas*.7+iS.w*63.))*.45;vec3 o=uKolem-B*vec3(.5,.18,.5);p=o+mod(p-o,B);vec3 V=normalize(cameraPosition-p);vec3 d=uDruh>.5?vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]):normalize(w),R=normalize(cross(d,V));float D=distance(cameraPosition,p);float s=step(fract(iS.w*17.31),uSilaP);
p+=R*position.x*2.*mix(.011+D*.0011,.040+iS.w*.03,uDruh)*s+d*position.y*2.*mix(.55+iS.w*.45,.040+iS.w*.03,uDruh)*s;vA=s*smoothstep(1.5,4.,D)*smoothstep(60.,28.,D);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`, fragmentShader: `varying vec2 vU;varying float vA;uniform float uDruh,uSila;uniform vec3 uSl,uStin,uObz;void main(){float a=uDruh>.5?smoothstep(1.,.45,length(vU))*.85:(1.-abs(vU.x))*smoothstep(1.,.2,abs(vU.y))*.62;if(vA*a<.01)discard;gl_FragColor=vec4(mix(uObz,vec3(.96),mix(.6,.85,uDruh))*(uStin*mix(1.15,1.,uDruh)+uSl*uSila*.7),a*vA);}` });
/** Obdélníky natočené ke kameře pro kouř, plameny a jiskry. iC: jas, krytí, semínko, druh (0 dým, 1 oheň, 2 záře, 3 zrnko). */
export const ohenMat = (U) => new T.ShaderMaterial({ uniforms: { ...U }, transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: `attribute vec4 iP,iC;attribute vec2 iF;varying vec2 vU;varying vec4 vC;varying vec3 vP;
void main(){vU=uv;vC=iC;vec3 R=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),H=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);vec3 up=iC.a>.5&&iC.a<1.5?vec3(0.,1.,0.):H;vec3 p=iP.xyz+R*position.x*iF.x*iP.w+up*(uv.y-iF.y)*iP.w;vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`, fragmentShader: `varying vec2 vU;varying vec4 vC;varying vec3 vP;
${SPOL}
void main(){if(vP.y<uKlip)discard;vec2 p=(vU-.5)*2.;vec3 c;float a;if(vC.a>2.5){a=smoothstep(1.,.75,length(p));c=mlz(vC.rgb*(uStin*.9+uSl*uSila*.7),vP);}else if(vC.a>1.5){float d=length(p);a=smoothstep(1.,.0,d);a*=a;c=vC.rgb*1.3;}else if(vC.a>.5){float y=vU.y,s=vC.b*17.;float x=p.x+(sm(vec2(p.x*1.6+s,y*2.4-uCas*2.6))-.5)*1.15*y;float n=sm(vec2(x*3.2+s,y*2.8-uCas*3.6))*.62+sm(vec2(x*7.+s,y*6.-uCas*6.2))*.38;float sir=.62*pow(max(0.,1.-y),.62)*smoothstep(-.06,.12,y);float f=(1.-abs(x)/max(sir,.02))*.8+(n-.62)*1.5-y*.28;a=smoothstep(.0,.34,f)*.95;c=mix(vec3(.72,.16,.03),vec3(1.25,.55,.12),smoothstep(.05,.45,f));c=mix(c,vec3(1.6,1.2,.66),smoothstep(.5,1.,f)*(1.-y*.7));}
else{float d=length(p),n=fb(vU*2.6+vec2(vC.b*31.,-uCas*.22));a=smoothstep(1.,.05,d+(n-.5)*1.1)*vC.g;c=svetlo(vec3(vC.r*.72),vec3(0.,1.,0.),.5,vP);c=mlz(c,vP);}if(a<.004)discard;gl_FragColor=vec4(c,a);}` });
/** Obloha: přechod od obzoru, nízké slunce, pruhy mlhy, vzdálené hřebeny jako siluety, v noci hvězdy, měsíc a záře. */
export const nebeMat = (U) => new T.ShaderMaterial({ uniforms: { ...U, uMes: u(new T.Vector3(0, 1, 0)), uMrak: u(0), uZare: u(0), uHr: u(.001), uObzT: u(null), uStrN: u(new T.Vector3()), uHorS: u(.3), uBlesk: u(0) }, side: T.DoubleSide, depthWrite: false, vertexShader: 'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);gl_Position.z=gl_Position.w*.99999;}', fragmentShader: `varying vec3 vD;uniform vec3 uSl,uSun,uNebe,uObz,uMlha,uMes,uSkala,uStrN,uStin;uniform float uSnih;uniform float uCas,uNoc,uMrak,uZare,uHr,uHorS,uSila,uPodz,uBlesk,uPodzim;uniform vec4 uPok2;uniform sampler2D uObzT;
${SUMY}
float fm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*sm(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
vec3 hve(vec2 q,float k,float m,float r){vec2 g=q*k,id=floor(g);float h=h21(id+k);if(h>m)return vec3(0.);vec2 o=vec2(h21(id+3.7),h21(id+9.1))*.6+.2;float d=length(fract(g)-o)/k;float w=max(r*(.5+h21(id+5.)*.9),uHr);float j=pow(h21(id+1.3),3.)*.85+.15;float t=.78+.22*sin(uCas*(1.2+h21(id)*2.4)+h*90.);return mix(vec3(.80,.88,1.),vec3(1.,.90,.76),step(.72,h21(id+2.2)))*exp(-d*d/(w*w))*j*t*min(1.,r*r/(uHr*uHr)+.35);}
float hr1(float x,float n,float k){float i=floor(x),f=x-i;return mix(h21(vec2(mod(i,n),k)),h21(vec2(mod(i+1.,n),k)),f);}
/* hřeben jako lomená čára: velké štíty a na nich čím dál menší zuby; dokola navazuje */
float hrb(float x,float n,float k){float v=hr1(x,n,k);v=v*v*1.25;return v*.62+hr1(x*3.,n*3.,k+3.)*.22+hr1(x*7.,n*7.,k+7.)*.10+hr1(x*19.,n*19.,k+11.)*.045+hr1(x*47.,n*47.,k+17.)*.02;}
vec3 hory(vec3 n,vec3 d,vec3 mh){float L=length(d.xz);if(L<.2||uStrN.z<1.)return n;vec2 h=d.xz/L,o=cameraPosition.xz-uStrN.xy;float e=d.y/L;if(e>1.2)return n;vec3 su=vec3(0.);float zb=1.;for(int i=0;i<3;i++){float f=float(i),R=uStrN.z*.72+95.+f*120.+f*f*70.;float b=dot(o,h),t=-b+sqrt(max(b*b-dot(o,o)+R*R,0.));vec2 q=o+h*t;float y=cameraPosition.y+e*t;if(y>150.+f*70.)continue;float ug=atan(q.x,q.y)/6.28319+.5,pe=texture2D(uObzT,vec2(ug,.5)).r;if(pe<.02)continue;float N=26.+f*22.,x=ug*N,k0=f*31.+3.,V=(60.+f*50.)*(1.+uHorS*.35),r=hrb(x,N,k0),H=(r*V-8.)*pe-14.*(1.-pe);float w=max(t*uHr*1.4,.02),k=smoothstep(w,-w,y-H);if(k<=0.)continue;
float dl=max(0.,H-y)/V,s1=x*R*6.28319/N;float z1=sm(vec2(s1*.10,y*.045+f*9.)),z2=sm(vec2(s1*.31+y*.12,y*.17)),dd=.05+dl*.85;float sp=hrb(x+dd,N,k0)-hrb(x-dd,N,k0)+(z1-.5)*.16+(z2-.5)*.07;float osv=smoothstep(-.035,.035,sp*sign(uSun.x*h.y-uSun.z*h.x+.001));vec3 sk=mix(vec3(.20,.245,.30),vec3(.40,.425,.44),osv)*(.82+.36*z2)*(.34+uSila*.66);float sn=smoothstep(.0,.05,.20+uHorS*.12+uSnih*.35-dl+(z1-.5)*.24+(z2-.5)*.10-(1.-r)*.10);sk=mix(sk,mix(uStin*1.05,uSl*.78,osv)*(.42+uSila*.5),sn*.9);float a=.36+f*.15;sk=mix(sk,mh,a);sk=mix(sk,mh,smoothstep(30.+f*14.,-6.,y)*.85);su+=sk*k*zb;zb*=1.-k;if(zb<.01)break;}return su+n*zb;}
void main(){vec3 d=normalize(vD);float e=max(d.y,0.),s=max(dot(d,uSun),0.);if(uPodz>.5){vec3 k=uMlha*.6;if(d.y<-.05){vec2 q=cameraPosition.xz-d.xz/d.y*12.;k=mix(k,vec3(.150,.153,.156)*(.35+1.1*fm(q*.45))*(.8+.4*sm(q*3.)),smoothstep(-.05,-.35,d.y));}gl_FragColor=vec4(k,1.);return;}vec3 n=mix(uObz,uNebe,smoothstep(.0,.34,d.y));float den=1.-uNoc;vec3 mh=mix(uMlha,uObz,.3)+uSl*pow(s,5.)*.16;
n+=uSl*(pow(s,14.)*.30+pow(s,90.)*.22)*uSila*(1.-uMrak*.75);n=mix(n,vec3(1.25,1.12,.90),smoothstep(.9958,.9968,s)*smoothstep(.02,.4,den)*(1.-uMrak*.9));
vec2 q=d.xz/(1.+max(d.y,-.2));if(uNoc>.02){float v=uNoc*uNoc*smoothstep(.02,.3,e)*(1.-uMrak*.8);float pas=dot(d,normalize(vec3(.62,.32,-.72)));float ml=exp(-pas*pas*16.)*fm(q*5.+3.);n+=vec3(.20,.24,.30)*ml*ml*v;n+=(hve(q,70.,.6,.0006)*.8+hve(q+.31,34.,.5,.0009)*1.1+hve(q+.77,13.,.34,.0014)*1.4)*v;float mk=max(dot(d,uMes),0.),md=acos(min(mk,1.));n+=vec3(.44,.52,.60)*(exp(-md*9.)*.18+exp(-md*30.)*.2)*uNoc;float k=smoothstep(.0265,.0245,md);n=mix(n,vec3(.88,.90,.90)*(.84+.22*fm(q*60.)),k*smoothstep(.1,.8,uNoc)*(1.-uMrak*.8));}
if(uZare>.01){float a=atan(d.x,-d.z);vec3 z=vec3(0.);for(int i=0;i<3;i++){float f=float(i);float dr=.30+f*.13+(sm(vec2(a*2.1+f*9.,uCas*.035+f))-.5)*.34;float y=e-dr;float zv=sm(vec2(a*7.+f*5.+uCas*.05,uCas*.08));float sl=.6+.4*sm(vec2(a*60.+uCas*.25,f+uCas*.1));float k=smoothstep(-.025,.02,y)*exp(-max(y,0.)*(5.5+f))*zv*sl;z+=mix(vec3(.16,.80,.52),vec3(.46,.28,.66),smoothstep(.02,.34,y))*k;}n+=z*uZare*.85*smoothstep(3.14,2.5,abs(a));}
if(e>.004){vec2 p=d.xz/(d.y+.2)*.8+vec2(uCas*.005,uCas*.002);float f=fm(p*1.3+(vec2(sm(p*1.7+4.),sm(p*1.7+19.))-.5)*.75),g=mix(.52,.22,uMrak),h=smoothstep(g,g+.30,f)*smoothstep(.004,.14,e);vec3 sv=mix(mh*1.05,uObz,.4)*mix(1.,.8,uMrak);n=mix(n,sv,h*mix(.55,.72,uMrak)*mix(1.,.6,uNoc));vec2 kr=normalize(d.xz+1e-5);float pr=fm(vec2(kr.x*2.4+kr.y*1.5,d.y*15.+kr.y*1.2+uCas*.004));n=mix(n,mh*1.04,smoothstep(.45,.72,pr)*.38*smoothstep(.5,.05,e));}
n=mix(n,mh,smoothstep(.05,-.03,d.y));n=hory(n,d,mh);n+=uBlesk;n*=1.-uPok2.z*.96;gl_FragColor=vec4(n,1.);}` });
/** Závěr: měkká záře kolem světel, sjednocení tónů a jemné ztmavení rohů. */
export const zaverMat = () => new T.ShaderMaterial({ uniforms: { tC: u(null), uR: u(new T.Vector2()), uCas: u(0), uBlesk: u(0), uNoc: u(0), uZare: u(0) }, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 vU;uniform sampler2D tC;uniform vec2 uR;uniform float uCas,uBlesk,uNoc,uZare;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){vec3 c=texture2D(tC,vU).rgb;vec3 b=vec3(0.);float pr=mix(.74,.52,uNoc);for(int i=0;i<7;i++){float a=float(i)*2.4,r=sqrt(float(i)+.3)*uR.y*.0125;b+=max(textureLod(tC,vU+vec2(cos(a),sin(a))*r/uR,3.4).rgb-pr,0.);}c+=min(b/7.,vec3(.6))*.62;c+=vec3(.01,.06,.04)*uZare+uBlesk*.5;
c=mix(c,1.-.32*exp((.68-c)/.32),step(.68,c));float l=dot(c,vec3(.3,.59,.11));vec3 t=mix(mix(vec3(.12,.155,.165),vec3(.07,.105,.135),uNoc),vec3(1.,.94,.86),smoothstep(.03,.95,l));c=mix(c,t,.15);c=mix(c,c*c*(3.-2.*c),.30);c*=1.-.22*pow(length(vU-.5)*1.3,3.);c+=(h21(floor(vU*uR)+floor(uCas*12.)*.37)-.5)*.012;gl_FragColor=vec4(c,1.);}` });
