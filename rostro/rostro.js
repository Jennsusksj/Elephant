// Un rostro hecho de letras: una foto adelante y la otra detrás, difuminada.
{
const CUADRO = .75;   // qué tanto de la pantalla ocupa el recuadro
const RAMPA = ' .:-~=+*csaoexkm#%&@', GW = 48, GH = 60;
const V = `#version 300 es
in vec2 q;out vec2 vT;void main(){vT=vec2(q.x*.5+.5,.5-q.y*.5);gl_Position=vec4(q,0,1);}`;
const F = `#version 300 es
precision highp float;in vec2 vT;out vec4 o;uniform sampler2D uF,uA;uniform vec2 uR;uniform float uPx,uT,uGolpe,uArma,uSale,uFin,uOtra,uE,uAncho,uDerr,uTinta,uLlora;uniform vec2 uC,uAn,uCaja;
float H(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+1.),f.x),f.y);}
vec3 foto(vec2 u){return texture(uF,clamp(u,.001,.999)).rgb;}
float letra(float g,vec2 f,float t){return textureLod(uA,vec2((g+clamp(f.x,.02,.98))/${RAMPA.length}.,f.y),max(0.,log2(48./t))).r;}
vec2 cara(vec2 p,vec2 d,float e){return (p-uC-d*uPx)/(e*vec2(1.,1.7769))+uAn;}
float marco(vec2 u){return smoothstep(-.02,.10,u.x)*smoothstep(1.02,.90,u.x);}
// una copia de atrás, difuminada
vec3 eco(vec2 p,vec2 d,float e,float b){vec3 s=vec3(0.);for(int i=0;i<14;i++){float a=float(i)*2.4,r=sqrt(float(i)/14.)*b;s+=foto(cara(p,d,e)+vec2(cos(a),sin(a)*.6)*r);}return s/14.;}
// ---- lágrimas de aceite: tres gotas grandes que salen de los ojos. x = cuerpo oscuro, y = brillos
vec2 lagrima(vec2 u){float d=0.,b=0.;if(uLlora<=0.)return vec2(0.);for(int i=0;i<3;i++){float f=float(i),x0=i==0?.300:i==1?.628:.682,y0=i==0?.384:i==1?.360:.352,R=i==0?.050:i==1?.058:.041,t=uLlora-(i==0?.10:i==1?0.:.85);if(t<=0.)continue;
float cae=max(0.,t-.28),ciclo=2.1,vez=floor(cae/ciclo),pr=vez>0.?fract(cae/ciclo):cae/ciclo,hin=smoothstep(0.,.32,vez>0.?pr*ciclo+.05:t),L=.80*(pr*pr*.65+pr*.35+.018*sin(pr*21.));       // se hincha en el párpado, se suelta y baja a tirones
float lado=i==0?-.018:i==1?.012:.030;
#define CX(y) (x0+lado*smoothstep(0.,.35,y)+.008*sin((y)*13.+f*2.))
float y=u.y-y0,yc=L+R*.35,dy=(u.y-y0-yc)*1.7769,r=R*mix(.35,1.,hin)*(1.+.06*sin(uT*2.3+f)),dx=u.x-CX(min(y,yc));
// rastro: el camino por donde ya pasó, que se va ensanchando al derretirse
float fin=vez>0.?1.2:L,an=(.0065+.0015*sin(y*31.+f))*(1.+7.*uDerr*uDerr)*smoothstep(-.004,.03,y),ra=smoothstep(an,an*.6,abs(dx))*step(0.,y)*step(y,fin);
float rb=(smoothstep(an+.0050,an+.0015,abs(dx))-smoothstep(an+.0015,an,abs(dx)))*step(0.02,y)*step(y,fin);
// gota: redonda abajo y afinada arriba
float up=clamp(-dy/(r*2.7),0.,1.),an2=dy>0.?r:r*pow(1.-up,1.45),q=dy>0.?length(vec2(dx,dy))/r:abs(dx)/max(an2,.0005);if(dy<-r*2.7)q=9.;
float m=smoothstep(1.,.93,q),orilla=smoothstep(1.22,1.06,q)*(1.-m);vec2 z=vec2(dx,dy)/r;
float br=smoothstep(.27,.17,length((z-vec2(-.36,-.42))*vec2(1.,.62))),br2=smoothstep(.13,.07,length(z-vec2(-.42,.22))),luna=smoothstep(.62,.70,length(z))*smoothstep(.86,.78,length(z))*smoothstep(.15,.75,dot(normalize(z+.0001),normalize(vec2(.6,.8))));
float bajo=smoothstep(-.010,.004,y);m*=bajo;orilla*=bajo;b=mix(max(b,rb*.75),0.,m);d=max(d,max(ra,m));b=max(b,max(orilla,m*max(max(br,br2),luna*.75)));}
return vec2(d,b);}
// ---- estilo tinta: un solo color y blanco quemado
vec3 suave(vec2 u,float b){vec3 s=vec3(0.);for(int i=0;i<12;i++){float a=float(i)*2.4,r=sqrt((float(i)+.5)/12.)*b;s+=foto(u+vec2(cos(a),sin(a)*.5627)*r);}return s/12.;}
float quema(vec2 u,float nitido,float col,float k){
vec3 F=foto(u),B=suave(u,.030),C=suave(u,.010);float t=mix(mix(C.r,C.g,k),mix(F.r,F.g,k),nitido)*F.b,b=mix(B.r,B.g,k)*B.b;
float w=smoothstep(.12,.70,t);w=mix(w,w*w*(3.-2.*w),.45);
w*=mix(1.,.70,smoothstep(.62,1.,b));w*=1.-smoothstep(.62,.84,u.y)*(.30+.75*N(u*vec2(7.,9.)+3.)*N(u*vec2(19.,13.)));                                      // en lo más iluminado queda a media tinta y el borde se quema
w+=.9*max(t-b,0.)+.55*smoothstep(.10,.34,b)*smoothstep(.62,.34,b)*smoothstep(.16,.45,t);w=max(w,.34*smoothstep(.10,.50,b)); // halo
vec2 lg=lagrima(u);w=mix(w,0.,lg.x);w=max(w,lg.y);return clamp(w,0.,1.2);}
vec3 color(float t,float frio){vec3 c=mix(vec3(.05,.0,.02),vec3(.5,.0,.09),smoothstep(0.,.34,t));c=mix(c,vec3(1.,.06,.2),smoothstep(.28,.72,t));c=mix(c,vec3(1.,.36,.34),smoothstep(.66,.88,t));c=mix(c,vec3(1.,.68,.56),smoothstep(.88,1.12,t));return mix(c,c.r*vec3(.62,.05,.52),frio);}
void main(){vec2 p=vT*uR,ce=max(vec2(6.4,8.6)*uPx,vec2(6.,8.));
float fila=floor(p.y/ce.y);float sal=step(.965,H(vec2(fila,floor(uT*9.))))*uGolpe*26.*uPx*(H(vec2(fila,3.))-.5);p.x+=sal;                      // con el golpe, unas filas se corren
vec2 c=floor(p/ce),f=fract(p/ce),pc=(c+.5)*ce;float h=H(c),e=uE*(1.05+.012*uGolpe);
// se derrite: cada columna de letras se estira y escurre a su propio paso
float co=pc.x/(ce.x*1.),nc=clamp(.62*N(vec2(co*.055,3.))+.24*N(vec2(co*.17,9.))+.05*H(vec2(c.x,7.)),0.,1.);
// varios puntos a distintas alturas empiezan a gotear por su cuenta, y todo ondula
vec2 q=pc/(uPx*1080.);float at=smoothstep(0.,.75,uDerr),ros=smoothstep(.50,.86,length((pc-uC)/uE-(vec2(.47,.40)-uAn)*vec2(1.,1.777))),cen=mix(.22,1.,max(ros,smoothstep(.55,.9,uDerr))),foco=N(vec2(co*.10+31.,q.y*2.6))*cen,fin2=N(vec2(co*.24,q.y*3.4+5.))*cen;nc=mix(.35,nc,cen);
float est=pow(uDerr,1.5)*(.05+.75*nc*nc),cae=smoothstep(.45,1.,uDerr);cae=cae*cae*(.75+1.5*nc)*uR.y;
vec2 po=p;p.y=(p.y-cae)/(1.+est)-at*uE*(.52*foco*foco+.26*fin2*foco);
p.x+=at*uE*(.13*(N(q*vec2(1.8,2.4)+vec2(0.,uT*.12))-.5)+.030*sin(q.y*9.+uT*.7+4.*foco));
float queda=smoothstep(-14.,26.,(po.y-cae)/uPx),dil=smoothstep(.62,1.,uDerr+.25*(N(pc/(90.*uPx))-.5));
vec2 vai=vec2(sin(uT*.42)*10.,cos(uT*.31)*8.);
vec2 u=cara(p,vai,e);vec2 uc=cara(pc,vai,e);vec3 F0=foto(u);float cam=step(h,uOtra*1.02-.01),T=mix(F0.r,F0.g,cam),M=mix(1.,F0.b,1.);
// pared: todo el fondo del cuadro también es de letras
float luz=.40+.16*N(pc/(230.*uPx)+vec2(uT*.07,-uT*.05))+.05*uGolpe,an=marco(u);
float hi=fract(po.y/uR.y*.55-uT*(.035+.05*H(vec2(c.x,1.)))+H(vec2(c.x,2.))),hilo=pow(hi,7.)*(.25+.75*nc)*smoothstep(.15,.7,uDerr);
float mar=.20+.30*N(pc/(230.*uPx)+vec2(uT*.07,-uT*.10))+.07*uGolpe+.55*hilo;
float par=mix(luz,mix(T,luz,.35),an);
// dos copias difuminadas que se desprenden a los lados
float ab=uSale*(1.+.08*uGolpe)*(.88+.12*sin(uT*.35));
vec2 d1=vec2(mix(250.,560.,uAncho),-130.)*ab,d2=vec2(mix(-260.,-600.,uAncho),-190.)*ab;
vec3 g1=eco(p,vai*-1.5+d1,uE*1.08,.012+.004*uGolpe),g2=eco(p,vai*-2.+d2,uE*1.14,.020+.006*uGolpe);
float b1=g1.b*marco(cara(p,vai*-1.5+d1,uE*1.08)),b2=g2.b*marco(cara(p,vai*-2.+d2,uE*1.14));
float fo=mix(par,.05+g2.r*.72,b2*.8*uSale);fo=mix(fo,.05+g1.g*.85,b1*.85*uSale);
float frio=uSale*max(b2*.45*(1.-b1),b1*.16);
// adelante, nítida; en las sombras del pelo se alcanza a ver la de atrás
float de=mix(1.,0.,smoothstep(.10,.42,T))*uSale*smoothstep(.27,.40,length((u-vec2(.46,.40))*vec2(.85,1.25)))*(.38+.22*sin(uT*.35));float tr=max(g1.g*b1*.62,g2.r*b2*.5)*de;
float fr=max(T,tr);frio=mix(frio,.5*de*smoothstep(.0,.25,tr-T),M*an);
float to=mix(fo,fr,M*an);if(uTinta<.5){vec2 lg=lagrima(u);to=mix(to,.02,lg.x*.95);to=max(to,.95*lg.y);}// se va hacia atrás: copias cada vez más lejos, una dentro de otra, que también se derriten
float rec=smoothstep(0.,.62,uDerr),paso=mix(1.,.79,rec);
if(uDerr>0.)for(int n=1;n<4;n++){float fn=float(n),es=pow(paso,fn);vec2 A=vec2(.47,.36),v=(u-A)/es+A;
v+=rec*vec2(.05*sin(uT*.45+fn*1.7),.03*cos(uT*.38+fn))+at*fn*vec2(.03*(N(q*4.+fn*7.)-.5),-.02*N(vec2(co*.09+fn*5.,q.y*2.)));
vec3 G=foto(v);float me=G.b*smoothstep(-.01,.09,v.x)*smoothstep(1.01,.91,v.x)*smoothstep(.99,.80,v.y)*smoothstep(-.01,.03,v.y)*smoothstep(0.,.10,rec);
to=mix(to,mix(G.r,G.g,mod(fn,2.))*(1.-.03*fn)+.02,me);if(uTinta<.5&&me>.01){vec2 lg=lagrima(v);to=mix(to,.02,lg.x*.95*me);to=max(to,.95*lg.y*me);}frio=mix(frio,.045*fn*rec,me);}
vec2 bo=abs(p-uC)-uCaja;float dc=max(bo.x,bo.y)/uPx,linea=smoothstep(15.,19.,dc)*smoothstep(35.,31.,dc),va=smoothstep(2.,-4.,dc)*(1.-dil);mar*=mix(.45,1.,smoothstep(.35,1.,uDerr));mar*=1.-.75*smoothstep(48.,30.,dc)*(1.-dil);to=mix(mar,to,va);to=mix(to,.80+.12*uGolpe,linea*(1.-dil));frio*=va;to=.07+.93*to;vec3 k=color(to,frio)*(1.+.12*uGolpe*to);
// se arma desde la esquina de arriba a la izquierda
vec2 es0=pc/uR;float lej=length(es0*vec2(.75,1.))+.22*(N(pc/(120.*uPx))-.5),av=uArma*1.25-lej-h*.22,ver=step(0.,av)*step(uFin,H(c+5.));
float g=letra(floor(clamp(to*1.08+(h-.5)*.12,0.,.999)*${RAMPA.length}.),f,ce.x);
k*=.44+.96*g;k+=vec3(1.,.55,.5)*exp(-max(av,0.)*16.)*step(uArma,1.35)*(.12+.8*g);
if(uTinta>.5){
float col=clamp(.55*N(vec2(co*.33,2.))+.45*H(vec2(floor(c.x*.5),4.)),0.,1.),w=quema(u,.75,col,0.);
if(uDerr>0.)for(int n=1;n<4;n++){float fn=float(n),es=pow(paso,fn);vec2 A=vec2(.47,.36),v=(u-A)/es+A;v+=rec*vec2(.05*sin(uT*.45+fn*1.7),.03*cos(uT*.38+fn));
float me=foto(v).b*smoothstep(-.01,.09,v.x)*smoothstep(1.01,.91,v.x)*smoothstep(.99,.80,v.y)*smoothstep(-.01,.03,v.y)*smoothstep(0.,.10,rec);if(me>.01)w=mix(w,quema(v,.9,col,mod(fn,2.)),me);}
w*=va;float gr=.55*N(po/(3.2*uPx))+.30*N(po/(11.*uPx)+7.)+.15*N(po/(38.*uPx));                  // grano: la tinta gastada
float ga=smoothstep(.75,.20,w);w=mix(w,smoothstep(gr*.62-.08,gr*.62+.40,w),.35+.55*ga);
w=max(w,linea*(1.-dil)*smoothstep(.25,.62,gr+.12));w=max(w,smoothstep(.10,.55,hilo)*(.45+.6*gr)*(1.-va));w*=1.+.10*uGolpe;w=clamp(w,0.,1.);
vec3 a0=uTinta<1.5?vec3(.040,.032,.550):vec3(.600,.008,.030),a1=uTinta<1.5?vec3(.400,.390,.760):vec3(.900,.330,.330),a2=uTinta<1.5?vec3(.975,.975,1.):vec3(1.,.965,.945);
w=w*mix(1.,.50+1.15*g,.38)*1.12;w=clamp(w,0.,1.);k=w<.5?mix(a0,a1,w*2.):mix(a1,a2,w*2.-1.);
k=mix(a0,mix(k,a2,.7*exp(-max(av,0.)*16.)*step(uArma,1.35)*g),ver);o=vec4(k,1);return;}
k*=ver;k*=1.-.30*pow(length((vT-.5)*vec2(1.1,1.2)),2.);o=vec4(k,1);}`;
window.crearRostro = (cv, foto) => {
  const gl = cv.getContext('webgl2', {alpha: false, antialias: false, preserveDrawingBuffer: true}); if (!gl) return null; const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, V], [gl.FRAGMENT_SHADER, F]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
  gl.linkProgram(p); gl.useProgram(p); const u = n => gl.getUniformLocation(p, n); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); const q = gl.getAttribLocation(p, 'q'); gl.enableVertexAttribArray(q); gl.vertexAttribPointer(q, 2, gl.FLOAT, false, 0, 0);
  const tex = (n, src, mip) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); for (const e of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, e, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (mip) gl.generateMipmap(gl.TEXTURE_2D); };
  const c = document.createElement('canvas'); c.width = GW * RAMPA.length; c.height = GH; const x = c.getContext('2d'); x.fillRect(0, 0, c.width, GH); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 58px Letra,monospace'; [...RAMPA].forEach((l, i) => x.fillText(l, (i + .5) * GW, GH * .5));
  tex(0, foto); tex(1, c, true); gl.uniform1i(u('uF'), 0); gl.uniform1i(u('uA'), 1); const L = Object.fromEntries(['uR', 'uPx', 'uT', 'uGolpe', 'uArma', 'uSale', 'uFin', 'uOtra', 'uE', 'uAncho', 'uDerr', 'uTinta', 'uLlora', 'uC', 'uAn', 'uCaja'].map(n => [n, u(n)]));
  return {tam(w, h) { if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } },
    pinta(e) { const w = cv.width, h = cv.height; gl.viewport(0, 0, w, h); gl.uniform2f(L.uR, w, h); // la foto va en un recuadro que ocupa CUADRO de la pantalla; alrededor, letras más oscuras
      const H = h * CUADRO, W = Math.min(w * CUADRO, H * .8), E = Math.max(W, H / 1.7769), ay = Math.min(.5, .5 * H / (E * 1.7769) + .015);
      gl.uniform1f(L.uE, E); gl.uniform1f(L.uPx, E / 1080); gl.uniform1f(L.uAncho, 0); gl.uniform2f(L.uC, w / 2, h * .485); gl.uniform2f(L.uAn, .49, ay); gl.uniform2f(L.uCaja, W / 2, H / 2);
      gl.uniform1f(L.uT, e.t); gl.uniform1f(L.uGolpe, e.golpe); gl.uniform1f(L.uArma, e.arma); gl.uniform1f(L.uSale, e.sale); gl.uniform1f(L.uFin, e.fin); gl.uniform1f(L.uDerr, e.derrite || 0); gl.uniform1f(L.uTinta, e.tinta || 0); gl.uniform1f(L.uLlora, e.llora || 0); gl.uniform1f(L.uOtra, e.otra); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }};
};
}
