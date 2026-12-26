 if(uv.y<m2)c=vec3(.13,.18,.34)+vec3(.05)*uv.y;
 // sapins
 for(int i=0;i<7;i++){float x=fract(float(i)*.37+.05);float tx=abs(uv.x-x)*5.;float th=.23+.06*hash(vec2(float(i),3.));if(uv.y<th-tx*.9&&uv.y>.12)c=vec3(.04,.06,.14);}
 // élan qui passe
 vec2 e=uv-vec2(uMoose,.17);if(e.x>-.09&&e.x<.11){float body=sdB(vec3(e*vec2(1.,1.),0.),vec3(.06,.028,1.),.02);float lg=min(sdB(vec3(e-vec2(-.04,-.05),0.),vec3(.006,.03,1.),.0),sdB(vec3(e-vec2(.04,-.05),0.),vec3(.006,.03,1.),.0));
  float hd=sdB(vec3(e-vec2(.085,.03),0.),vec3(.022,.015,1.),.01);float an=sdB(vec3(e-vec2(.08,.065),0.),vec3(.035,.006,1.),.004);if(min(min(body,lg),min(hd,an))<0.)c=vec3(.02,.03,.08);}
 if(uv.y<.12)c=vec3(.15,.2,.36);
 // neige
 for(int i=0;i<3;i++){vec2 q=uv*vec2(14.,10.)*(1.+float(i)*.6)+vec2(sin(uT*.3+float(i))*.4,uT*(.35+float(i)*.15));vec2 f=fract(q)-.5;float h=hash(floor(q)+float(i)*7.);if(h>.6)c+=vec3(.75,.8,.95)*smoothstep(.09,.02,length(f+vec2(h-.8,0.)))*.7;}
 return c;}
vec3 lamp(vec3 p,vec3 n,vec3 lp,vec3 lc,float r){vec3 l=lp-p;float d=length(l);l/=d;return lc*max(dot(n,l),0.)/(1.+d*d*r);}
void main(){vec2 uv=(gl_FragCoord.xy-.5*uRes)/uRes.y;
 vec3 ro=uCam;vec3 fw=normalize(uTgt-ro);vec3 rt=normalize(cross(fw,vec3(0.,1.,0.)));vec3 up=cross(rt,fw);vec3 rd=normalize(fw*1.75+uv.x*rt+uv.y*up);
 float t=0.;vec2 h;float minC=1e5;float tc=0.;
 for(int i=0;i<110;i++){vec3 p=ro+rd*t;h=map(p);if(gCD<minC){minC=gCD;tc=t;}if(h.x<.0012*t)break;t+=h.x*.92;if(t>14.)break;}
 vec3 p=ro+rd*t;vec3 col=vec3(.004,.006,.014);
 float flick=.85+.15*sin(uT*9.)*sin(uT*5.3+1.);
 vec3 LAP=vec3(.02,.93,.22),LAMP=vec3(1.9,1.95,-2.05),FIRE=vec3(-2.45,.45,-1.55),MOON=vec3(-1.,2.2,-2.);
 if(t<14.){vec3 n=nrm(p);float o=ao(p,n);float m=h.y;
  vec3 L=lamp(p,n,LAP,vec3(.35,.5,1.)*1.6,2.5)+lamp(p,n,LAMP,vec3(1.,.66,.33)*(1.+uBrew*.5),1.4)+lamp(p,n,FIRE,vec3(1.,.42,.18)*flick*1.1,1.6)+lamp(p,n,MOON,vec3(.25,.32,.6)*.5,.4)+vec3(.075,.09,.17);
  if(m<5.5){ // personnage : peau lumineuse bleue
   float fr=pow(1.-max(dot(n,-rd),0.),2.2);vec3 base=m==2.?vec3(.5,.66,1.):m==3.?vec3(.11,.16,.42):m==4.?vec3(.05,.07,.2):vec3(.16,.32,1.);
   vec3 kd=normalize(vec3(-.45,.75,.55));float dif=max(dot(n,kd),0.)*.8+.2*max(dot(n,normalize(vec3(.6,.2,.5))),0.);float wrap=.5+.5*dot(n,kd);
   float sp=pow(max(dot(reflect(rd,n),kd),0.),18.);
   vec3 dk=base*vec3(.12,.16,.35);vec3 lt=mix(base,vec3(.62,.78,1.),m==3.||m==4.?.1:.42);
   col=mix(dk,lt,smoothstep(-.1,1.,dif*1.05))+base*L*.45+vec3(.35,.55,1.)*fr*(m==3.||m==4.?.3:.9)+vec3(.6,.75,1.)*sp*(m==3.||m==4.?.1:.35);
   if(m==2.)col+=vec3(.25,.35,.7)*pow(max(dot(n,normalize(vec3(.2,1.,.3))),0.),3.)*.4;
   if(m==5.)col=vec3(1.)*1.4;col*=mix(.6,1.,o);}
  else if(m==10.){vec2 g=p.xz*vec2(1.,5.);float pl=step(.04,fract(g.y))*(.85+.15*hash(floor(g)));col=vec3(.085,.09,.16)*pl*(.6+L*1.4)*o;col+=vec3(.15,.25,.6)*exp(-length(p.xz-vec2(0.,.0))*1.8)*.12;}
  else if(m==11.){col=vec3(.075,.085,.16)*(.7+L*1.5)*o;float pl=step(.03,fract(p.x*2.5+(p.z>-2.59?p.z*2.5:0.)));col*=.85+.15*pl;
   if(p.z<-2.58){vec2 w=vec2(p.x+1.75,p.y-1.05)/vec2(1.45,1.15);
    if(w.x>-.03&&w.x<1.03&&w.y>-.03&&w.y<1.03){if(w.x>0.&&w.x<1.&&w.y>0.&&w.y<1.){col=sky(w);if(abs(w.x-.5)<.012||abs(w.y-.55)<.012)col=vec3(.06,.08,.18);}else col=vec3(.07,.09,.2);}
    // trophée d'élan
    vec2 tq=vec2(p.x-.85,p.y-1.95);float hd=length(tq*vec2(1.6,.75))-.12;vec2 aq=vec2(abs(tq.x)-.22,tq.y-.12);float an=length(aq*vec2(.55,1.6))-.12+.025*sin(atan(aq.y,aq.x)*7.);
    if(min(hd,an)<0.)col=vec3(.13,.15,.3)*(.8+.4*L.b*2.);
    // étagère
    if(abs(p.y-1.55)<.015&&abs(p.x-.85)<.45)col=vec3(.16,.18,.34);}}
  else if(m==12.){col=vec3(.11,.12,.22)*(.5+L*1.4)*o;}
  else if(m==13.){col=vec3(.05,.06,.12)*(.3+L);vec3 sp=p-vec3(.02,.89,.27);if(sp.z>-.02&&length(sp.xy)<.03)col+=vec3(.4,.55,1.)*.6;if(p.z<.27&&p.y>.78)col+=vec3(.3,.45,1.)*.5;}
  else if(m==14.){col=vec3(.07,.08,.16)*(.6+L*1.2)*o;}
  else if(m==15.){col=vec3(.09,.095,.18)*(.6+L*1.4)*o;}
  else if(m==16.){col=vec3(.12,.13,.26)*(.6+L*1.3)*o;if(length(p.xy-vec2(2.,1.33))<.015&&p.z>-2.26)col=mix(vec3(1.,.6,.25),vec3(1.,.85,.5),.5+.5*sin(uT*6.))*2.*(1.+uBrew);
   if(uBrew>.05&&abs(p.x-1.9)<.008&&p.y>1.05&&p.y<1.17&&p.z>-2.26)col=vec3(.6,.35,.15)*2.;}
  else if(m==17.){col=vec3(.12,.2,.6)*(.3+L)+vec3(.2,.3,.7)*pow(1.-max(dot(n,-rd),0.),2.)*.6;}
  else if(m==18.){col=vec3(.05,.055,.1)*(.6+L);if(p.z>-1.61&&abs(p.x+2.45)<.2&&abs(p.y-.45)<.17)col=vec3(1.,.45,.15)*flick*(1.2-abs(p.y-.4)*3.)+vec3(.9,.25,.08)*.3;}
  else if(m==19.){col=vec3(.1,.1,.18)*(.4+L);if(p.y<2.02)col=vec3(1.,.8,.5)*2.;}
  col=mix(col,vec3(.01,.014,.03),1.-exp(-t*.03));}
 // halo lumineux du personnage
 col+=vec3(.18,.32,1.)*exp(-max(minC,0.)*22.)*.32*step(tc,t+.2);
 // faisceau chaud de la lampe + lueur café
 vec3 lc=LAMP-ro;float lt=clamp(dot(lc,rd),0.,t);col+=vec3(1.,.6,.3)*.05/(1.+length(ro+rd*lt-LAMP)*12.)*(1.+uBrew);
 float ft=clamp(dot(FIRE-ro,rd),0.,t);col+=vec3(1.,.4,.15)*.025*flick/(1.+length(ro+rd*ft-FIRE)*6.);
 // vapeur
 col=pow(col,vec3(.92));col*=1.-.22*dot(uv,uv);
 gl_FragColor=vec4(col,1.);}`;

function mountVeille3D(host){const cv=document.createElement('canvas');cv.style.cssText='width:100%;height:100%;display:block';host.appendChild(cv);
 const gl=cv.getContext('webgl',{antialias:false,powerPreference:'high-performance'});if(!gl)throw new Error('webgl');
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o};
 const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,V3_FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(pr));gl.useProgram(pr);
 const bf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const al=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(al);gl.vertexAttribPointer(al,2,gl.FLOAT,false,0,0);
 const U={};const u=n=>U[n]||(U[n]=gl.getUniformLocation(pr,n));const v3=(n,a)=>gl.uniform3f(u(n),a[0],a[1],a[2]);const f1=(n,x)=>gl.uniform1f(u(n),x);
 let scale=window.__v3Scale||Math.min(1,1.1/Math.max(1,devicePixelRatio||1)*1.15);let ft=[];const rs=()=>{const w=host.clientWidth||innerWidth,h=host.clientHeight||innerHeight;cv.width=Math.round(w*scale);cv.height=Math.round(h*scale);gl.viewport(0,0,cv.width,cv.height)};rs();addEventListener('resize',rs);
 // vecteurs
 const A=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],S=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],Sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],D=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],L=a=>Math.hypot(a[0],a[1],a[2]),N=a=>S(a,1/(L(a)||1)),X=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const lerp=(a,b,k)=>a+(b-a)*k,ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;const angL=(a,b,k)=>{let d=((b-a+Math.PI*3)%(Math.PI*2))-Math.PI;return a+d*k};
 const ik=(s,t,a,b,pole)=>{let d=Sub(t,s);let l=L(d);const mx=a+b-.002;if(l>mx){t=A(s,S(d,mx/l));d=Sub(t,s);l=mx}l=Math.max(l,Math.abs(a-b)+.01);const dir=N(d);const ca=(a*a+l*l-b*b)/(2*a*l);const sa=Math.sqrt(Math.max(0,1-ca*ca));let pp=Sub(pole,S(dir,D(pole,dir)));pp=N(pp);return{e:A(s,A(S(dir,a*ca),S(pp,a*sa))),t}};
 // poses : mains en repère local (x = droite écran quand il nous fait face, y haut, z devant), relatif au bassin
 const SEAT=[0,-.42],MACH=[1.9,-1.78];
 const P={
  type:{pos:SEAT,yaw:0,up:0,rh:[.17,.26,.42],lh:[-.17,.26,.42],hy:0,hp:.18,ex:0,ey:-.6,typ:1},
  think:{pos:SEAT,yaw:0,up:0,rh:[.03,.63,.2],lh:[-.17,.26,.42],hy:.25,hp:-.32,ex:.6,ey:1,typ:0,pr:[.2,-1,.4]},
  think2:{pos:SEAT,yaw:0,up:0,rh:[.03,.63,.2],lh:[-.17,.26,.42],hy:-.15,hp:-.38,ex:-.5,ey:1,typ:0,pr:[.2,-1,.4]},
  grab:{pos:SEAT,yaw:0,up:0,rh:[.5,.32,.4],lh:[-.17,.26,.42],hy:.35,hp:.25,ex:.8,ey:-.6,typ:0},
  stand:{pos:SEAT,yaw:0,up:1,rh:[.24,.36,.22],lh:[-.3,-.06,.06],hy:.2,hp:0,ex:.4,ey:0,typ:0},
  walkTo:{pos:MACH,yaw:Math.PI,up:1,rh:[.24,.36,.22],lh:[-.3,-.06,.06],hy:0,hp:0,ex:0,ey:0,typ:0,walk:1},
  place:{pos:MACH,yaw:Math.PI,up:1,rh:[.0,.43,.38],lh:[-.3,-.06,.06],hy:0,hp:.25,ex:0,ey:-.5,typ:0},
  brew:{pos:MACH,yaw:Math.PI,up:1,rh:[.3,-.06,.06],lh:[-.3,-.06,.06],hy:-.5,hp:-.1,ex:-.8,ey:.2,typ:0},
  take:{pos:MACH,yaw:Math.PI,up:1,rh:[.0,.43,.38],lh:[-.3,-.06,.06],hy:0,hp:.2,ex:0,ey:-.5,typ:0},
  turn:{pos:MACH,yaw:-.95,up:1,rh:[.24,.36,.22],lh:[-.3,-.06,.06],hy:0,hp:0,ex:0,ey:0,typ:0},
  walkBack:{pos:[.9,-1.05],yaw:-.95,up:1,rh:[.24,.36,.22],lh:[-.3,-.06,.06],hy:0,hp:0,ex:0,ey:0,typ:0,walk:1},
  sip:{pos:[.25,-.6],yaw:-.95,up:1,rh:[.05,.72,.16],lh:[-.3,-.06,.06],hy:0,hp:-.15,ex:0,ey:.2,typ:0,walk:1},
  sit:{pos:SEAT,yaw:0,up:0,rh:[.5,.32,.4],lh:[-.17,.26,.42],hy:.2,hp:.2,ex:.5,ey:-.5,typ:0},
  look:{pos:SEAT,yaw:0,up:0,rh:[.17,.26,.42],lh:[-.17,.26,.42],hy:-.75,hp:-.08,ex:-1,ey:.2,typ:0},
 };
 // [durée, pose, tasse : desk|hand|mach, évènement]
 const SC=[[7,'type','desk'],[1.3,'think','desk'],[3.4,'think2','desk'],[1.2,'type','desk'],[6,'type','desk'],[1.2,'grab','desk'],[1.4,'stand','hand'],[3.4,'walkTo','hand'],[1.1,'place','mach'],[5.5,'brew','mach','brew'],[1.1,'take','hand'],[1.2,'turn','hand'],[1.8,'walkBack','hand'],[2,'sip','hand'],[1.6,'sit','desk'],[6,'type','desk'],[1.3,'look','desk','moose'],[4.2,'look','desk'],[1.2,'type','desk'],[5,'type','desk']];
 const T=SC.reduce((a,s)=>a+s[0],0);const st=[];let acc=0;SC.forEach(s=>{st.push(acc);acc+=s[0]});
 const mix=(A0,B0,k)=>{const o={};for(const key in B0){const a=A0[key],b=B0[key];o[key]=Array.isArray(b)?b.map((x,i)=>lerp(a?a[i]:x,x,k)):key==='yaw'?angL(a??b,b,k):typeof b==='number'?lerp(a??b,b,k):b}return o};
 let raf=0,t0=performance.now(),blinkT=2,blink=0,brew=0,dist=0,lastPos=null,moose=-1;
 const frame=now0=>{const now=window.__vsT!=null?t0+window.__vsT*1000:now0;const time=(now-t0)/1000;const tt=((time%T)+T)%T;let i=st.length-1;while(i>0&&st[i]>tt)i--;const seg=SC[i],prev=SC[(i-1+SC.length)%SC.length];const kraw=(tt-st[i])/seg[0];
  const kp=ease(Math.min(1,kraw*seg[0]/Math.min(seg[0],1.2)));const kpos=P[seg[1]].walk||seg[1]==='walkTo'?ease(kraw):kp;let p=mix(P[prev[1]],P[seg[1]],kp);p.pos=[lerp(P[prev[1]].pos[0],P[seg[1]].pos[0],kpos),lerp(P[prev[1]].pos[1],P[seg[1]].pos[1],kpos)];
  if(P[seg[1]].walk){const dx=P[seg[1]].pos[0]-P[prev[1]].pos[0],dz=P[seg[1]].pos[1]-P[prev[1]].pos[1];if(Math.hypot(dx,dz)>.05)p.yaw=angL(P[prev[1]].yaw,Math.atan2(dx,dz),Math.min(1,kraw*4))}
  if(seg[1]==='sit')p.yaw=angL(-.95,0,Math.min(1,kraw*2));
  const cur=[p.pos[0],p.pos[1]];if(lastPos)dist+=Math.hypot(cur[0]-lastPos[0],cur[1]-lastPos[1]);lastPos=cur;const walking=P[seg[1]].walk||(seg[1]==='walkTo');const ph=dist*9.5;
  const yaw=p.yaw;const F=[Math.sin(yaw),0,Math.cos(yaw)],R=[Math.cos(yaw),0,-Math.sin(yaw)];
  const breath=Math.sin(time*1.7)*.006;const pelY=lerp(.53,.95,p.up)+(walking?Math.abs(Math.sin(ph))*.018:0);
  const Pv=[p.pos[0],pelY,p.pos[1]];
  const lean=(1-p.up)*.04+(walking?.04:0);const Uv=N(A([0,1,0],S(F,lean)));const Fv=N(X(R,Uv));
  const loc=(o,v)=>A(o,A(A(S(R,v[0]),S(Uv,v[1])),S(Fv,v[2])));
  const sh0=loc(Pv,[.25,.55+breath,-.01]),sh1=loc(Pv,[-.25,.55+breath,-.01]);
  // bras
  const tp=p.typ?[Math.sin(time*13)*.012,Math.abs(Math.sin(time*11))*.012,0]:[0,0,0],tp2=p.typ?[Math.sin(time*12+1)*.012,Math.abs(Math.sin(time*10+2))*.012,0]:[0,0,0];
  const swing=walking&&seg[2]!=='hand'?Math.sin(ph)*.12:0,swing2=walking?-Math.sin(ph)*.12:0;
  let rh=loc(Pv,A(p.rh,A(tp,[0,0,seg[1]==='walkTo'||seg[1]==='walkBack'?0:swing]))),lh=loc(Pv,A(p.lh,A(tp2,[0,0,swing2])));
  const hang=p.up>.5;const poleR=p.pr?A(A(S(R,p.pr[0]),S(Uv,p.pr[1])),S(Fv,p.pr[2])):A(A(S(R,hang?.15:.6),S(Uv,-1)),S(Fv,hang?-1.2:-.5)),poleL=A(A(S(R,hang?-.15:-.6),S(Uv,-1)),S(Fv,hang?-1.2:-.5));
  const aR=ik(sh0,rh,.3,.28,poleR),aL=ik(sh1,lh,.3,.28,poleL);
  // jambes
  const hip0=loc(Pv,[.1,-.02,0]),hip1=loc(Pv,[-.1,-.02,0]);let an0,an1,kp0,kp1;
  if(p.up<.5&&!walking){const k=p.up*2;an0=loc(Pv,[lerp(.13,.11,k),lerp(-.45,-.88,k),lerp(.46,.02,k)]);an1=loc(Pv,[lerp(-.13,-.11,k),lerp(-.45,-.88,k),lerp(.46,.02,k)]);}
  else{const s0=walking?Math.sin(ph)*.2:0,s1=walking?-Math.sin(ph)*.2:0;an0=loc(Pv,[.11,-.88+(walking?Math.max(0,Math.cos(ph))*.06:0),s0]);an1=loc(Pv,[-.11,-.88+(walking?Math.max(0,-Math.cos(ph))*.06:0),s1]);if(p.up<1){const k=p.up;an0=loc(Pv,[.11,lerp(-.45,-.88,k),lerp(.46,.02,k)]);an1=loc(Pv,[-.11,lerp(-.45,-.88,k),lerp(.46,.02,k)])}}
  const lg0=ik(hip0,an0,.45,.43,A(Fv,[0,.2,0])),lg1=ik(hip1,an1,.45,.43,A(Fv,[0,.2,0]));
  // tête
  const hy=yaw+p.hy+(p.typ?Math.sin(time*1.3)*.04:0),hp=p.hp+(p.typ?Math.sin(time*2.1)*.02:0);const HF=N([Math.sin(hy)*Math.cos(hp),-Math.sin(hp),Math.cos(hy)*Math.cos(hp)]);const HR=N(X([0,1,0],HF).map(x=>-x));const HR2=N(X(HF,[0,1,0]));const HU=N(X(HR2,HF));
  const HC=A(loc(Pv,[0,.66,-.01]),S(HU,.12));
  if((blinkT-=1/60)<0){blink=.12;blinkT=2.5+Math.random()*3}blink=Math.max(0,blink-1/60);
  v3('uP',Pv);v3('uR',R);v3('uU',Uv);v3('uF',Fv);v3('uHC',HC);v3('uHR',HR2);v3('uHU',HU);v3('uHF',HF);
  v3('uSh0',sh0);v3('uSh1',sh1);v3('uEl0',aR.e);v3('uEl1',aL.e);v3('uHa0',aR.t);v3('uHa1',aL.t);v3('uHip0',hip0);v3('uHip1',hip1);v3('uKn0',lg0.e);v3('uKn1',lg1.e);v3('uAn0',lg0.t);v3('uAn1',lg1.t);
  gl.uniform2f(u('uEye'),p.ex,p.ey);f1('uBlink',blink>0?1:0);
  let mug=seg[2];if(seg[1]==='grab')mug=kraw<.6?'desk':'hand';if(seg[1]==='place')mug=kraw<.55?'hand':'mach';if(seg[1]==='take')mug=kraw<.45?'mach':'hand';if(seg[1]==='sit')mug=kraw<.7?'hand':'desk';
  f1('uDeskMug',mug==='desk'?1:0);f1('uMachMug',mug==='mach'?1:0);f1('uHandMug',mug==='hand'?1:0);v3('uMug',A(aR.t,A(S(Fv,.045),[0,.01,0])));
  brew=lerp(brew,seg[3]==='brew'&&kraw<.85?1:0,.05);f1('uBrew',brew);
  if(seg[3]==='moose'&&moose<0)moose=1.15;if(moose>=0){moose-=.0022;if(moose<-.15)moose=-1}f1('uMoose',moose<0?-5:moose);
  const cam=[.55+Math.sin(time*.07)*.06,1.5,2.75],tg=[.72,1.0,-1.0];v3('uCam',cam);v3('uTgt',tg);
  const nowp=performance.now();ft.push(nowp);if(ft.length>40){const avg=(ft[ft.length-1]-ft[0])/(ft.length-1);ft=[];if(!window.__v3Scale){if(avg>34&&scale>.5){scale=Math.max(.5,scale-.12);rs()}else if(avg<18&&scale<1){scale=Math.min(1,scale+.08);rs()}}}gl.uniform2f(u('uRes'),cv.width,cv.height);f1('uT',time);gl.drawArrays(gl.TRIANGLES,0,3);raf=requestAnimationFrame(frame)};
 raf=requestAnimationFrame(frame);return()=>{cancelAnimationFrame(raf);removeEventListener('resize',rs);try{gl.getExtension('WEBGL_lose_context').loseContext()}catch(e){}host.innerHTML=''}}


/*COACH-END*/
/* ═════ v483 · ATHLÈTE ORDI · mosaïque alignée sans vide + protocole en tableau de bord + discussions façon messagerie ordi ═════ */
const AD_FULL='.psec:has(>.wbevo),.gpre:has(.bseg),.bhl,.row,.dselw,.gdate,.ghd,.gsec,.mhero,.zhero,.sucH,.jrh,.jrseg,.jrdn,.seg,.k,.hks,.sllate,.endh,.rmd2,.crrow,.soc2,.sktree,.htl,.skcred,.dsel,.nsec,.wbevo,.adhero,.admods,.nnote,.chseg,.ash,.chpb,.adfull,h3,.nobj';
/* place les cartes en colonnes (grille 4 px) puis étire la dernière carte de chaque colonne jusqu'au bas : aucun trou, tout aligné */
function adMasonOne(C,scr){const W=+(C.dataset.mzw||420),G=16,U=4;C.classList.add('admz');const st=C.style;st.position='relative';st.display='grid';st.gridAutoRows=U+'px';st.setProperty('column-gap',G+'px','important');st.setProperty('row-gap','0px','important');st.gridAutoFlow='row';st.alignItems='start';
 const cw=C.clientWidth||C.getBoundingClientRect().width;const nmax=Math.max(1,Math.floor((cw+G)/(W+G)));
 const K=[...C.children].filter(e=>{const cs=getComputedStyle(e);return cs.display!=='none'&&cs.position!=='absolute'&&cs.position!=='fixed'&&!/^(STYLE|SCRIPT)$/.test(e.tagName)});
 let availR=0;try{const sr=scr.getBoundingClientRect(),cr=C.getBoundingClientRect();availR=Math.floor((sr.bottom-cr.top-28)/U)+1}catch(e){}
 const prep=n=>{st.gridTemplateColumns='repeat('+n+',minmax(0,1fr))';const meta=K.map(e=>{const full=!!(e.matches(AD_FULL)||e.dataset.full);const c=full?n:Math.min(n,+(e.dataset.span||1));e.style.margin='0';e.style.height='';e.style.minHeight='';e.style.alignSelf='start';e.style.gridRow='auto';e.style.gridColumn=full?'1 / -1':'span '+c;return{e,full,c}});meta.forEach(m=>{m.s=Math.max(1,Math.ceil((m.e.getBoundingClientRect().height+G)/U));m.s0=m.s});return meta};
 const place=(meta,n)=>{let L=Array(n).fill(1);const seg=[];let cur=[];const closeSeg=()=>{if(cur.length)seg.push(cur);cur=[]};
  meta.forEach(m=>{m.grown=0;if(m.full){closeSeg();const r=Math.max(...L);m.r=r;m.i=0;L=Array(n).fill(r+m.s);seg.push([m]);return}
   let bi=0,br=1e9;for(let i=0;i+m.c<=n;i++){const r=Math.max(...L.slice(i,i+m.c));if(r<br){br=r;bi=i}}m.r=br;m.i=bi;for(let j=bi;j<bi+m.c;j++)L[j]=br+m.s;cur.push(m)});closeSeg();return{seg,bot:Math.max(...L)}};
 /* nombre de colonnes : le plus petit qui fait tenir la page dans l'écran (cartes plus larges, moins de trous) */
 let n=nmax;if(!C.dataset.mzfix&&nmax>1&&availR>0){let meta0=prep(nmax);let best=1e18;for(let k=Math.max(1,Math.ceil(nmax/2));k<=nmax;k++){const M=meta0.map(m=>({...m,c:m.full?k:Math.min(k,m.c)}));const P=place(M,k);let waste=0;P.seg.forEach(g=>{if(g[0].full)return;const bot=Math.max(...g.map(m=>m.r+m.s));const top=Math.min(...g.map(m=>m.r));for(let col=0;col<k;col++){const mine=g.filter(m=>col>=m.i&&col<m.i+m.c);const e=mine.length?Math.max(...mine.map(m=>m.r+m.s)):top;waste+=(bot-e)/k}});const fill=P.bot<availR?(availR-P.bot):0;const over=P.bot>availR?(P.bot-availR):0;const sc=waste+fill*.6+over*.35+(k===1&&nmax>2?40:0);if(sc<best-2){best=sc;n=k}}}
 if(C.dataset.mzmin)n=Math.max(n,Math.min(nmax,+C.dataset.mzmin));
 const meta=prep(n);const{seg}=place(meta,n);
 const lastNF=seg.map((g,k)=>g.some(m=>!m.full)?k:-1).reduce((a,b)=>Math.max(a,b),-1);const trail=seg.slice(lastNF+1).reduce((a,g)=>a+g.reduce((x,m)=>x+m.s,0),0);
 seg.forEach((g,k)=>{if(g[0].full)return;let bot=Math.max(...g.map(m=>m.r+m.s));if(k===lastNF)bot=Math.max(bot,availR-trail);
  for(let col=0;col<n;col++){const mine=g.filter(m=>col>=m.i&&col<m.i+m.c);if(!mine.length)continue;const last=mine.reduce((a,b)=>a.r>b.r?a:b);const lastEnd=last.r+last.s;const ok=g.every(m=>m===last||!(m.r>=lastEnd&&m.i<last.i+last.c&&m.i+m.c>last.i));
   /* étirement seulement s'il reste raisonnable : pas de grande carte vide */
   const grow=bot-lastEnd;if(ok&&grow>0&&!last.grown&&(grow<=Math.max(30,last.s0*.6)||last.e.matches('.mzgrow,.adw,.wdd,.psec:has(>.wbevo)'))){last.s=bot-last.r;last.grown=1}}});
 let row=1;seg.forEach(g=>{const r0=Math.min(...g.map(m=>m.r));const d=row-r0;g.forEach(m=>{m.r+=d});row=Math.max(...g.map(m=>m.r+m.s))});
 meta.forEach(m=>{m.e.style.gridColumn=m.full?'1 / -1':(m.i+1)+' / span '+m.c;m.e.style.gridRow=m.r+' / span '+m.s;if(m.grown){m.e.style.alignSelf='start';m.e.style.height=(m.s*U-G)+'px'}m.e.classList.toggle('mzg',!!m.grown)})}
function adMasonAll(scr){if(!scr)return;const L=[...scr.querySelectorAll('.adkm .gwrap,.admzc')].filter(g=>!g.parentElement.closest('.gwrap')||g.classList.contains('admzc')).filter(g=>!g.matches('.mhome,.g2,.socpg,.msgd *,.nkd,.mdk,.sdk,.pd2,.nkd *,.mdk *,.sdk *,.pd2 *')&&!g.querySelector(':scope>.ghead,:scope>.mthread,:scope>.trio,:scope>.exc'));L.forEach(g=>{try{adMasonOne(g,scr)}catch(e){}})}
function useAdMason(on,ref,dep){useEffect(()=>{if(!on)return;const scr=ref.current;if(!scr)return;let raf=0,tq=0,sig='';const run=()=>{const k=[...scr.querySelectorAll('.admz>*')];const ns=scr.clientWidth+'|'+k.length+'|'+k.reduce((a,e)=>a+e.scrollHeight,0);if(ns===sig)return;adMasonAll(scr);const k2=[...scr.querySelectorAll('.admz>*')];sig=scr.clientWidth+'|'+k2.length+'|'+k2.reduce((a,e)=>a+e.scrollHeight,0)};const go=()=>{clearTimeout(tq);tq=setTimeout(()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(run)},90)};go();const t1=setTimeout(go,350),t2=setTimeout(go,1200);
  const ro=new ResizeObserver(go);const watch=()=>{ro.disconnect();ro.observe(scr);scr.querySelectorAll('.admz>*').forEach(e=>ro.observe(e))};watch();
  const mo=new MutationObserver(()=>{go();setTimeout(watch,60)});mo.observe(scr,{childList:true,subtree:true});
  const im=e=>{if(e.target&&(e.target.tagName==='IMG'||e.target.tagName==='VIDEO'))go()};scr.addEventListener('load',im,true);
  return()=>{cancelAnimationFrame(raf);clearTimeout(tq);clearTimeout(t1);clearTimeout(t2);ro.disconnect();mo.disconnect();scr.removeEventListener('load',im,true)}},[on,dep])}

/* ── protocole : tout sur un seul écran (planning, cycles, stock, santé), le suivi à part ── */
function ProtoDesk({c}){const[v,setV]=useState('dash');
 return html`<div className="gwrap pdk">
  <${ChemAth} c=${c} fix="none" sg=${0}/>
  <div className="seg chseg pdks">${[['dash','Tableau de bord'],['hist','Suivi des prises']].map(([k,l])=>html`<button key=${k} aria-pressed=${v===k} onClick=${()=>setV(k)}>${l}</button>`)}</div>
  ${v==='dash'?html`<div className="admzc pdkg" data-mzw="460">
   <section className="glass pdkp"><p className="pdkt"><${Ic} n="calendar" s=${14}/>Planning des prises</p><${ChemAth} c=${c} fix="plan" hd=${0} sg=${0}/></section>
   <section className="glass pdkp"><p className="pdkt"><${Ic} n="rise" s=${14}/>Cycles</p><${ChemAth} c=${c} fix="cyc" hd=${0} sg=${0}/></section>
   <section className="glass pdkp"><p className="pdkt"><${Ic} n="box" s=${14}/>Stock</p><${ChemAth} c=${c} fix="stock" hd=${0} sg=${0}/></section>
   <section className="glass pdkp"><p className="pdkt"><${Ic} n="heart" s=${14}/>Santé</p><${ChemAth} c=${c} fix="sante" hd=${0} sg=${0}/></section></div>`
  :html`<section className="glass pdkp pdkh"><${ChemAth} c=${c} fix="hist" hd=${0} sg=${0}/></section>`}</div>`}

/* ═════ v485 · ATHLÈTE ORDI · pages dédiées (Séance consultation, Protocole tableau de bord) ═════ */
const SD_DN=['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche'];
const sdTempo=t=>String(t||'').replace(/^[ec]\.\s*/,'').replace(/\s*-\s*/g,'-').trim();
const sdArr=t=>{t=String(t||'');const u=t.includes('▴')?1:t.includes('▾')?-1:0;return[u,t.replace(/[▴▾]/g,'').trim()]};
function SdVal({t,suf}){const[u,v]=sdArr(t);return html`<span className=${'sdv'+(u>0?' up':u<0?' dn':'')}>${u?html`<i>${u>0?'▲':'▼'}</i>`:''}${v}${suf||''}</span>`}

/* v486 · Moi ordi : détail des pesées sous la courbe (jour / semaine) */
function WDeskDetail(){useCS();let W=[];try{const m={};allWeightsUser().filter(x=>+x.w&&x.d).forEach(x=>{m[x.d]=+x.w});W=Object.entries(m).map(([d,w])=>({d,w})).sort((a,b)=>a.d<b.d?-1:1)}catch(e){}
 if(!W.length)return html`<p className="admut" style=${{margin:'10px 4px'}}>Pas encore de pesée.</p>`;
 const mon=d=>{const x=czD(d);x.setDate(x.getDate()-(x.getDay()+6)%7);return czIso(x)};const G={};W.forEach(x=>{(G[mon(x.d)]=G[mon(x.d)]||[]).push(x.w)});
 const WK=Object.entries(G).map(([d,L])=>({d,w:L.reduce((a,b)=>a+b,0)/L.length,n:L.length})).sort((a,b)=>a.d<b.d?-1:1);
 const last=W[W.length-1],prev=W[W.length-2];const wk0=WK[WK.length-1],wk1=WK[WK.length-2];const m4=W.filter(x=>x.d<=czAdd(last.d,-28)).slice(-1)[0];
 const D=(a,b)=>a!=null&&b!=null?a-b:null;const sg=v=>v==null?'—':(v>0?'+':v<0?'−':'±')+fmt(Math.abs(v),1);const cl=v=>v==null||Math.abs(v)<.05?'':v>0?'up':'dn';
 const T=[['Dernière pesée',fmt(last.w,1),' kg',czDM(last.d)],['vs pesée d\'avant',sg(D(last.w,prev&&prev.w)),' kg',prev?czDM(prev.d):'',D(last.w,prev&&prev.w)],['Moy. semaine vs S-1',sg(D(wk0&&wk0.w,wk1&&wk1.w)),' kg',wk0?fmt(wk0.w,1)+' kg · '+wk0.n+' pesée'+(wk0.n>1?'s':''):'',D(wk0&&wk0.w,wk1&&wk1.w)],['Sur 4 semaines',sg(D(last.w,m4&&m4.w)),' kg',m4?'depuis le '+czDM(m4.d):'',D(last.w,m4&&m4.w)]];
 const DL=W.slice(-5).map((x,i,A)=>({...x,dd:i?x.w-A[i-1].w:(W[W.length-6]?x.w-W[W.length-6].w:null)})).reverse();
 const WL=WK.slice(-5).map((x,i,A)=>({...x,dd:i?x.w-A[i-1].w:(WK[WK.length-6]?x.w-WK[WK.length-6].w:null)}));const lo=Math.min(...WL.map(x=>x.w))-.4,hi=Math.max(...WL.map(x=>x.w))+.2;
 return html`<div className="wdd" onClick=${e=>e.stopPropagation()}>
  <div className="wddk">${T.map(([l,v,u,s,d])=>html`<div key=${l}><small>${l}</small><b className=${'num '+cl(d)}>${v}<i>${u}</i></b><em>${s}</em></div>`)}</div>
  <div className="wddc"><div><p className="sdkt">Jour par jour</p>${DL.map(x=>html`<p key=${x.d} className="wddr"><span>${CZ_WD[(czD(x.d).getDay()+6)%7]} ${czDM(x.d)}</span><b className="num">${fmt(x.w,1)}</b><em className=${cl(x.dd)}>${sg(x.dd)}</em></p>`)}</div>
   <div><p className="sdkt">Moyenne par semaine</p>${[...WL].reverse().map(x=>html`<p key=${x.d} className="wddr"><span>Sem. du ${czDM(x.d)}</span><i className="wddb"><u style=${{width:Math.max(6,(x.w-lo)/((hi-lo)||1)*100)+'%'}}></u></i><b className="num">${fmt(x.w,1)}</b><em className=${cl(x.dd)}>${sg(x.dd)}</em></p>`)}</div></div></div>`}

function SdDv({t,d,u}){const v=String(t||'').replace(/[▴▾]/g,'').trim();return html`<span className="sdv">${v}${d?html`<em className=${'sdd '+(d>0?'up':'dn')}>${d>0?'+':'−'}${Math.abs(d)}</em>`:''}</span>`}
/* v550 · fiche séance (sans mode guidé) → bilan coach : séries cochées + ressenti */
function athPerfSet(si,ei,k,fn){try{const cid=ATHP||'valentin-clain';const mon=czIso(czMon());const s=MARG22[si];if(!s)return;const key=mon+'|'+si;const cur=(CZS.ov(cid,'perf')||{})[key];
 const PS=s.ex.map(e=>{let pf='e';return(e.sets||[]).map(x=>{const p=parseSet(x,pf);pf=p.pfx;return p})});const nom=s.name.split('-').slice(1).join('-').trim();
 const base=cur||{wk:mon,si,day:s.day,name:nom,d:czIso(new Date()),n:0,tot:PS.reduce((a,x)=>a+x.length,0),ex:[]};
 const EX=s.ex.map((e,i)=>{const le=(base.ex||[]).find(y=>y.n===e.n);const p=PS[i].map(x=>({r:parseInt(x.reps)||0,k:numKg(x.kgTxt)||0}));return le?{...le,p:le.p&&le.p.length?le.p:p}:{n:e.n,s:p.map(()=>null),p}});
 const e=EX[ei];if(!e)return;const ss=[...(e.s||[])];while(ss.length<PS[ei].length)ss.push(null);const P0=PS[ei][k]||{};ss[k]=fn(ss[k]||null,{r:parseInt(P0.reps)||0,k:numKg(P0.kgTxt)||0});EX[ei]={...e,s:ss};
 const ALL=EX.concat((base.ex||[]).filter(y=>!s.ex.some(x=>x.n===y.n)));let n=0,ton=0,tonP=0;ALL.forEach(x=>{(x.s||[]).forEach(z=>{if(z){n++;ton+=(+z.k||0)*(+z.r||0)}});(x.p||[]).forEach(z=>{tonP+=(+z.k||0)*(+z.r||0)})});
 CZS.put(cid,'perf',key,{...base,ex:ALL,n,tonR:Math.round(ton),tonP:base.tonP||Math.round(tonP),upd:Date.now()})}catch(e){}}
function sdSaveFeel(cid,mon,D,S,iso,e,j,r){const key=mon+'|'+D.si;const cur=(CZS.ov(cid,'perf')||{})[key];const kgP=(x,z)=>czRk(x._X,+(czAddMode(x._X)&&z.add!=null?z.add:z.cr)||0);
 const base=cur||{wk:mon,si:D.si,day:S.day,name:sessNom(S),d:iso,n:0,tot:S.ex.reduce((a,x)=>a+x.sets.length,0),tonP:Math.round(S._ton||0),ex:[],manual:1};
 const EX=S.ex.map(x=>{const le=(base.ex||[]).find(y=>y.n===x.n);return le?{...le}:{n:x.n,s:x.sets.map(()=>null),p:(x._S||[]).map(z=>({r:+z.rep||0,k:kgP(x,z)}))}});
 const ix=S.ex.indexOf(e);const le=EX[ix];const ss=[...(le.s||[])];while(ss.length<e.sets.length)ss.push(null);const P0=(e._S||[])[j]||{};
 ss[j]={...(ss[j]||{r:+P0.rep||0,k:kgP(e,P0)}),rpe:r.rpe??null,rir:r.rir??null,mus:r.mus??null,musN:r.musN||''};EX[ix]={...le,s:ss};
 const ALL=EX.concat((base.ex||[]).filter(y=>!S.ex.some(x=>x.n===y.n)));let n=0,ton=0;ALL.forEach(x=>(x.s||[]).forEach(z=>{if(z){n++;ton+=(+z.k||0)*(+z.r||0)}}));
 CZS.put(cid,'perf',key,{...base,ex:ALL,n,tonR:Math.round(ton),upd:Date.now()});try{czToast&&czToast('Ressenti enregistré')}catch(x){}}
function sdLogs(cid){try{return CZS.ov(cid,'perf')||{}}catch(e){return{}}}
function sdLogStat(l){if(!l)return null;let done=0,tot=0,ton=0;(l.ex||[]).forEach(e=>{(e.p||e.s||[]).forEach((_,j)=>{tot++;const z=(e.s||[])[j];if(z){done++;ton+=(+z.k||0)*(+z.r||0)}})});return{done,tot:l.tot||tot,ton:l.tonR!=null?l.tonR:ton,tonP:l.tonP||0}}
/* semaine prochaine (verrou coach) */
const czNxD=()=>czAdd(czMon(),7);
function czNxAuto(k){if(k!=='diet')return false;const n=new Date();const fr=new Date(czMon()+'T18:00:00');fr.setDate(fr.getDate()+4);return n>=fr}
function czNxUnl(cid,k){const o=(((CZS.ov(cid,'cfg')||{}).nxv)||{})[czNxD()]||{};const man=o[k]===false;const mon=new Date(czNxD()+'T00:00:00');let at=mon;if(k==='diet'&&!man){at=new Date(czMon()+'T18:00:00');at.setDate(at.getDate()+4)}
 const ms=Math.max(0,at-new Date());const dd=Math.floor(ms/864e5),hh=Math.floor(ms%864e5/36e5),mm=Math.floor(ms%36e5/6e4);const inn=dd?dd+' j '+hh+' h':hh?hh+' h '+String(mm).padStart(2,'0'):mm+' min';
 const dz=Math.round((new Date(czIso(at)+'T00:00:00')-new Date(czIso(new Date())+'T00:00:00'))/864e5);const jr0=at.toLocaleDateString('fr-FR',{weekday:'long'});const jr=dz===0?'aujourd’hui':dz===1?'demain':jr0.charAt(0).toUpperCase()+jr0.slice(1);const when=jr+(dz>1?' '+czDM(czIso(at)):'')+(at.getHours()?' à '+String(at.getHours()).padStart(2,'0')+':00':'');
 return{man,at,inn,when,txt:(man?'Verrouillée par ton coach · au plus tard ':'Se déverrouille ')+when}}
function czNxVis(cid,k){const o=(((CZS.ov(cid,'cfg')||{}).nxv)||{})[czNxD()]||{};return o[k]==null?czNxAuto(k):!!o[k]}
function athNextSess(cid){try{let C=czClient(cid);if(!C)return null;const nd=czNxD();if(czOffWk(cid,nd,'tr')&&!czMvAny(cid,nd))return{none:1};if(!(C.weeks||[]).some(w=>w.d===nd))return{none:1};const gN=store.get('gym-now',null);if(gN&&czLib().gyms[gN])C={...C,gym:gN};const C1=czOn(C,nd);const chg=C1!==C;C=C1;const NA=czProgAt(C,nd);const wi=NA?NA.k:czWeekIdx(C,nd);const b=C.maquette&&C.maquette.ex[0];if(!b||wi>=b.weeks.length||(!chg&&wi===czWeekIdx(C)))return{none:1};return{S:czAthSess(C,wi,0),wk:C.weeks.find(w=>w.d===nd)}}catch(e){return{none:1}}}
function SeanceDesk({demo}){useCS();const days0Def=(()=>{const w=(new Date().getDay()+6)%7;const dd=SD_DN.map(d=>MARG22.find(x=>x.day===d));return dd[w]?w:(dd.slice(w).findIndex(Boolean)>=0?w+dd.slice(w).findIndex(Boolean):Math.max(0,dd.findIndex(Boolean)))})();const[g,setG]=usePersist('guided',false);const[rc,setRc]=useState(null);const[wv,setWv]=useState(0);const[fz,setFz]=useState(null);const[reports,setReports]=usePersist('reports',[]);const wk=weekNow();const wd0=(new Date().getDay()+6)%7;const cid=ATHP||'valentin-clain';
 const NX=wv?athNextSess(cid):null;const lockN=!czNxVis(cid,'tr');const SS=wv?((NX&&NX.S)||[]):MARG22;const mon=wv?czNxD():czIso(czMon());const wd=wv?-1:wd0;
 const days=SD_DN.map((d,i)=>{const si=SS.findIndex(x=>x.day===d);return{d,i,si,s:si>=0?SS[si]:null,n:czD(czAdd(mon,i)).getDate(),lbl:wv?(si>=0?'':'Repos'):(WEEKP[i]||{}).s||'Repos'}});
 const def0=()=>days0Def;const[sel0,setSel]=useState(days0Def);const sel=sel0<0?Math.max(0,days.findIndex(x=>x.s)):sel0;const D=days[sel]||days[0];const S=wv&&lockN?null:D.s;
 if(g)return html`<${GuidedSeance} demo=${demo} onExit=${()=>setG(false)}/>`;
 if(rc!=null)return html`<div className="tabv r"><${SeanceRecap} si0=${rc} onBack=${()=>setRc(null)}/></div>`;
 const P=wv?[]:(typeof ATH_CARDIO!=='undefined'&&ATH_CARDIO[sel])||[];const X=wv?[]:(typeof ATH_SPE!=='undefined'&&ATH_SPE[sel])||[];
 const LG=wv?{}:sdLogs(cid);const today=czIso(new Date());const logOf=x=>x&&x.si>=0?LG[mon+'|'+x.si]:null;
const iso=czAdd(mon,sel);const L0=logOf(D);const st=sdLogStat(L0);const rv=L0&&L0.rv;
 const tonT=SS.reduce((a,s)=>a+(s._ton||0),0),tonP=wv?MARG22.reduce((a,s)=>a+(s._ton||0),0):(PREV22.ton||[]).reduce((a,b)=>a+(+b||0),0);const dT=tonP?(tonT/tonP-1)*100:null;
 const WS=days.filter(x=>x.s).map(x=>({x,l:logOf(x),st:sdLogStat(logOf(x)),past:czAdd(mon,x.i)<=today}));const doneN=WS.filter(w=>w.l&&w.l.end).length;const tonR=WS.reduce((a,w)=>a+(w.st?w.st.ton:0),0);
 const mxT=Math.max(1,...days.map(x=>x.s?x.s._ton:0));const nxt=!S?(days.slice(sel+1).find(x=>x.s)||days.find(x=>x.s)):null;const sets=S?S.ex.reduce((a,e)=>a+e.sets.length,0):0;
 const H=Object.entries(sdLogs(cid)).filter(([k,l])=>l&&l.d&&(l.end||sdLogStat(l).done)).sort((a,b)=>(a[1].d<b[1].d?1:-1)).slice(0,8);
 const PBS=WS.flatMap(w=>(w.l&&w.l.rv&&w.l.rv.pb||[]).map(p=>[sessNom(w.x.s),p]));
 const status=!S?null:L0&&L0.end?'ok':st&&st.done?'part':iso<today?'miss':iso===today?'today':'next';
 const stLbl={ok:'Séance faite',part:'Commencée · '+(st?st.done+'/'+st.tot+' séries':''),miss:'Pas encore validée',today:'Prévue aujourd\'hui',next:'À venir'}[status];
 return html`<div className="sdk">
  <header className="sdkh"><div><p className="gdate">${wv?'Semaine prochaine · '+czDM(mon)+' → '+czDM(czAdd(mon,6)):'Semaine '+wk.wn+' · '+(wk.lbl.split('·')[1]||'')}</p><h2 className="hello">Entraînement</h2></div><div className="sdkha"><div className="sdkwv"><button className=${wv?'':'on'} onClick=${()=>{setWv(0);setSel(def0())}}>Cette semaine</button><button className=${wv?'on':''} onClick=${()=>{setWv(1);setSel(-1)}}>${lockN?html`<${Ic} n="lock" s=${12}/>`:''}Semaine prochaine</button></div><${GymPick}/><${RcBtn} onClick=${()=>setRc(Math.max(0,MARG22.findIndex(x=>x.day===SD_DN[wd0])))}/></div></header>
  <nav className="sdkw">${days.map(x=>{const l=logOf(x);const ok=l&&l.end;const pa=!ok&&l&&sdLogStat(l).done;const ms=x.s&&!l&&czAdd(mon,x.i)<today;return html`<button key=${x.i} className=${(x.i===sel?'on ':'')+(x.i===wd?'td ':'')+(x.s?'se':'rest')} onClick=${()=>setSel(x.i)}>
   <span className="sdkwd"><small>${x.d.slice(0,3)}</small><b className="num">${x.n}</b>${ok?html`<em className="ok">✓ faite</em>`:pa?html`<em className="pa">en cours</em>`:ms?html`<em className="ms">à valider</em>`:x.i===wd?html`<em>auj.</em>`:''}</span>
   <span className="sdkwn">${wv&&lockN&&x.s?html`<${Ic} n="lock" s=${12}/> Séance`:x.s?sessNom(x.s):String(x.lbl).split('·')[0].trim()}</span>
   <span className="sdkwm">${wv&&lockN&&x.s?html`<i>verrouillée</i>`:x.s?html`<i><${Ic} n="lift" s=${11}/>${x.s.ex.length} exos</i><i>${fmt(x.s._ton/1000,1)} t</i>${l&&l.rv&&SD_FEEL[l.rv.feel]?html`<i style=${{color:SD_FEEL[l.rv.feel][1]}}>${SD_FEEL[l.rv.feel][0]}</i>`:''}`:html`<i><${Ic} n="moon" s=${11}/>récup</i>`}</span>
   <u className=${ok?'ok':''} style=${{width:x.s?Math.round(x.s._ton/mxT*100)+'%':'0%'}}></u></button>`})}</nav>
  <div className="sdkb">
   <main className="glass sdkm">${wv&&(lockN||(NX&&NX.none))?html`<div className="sdkrest sdklock"><span className="sdkri"><${Ic} n=${lockN?'lock':'calendar'} s=${30}/></span><p className="gdate">Semaine du ${czDM(mon)} au ${czDM(czAdd(mon,6))}</p><h3>${lockN?'Semaine verrouillée':'Pas encore programmée'}</h3>${lockN?(()=>{const U=czNxUnl(cid,'tr');return html`<div className="nkxu sdku"><span><${Ic} n="lock" s=${13}/>${U.man?'Verrouillée par ton coach':'Se déverrouille'}</span><b>${U.man?'au plus tard '+U.when:U.when}</b><em className="num">dans ${U.inn}</em></div><p className="admut">Ton coach peut l’ouvrir avant. Concentre-toi sur cette semaine.</p>`})():html`<p className="admut">Ton coach n'a pas encore préparé la semaine suivante.</p>`}<button className="sdknx" onClick=${()=>{setWv(0);setSel(days0Def)}}><small>Revenir à</small><b>Cette semaine</b><${Ic} n="chev" s=${15}/></button></div>`:S?html`
    <div className="sdkmh"><div><p className="gdate">${D.d} ${D.n}${sel===wd?' · aujourd\'hui':''}</p><h3>${sessNom(S)}</h3><span className=${'sdks0 '+status}>${stLbl}${L0&&L0.d&&L0.d!==iso?' · le '+czDM(L0.d):''}</span></div>
     <div className="sdkk">${[['Exercices',S.ex.length,''],['Séries',st&&st.done?st.done+'/'+sets:sets,''],['Tonnage',st&&st.ton?fmt(st.ton/1000,1)+' / '+fmt(S._ton/1000,1):fmt(S._ton/1000,1),' t'],['Durée',S._min,' min'],['Intensité',Math.round((S.int||0)*100),' %']].map(([l,v,u])=>html`<div key=${l}><small>${l}${l==='Tonnage'&&st&&st.ton?' fait / prévu':''}</small><b className="num">${v}<i>${u}</i></b></div>`)}</div></div>
    ${iso<=today&&html`<div className="sdkrv">${rv?html`<span className="sdkrf" style=${{'--c':(SD_FEEL[rv.feel]||[])[1]||'#fff'}}><small>Ressenti</small><b>${(SD_FEEL[rv.feel]||['—'])[0]}</b></span>${(rv.pb||[]).map(p=>html`<span key=${p} className="sdkpb"><${Ic} n="warn" s=${11}/>${p}</span>`)}${rv.note?html`<p className="sdkrn">« ${rv.note} »</p>`:''}`:html`<p className="admut" style=${{margin:0}}>Pas encore de bilan pour cette séance.</p>`}<div className="sdkrvb"><${SessLate} si=${D.si}/></div></div>`}
    ${(P.length||X.length)?html`<div className="sdkx">${P.map((p,i)=>html`<span key=${'c'+i}><${Ic} n="heart" s=${12}/>${p.t||p.n||'Cardio'}${p.min?' · '+p.min+' min':''}</span>`)}${X.map((x,i)=>html`<span key=${'s'+i}><${Ic} n="bolt" s=${12}/>${x.t}${x.min?' · '+x.min+' min':''}</span>`)}</div>`:''}
    <div className="sdkg" style=${{gridTemplateColumns:S.ex.length<=2?'repeat('+S.ex.length+',minmax(0,1fr))':S.ex.length<=4?'repeat(2,minmax(0,1fr))':S.ex.length<=6?'repeat(3,minmax(0,1fr))':'repeat(auto-fill,minmax(330px,1fr))'}}>${S.ex.map((e,i)=>{const le=L0&&(L0.ex||[]).find(x=>x.n===e.n);const canF=!wv&&iso<=today;const hasF=canF||!!(le&&(le.s||[]).some(Boolean));const kgO=z=>czRk(e._X,+(czAddMode(e._X)&&z.add!=null?z.add:z.cr)||0);return html`<article key=${i} className="sdx">
     <header><span className="sdxi num">${i+1}</span><div><b>${e.n}</b><small>${[e.m,e.eq].filter(Boolean).join(' · ')}</small></div>${e.test?html`<em className="sdxb t">Test</em>`:e.meth?html`<em className="sdxb">${e.meth}</em>`:''}${le&&(le.s||[]).some(Boolean)?html`<em className="sdxb f">${(le.s||[]).filter(Boolean).length}/${e.sets.length} faites</em>`:''}</header>
     ${(()=>{const tp=e.sets.some(r=>sdTempo(r[2]));return html`<table><thead><tr><th></th><th>Reps</th><th>Charge</th>${tp?html`<th>Tempo</th>`:''}<th>Repos</th>${hasF?html`<th className="sdf">Fait</th>`:''}</tr></thead><tbody>${e.sets.map((r,j)=>{const S0=e._S&&e._S[j],P0=!e.test&&e._P&&e._P[j];const dr=S0&&P0&&+S0.rep&&+P0.rep?Math.round(+S0.rep-+P0.rep):0;const dk=S0&&P0&&!e.ld?kgO(S0)-kgO(P0):0;const z=le&&(le.s||[])[j];const okR=z&&S0&&(+z.r||0)>=(+S0.rep||0),okK=z&&S0&&Math.round(+z.k||0)>=kgO(S0);return html`<tr key=${j} className=${canF?'sdcl':''} title=${canF?'Noter le ressenti de la série':''} onClick=${canF?()=>setFz({e,j}):null}><td className="num">${j+1}</td><td><${SdDv} t=${String(r[0]).replace(/\s*x$/,'')} d=${dr} u=" rep"/></td><td><${SdDv} t=${String(r[1]).replace(/kg/,' kg')} d=${dk} u=" kg"/></td>${tp?html`<td className="sdt">${sdTempo(r[2])}</td>`:''}<td className="sdt">${String(r[3]).replace('min ',':').replace('s','')}</td>${hasF?html`<td className=${'sdf '+(z?(okR&&okK?'ok':'lo'):'no')}>${z?html`${+z.r||0} × ${Math.round(+z.k||0)} kg${z.parts&&z.parts.length>1?html`<i className="tspt"> en ${z.parts.length} fois : ${z.parts.join(' + ')}</i>`:''}${z.rpe!=null?html`<i> RPE ${z.rpe}</i>`:''}${z.rir!=null?html`<i> RIR ${z.rir>=4?'4+':z.rir}</i>`:''}${z.mus?html`<i className="sdfm" style=${{'--h':z.mus}}>${(FEEL_M.find(m=>m[0]===z.mus)||[])[1]}</i>`:''}`:canF?html`<span className="sdadd">+ ressenti</span>`:'—'}</td>`:''}</tr>`})}</tbody></table>`})()}
     ${(e.cue||e.note)?html`<p className="sdxn">${e.cue?html`<b>Focus</b> ${e.cue}`:''}${e.cue&&e.note?' · ':''}${e.note||''}</p>`:''}</article>`})}</div>`
   :html`<div className="sdkrest"><span className="sdkri"><${Ic} n="moon" s=${30}/></span><p className="gdate">${D.d} ${D.n}</p><h3>${String(D.lbl).split('·')[0].trim()||'Repos'}</h3><p className="admut">Récupération : marche légère, sommeil, hydratation.</p>
     ${(P.length||X.length)?html`<div className="sdkx c">${P.map((p,i)=>html`<span key=${'c'+i}><${Ic} n="heart" s=${12}/>${p.t||p.n||'Cardio'}${p.min?' · '+p.min+' min':''}</span>`)}${X.map((x,i)=>html`<span key=${'s'+i}><${Ic} n="bolt" s=${12}/>${x.t}${x.min?' · '+x.min+' min':''}</span>`)}</div>`:''}
     ${nxt&&html`<button className="sdknx" onClick=${()=>setSel(nxt.i)}><small>Prochaine séance · ${nxt.d}</small><b>${sessNom(nxt.s)}</b><${Ic} n="chev" s=${15}/></button>`}</div>`}</main>
   <aside className="sdks">
    <${CoachSessNote}/>
    ${wv&&lockN?html`<section className="glass sdkc sdkwb"><p className="sdkt"><${Ic} n="lock" s=${13}/>Semaine prochaine</p><p className="admut" style=${{margin:0}}>${czNxUnl(cid,'tr').txt}</p></section>`:html`<section className="glass sdkc sdkwb"><p className="sdkt"><${Ic} n="check2" s=${13}/>${wv?'Semaine prochaine':'Bilan de la semaine'}<em>${doneN} / ${WS.length}</em></p>
     <div className="sdkwbk"><div><small>Tonnage fait</small><b className="num">${fmt(tonR/1000,1)}<i> / ${fmt(tonT/1000,1)} t</i></b></div><div><small>vs semaine passée</small><b className=${'num '+(dT==null?'':dT>=0?'up':'dn')}>${dT==null?'—':(dT>=0?'+':'−')+fmt(Math.abs(dT))}<i> % prévu</i></b></div></div>
     <div className="sdkwl">${WS.map(w=>{const ok=w.l&&w.l.end;const f=w.l&&w.l.rv&&SD_FEEL[w.l.rv.feel];return html`<button key=${w.x.i} className=${w.x.i===sel?'on':''} onClick=${()=>setSel(w.x.i)}><span className=${'sdkwi '+(ok?'ok':w.st&&w.st.done?'pa':w.past?'ms':'')}>${ok?'✓':w.st&&w.st.done?'…':''}</span><span><b>${sessNom(w.x.s)}</b><small>${w.x.d}${w.st&&w.st.done?' · '+w.st.done+'/'+w.st.tot+' séries · '+fmt(w.st.ton/1000,1)+' t':''}</small></span>${f?html`<em style=${{color:f[1]}}>${f[0]}</em>`:''}</button>`})}</div>
     ${PBS.length>0&&html`<div className="sdkpbs">${PBS.map(([n,p],i)=>html`<span key=${i}><${Ic} n="warn" s=${11}/>${p}<small> · ${n}</small></span>`)}</div>`}</section>`}
    <section className="glass sdkc sdkhi"><p className="sdkt"><${Ic} n="clock" s=${13}/>Dernières séances</p>
     ${H.length?H.map(([k,l])=>{const t=sdLogStat(l);const f=l.rv&&SD_FEEL[l.rv.feel];return html`<div key=${k} className="sdkhr"><span><b>${l.name||'Séance'}</b><small>${czDM(l.d)} · ${t.done}/${t.tot} séries${t.ton?' · '+fmt(t.ton/1000,1)+' t':''}</small></span>${f?html`<em style=${{color:f[1]}}>${f[0]}</em>`:l.end?html`<em className="ok">✓</em>`:html`<em>en cours</em>`}</div>`}):html`<p className="admut">Aucune séance enregistrée pour l'instant.</p>`}</section>
   </aside></div>
  ${fz&&S&&html`<${FeelSheet} title=${'Série '+(fz.j+1)} eyebrow=${fz.e.n.trim()} mus=${athMusN(fz.e.m)} init=${(()=>{const le=L0&&(L0.ex||[]).find(x=>x.n===fz.e.n);const z=le&&(le.s||[])[fz.j];return z?{rpe:z.rpe??null,rir:z.rir??null,mus:z.mus??null}:null})()} onClose=${()=>setFz(null)} onSend=${r=>{sdSaveFeel(cid,mon,D,S,iso,fz.e,fz.j,r);if(r.c||r.t)setReports([{...r,key:D.si+'-'+S.ex.indexOf(fz.e),set:fz.j,ts:Date.now(),d:today,sess:sessNom(S),ex:fz.e.n},...(reports||[])])}}/>`}</div>`}

/* ═════ v492 · semaine prochaine verrouillable · calendrier protocole ordi · points faibles (ratios + avis visuel) · recadrage des points suivis ═════ */

/* ── coach : verrou de la semaine prochaine (entraînement / diète) — verrouillée par défaut ── */
function CzNextLock({c,k}){useCS();const wd=czNxD();const all=(CZS.ov(c.id,'cfg')||{}).nxv||{};const o=all[wd]||{};const au=czNxAuto(k);const man=o[k]!=null;const on=man?!!o[k]:au;
 const tg=()=>{const v=!on;const n={...o};if(v===au)delete n[k];else n[k]=v;CZS.set(c.id,'cfg','nxv',{...all,[wd]:n},(v?'Semaine prochaine visible':'Semaine prochaine verrouillée')+' · '+(k==='tr'?'entraînement':'diète'));czToast(v?'Semaine prochaine ouverte':'Semaine prochaine verrouillée')};
 return html`<button type="button" className=${'smlock'+(on?' on':'')} aria-pressed=${on} aria-label=${on?'Verrouiller la semaine prochaine':'Déverrouiller la semaine prochaine'} title=${'Semaine du '+czDM(wd)} onClick=${tg}><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round"><path className="sh" d="M7.5 11V7.5a4.5 4.5 0 0 1 9 0V11"/><rect x="4.5" y="11" width="15" height="10" rx="3.2" fill="currentColor" stroke="none"/></svg></button>`}

/* ── athlète : diète de la semaine prochaine (même calcul que la semaine en cours) ── */
function athDietWeek(C,cw){if(!C||!cw)return null;const v=czDietFor(C,cw).v;const conv=meals=>(meals||[]).filter(m=>m.items&&m.items.length).map(m=>{const items=m.items.map(it=>{const[n,st]=czSplitFood(it.f);return[n,st,Math.round(czGrams(it))]}).filter(x=>x[2]>0);return{t:m.t,h:(C.dcfg&&C.dcfg.times&&m.h)||'',items}});
 const mode=czWeekMode(C,cw);const AD=(((CZS.ov(C.id,'adiet')||{}).v)||{}).diets||[];
 const day=di=>{if(mode==='libre')return[];if(mode==='macros'){const d=AD.find(x=>(x.days||[]).includes(di))||AD[0];return d?conv(d.meals):[]}if(!v)return[];const a=czAltFor(v,di,C,cw.d);return conv(a?a.meals:v.meals)};
 return{mode,obj:{k:+cw.kcal||0,p:+cw.p||0,g:+cw.g||0,l:+cw.l||0},note:cw.dnote||'',days:[0,1,2,3,4,5,6].map(day),s:cw.s}}
/* v581 · nutrition : glisser la barre des jours = semaine précédente / suivante (futur : seulement si le coach l'a débloquée) */
function useWeekSwipe(go){const r=useRef(null);return{onPointerDown:e=>{r.current={x:e.clientX,y:e.clientY,t:Date.now()}},onPointerUp:e=>{const d=r.current;r.current=null;if(!d)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.4&&Date.now()-d.t<800){go(dx<0?1:-1);somaHap&&somaHap(8)}},onPointerCancel:()=>{r.current=null}}}
function NutWeekView({wof,setWof}){useCS();const cid=ATHP||'valentin-clain';const[di,setDi]=useState(0);let C=null;try{C=czClient(cid)}catch(e){}
 const d0=czAdd(czMon(),7*wof);const cw=C&&(C.weeks||[]).find(w=>w.d===d0);const fut=wof>0;const vis=!fut||(wof===1&&czNxVis(cid,'diet'));
 const W=vis&&cw?athDietWeek(C,cw):null;const sw=useWeekSwipe(k=>setWof(wof+k));
 const lab=wof===-1?'Semaine dernière':wof===1?'Semaine prochaine':(wof<0?'Il y a '+(-wof)+' semaines':'Dans '+wof+' semaines');
 return html`<div className="gwrap nwv" style=${{gap:12}}>
  <div className="nwvh"><button className="nwva" onClick=${()=>setWof(wof-1)} aria-label="Semaine précédente"><${Ic} n="chev" s=${14}/></button><div><b>${lab}</b><small>${czDM(d0)} → ${czDM(czAdd(d0,6))}${cw&&cw.s!=null?' · S'+cw.s:''}</small></div><button className="nwva r" onClick=${()=>setWof(wof+1)} aria-label="Semaine suivante"><${Ic} n="chev" s=${14}/></button></div>
  <div className="dselw" ...${sw} style=${{touchAction:'pan-y'}}><div className="row dsel" role="tablist">${CZ_WD.map((d,i)=>html`<button key=${i} role="tab" aria-selected=${di===i} className=${'dch'+(di===i?' on':'')+(vis?'':' lk')} onClick=${()=>setDi(i)}><span>${d}</span><b>${czD(czAdd(d0,i)).getDate()}</b></button>`)}</div></div>
  ${!vis?html`<div className="glass nwlk"><span><${Ic} n="lock" s=${22}/></span><b>Semaine verrouillée</b><small>Ton coach ne l'a pas encore débloquée. Tu la découvriras dès qu'il l'ouvrira.</small></div>`
   :!W?html`<div className="glass nwlk"><span><${Ic} n="food" s=${22}/></span><b>Pas de diète enregistrée</b><small>${fut?'Pas encore préparée par ton coach.':'Aucune diète pour cette semaine.'}</small></div>`
   :html`<div className="glass nwk"><div className="nkxk">${[['kcal',W.obj.k],['P',W.obj.p],['G',W.obj.g],['L',W.obj.l]].map(([l,v])=>html`<span key=${l}><small>${l}</small><b className="num">${v||'—'}</b></span>`)}</div>${W.note?html`<p className="admut" style=${{margin:'8px 0 0'}}>${W.note}</p>`:''}</div>
    ${W.days[di].length?W.days[di].map((m,i)=>html`<div key=${i} className="glass nkxm nwm"><p><b>${m.t}</b>${m.h?html`<small> · ${m.h}</small>`:''}</p>${m.items.map((it,j)=>html`<div key=${j}><span>${it[0]}${it[1]?html`<small> · ${it[1]}</small>`:''}</span><b className="num">${it[2]} g</b></div>`)}</div>`):html`<div className="glass nwlk"><b>${W.mode==='libre'?'Journée libre':'Aucun repas prévu'}</b><small>${W.mode==='libre'?'Macros à respecter.':'Rien de prévu ce jour-là.'}</small></div>`}`}
  <button className="btn ghost nwbk" onClick=${()=>setWof(0)}>Revenir à cette semaine</button></div>`}
function NutNextCard(){useCS();const cid=ATHP||'valentin-clain';const[o,setO]=useState(false);const[di,setDi]=useState(0);let C=null;try{C=czClient(cid)}catch(e){}const nd=czNxD();const cw=C&&(C.weeks||[]).find(w=>w.d===nd);const vis=czNxVis(cid,'diet');
 const W=vis&&cw?athDietWeek(C,cw):null;
 return html`<div className=${'glass nkx'+(vis?'':' lk')}><div className="nkxh"><span className="nkxi"><${Ic} n=${vis?'calendar':'lock'} s=${16}/></span><div><b>Semaine prochaine</b><small>${czDM(nd)} → ${czDM(czAdd(nd,6))}</small></div>${vis&&W?html`<button className="chip" onClick=${()=>setO(true)}>Voir<${Ic} n="chev" s=${12}/></button>`:''}</div>
  ${!vis?(()=>{const U=czNxUnl(cid,'diet');return html`<div className="nkxu"><span><${Ic} n="lock" s=${13}/>${U.man?'Verrouillée par ton coach':'Se déverrouille'}</span><b>${U.man?'au plus tard '+U.when:U.when}</b><em className="num">dans ${U.inn}</em></div>`})():!cw?html`<p className="admut">Pas encore préparée par ton coach.</p>`:html`<div className="nkxk">${[['kcal',W.obj.k],['P',W.obj.p],['G',W.obj.g],['L',W.obj.l]].map(([l,v])=>html`<span key=${l}><small>${l}</small><b className="num">${v||'—'}</b></span>`)}</div><p className="admut" style=${{margin:0}}>Mode ${W.mode}${W.note?' · '+W.note:''}</p>`}
  ${o&&W&&html`<${GSheet} title="Semaine prochaine" eyebrow=${'Diète · '+czDM(nd)+' → '+czDM(czAdd(nd,6))} icon="food" onClose=${()=>setO(false)}>
   <div className="nkxd">${CZ_WD.map((d,i)=>html`<button key=${i} className=${di===i?'on':''} onClick=${()=>setDi(i)}>${d}<small>${czD(czAdd(nd,i)).getDate()}</small></button>`)}</div>
   ${W.days[di].length?W.days[di].map((m,i)=>html`<div key=${i} className="nkxm"><p><b>${m.t}</b>${m.h?html`<small> · ${m.h}</small>`:''}</p>${m.items.map((it,j)=>html`<div key=${j}><span>${it[0]}${it[1]?html`<small> · ${it[1]}</small>`:''}</span><b className="num">${it[2]} g</b></div>`)}</div>`):html`<p className="admut">${W.mode==='libre'?'Journée libre (macros à respecter).':'Aucun repas prévu ce jour-là.'}</p>`}
  </${GSheet}>`}</div>`}

/* ── protocole : calendrier ordi (grand calendrier + détail du jour) ── */
function ChemCalDesk({c,onClose}){useCS();const t=czIso(new Date());const[m0,setM0]=useState(()=>t.slice(0,7)+'-01');const[sel,setSel]=useState(t);
 const y=+m0.slice(0,4),mo=+m0.slice(5,7)-1;const first=new Date(y,mo,1);const off=(first.getDay()+6)%7;const n=new Date(y,mo+1,0).getDate();const last=czIso(new Date(y,mo,n));
 let D=[];try{D=czDoseState(c.id,czDoses(c,czAdd(m0,-7),czAdd(last,7)))}catch(e){}const mols=[...new Set(czDoses(c,czAdd(t,-120),czAdd(t,365)).map(x=>x.m))];const col=m=>CZ_MC[Math.max(0,mols.indexOf(m))%CZ_MC.length];
 const L=(()=>{try{return czChem(c.id).log||[]}catch(e){return[]}})();const extra=L.filter(x=>x.st==='extra'||(x.st==='ok'&&!x.pk));
 const dayL=d=>D.filter(x=>x.eff===d);const S=dayL(sel);const Sx=extra.filter(x=>x.d===sel);
 const ph=czCycles(c).flatMap(cy=>cy.phases.map(p=>({...p,cy:cy.nom}))).filter(p=>p.deb<=last&&(!p.fin||p.fin>=m0));
 const inM=D.filter(x=>x.eff>=m0&&x.eff<=last&&x.eff<=t&&x.st!=='hist');const okN=inM.filter(x=>x.st==='ok').length,miss=inM.filter(x=>x.st==='miss').length,skip=inM.filter(x=>x.st==='skip').length;
 const LB={ok:'faite',skip:'sautée',shift:'décalée',miss:'non faite',due:'aujourd\'hui',todo:'prévue',hist:'avant le suivi',extra:'hors plan'};
 const shift=k=>{const d=new Date(y,mo+k,1);setM0(czIso(d))};
 const row=(x,ex)=>{const l=ex?x:x.log;const pr=czProdOf(c.id,x.m);const b=ex?null:czDoseBase(x,pr);const st=ex?'extra':x.st;return html`<div key=${ex?x.id:x.pk} className=${'ccdr '+st}><i style=${{background:col(x.m)}}></i><div><p><b>${x.m}</b><em>${LB[st]||''}</em></p>
   <small>${ex?(x.dose?czCF(x.dose)+' '+(x.u||'mg'):''):czCF(x.q)+' '+x.u+(b?' = '+czCF(b.qty)+' '+b.unit:'')}${!ex&&x.ph?' · '+x.ph:''}</small>
   ${l&&(l.h||l.site||l.note||l.late)?html`<span className="ccdm">${l.h?html`<span><${Ic} n="clock" s=${11}/>${l.h}</span>`:''}${l.d&&!ex&&l.d!==x.d?html`<span>fait le ${czDM(l.d)}</span>`:''}${l.site?html`<span><${Ic} n="pin" s=${11}/>${l.site}</span>`:''}${l.late?html`<span className="w">en retard</span>`:''}${l.note?html`<span>« ${l.note} »</span>`:''}</span>`:''}</div></div>`};
 return html`<div className="ccdk" onClick=${onClose}><div className="ccdkc" onClick=${e=>e.stopPropagation()}>
  <header className="ccdkh"><div><p className="gdate">Protocole</p><h3>Calendrier des prises</h3></div><div className="ccdkn"><button onClick=${()=>shift(-1)} aria-label="Mois précédent">‹</button><b>${first.toLocaleDateString('fr-FR',{month:'long',year:'numeric'})}</b><button onClick=${()=>shift(1)} aria-label="Mois suivant">›</button><button className="chip" onClick=${()=>{setM0(t.slice(0,7)+'-01');setSel(t)}}>Aujourd'hui</button></div><button className="gshx" onClick=${onClose} aria-label="Fermer">✕</button></header>
  <div className="ccdkb"><div className="ccdkl">
   ${ph.length>0&&html`<div className="ccph">${ph.map((p,i)=>html`<span key=${p.id} style=${{'--pc':CZ_PHC[i%CZ_PHC.length]}}>${p.nom} · ${czDM(p.deb)} → ${p.fin?czDM(p.fin):'…'}</span>`)}</div>`}
   <div className="ccdkw">${['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'].map(d=>html`<i key=${d}>${d}</i>`)}</div>
   <div className="ccdkg">${Array.from({length:off},(_,i)=>html`<span key=${'e'+i}></span>`)}${Array.from({length:n},(_,i)=>{const d=czIso(new Date(y,mo,i+1));const X=dayL(d);const ex=extra.filter(x=>x.d===d);const st=X.length?(X.every(x=>x.st==='ok'||x.st==='skip')?'ok':X.some(x=>x.st==='miss')?'miss':d<t?'':'todo'):'';
     return html`<button key=${d} className=${'ccdc'+(d===t?' td':'')+(d===sel?' on':'')+(st?' '+st:'')+(d<t?' past':'')} onClick=${()=>setSel(d)}><b>${i+1}</b><span>${X.slice(0,3).map((x,k)=>html`<i key=${k} className=${x.st} style=${{'--c':col(x.m)}}>${x.st==='ok'?'✓ ':x.st==='miss'?'✕ ':''}${x.m}</i>`)}${X.length>3?html`<i className="more">+${X.length-3}</i>`:''}${ex.map((x,k)=>html`<i key=${'x'+k} className="extra" style=${{'--c':col(x.m)}}>+ ${x.m}</i>`)}</span></button>`})}</div>
   <div className="ccl">${mols.map(m=>html`<span key=${m}><i style=${{background:col(m)}}></i>${m}</span>`)}</div></div>
  <aside className="ccdkr">
   <p className="ash">${new Date(sel+'T12:00').toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'}).toUpperCase()}</p>
   <div className="ccdkl2">${S.length||Sx.length?html`${S.map(x=>row(x))}${Sx.map(x=>row(x,1))}`:html`<p className="admut">Aucune prise ce jour-là.</p>`}</div>
   <div className="ccdks"><p className="ash">CE MOIS-CI (jusqu'à aujourd'hui)</p><div><span className="ok"><b className="num">${okN}</b>faites</span><span className="ms"><b className="num">${miss}</b>non faites</span><span><b className="num">${skip}</b>sautées</span></div></div>
  </aside></div></div></div>`}

/* ── points faibles : ratios + avis visuel (humain) ── */
const WK_Z=['Épaules','Pectoraux','Dos · largeur','Dos · épaisseur','Trapèzes','Biceps','Triceps','Avant-bras','Abdos / taille','Quadriceps','Ischios','Fessiers','Mollets'];
const WK_PART={Epaules:['Épaules'],Poitrine:['Pectoraux'],Bras:['Biceps','Triceps'],Fessiers:['Fessiers'],Cuisse:['Quadriceps'],Mollet:['Mollets'],Nuque:['Trapèzes'],Taille:['Abdos / taille']};
const WK_LV=[[-1,'Point fort','#30D158'],[0,'Équilibré','#8E8E93'],[1,'Léger retard','#64D2FF'],[2,'Retard','#0A84FF'],[3,'Gros retard','#FF9F0A']];
function wkVisual(cid){const L=((CZS.ov(cid,'wkp')||{}).list)||[];return[...L].sort((a,b)=>a.d<b.d?1:-1)}
function wkZoneOf(k){const f=String(k);if(/avant-bras/i.test(f))return'Avant-bras';if(/^nuque|^cou/i.test(f))return'Trapèzes';if(/[ée]paule/i.test(f))return'Épaules';if(/pector|poitrine/i.test(f))return'Pectoraux';if(/biceps|^bras/i.test(f))return'Bras';if(/mollet/i.test(f))return'Mollets';if(/cuisse/i.test(f))return'Quadriceps';if(/fessier/i.test(f))return'Fessiers';return null}
function wkSrc(c){const C=[];try{const m=(c.circ||[]).at(-1);if(m)C.push({d:m.d,m,P:m['Poignés']})}catch(e){}try{const b=czBilansOf(c).filter(x=>x.mens&&Object.keys(x.mens).length).sort((a,b)=>a.d<b.d?1:-1)[0];if(b){let m=b.mens;try{if(ATHP===c.id||(!ATHP&&c.id==='valentin-clain')){const mm=mergedMens();if(mm)m=mm.mens}}catch(e){}C.push({d:b.d,m,P:(c.id===(ATHP||'valentin-clain')?ME.poignet:null)})}}catch(e){}return C.sort((a,b)=>a.d<b.d?1:-1)[0]||null}
function wkFormula(z,S,fem){const m=S.m||{};const W=+(m['Taille haute']??m['T.de Taille (H)'])||null;const P=+(S.P??m['Poignés']??m['Poignet'])||null;const t=W?' '+fmt(W,1):'',p=P?' '+fmt(P,1):'';
 return({'Épaules':(fem?'1,45':'1,618')+' × taille haute'+t,'Pectoraux':(fem?'1,3':'1,43')+' × taille haute'+t,'Bras':(fem?'2,1':'2,52')+' × poignet'+p,'Trapèzes':'cou = '+(fem?'2,1':'2,52')+' × poignet'+p,'Mollets':(fem?'2,1':'2,52')+' × poignet'+p,'Avant-bras':'1,88 × poignet'+p,'Quadriceps':'mi-cuisse = 0,76 × taille haute'+t,'Fessiers':(fem?'1,43':'1,2')+' × taille haute'+t})[z]||''}
function wkRatios(c){const S=wkSrc(c);if(!S)return{d:null,R:[]};const fem=c.sexe==='Femme';const G={};Object.entries(S.m).forEach(([k,v])=>{if(v==null||v===''||isNaN(+v))return;const z=wkZoneOf(k);if(!z)return;const id=mensIdeal(k,S.m,S.P,fem);if(!id)return;(G[z]=G[z]||{v:[],id}).v.push(+v)});
 return{d:S.d,R:Object.entries(G).map(([z,o])=>{const v=o.v.reduce((a,b)=>a+b,0)/o.v.length;const need=Math.round((o.id-v)*10)/10;return{z,v,id:o.id,need:Math.max(0,need),sc:v/o.id,l:'Idéal '+fmt(o.id,1)+' cm',f:wkFormula(z,S,fem),src:'ratio classique'}})}}
const WK_VCM={'-1':0,'0':0,'1':1.5,'2':3,'3':5};
const wkVal=cid=>((CZS.ov(cid,'wkp')||{}).val)||{};
const wkCmLv=cm=>cm==null?null:cm<=.4?0:cm<2?1:cm<4?2:3;
function wkMerge(c){const{d,R}=wkRatios(c);const V=wkVisual(c.id)[0];const VAL=wkVal(c.id);const z={};WK_Z.forEach(n=>z[n]={n,r:null,v:V&&V.z?V.z[n]:undefined});
 R.forEach(r=>{(r.z==='Bras'?['Biceps','Triceps']:[r.z]).forEach(n=>{if(!z[n])return;const lv=r.need<=.4?(r.sc>1.04?-1:0):wkCmLv(r.need);z[n].r={lv,need:r.need,l:r.l,v:r.v,id:r.id,f:r.f,src:r.src}})});
 const L=Object.values(z).map(x=>{const rc=x.r?x.r.need:null,vc=x.v!=null?WK_VCM[String(x.v)]:null;const avg=rc!=null&&vc!=null?Math.round((rc+vc)/2*2)/2:rc!=null?rc:vc;const val=VAL[x.n]||null;
  const ret=val&&val.m==='man'&&val.cm!=null?+val.cm:avg;const obj=val&&val.obj!=null?+val.obj:ret;const st=val?(val.m==='man'?'man':'ok'):'prop';
  const strong=(x.r&&x.r.lv===-1&&(x.v==null||x.v<=0))||x.v===-1;return{...x,rc,vc,avg,ret,obj,st,val,strong,sc:ret==null?null:(strong&&ret<=.4?-1:ret)}});
 return{d,V,VAL,L:L.sort((a,b)=>(b.sc??-9)-(a.sc??-9))}}
const wkLv=v=>WK_LV.find(x=>x[0]===v)||null;
const wkCol=cm=>cm==null?'rgba(255,255,255,.15)':cm>=4?'#FF9F0A':cm>=2?'#0A84FF':cm>.4?'#64D2FF':'#30D158';
function WkNum({v,ph,on}){const[t,setT]=useState(v==null?'':String(v).replace('.',','));useEffect(()=>{setT(v==null?'':String(v).replace('.',','))},[v]);
 return html`<input className="wknum tnum" inputMode="decimal" placeholder=${ph} value=${t} onKeyDown=${e=>{e.stopPropagation();if(e.key==='Enter')e.target.blur()}} onInput=${e=>setT(e.target.value)} onBlur=${()=>{const s=t.trim().replace(',','.');on(s===''?null:Math.max(0,Math.round(+s*2)/2))}}/>`}
function WkPoints({c,compact,onEdit}){useCS();const{d,V,VAL,L}=wkMerge(c);const top=L.filter(x=>x.ret!=null&&x.ret>.4).slice(0,3);const co=!!onEdit;
 const setV=(n,p,lbl)=>{const cur={...wkVal(c.id)};if(p===null)delete cur[n];else cur[n]={...(cur[n]||{}),...p,d:czIso(new Date())};CZS.set(c.id,'wkp','val',cur,lbl)};
 return html`<div className=${'wkp'+(compact?' cp':'')+(co?' co':'')}>
  <div className="wkph"><p className="sdkt"><${Ic} n="target" s=${13}/>Points faibles</p>${co&&html`<button className="czbtn sm pri" onClick=${onEdit}><${CIc} n="eye" s=${13}/>Estimer visuellement</button>`}</div>
  <div className="wkpsrc"><span><i className="r"></i>Ratio = écart entre la mensuration actuelle et l'idéal calculé sur ${c.sexe==='Femme'?'les':'ses'} os (poignet) et sa taille haute${d?' · mesures du '+czDM(d):' · pas de mensurations'}</span><span><i className="v"></i>Avis visuel${V?' · '+czDM(V.d)+(V.by?' · '+V.by:''):' · pas encore estimé'}</span>${co&&html`<span><i className="m"></i>Retenu = moyenne ratio + visuel, à valider ou à saisir à la main</span>`}</div>
  ${top.length>0&&html`<div className="wkptop">${top.map((x,i)=>html`<span key=${x.n}><b className="num">${i+1}</b>${x.n}<em>+${fmt(x.obj??x.ret,1)} cm</em></span>`)}</div>`}
  <div className="wkpl">${co?html`<div className="wkpr wkphd"><span>Zone</span><span>Ratio</span><span>Visuel</span><span>Moyenne</span><span>Retard retenu</span><span>Objectif</span></div>`:html`<div className="wkpr wkphd"><span>Zone</span><span>Ratio</span><span>Visuel</span><span>Retard</span><span>Objectif</span></div>`}
  ${L.map(x=>{const vv=x.v!=null?wkLv(x.v):null;const ratio=x.r?html`<span className="wkpc r"><b className="tnum">${x.r.need>.4?'+'+fmt(x.r.need,1)+' cm':x.r.lv===-1?'point fort':'ok'}</b><small className="tnum">${fmt(x.r.v,1)} → ${fmt(x.r.id,1)} · ${x.r.f}</small></span>`:html`<span className="wkpc r"><em>—</em><small>pas de ratio</small></span>`;
   const vis=html`<span className="wkpc v">${vv?html`<i style=${{background:vv[2]}}></i>${vv[1]}${x.vc?html`<small className="tnum">≈ +${fmt(x.vc,1)} cm</small>`:''}`:html`<em>—</em>`}</span>`;
   if(!co)return html`<div key=${x.n} className="wkpr"><span className="wkpn">${x.n}</span>${ratio}${vis}<span className="wkpk tnum" style=${{color:wkCol(x.ret)}}>${x.ret==null?'—':x.ret<=.4?(x.strong?'Point fort':'Équilibré'):'+'+fmt(x.ret,1)+' cm'}</span><span className="wkpo tnum">${x.obj!=null&&x.obj>.4?'+'+fmt(x.obj,1)+' cm':'—'}</span></div>`;
   return html`<div key=${x.n} className=${'wkpr st-'+x.st}><span className="wkpn">${x.n}</span>${ratio}${vis}
    <span className="wkpa tnum">${x.avg==null?html`<em>—</em>`:html`<b>${x.avg<=.4?'0':'+'+fmt(x.avg,1)}</b> cm<button className=${'wkok'+(x.st==='ok'?' on':'')} title=${x.st==='ok'?'Validé · clique pour annuler':'Valider la moyenne'} onClick=${()=>x.st==='ok'?setV(x.n,null,'Point faible · validation retirée · '+x.n):setV(x.n,{m:'avg',cm:null},'Point faible validé · '+x.n)}><${CIc} n="check" s=${11}/></button>`}</span>
    <span className="wkpm"><${WkNum} v=${x.st==='man'?x.val.cm:null} ph=${x.avg==null?'cm':fmt(x.avg,1)} on=${v=>v==null?(x.st==='man'&&setV(x.n,null,'Point faible · retour auto · '+x.n)):setV(x.n,{m:'man',cm:v},'Point faible saisi · '+x.n+' +'+v+' cm')}/><small className=${'wkst '+x.st}>${x.st==='man'?'manuel':x.st==='ok'?'validé':'proposé'}</small></span>
    <span className="wkpm"><span className="wkplus">+</span><${WkNum} v=${x.val&&x.val.obj!=null?x.val.obj:null} ph=${x.ret==null?'cm':fmt(x.ret,1)} on=${v=>setV(x.n,{m:(x.val&&x.val.m)||'avg',obj:v},'Objectif point faible · '+x.n+(v!=null?' +'+v+' cm':' auto'))}/><small>cm</small></span></div>`})}</div>
  ${V&&V.note?html`<p className="wkpnote">« ${V.note} »<small> — avis visuel du coach</small></p>`:''}</div>`}
function WkEstimate({c,onClose}){useCS();const V0=wkVisual(c.id)[0];const[z,setZ]=useState(()=>({...(V0&&V0.z||{})}));const[note,setNote]=useState(V0&&V0.note||'');const BL=czBilansOf(c);const[bi,setBi]=useState(0);const b=BL[bi];const[pk,setPk]=useState(null);
 const keys=b?Object.keys(b.ph||{}).filter(k=>(b.ph||{})[k]):[];const k=pk&&keys.includes(pk)?pk:(b&&czCover(b)?czCover(b).k:keys[0]);
 const{L}=wkMerge(c);const save=()=>{const L0=((CZS.ov(c.id,'wkp')||{}).list)||[];const e={id:'wk'+Date.now().toString(36),d:czIso(new Date()),by:'Coach',z,note:note.trim(),ref:b?b.id:null};CZS.set(c.id,'wkp','list',[...L0,e],'Points faibles estimés visuellement');czToast('Estimation enregistrée');onClose()};
 return html`<div className="ccdk" onClick=${onClose}><div className="ccdkc wke" onClick=${e=>e.stopPropagation()}>
  <header className="ccdkh"><div><p className="gdate">Avis visuel · ${c.n||c.nom||''}</p><h3>Estimer les points faibles</h3></div><span></span><button className="gshx" onClick=${onClose} aria-label="Fermer">✕</button></header>
  <div className="wkeb"><div className="wkeph">${b?html`<div className="wkepi"><${BImg} src=${(b.ph||{})[k]}/></div><div className="wkepk">${keys.map(x=>html`<button key=${x} className=${x===k?'on':''} onClick=${()=>setPk(x)}>${czPhN?czPhN(x):x}</button>`)}</div><div className="wkepb"><button onClick=${()=>setBi(Math.min(BL.length-1,bi+1))} disabled=${bi>=BL.length-1}>‹ plus ancien</button><b>${czDMY(b.d)}</b><button onClick=${()=>setBi(Math.max(0,bi-1))} disabled=${bi<=0}>plus récent ›</button></div>`:html`<p className="czmut">Aucune photo de bilan.</p>`}</div>
   <div className="wkef"><p className="czmut">Ton œil d'expert, en complément des ratios : retards de volume, de détail ou de séparation que les mesures ne voient pas.</p>
    ${WK_Z.map(n=>{const r=(L.find(x=>x.n===n)||{}).r;return html`<div key=${n} className="wker"><span><b>${n}</b>${r&&r.need>.4?html`<small>ratio : +${fmt(r.need,1)} cm</small>`:r?html`<small>ratio : ok</small>`:''}</span><div className="wkelv">${WK_LV.map(([v,l,col])=>html`<button key=${v} className=${z[n]===v?'on':''} style=${{'--c':col}} onClick=${()=>setZ({...z,[n]:z[n]===v?undefined:v})}>${l}</button>`)}</div></div>`})}
    <textarea className="czin" rows="2" placeholder="Note pour l'athlète (optionnel) : ex. ischios en retard de détail, priorité au dos en épaisseur…" value=${note} onInput=${e=>setNote(e.target.value)}></textarea>
    <div className="czbtns"><button className="czbtn" onClick=${onClose}>Annuler</button><button className="czbtn pri" onClick=${save}><${CIc} n="check" s=${14}/>Enregistrer l'estimation</button></div></div></div></div></div>`}
function CzWkSection({c}){const[o,setO]=useState(false);return html`<section className="czcard"><${WkPoints} c=${c} onEdit=${()=>setO(true)}/>${o&&ReactDOM.createPortal(html`<div className="wkfix"><${WkEstimate} c=${c} onClose=${()=>setO(false)}/></div>`,document.querySelector('.cz')||document.body)}</section>`}

/* ── recadrage des photos des points suivis (à tout moment) ── */
const focCK=(b,n)=>(b.id||b.d)+'|'+String(n).toLowerCase()+'|'+b.d;
function FocCropBtn({b,n}){const[o,setO]=useState(false);const[busy,setBusy]=useState(false);const src=focSrc(b,n);if(!src)return null;
 return html`<button className="fccrop" title="Recadrer cette photo" onClick=${e=>{e.stopPropagation();setO(true)}}><${Ic} n="crop" s=${12}/>${busy?'…':'Recadrer'}</button>${o&&html`<${CropEditor} src=${src} onClose=${()=>setO(false)} onApply=${async blob=>{setO(false);setBusy(true);try{const u=await czMUp(blob);CZS.set('_lib','fcrop',focCK(b,n),u,'Photo recadrée · '+n+' · '+czDM(b.d));czToast&&czToast('Photo recadrée')}catch(e){czToast&&czToast('Recadrage impossible : '+(e.message||e))}setBusy(false)}}/>`}`}

/* ── Protocole · tableau de bord sur un écran ── */
function PdSheet({t,ic,onClose,children}){return html`<${GSheet} title=${t} icon=${ic} onClose=${onClose} cls="pdsheet"><div className="pdshb">${children}</div></${GSheet}>`}
function ProtoDesk2({c}){useCS();const[od,setOd]=useState(null);useEffect(()=>{try{czProdSync(c)}catch(e){}},[CZS.v,c.id]);const[sh,setSh]=useState(null);const[cal,setCal]=useState(false);const t=czIso(new Date());
 let C={prod:{},iss:[]},D=[];try{C=czChem(c.id);D=czDoseState(c.id,czDoses(c,czAdd(t,-10),czAdd(t,14)))}catch(e){}
 const late=D.filter(x=>x.st==='miss'||(x.st==='shift'&&x.eff<t));const today=D.filter(x=>x.eff===t);const next=D.filter(x=>x.eff>t&&x.st!=='skip');
 const cy=czCycles(c).find(x=>czCycSt(x)==='cur');const nextCy=czCycles(c).filter(x=>czCycSt(x)==='next').sort((a,b)=>a.deb<b.deb?-1:1)[0];
 const P=Object.entries(C.prod||{}).map(([id,x])=>({...x,id})).filter(x=>x&&!x.off);const R=P.map(p=>{let r={};try{r=czRunOut(c,p)}catch(e){}return{p,r}});
 const al=R.filter(x=>x.r.stock<=0||(x.r.order&&x.r.order<=czAdd(t,3)));
 const PD=czProtoData(c);const labs=PD.labs.filter(x=>x&&x.d<=t&&x.m).sort((a,b)=>a.d<b.d?1:-1);const lab=labs[0];
 const fl=lab?CZ_BIO.map(b=>({b,v:lab.m[b[0]],f:czBioFlag(b[0],lab.m[b[0]],c)})).filter(x=>x.f==='hi'||x.f==='lo'):[];const nB=lab?CZ_BIO.filter(b=>lab.m[b[0]]!=null&&lab.m[b[0]]!=='').length:0;
 const TA=[...PD.log].reverse().find(x=>x&&(x.ta||x.fc));const ta=TA&&czTA(TA.ta);const taHi=ta&&(ta[0]>=140||ta[1]>=90);
 const end=cy&&(cy.fin||cy.phases.reduce((a,p)=>p.fin&&p.fin>a?p.fin:a,cy.deb));const span=cy?Math.max(7,(czD(end)-czD(cy.deb))/864e5+1):1;const pos=d=>Math.max(0,Math.min(100,(czD(d)-czD(cy.deb))/864e5/span*100));
 const ph=cy&&cy.phases.find(p=>p.deb<=t&&(!p.fin||p.fin>=t));const wkIn=cy?Math.max(1,Math.ceil((czD(t)-czD(cy.deb))/6048e5)):0;const wkTot=cy?Math.max(1,Math.round((czD(end)-czD(cy.deb))/6048e5)):0;
 const okT=today.filter(x=>x.st==='ok').length;const todo=[...late,...today.filter(x=>x.st!=='ok'&&x.st!=='skip')];const doneT=today.filter(x=>x.st==='ok'||x.st==='skip');
 const nx=next[0];const byD={};next.filter(x=>x.eff<=czAdd(t,6)).forEach(x=>{(byD[x.eff]=byD[x.eff]||[]).push(x)});
 const K=[['syr','Aujourd\'hui',today.length?okT+' / '+today.length:'—',today.length?(okT===today.length?'tout est fait':'prise'+(today.length>1?'s':'')+' du jour'):'aucune prise',okT===today.length&&today.length?'ok':''],
  ['warn','En retard',late.length,late.length?'à rattraper ou décaler':'rien en retard',late.length?'warn':'ok'],
  ['box','Stock',al.length?al.length+' alerte'+(al.length>1?'s':''):'OK',al.length?al.map(x=>x.p.m).join(', '):P.length+' produit'+(P.length>1?'s':'')+' suivis',al.length?'warn':'ok'],
  ['heart','Tension',TA&&TA.ta?TA.ta:'—',TA?czDM(TA.d)+(TA.fc?' · '+TA.fc+' bpm':''):'aucun relevé',taHi?'warn':TA?'ok':'']];
 return html`<div className="pd2">
  <header className="pd2h"><div><p className="gdate">Protocole</p><h2 className="hello">${cy?cy.nom:'Mon protocole'}</h2>${cy&&html`<p className="admut">${ph?ph.nom+' · ':''}semaine ${Math.min(wkIn,wkTot)} / ${wkTot} · ${czDMY(cy.deb)} → ${end?czDMY(end):'…'}</p>`}</div>
   <div className="pd2ha"><button className="chip" onClick=${()=>setCal(true)}><${Ic} n="calendar" s=${13}/>Calendrier</button><button className="chip" onClick=${()=>setSh('hist')}><${Ic} n="doc" s=${13}/>Suivi des prises</button><button className="chip" onClick=${()=>setSh('plan')}><${Ic} n="flag" s=${13}/>Signaler un problème</button></div></header>
  <div className="pd2k">${K.map(([ic,l,v,s,cl])=>html`<div key=${l} className=${'glass pd2kc '+cl}><span><${Ic} n=${ic} s=${16}/></span><div><small>${l}</small><b className="num">${v}</b><em>${s}</em></div></div>`)}</div>
  ${cy&&html`<div className="glass pd2tl"><div className="pd2tlb">${cy.phases.map((p,i)=>html`<i key=${p.id} title=${p.nom} style=${{left:pos(p.deb)+'%',width:Math.max(2,pos(p.fin||end)-pos(p.deb))+'%',background:CZ_PHC[i%CZ_PHC.length]}}><span>${p.nom}</span></i>`)}<u style=${{left:pos(t)+'%'}}></u></div></div>`}
  <div className="pd2g">
   <section className="glass pd2c"><p className="sdkt"><${Ic} n="check2" s=${13}/>À faire<em>${todo.length}</em></p>
    <div className="pd2sc">${todo.length?todo.map(x=>html`<${DoseCard} key=${x.pk} c=${c} x=${x}/>`):html`<p className="pd2ok"><${Ic} n="check2" s=${16}/>Tout est à jour.</p>`}
     ${doneT.length>0&&html`<p className="ash">FAIT AUJOURD'HUI</p>${doneT.map(x=>html`<${DoseCard} key=${x.pk} c=${c} x=${x}/>`)}`}
     ${Object.keys(byD).length>0&&html`<p className="ash">CETTE SEMAINE</p><div className="pd2nx">${Object.entries(byD).map(([d,L])=>html`<div key=${d} className=${'pd2day'+(od===d?' on':'')}><button className="pd2dayb" aria-expanded=${od===d} onClick=${()=>setOd(od===d?null:d)}><b>${CZ_WD[(czD(d).getDay()+6)%7]} ${czDM(d)}</b><span>${L.map(x=>x.m+(x.q?' · '+czCF(x.q)+' '+x.u:'')).join('  ·  ')}</span><${Ic} n="chev" s=${13}/></button>${od===d&&L.map(x=>html`<${DoseCard} key=${x.pk} c=${c} x=${x}/>`)}</div>`)}</div>`}</div></section>
   <section className="glass pd2c"><p className="sdkt"><${Ic} n="rise" s=${13}/>Cycle en cours${cy?html`<em>${wkTot} sem.</em>`:''}</p>
    <div className="pd2sc">${cy?cy.phases.map((p,i)=>html`<div key=${p.id} className=${'pd2ph'+(p===ph?' now':'')+(p.fin&&p.fin<t?' past':'')} style=${{'--pc':CZ_PHC[i%CZ_PHC.length]}}><p><b>${p.nom}</b><small>${czDM(p.deb)} → ${p.fin?czDM(p.fin):'…'}</small></p>${p.items.filter(x=>x.m).map((it,j)=>{const wq=czItemWk(it);return html`<div key=${j} className="pd2it"><span>${it.m}</span><b>${wq?czCF(wq)+' '+(it.u||'mg')+'/sem':it.q?czCF(czNum(it.q))+' '+(it.u||''):'—'}</b><small>${czSchLbl(czSchOf(it))}</small></div>`})}</div>`):html`<p className="admut">Aucun cycle en cours.</p>`}
     ${nextCy&&html`<p className="ash">À VENIR</p><div className="pd2ph nx"><p><b>${nextCy.nom}</b><small>${czDMY(nextCy.deb)}</small></p></div>`}</div>
    <button className="pd2more" onClick=${()=>setSh('cyc')}>Tous les cycles<${Ic} n="chev" s=${13}/></button></section>
   <section className="glass pd2c"><p className="sdkt"><${Ic} n="box" s=${13}/>Stock</p>
    <div className="pd2sc">${R.length?R.map(({p,r})=>{const per=czNum(p.cont)||1;const bu=p.forme==='oral'?'cp':'mL';const pct=Math.max(0,Math.min(100,r.use28?r.stock/(r.use28*2)*100:100));const bad=r.stock<=0||(r.order&&r.order<=czAdd(t,3));return html`<div key=${p.id} className=${'pd2st'+(bad?' bad':'')}><p><b>${p.m}</b><span className="num">${czCF(Math.max(0,r.stock||0))} ${bu}</span></p><i><u style=${{width:pct+'%'}}></u></i><small>${r.ro?'fin de stock le '+czDM(r.ro)+(r.order?' · commander avant le '+czDM(r.order):''):'stock suffisant'}${' · ≈ '+czCF(Math.max(0,r.stock||0)/per)+' '+(p.forme==='oral'?'boîte(s)':'fiole(s)')}</small></div>`}):html`<p className="admut">Aucun produit configuré.</p>`}</div>
    <button className="pd2more" onClick=${()=>setSh('stock')}>Gérer le stock<${Ic} n="chev" s=${13}/></button></section>
   <section className="glass pd2c"><p className="sdkt"><${Ic} n="drop" s=${13}/>Santé</p>
    <div className="pd2sc">${lab?html`<div className="pd2lab"><p><b>Bilan sanguin</b><small>${czDMY(lab.d)} · ${nB} valeurs</small></p><em className=${fl.length?'warn':'ok'}>${fl.length?fl.length+' hors norme':'tout dans la norme'}</em></div>
      <div className="pd2fl">${fl.slice(0,8).map(x=>html`<span key=${x.b[0]} className=${x.f}><small>${x.b[1]}</small><b className="num">${x.v}<i> ${x.b[2]}</i></b><em>${x.f==='hi'?'▲':'▼'}</em></span>`)}</div>`:html`<p className="admut">Aucun bilan sanguin enregistré.</p>`}
     <div className="pd2lab"><p><b>Dernier relevé</b><small>${TA?czDMY(TA.d):'—'}</small></p><em className=${taHi?'warn':'ok'}>${TA?(TA.ta||'—')+(TA.fc?' · '+TA.fc+' bpm':''):'à faire'}</em></div></div>
    <button className="pd2more pri" onClick=${()=>setSh('sante')}>Analyse détaillée & relevé<${Ic} n="chev" s=${13}/></button></section>
  </div>
  ${cal&&html`<${ChemCal} c=${c} onClose=${()=>setCal(false)}/>`}
  ${sh&&html`<${PdSheet} t=${{hist:'Suivi des prises',plan:'Planning',cyc:'Cycles',stock:'Stock',sante:'Santé'}[sh]} ic=${{hist:'doc',plan:'calendar',cyc:'rise',stock:'box',sante:'heart'}[sh]} onClose=${()=>setSh(null)}>${sh==='sante'?html`<${ProtoAth} c=${c} lite=${1}/>`:html`<${ChemAth} c=${c} fix=${sh} hd=${0} sg=${0}/>`}</${PdSheet}>`}
 </div>`}

/* ── discussions : liste à gauche, conversation à droite (comme une messagerie d'ordinateur) ── */
function MsgDesk({goTab}){useCS();const[op,setOp]=useState(()=>{if(window.__somaOpenCoach){window.__somaOpenCoach=0}return'coach'});const[docs,setDocs]=useState(false);
 return html`<div className="msgd"><aside className="msgdl"><${MsgHome} open=${p=>{setDocs(false);setOp(p)}}/></aside>
  <section className="msgdr">${docs?html`<${AthDocs} from="msg" onBack=${()=>setDocs(false)}/>`:op?html`<${MsgChat} key=${op==='coach'?'coach':op.id} goTab=${goTab} peer=${op==='coach'?null:op} onBack=${()=>setOp('coach')} onDocs=${()=>setDocs(true)}/>`:''}</section></div>`}

/* ═════ v479 · ATHLÈTE ORDI · « Aujourd'hui » en tableau de bord ═════
   Lecture seule des mêmes sources que l'écran téléphone (allBilans, allWeightsUser, athSessList, athDayNut, weekNow, CZS.msgs, czVis).
   Les seules écritures (missions, eau) passent par les mêmes clés que le téléphone (usePersistDay 'done2' / 'eau'). */
function adSpark(P,w,h){if(P.length<2)return null;const lo=Math.min(...P.map(p=>p.w))-.3,hi=Math.max(...P.map(p=>p.w))+.3;const x=i=>4+i*(w-8)/(P.length-1),y=v=>4+(hi-v)/(hi-lo||1)*(h-8);const d=P.map((p,i)=>(i?'L':'M')+x(i).toFixed(1)+' '+y(p.w).toFixed(1)).join(' ');
 return html`<svg viewBox=${'0 0 '+w+' '+h} preserveAspectRatio="none" className="adspk"><defs><linearGradient id="adsg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#0A84FF" stop-opacity=".35"/><stop offset="1" stop-color="#0A84FF" stop-opacity="0"/></linearGradient></defs><path d=${d+' L'+x(P.length-1)+' '+h+' L'+x(0)+' '+h+' Z'} fill="url(#adsg)"/><path d=${d} fill="none" stroke="#5AB0FF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><circle cx=${x(P.length-1)} cy=${y(P[P.length-1].w)} r="3.5" fill="#fff"/></svg>`}
function AthDesk({go,demo}){useCS();const cid=ATHP||'valentin-clain';let C=null;try{C=czClient(cid)}catch(e){}
 const[done,setDone]=usePersistDay('done2',{});const[eau,setEau]=usePersistDay('eau',0);const[ph,setPh]=useState(0);
 const today=czIso(new Date());const cw=(()=>{try{return C&&czCurWeek(C)}catch(e){return null}})();
 const goal=(()=>{try{return(czVis(C).goals||[]).filter(g=>g.d&&g.d>=today).sort((a,b)=>a.d<b.d?-1:1)[0]}catch(e){return null}})();const gj=goal?Math.round((czD(goal.d)-czD(today))/864e5):0;
 const B=(()=>{try{return allBilans().filter(b=>!b.del).sort((a,b)=>a.d<b.d?-1:1)}catch(e){return[]}})();const BP=B.filter(b=>b.ph&&Object.values(b.ph).some(Boolean));const last=BP[BP.length-1],first=BP[0];
 const LP=last?Object.entries(last.ph).filter(([k,v])=>v).sort((a,b)=>czPhOrder(a[0])-czPhOrder(b[0])):[];const cov=last&&czCover(last);const cov0=first&&first!==last&&czCover(first);
 const W=(()=>{try{return allWeightsUser().filter(x=>+x.w).sort((a,b)=>a.d<b.d?-1:1)}catch(e){return[]}})();const W12=W.filter(x=>x.d>=czAdd(today,-84));const wN=W[W.length-1];const w4=W.filter(x=>x.d<=czAdd(today,-28)).slice(-1)[0];const dW=wN&&w4?wN.w-w4.w:null;
 const S=(()=>{try{return athSessList(cid,'day')[0]}catch(e){return null}})();const n=(()=>{try{return athDayNut()}catch(e){return{kcal:0,P:0,G:0,L:0}}})();
 const wk=(()=>{try{return weekNow()}catch(e){return{days:[]}}})();const M=(()=>{try{return todayMissions(demo)}catch(e){return[]}})();const nd=M.filter(m=>done[m.k]).length;
 const MS=(()=>{try{return(CZS.msgs(cid)||[]).filter(m=>m&&(m.t||m.img||m.vid)&&m.src!=='note'&&!m.del).slice(-8)}catch(e){return[]}})();
 const mx=Math.max(1,n.P*4+n.G*4+n.L*9);const mac=[['P',n.P,4,'#0A84FF'],['G',n.G,4,'#FF9F0A'],['L',n.L,9,'#30D158']];
 const W_=(k,cls,on,body)=>html`<div key=${k} role="button" tabIndex="0" className=${'adw glass '+cls} onClick=${on} onKeyDown=${e=>{if(e.key==='Enter')on()}}>${body}</div>`;
 const hd=(ic,t,more)=>html`<div className="adwh"><span><${Ic} n=${ic} s=${14}/>${t}</span>${more?html`<em>${more}<${Ic} n="chev" s=${12}/></em>`:''}</div>`;
 return html`<div className="adash admzc" data-mzw="380">
  ${W_('hero','adhero',()=>athOpenMoi(go,'evo'),html`
   ${cov&&html`<div className="adhimg"><${BImg} src=${cov.src}/></div>`}
   <div className="adhtx"><p className="adey">${dayLong()}</p><h2>${cw?czNoEm(cw.ph):'Ma prépa'}${cw&&cw.s!=null?html`<small> · semaine ${cw.s}</small>`:''}</h2>
    ${goal?html`<div className="adgoal"><b className="num">J-${gj}</b><span><small>${goal.kind==='compet'?'Compétition':'Objectif'}</small>${goal.n||'Objectif'} · ${czDM(goal.d)}</span></div>`:''}
    <div className="adhk">${wN&&html`<span><small>Poids</small><b className="num">${kg(wN.w)}<i>kg</i></b>${dW!=null&&html`<em className=${dW>0?'up':'dn'}>${dW>0?'+':'−'}${kg(Math.abs(dW))} en 4 sem.</em>`}</span>`}<span><small>Bilans</small><b className="num">${B.length}</b></span><span><small>Missions</small><b className="num">${nd}/${M.length}</b></span></div></div>`)}
  ${whV()&&html`<div key="wh" data-full="1" className="adw adwhp"><${WhHome} go=${go}/></div>`}
  <div key="pln" data-full="1" className="adw adwhp adpln"><${AthPlan} n=${10}/></div>
  ${W_('sea','adsea',()=>go('seance'),html`${hd('lift','Séance du jour','Ouvrir')}
   ${S?html`<b className="adbig">${S.nom}</b><p className="admut">${S.n} exercice${S.n>1?'s':''}${S.ton?' · '+fmt(S.ton/1000,1)+' t prévues':''}${S.cd?' · '+S.cd:''}</p><div className="adexl">${(S.lines||[]).slice(0,6).map((l,i)=>html`<span key=${i}><i>${i+1}</i>${String(l).split(' — ')[0].replace(/^\d+\.\s*/,'')}</span>`)}</div><button className="adcta" onClick=${e=>{e.stopPropagation();go('seance')}}><${Ic} n="play" s=${14}/>Voir la séance</button>`:html`<b className="adbig">Repos</b><p className="admut">Récupération : marche légère, sommeil, hydratation.</p>`}`)}
  ${W_('nut','adnut',()=>go('nutri'),html`${hd('flame','Nutrition du jour','Repas')}
   <div className="adnr2"><div className="adkc"><b className="num">${fmt(n.kcal||0)}</b><small>kcal prévues aujourd'hui</small></div>
    <div className="admr">${mac.map(([l,v,k,c])=>{const p=Math.round((v||0)*k/mx*100);return html`<div key=${l} className="admri" style=${{'--c':c,'--p':p}}><span><b className="num">${fmt(v||0)}</b><small>g</small></span><em>${l==='P'?'Protéines':l==='G'?'Glucides':'Lipides'} · ${p} %</em></div>`})}</div></div>`)}
  ${W_('poids','adpoids',()=>athOpenMoi(go,'poids'),html`${hd('scale','Poids','Historique')}
   <div className="adpw"><b className="num">${wN?kg(wN.w):'—'}<i>kg</i></b>${wN&&html`<small>${dmy(wN.d)}</small>`}</div>${adSpark(W12.length>1?W12:W.slice(-8),300,80)||html`<p className="admut">Pas encore assez de pesées.</p>`}`)}
  ${W_('photos','adph',()=>athOpenMoi(go,'evo'),html`${hd('cam','Photos · dernier bilan',last?dmy(last.d):'')}
   ${LP.length?html`<div className="adphg">${LP.slice(0,6).map(([k,v],i)=>html`<button key=${k} className=${i===ph?'on':''} onMouseEnter=${()=>setPh(i)} onClick=${e=>{e.stopPropagation();athOpenMoi(go,'evo')}}><${BImg} src=${v}/><small>${czPhN(k)}</small></button>`)}</div>`:html`<div className="adempty"><${Ic} n="cam" s=${20}/><span>Tes photos de bilan apparaîtront ici.</span></div>`}`)}
  ${cov0&&cov?W_('ba','adba',()=>athOpenMoi(go,'evo'),html`${hd('rise','Avant · maintenant','Évolution')}
   <div className="adbag"><figure><${BImg} src=${cov0.src}/><figcaption>${dmy(first.d)}${first.w?' · '+kg(first.w)+' kg':''}</figcaption></figure><figure><${BImg} src=${cov.src}/><figcaption>${dmy(last.d)}${last.w?' · '+kg(last.w)+' kg':''}</figcaption></figure></div>`):''}
  ${W_('wk','adwk',()=>go('seance'),html`${hd('calendar',wk.lbl||'Ma semaine')}
   <div className="adwkd">${(wk.days||[]).map((d,i)=>html`<div key=${i} className=${(d.today?'td ':'')+(/^Repos/.test(d.s||'')?'rest':'')}><small>${d.d}</small><b className="num">${d.n}</b><span>${String(d.s||'—').split('·')[0].trim()}</span></div>`)}</div>`)}
  ${W_('msg','admsg',()=>{window.__somaOpenCoach=1;go('msg')},html`${hd('chat','Coach','Discussion')}
   ${MS.length?html`<div className="admsl">${MS.map((m,i)=>html`<p key=${i} className=${m.me===0?'co':'me'}><span>${m.t?String(m.t).slice(0,160):m.img?'Photo':'Vidéo'}</span><small>${m.ts?String(m.ts).slice(11,16):''}</small></p>`)}</div>`:html`<p className="admut">Aucun message pour l'instant. Écris à ton coach.</p>`}`)}
  ${W_('mis','admis',()=>{},html`${hd('check','Missions du jour',nd+'/'+M.length)}
   <div className="admil">${M.map(m=>html`<button key=${m.k} className=${done[m.k]?'on':''} onClick=${e=>{e.stopPropagation();if(m.k==='seance')go('seance');else setDone({...done,[m.k]:!done[m.k]})}}><span className="adck">${done[m.k]?html`<${Ic} n="check" s=${11} w=${2.6}/>`:''}</span><${Ic} n=${m.ic} s=${15}/><b>${m.t}</b></button>`)}</div>
   <div className="adeau" onClick=${e=>e.stopPropagation()}><span><${Ic} n="drop" s=${14}/>Eau</span><b className="num">${wL(eau)}</b><button onClick=${()=>setEau(Math.max(0,+(eau-.25).toFixed(2)))}>−</button><button onClick=${()=>setEau(+(eau+.25).toFixed(2))}>+</button></div>`)}
  <div className="adw adwrap adinj"><${TodayInj} go=${go}/></div>
  ${W_('mods','admods',()=>{},html`${hd('hub','Tout mon espace')}
   <div className="admg">${hubM().map(([k,l,ic,c])=>html`<button key=${k} style=${{'--c':c}} onClick=${e=>{e.stopPropagation();k[0]==='@'?go(k.slice(1)):athOpenMoi(go,k)}}><${Ic} n=${ic} s=${30} w=${1.6}/><small>${l}</small></button>`)}</div>`)}
 </div>`}

/* ═════ v478 · COACH MOBILE + ATHLÈTE ORDI ═════
   Règle d'or : aucune donnée propre. Le coach mobile lit et écrit EXACTEMENT les mêmes clés que le poste coach
   (CZS '<cid>','maq' · messages CZS.addMsg · ck 'seen|' / '|maj'), via les mêmes calculs (czAthDay, CZM.calcSet).
   Avant toute écriture de charge : relecture fraîche du cloud (CZS.fresh) pour ne jamais écraser une modif faite ailleurs. */
function useVW(){const[w,setW]=useState(()=>window.innerWidth);useEffect(()=>{const f=()=>setW(window.innerWidth);addEventListener('resize',f);return()=>removeEventListener('resize',f)},[]);return w}
const CZ_MOB_W=820,CZ_DESK_W=1100;

/* écriture d'une série : relit le bloc à jour, applique le patch, enregistre comme le poste coach (même clé, même libellé d'historique) */
function czSyncReady(){if(window.claude&&CZS.state!=='ok'&&CZS.state!=='local'){czToast(CZS.state==='error'?'⚠ Hors ligne : rien n\'a été modifié, pour ne rien écraser':'Synchronisation en cours… réessaie dans un instant');return false}return true}
async function czMaqPatch(cid,seance,idx,wi,j,patch,label,fwd){
 if(!czSyncReady())return false;const ok=await CZS.fresh(cid,'maq');if(!ok){czToast('⚠ Hors ligne : rien n\'a été modifié, pour ne rien écraser');return false}
 let c=null;try{c=czClient(cid)}catch(e){}const b=c&&c.maquette.ex.find(x=>x.seance===seance&&x.idx===idx);
 if(!b||!b.weeks[wi]||b.weeks[wi].off||!b.weeks[wi].sets||!b.weeks[wi].sets[j]){czToast('⚠ Série introuvable : la prog a changé entre-temps, rien n\'a été modifié');return false}
 const now=Date.now();const nb={...b,weeks:b.weeks.map((w,k)=>(k===wi||(fwd&&k>wi))&&!w.off&&w.sets&&w.sets[j]?{...w,sets:w.sets.map((y,m)=>m===j?{...y,...patch,mob:now}:y)}:w)};
 const lbl=fwd&&wi<b.weeks.length-1?'S'+(wi+1)+'→S'+b.weeks.length+' série '+(j+1)+' · '+label:'S'+(wi+1)+' série '+(j+1)+' · '+label;
 CZS.set(cid,'maq',b.seance+'#'+b.idx,nb,b.n+' · '+lbl+' (mobile)');return true}

/* affichage identique à l'app de l'athlète (czAthSess) : kg entier, « + » en mode charge ajoutée, effort si la prog est en RPE/RIR */
function czMobLoad(b,X,s){const LD=b&&(b.ld==='rpe'||b.ld==='rir')?b.ld:null;if(LD)return czEffort(LD,s);const am=czAddMode(X)&&s.add!=null;const kg=czRk(X,+(am?s.add:s.cr)||0);return(am?'+':'')+czFr(kg)+' kg'+czKgU(X)}
function CmTop({t,sub,back,right,brand}){return html`${brand&&html`<div className="cmbrand">${I.mount}<b>SŌMA</b><small>espace coach</small></div>`}<header className="cmtop">${back&&html`<button className="cmbk" onClick=${back} aria-label="Retour"><${CIc} n="chevL" s=${18}/></button>`}<div className="cmtt"><h1>${t}</h1>${sub&&html`<small>${sub}</small>`}</div>${right||''}</header>`}
function CmSync(){useCS();const L={local:['Sur cet appareil','#8E8E93'],sync:['Synchronisation…','#FF9F0A'],ok:['Synchronisé','#30D158'],error:['Hors ligne','#FF9F0A']}[CZS.state]||['—','#8E8E93'];return html`<span className="cmsync" style=${{'--k':L[1]}}><i></i>${L[0]}</span>`}

/* ── écran Aujourd'hui : uniquement ce qui demande une réaction ── */
const CM_URG={hot:1,got:1,simple:1,rel:1,rel2:1,maj:1,cy:1,comp:1};
/* v525 · DA « refuge » (pilote sur l'accueil coach téléphone) : paysage de montagne dessiné, tampon de date, tasse de café-jauge, étiquettes écrues, palette terre (braise, mousse, sable, bordeaux) */
const LG={ember:'#E0822B',moss:'#8FAE74',sand:'#D8C29A',wine:'#B8485C',gold:'#D9A441',stone:'#8C8577',cream:'#F3E9D6',ink:'#1A1214'};
const CmScene=({h})=>{const dawn=h<10,dusk=h>=17;const sky=dawn?['#1c1018','#6e2c3a','#f2a878']:dusk?['#0e090f','#3c1626','#c05a44']:['#15111a','#4a2636','#e0a27c'];const sx=dawn?88:dusk?302:214,sy=dawn?112:dusk?118:78;
 return html`<svg className="lgsc" viewBox="0 0 390 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="lgsk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color=${sky[0]}/><stop offset=".62" stop-color=${sky[1]}/><stop offset="1" stop-color=${sky[2]}/></linearGradient><radialGradient id="lgsn" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff0d2" stop-opacity=".95"/><stop offset=".25" stop-color="#ffd2a0" stop-opacity=".55"/><stop offset="1" stop-color="#ff9a60" stop-opacity="0"/></radialGradient>
   <linearGradient id="lgr1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a4a52"/><stop offset="1" stop-color="#5a2c3a"/></linearGradient><linearGradient id="lgr2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#55283a"/><stop offset="1" stop-color="#341825"/></linearGradient><linearGradient id="lgr3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1420"/><stop offset="1" stop-color="#120a0f"/></linearGradient>
   <filter id="lggn"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .09 0"/></filter></defs>
  <rect width="390" height="200" fill="url(#lgsk)"/><circle cx=${sx} cy=${sy} r="90" fill="url(#lgsn)"/><circle cx=${sx} cy=${sy} r="11" fill="#fff3da"/>
  <path d="M0 132 C40 118 62 92 96 84 C128 76 150 112 186 108 C222 104 240 70 282 66 C322 62 350 100 390 96 V200 H0Z" fill="url(#lgr1)" opacity=".85"/>
  <path d="M0 158 C36 150 70 120 112 124 C150 128 176 152 214 146 C258 139 280 108 322 112 C352 115 372 132 390 130 V200 H0Z" fill="url(#lgr2)"/>
  <path d="M0 182 C50 170 96 152 150 160 C204 168 236 184 292 172 C330 164 362 158 390 162 V200 H0Z" fill="url(#lgr3)"/>
  <rect width="390" height="200" filter="url(#lggn)" style=${{mixBlendMode:'overlay'}}/></svg>`};
const CmMug=({pc})=>{const p=Math.max(0,Math.min(1,pc));const C=2*Math.PI*27;return html`<svg className="lgmug" viewBox="0 0 80 80" aria-hidden="true"><defs><radialGradient id="lgcf" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#6a3c22"/><stop offset="1" stop-color="#24120a"/></radialGradient><clipPath id="lgcc"><circle cx="40" cy="40" r="21"/></clipPath></defs>
  <circle cx="40" cy="40" r="35" fill="none" stroke="rgba(243,233,214,.12)" stroke-width="1"/>
  <circle cx="40" cy="40" r="27" fill="none" stroke="rgba(243,233,214,.14)" stroke-width="5"/>
  <circle cx="40" cy="40" r="27" fill="none" stroke="#F3E9D6" stroke-width="5" stroke-linecap="round" stroke-dasharray=${C} stroke-dashoffset=${C*(1-p)} transform="rotate(-90 40 40)" style=${{transition:'stroke-dashoffset .8s cubic-bezier(.2,.8,.2,1)'}}/>
  <circle cx="40" cy="40" r="21" fill="url(#lgcf)"/><g clipPath="url(#lgcc)" fill="none" stroke="#c89a6a" stroke-linecap="round" opacity=".55"><path className="lgsw" d="M40 40 m-9 0 a9 9 0 1 1 9 9 a6 6 0 1 1 -5 -9" stroke-width="2.2"/></g>
  <path d="M68 33 a9 9 0 0 1 0 14" fill="none" stroke="#F3E9D6" stroke-width="4" stroke-linecap="round" opacity=".85"/></svg>`};
const LgIc=({n,s=22})=>html`<svg width=${s} height=${s} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${({
 letter:html`<path d="M3.5 7.5 L12 13.5 L20.5 7.5"/><rect x="3.5" y="6" width="17" height="12" rx="1.5"/><path d="M15.5 15.5h2.5"/>`,
 photo:html`<rect x="4" y="3.5" width="16" height="17" rx="1.2"/><rect x="6.5" y="6" width="11" height="9"/><path d="M8 13l2.5-3 2 2 1.5-1.5 2 2.5"/>`,
 bell:html`<path d="M12 4.5v-1.5M6 16.5c0-1 1.2-1.5 1.2-5a4.8 4.8 0 0 1 9.6 0c0 3.5 1.2 4 1.2 5z"/><path d="M10.2 19.5a2 2 0 0 0 3.6 0"/><path d="M19.5 6.5l1.2-1.2M4.5 6.5L3.3 5.3"/>`,
 pine:html`<path d="M12 3l4 6h-2.2l3.7 5.5h-3l3.5 5h-12l3.5-5h-3L10.2 9H8z"/><path d="M12 19.5V22"/>`,
 fire:html`<path d="M12 3c1 3 4.5 4.5 4.5 9a4.5 4.5 0 0 1-9 0c0-1.6.8-2.6 1.6-3.4.3 1.2.9 1.9 1.6 2.1C10.200 8.500 11 5.500 12 3z"/><path d="M5 21h14M7.500 18.500l9 2.500M16.500 18.500l-9 2.500"/>`,
 peak:html`<path d="M2.5 19.500L9 8l3.200 5.200L14.500 10l7 9.500z"/><path d="M7.300 11l1.700 1.300 1.500-1.800"/>`})[n]}</svg>`;

const CM_KIC={hot:['chat',LG.ember],got:['chat',LG.sand],simple:['chat',LG.sand],rel:['cam',LG.stone],rel2:['cam',LG.ember],maj:['check',LG.moss],cy:['rise',LG.wine],comp:['trophy',LG.gold]};
function cmHeroShrink(file){return new Promise((ok,ko)=>{const u=URL.createObjectURL(file);const im=new Image();im.onload=()=>{try{const W=1400,k=Math.min(1,W/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL('image/jpeg',.82))}catch(e){ko(e)}};im.onerror=ko;im.src=u})}
/* v716 · téléphone coach épuré : une info une fois, le détail au toucher */
const CmRow=({ic,col,l,v,on})=>html`<button className="cmln" onClick=${on}>${ic?html`<span className="cmlni" style=${{color:col||'#fff'}}><${CIc} n=${ic} s=${19}/></span>`:''}<b>${l}</b>${v!=null&&v!==''?html`<em>${v}</em>`:''}<${CIc} n="chev" s=${13}/></button>`;
const CmSw=({l,s,on,onClick})=>html`<button className="cmln sw" role="switch" aria-checked=${!!on} onClick=${onClick}><b>${l}${s?html`<small>${s}</small>`:''}</b><i className=${'cmswt'+(on?' on':'')}></i></button>`;
function CmPop({title,onClose,children}){return ReactDOM.createPortal(html`<div className="cmsheetbg" onClick=${onClose}><div className="cmsheet cmpop" onClick=${e=>e.stopPropagation()}><i className="cmgrab"></i><div className="cmpoph"><h3>${title}</h3><button aria-label="Fermer" onClick=${onClose}><${CIc} n="x" s=${15}/></button></div>${children}</div></div>`,document.querySelector('.czm')||document.body)}
/* semaine en grille : une ligne par sujet, une colonne par jour */
function CmWeek({c}){useCS();const[ws,setWs]=useState(()=>czMon());const A=czDayAudit(c,ws);const[pop,setPop]=useState(null);const[ts,setTs]=useState(null);const[why,setWhy]=useState(false);
 const RK=(()=>{try{return czRisk(c)}catch(e){return{sc:0,lvl:'Stable',tone:'ok',R:[]}}})();const isCur=ws===czMon();
 const openS=(x,s)=>{setTs({D:s.Dd,si:s.si,d:s.l?s.l.d:x.d,l:s.l,st:s.st,rep:[]})};
 const C={ok:'#30D158',warn:'#FF9F0A',unk:'#FF9F0A',mid:'#FF9F0A',bad:'#FF453A'};
 const cell=(x,k,st,off)=>{const v=off||!C[st];return html`<button key=${x.d+k} className=${'cmwc'+(x.isT?' now':'')} disabled=${!!off||st==='none'||x.fut} aria-label=${CZ_J3[x.i]+' '+({tr:'séance',di:'repas',jr:'journal'})[k]} onClick=${()=>k==='tr'&&x.S.length===1&&!x.card.length?openS(x,x.S[0]):setPop({x,k})}><i style=${{background:v?'rgba(255,255,255,.13)':C[st]}} className=${v?'z':''}></i></button>`};
 const L=[['tr','Séances',x=>x.tr],['di','Repas',x=>x.di],['jr','Journal',x=>x.jr]];
 return html`<section className="cmpan cmweek"><header><h3>${isCur?'Cette semaine':'Semaine du '+czDM(ws)}</h3><span><button aria-label="Semaine précédente" onClick=${()=>setWs(czAdd(ws,-7))}><${CIc} n="chevL" s=${15}/></button><button aria-label="Semaine suivante" disabled=${isCur} onClick=${()=>setWs(czAdd(ws,7))}><${CIc} n="chevR" s=${15}/></button></span></header>
  <div className="cmwg"><span></span>${A.map((x,k)=>html`<button key=${x.d} className=${'cmwd'+(x.isT?' now':'')} disabled=${!x.xtra.length} aria-label="Retours du jour" onClick=${()=>setPop({x,k:'xt'})}>${'LMMJVSD'[k]}${x.xtra.length?html`<u></u>`:''}</button>`)}
  ${L.map(([k,l,g])=>html`<${React.Fragment} key=${k}><small>${l}</small>${A.map(x=>cell(x,k,g(x),k==='di'&&x.offD))}</${React.Fragment}>`)}</div>
  ${RK.tone!=='ok'&&RK.R.length?html`<button className="cmrisk" onClick=${()=>setWhy(true)}><i style=${{background:C[RK.tone]||'#FF9F0A'}}></i><b>${RK.lvl}</b><${CIc} n="chev" s=${13}/></button>`:''}
  ${why&&html`<${CmPop} title=${RK.lvl} onClose=${()=>setWhy(false)}><div className="cmwhy">${RK.R.map((r,k)=>html`<p key=${k}><${CIc} n=${r.ic} s=${17}/><span>${r.t}${r.sub?html`<small>${r.sub}</small>`:''}</span></p>`)}</div></${CmPop}>`}
  ${pop&&html`<${Modal} title=${{tr:'Séance',di:'Repas',jr:'Journal',xt:'Retours'}[pop.k]} eyebrow=${['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche'][pop.x.i]+' '+czDMY(pop.x.d).slice(0,5)} onClose=${()=>setPop(null)}><div className="ovspop"><${OvsDay} c=${c} x=${pop.x} only=${pop.k} onSess=${s=>{setPop(null);openS(pop.x,s)}}/></div></${Modal}>`}
  ${ts&&html`<${TrackSess} c=${c} x=${ts} onClose=${()=>setTs(null)}/>`}</section>`}
function CmVids({c}){useCS();const U=czVidUps(c.id);const[lib,setLib]=useState(false);const[pl,setPl]=useState(null);if(!U.length)return null;
 return html`<div className="cmpan ln"><${CmRow} l="Vidéos" v=${U.length} on=${()=>setLib(true)}/></div>${lib&&html`<${VidLib} c=${c} U=${U} onPlay=${setPl} onClose=${()=>setLib(false)}/>`}${pl&&html`<${VidPlay} u=${pl} onClose=${()=>setPl(null)}/>`}`}
/* diète en lecture : l'éditeur complet s'ouvre avec « Modifier » */
function CmDiet({c,cur}){useCS();const i0=Math.max(0,c.weeks.findIndex(x=>x.d===cur.d));const[wi,setWi]=useState(i0);const w=c.weeks[wi]||cur;const v=czDietFor(c,w).v;const md=czWeekEdit(c,w);
 const M=v&&md==='stricte'?(v.meals||[]).map(m=>({...m,items:(m.items||[]).map(czItem)})):[];const T=M.length?czSum(M.flatMap(m=>m.items)):{kcal:w.kcal||0,p:w.p||0,g:w.g||0,l:w.l||0};
 return html`<div className="cmwk"><button disabled=${wi<=0} aria-label="Semaine précédente" onClick=${()=>setWi(wi-1)}><${CIc} n="chevL" s=${15}/></button><b>Semaine ${w.s??''}</b><button disabled=${wi>=c.weeks.length-1} aria-label="Semaine suivante" onClick=${()=>setWi(wi+1)}><${CIc} n="chevR" s=${15}/></button></div>
  <section className="cmpan cmbig"><b className="num">${T.kcal?fmt(T.kcal):'—'}<small> kcal</small></b><div>${[['Protéines',T.p,'#64D2FF'],['Glucides',T.g,'#FFB340'],['Lipides',T.l,'#DA8FFF']].map(([l,q,k])=>html`<span key=${l}><small>${l}</small><em style=${{color:k}}>${q?fmt(q)+' g':'—'}</em></span>`)}</div></section>
  ${M.map((m,i)=>html`<section key=${i} className="cmpan cmmeal"><header><h3>${m.t||'Repas '+(i+1)}</h3><small>${fmt(czSum(m.items).kcal)} kcal</small></header>${m.items.map((it,j)=>html`<p key=${j}><span>${it.f}</span><em>${czQtyLabel(it)}</em></p>`)}${!m.items.length?html`<p><span className="z">Vide</span></p>`:''}</section>`)}
  ${!M.length?html`<p className="cmmut">${md==='stricte'?'Pas de diète écrite pour cette semaine.':md==='macros'?'Semaine libre, macros imposées.':'Semaine libre.'}</p>`:''}`}
function CmHome({go}){useCS();let T=[];try{T=czAlfTasks().filter(x=>CM_URG[x.k]&&x.id&&x.r)}catch(e){}let un=0;try{un=czInbox().reduce((a,x)=>a+x.un,0)}catch(e){}
 const thu=(t=>t>czIso(new Date())?czAdd(t,-7):t)(czAlfThu());const NB=[];try{czR().filter(r=>!r.archived&&czBase(r.id)).forEach(r=>{let c=null;try{c=czClient(r.id)}catch(e){}if(!c)return;try{czBilansOf(c).filter(b=>b.d>=thu).forEach(b=>NB.push({r,c,b}))}catch(e){}})}catch(e){}NB.sort((a,b)=>a.b.d<b.b.d?1:-1);
 const hot=T.filter(x=>x.k==='hot');const rel=T.filter(x=>x.k==='rel'||x.k==='rel2');const rest=T.filter(x=>x.k!=='hot'&&x.k!=='rel'&&x.k!=='rel2');
 const row=x=>{const K=CM_KIC[x.k]||['dot','#8E8E93'];return html`<button key=${x.k+x.id+(x.key||'')} className=${'cmrow kk'+(x.k==='hot'?' hot':'')} style=${{'--kc':K[1]}} onClick=${()=>/hot|got|simple/.test(x.k)?go('chat',x.id):go('ath',x.id)}><span className="cmav"><${Av} id=${x.id} name=${x.r.n} s=${38}/><i className="cmki"><${CIc} n=${K[0]} s=${10}/></i></span><div><b>${x.t}</b>${x.sub&&html`<small>${x.sub}</small>`}</div>${x.ts?html`<time>${ctWhen(x.ts)}</time>`:html`<${CIc} n="chev" s=${14}/>`}</button>`};
 const K=[['letter',LG.sand,un,'non lu'+(un>1?'s':''),()=>go('msg')],['photo',LG.moss,NB.length,'bilan'+(NB.length>1?'s':'')+' reçu'+(NB.length>1?'s':''),()=>{const e=document.getElementById('cmnb');e&&e.scrollIntoView({behavior:'smooth'})}],['bell',LG.ember,hot.length+rel.length,'à relancer',()=>{const e=document.getElementById('cmrl');e&&e.scrollIntoView({behavior:'smooth'})}]];
 const[hero,setHero]=usePersist('cm-hero',null);const[hm,setHm]=useState(false);const[hp,setHp]=usePersist('cm-herop',{x:50,y:50,z:1});const[crop,setCrop]=useState(false);const dr=useRef(null);
 const cpd=e=>{if(!crop)return;dr.current={x:e.clientX,y:e.clientY,p:hp};try{e.currentTarget.setPointerCapture(e.pointerId)}catch(_){}};const cpm=e=>{const d=dr.current;if(!d)return;const r=e.currentTarget.getBoundingClientRect();setHp({...d.p,x:Math.max(0,Math.min(100,d.p.x-(e.clientX-d.x)/r.width*100/(d.p.z||1))),y:Math.max(0,Math.min(100,d.p.y-(e.clientY-d.y)/r.height*100/(d.p.z||1)))})};const cpu=()=>{dr.current=null};const now=new Date(),hr=now.getHours();const hello=hr<5?'Bonne nuit':hr<12?'Bonjour':hr<18?'Bon après-midi':'Bonsoir';let me='';try{me=SOMA_CO?CO_NAME.split(' ')[0]:((czR(1).find(r=>r.me)||{}).prenom||'')||(typeof ME!=='undefined'?ME.prenom:'')}catch(e){}
 let expB=0;try{expB=czR().filter(r=>!r.me&&!r.archived&&r.mode!=='Présentiel'&&czBase(r.id)).length}catch(e){}const gotB=new Set(NB.map(x=>x.r.id)).size;const pcB=expB?gotB/expB:0;
 const JR=['dim','lun','mar','mer','jeu','ven','sam'][now.getDay()],MO=['janv','févr','mars','avr','mai','juin','juil','août','sept','oct','nov','déc'][now.getMonth()];
 const JL=['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'][now.getDay()],ML=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'][now.getMonth()];
 let UN=[];try{UN=czInbox().filter(x=>x.un)}catch(e){}const TD=[...hot,...rest].filter(x=>!(/hot|got|simple/.test(x.k)&&UN.some(u=>u.k==='ath'&&u.id===x.id)));const[mo,setMo]=useState(false);
 return html`<div className="cmpg lg"><header className="cmhd"><div><small>${JL} ${now.getDate()} ${ML}</small><h1>Aujourd'hui</h1></div>${CZS.state==='error'||CZS.state==='sync'?html`<${CmSync}/>`:''}</header>
  ${hero?html`<div className=${'lghero mini'+(crop?' crop':'')} onPointerDown=${cpd} onPointerMove=${cpm} onPointerUp=${cpu} onPointerCancel=${cpu} onClick=${()=>!crop&&setHm(!hm)}><span className="lgphw"><img className="lgph" src=${hero} alt="" draggable="false" style=${{objectPosition:hp.x+'% '+hp.y+'%',transform:'scale('+(hp.z||1)+')',transformOrigin:hp.x+'% '+hp.y+'%'}}/></span>${crop&&html`<div className="lgcrop" onPointerDown=${e=>e.stopPropagation()} onClick=${e=>e.stopPropagation()}><input type="range" min="1" max="3" step=".02" value=${hp.z||1} aria-label="Zoom" onInput=${e=>setHp({...hp,z:+e.target.value})}/><button onClick=${()=>setCrop(false)}>OK</button></div>`}</div>`:''}
  ${hm&&html`<${CmPop} title="Image d'accueil" onClose=${()=>setHm(false)}><div className="cmpan ln"><label className="cmln"><b>Choisir une photo</b><input type="file" accept="image/*" hidden onChange=${async e=>{const f=e.target.files[0];e.target.value='';setHm(false);if(!f)return;try{const u=await cmHeroShrink(f);setHero(u);setHp({x:50,y:50,z:1});setCrop(true)}catch(err){czToast('Image illisible')}}}/><${CIc} n="chev" s=${13}/></label><${CmRow} l="Recadrer" on=${()=>{setCrop(true);setHm(false)}}/><${CmRow} l="Retirer l'image" on=${()=>{setHero(null);setHm(false)}}/></div></${CmPop}>`}
  <section className="cmpan cmwb"><div><small>Bilans de la semaine</small><b className="num">${gotB}<em> sur ${expB}</em></b></div>${rel.length?html`<button onClick=${()=>go('alf')}>Relancer</button>`:''}<i><u style=${{width:Math.min(100,pcB*100)+'%'}}></u></i></section>
  ${NB.length?html`<div className="cmbils">${NB.map(({r,c,b})=>html`<button key=${r.id+b.id} className="cmbil" onClick=${()=>go('ath',r.id,{sub:'bil',bil:b.id})}><span className="cmbph">${(()=>{const cv=czCover(b);return cv&&cv.src?html`<${BImg} src=${cv.src}/>`:html`<${CIc} n="scale" s=${18}/>`})()}</span><b>${(r.prenom||r.n||'').split(' ')[0]}</b>${b.w?html`<small>${fmtW(+b.w)} kg</small>`:''}</button>`)}</div>`:''}
  ${UN.length?html`<h2 className="cmt2">Messages</h2><div className="cmpan ln">${UN.slice(0,4).map(x=>html`<button key=${x.k+x.id} className="cmln av" onClick=${()=>{store.set('cz-inbox',{k:x.k,id:x.id});go('msg')}}>${x.k==='grp'?html`<${GrpIcon} g=${x.g} s=${38}/>`:html`<${Av} id=${x.id} name=${x.r.n} s=${38}/>`}<b>${x.n}<small>${x.prev||''}</small></b><i className="cmun">${x.un}</i></button>`)}</div>`:''}
  ${TD.length?html`<h2 className="cmt2">À traiter</h2><div className="cmpan ln">${(mo?TD:TD.slice(0,4)).map(x=>html`<button key=${x.k+x.id+(x.key||'')} className="cmln av" onClick=${()=>/hot|got|simple/.test(x.k)?go('chat',x.id):go('ath',x.id)}><${Av} id=${x.id} name=${x.r.n} s=${38}/><b>${String(x.t).split(' · ')[0]}<small>${(z=>z.charAt(0).toUpperCase()+z.slice(1))(String(x.t).split(' · ').slice(1).join(' · ')||x.sub||'')}</small></b><${CIc} n="chev" s=${13}/></button>`)}${TD.length>4&&!mo?html`<button className="cmln more" onClick=${()=>setMo(true)}><b>Tout voir</b><em>${TD.length}</em></button>`:''}</div>`:!UN.length?html`<p className="cmok">Rien d'autre à traiter.</p>`:''}</div>`}
/* ── fiche athlète : aperçu (chiffres clés + tout ce qu'il a saisi, avec réponse) ── */
function CmOv({c,r,go}){useCS();const W=czWeightsOf(c.id,c);const last=W.at(-1),prev=W.length>1?W.at(-2):null;const cur=czCurWeek(c);const D=(()=>{try{return czDietFor(c,cur).v||c.diets[0]}catch(e){return null}})();const kc=cur.kcal||(D&&D.obj);
 const P=Object.values(CZS.ov(c.id,'perf')||{}).filter(p=>p&&p.wk===czIso(czMon()));const nS=(c.planning.days||[]).filter(d=>d.type==='Séance').length;const done=P.filter(p=>p.end).length;
 let F=[];try{F=czAthFeed(c.id).sort((a,b)=>b.ts-a.ts).slice(0,14)}catch(e){}const[n,setN]=useState(3);
 const K=[['Poids',last?fmtW(last.w):'—','kg'],['Diète',kc?fmt(kc):'—','kcal'],['Séances',done+'/'+nS,'']];
 return html`<section className="cmpan cmst3">${K.map(([l,v,u])=>html`<div key=${l}><small>${l}</small><b className="num">${v}${u&&v!=='—'?html`<i> ${u}</i>`:''}</b></div>`)}</section>
  <${CmWeek} key=${'cw'+c.id} c=${c}/>
  <${CmDosGrid} c=${c} go=${go}/>
  <${CmVids} c=${c}/>
  ${F.length?html`<h2 className="cmt2">Activité</h2><div className="cmpan ln cmact">${F.slice(0,n).map((a,i)=>html`<div key=${i} className="cmln"><b>${a.t}<small>${czAgoD(a.ts).split(' · ')[0]}${(z=>z?' · '+z:'')(String(a.s||'').replace(/^\d\d\/\d\d(\/\d+)?( · )?/,''))}</small></b><${CzReply} c=${c} q=${{k:a.k,ic:a.ic,tab:a.tab,t:a.t,s:a.s}}/></div>`)}${F.length>n?html`<button className="cmln more" onClick=${()=>setN(n+8)}><b>Voir plus</b></button>`:''}</div>`:''}`}

/* ── liste des athlètes ── */
function CmAths({go}){useCS();const[q,setQ]=useState('');let R=[];try{R=czR().filter(r=>!r.archived)}catch(e){}let IB=[];try{IB=czInbox()}catch(e){}
 const F=R.filter(r=>!q||czFold(r.full||r.n).includes(czFold(q)));
 return html`<div className="cmpg"><${CmTop} t="Athlètes"/>
  <label className="cmsrch"><${CIc} n="search" s=${15}/><input placeholder="Rechercher" value=${q} onInput=${e=>setQ(e.target.value)}/></label>
  <div className="cmlist">${F.map(r=>{const has=!!czBase(r.id);let c=null;try{c=has&&czClient(r.id)}catch(e){}const cw=c&&czCurWeek(c);const u=(IB.find(x=>x.k==='ath'&&x.id===r.id)||{}).un||0;const maj=CZS.ck('S'+weekNow().wn+'|'+r.id+'|maj',false);
   return html`<button key=${r.id} className="cmrow" onClick=${()=>has?go('ath',r.id):czToast('Pas encore de dossier pour '+r.n)}><span className="cmav"><${Av} id=${r.id} name=${r.n} s=${42}/>${(r.pay==='ko'||r.pay==='part'||/hi|high|warn|mid/.test(String(r.risk||'')))&&html`<i style=${{background:'#FF9F0A'}}></i>`}</span><div><b>${r.full||r.n}${r.me?html` <em>toi</em>`:''}</b><small>${has&&cw?[czNoEm(cw.ph),cw.s!=null?'S'+cw.s:''].filter(Boolean).join(' · '):'Pas de dossier'}</small></div>${u?html`<em className="cmun">${u}</em>`:maj?html`<i className="cmdone"><${CIc} n="check" s=${15}/></i>`:''}</button>`})}</div></div>`}

/* ── édition d'une série (feuille du bas) ── */
function CmSetSheet({c,x,onClose}){const{e,s,j,b,wi}=x;const X=e.X;const st=(czCfg().step||{})[X.tp];const inc=st&&Number.isInteger(+st[0])&&+st[0]>=1?+st[0]:1;
 const[kg,setKg]=useState(Math.round(s.cr||0));const[rep,setRep]=useState(s.rep);const[fwd,setFwd]=useState(false);const[busy,setBusy]=useState(false);
 const add=czAddMode(X);const nW=b.weeks.length;
 const save=async()=>{const P={};const L=[];if(kg!==Math.round(s.cr||0)){P.crLock=true;P.cr=Math.round(kg);L.push('charge '+Math.round(s.cr||0)+' → '+Math.round(kg)+' kg (forcée)')}if(rep!==s.rep){P.rep=rep;L.push('reps '+s.rep+' → '+rep)}
  if(!L.length){onClose();return}setBusy(true);const ok=await czMaqPatch(c.id,b.seance,b.idx,wi,j,P,L.join(' · '),fwd);setBusy(false);if(ok){czToast('Enregistré · visible partout');onClose()}};
 const auto=async()=>{setBusy(true);const ok=await czMaqPatch(c.id,b.seance,b.idx,wi,j,{crLock:false},'charge recalculée',fwd);setBusy(false);if(ok){czToast('Charge recalculée automatiquement');onClose()}};
 const Stp=(v,set,d,u)=>html`<div className="cmstp"><button onClick=${()=>set(x=>Math.max(0,x-d))}>−</button><input inputMode="numeric" value=${v} onInput=${ev=>{const n=parseInt(ev.target.value.replace(/\D/g,''),10);set(isNaN(n)?0:n)}}/><button onClick=${()=>set(x=>x+d)}>+</button><small>${u}</small></div>`;
 return html`<div className="cmsheetbg" onClick=${onClose}><div className="cmsheet" onClick=${ev=>ev.stopPropagation()}><i className="cmgrab"></i>
  <p className="cmey">${e.n} · série ${j+1} · S${wi+1}</p>
  <p className="cmint">${fmt((s.int||0)*100)} %${s.rm?' de '+fmt(s.rm)+' kg':''}</p>
  <p className="cmlab">Charge ${add?'totale (machine incluse)':''}</p>${Stp(kg,setKg,inc,'kg')}
  <p className="cmlab">Répétitions</p>${Stp(rep,setRep,1,'reps')}
  ${wi<nW-1&&html`<div className="cmscope"><button className=${!fwd?'on':''} onClick=${()=>setFwd(false)}>Cette semaine</button><button className=${fwd?'on':''} onClick=${()=>setFwd(true)}>S${wi+1} → S${nW}</button></div>`}
  <div className="cmacts">${s.crLock&&html`<button className="cmbtn" disabled=${busy} onClick=${auto}>Repasser en auto</button>`}<button className="cmbtn pri" disabled=${busy} onClick=${save}>${busy?'Vérification…':'Enregistrer'}</button></div></div></div>`}

/* ── fiche athlète : séances (ce que voit l'athlète, éditable), bilans, actions ── */
/* v662 · coach téléphone : rentrer le bilan d'un athlète avec exactement l'écran de l'athlète (données écrites dans SON espace → athlète + coach PC + coach téléphone) */
function CmCheckIn({cid,onClose}){const prev=useRef(ATHP);ATHP=cid;try{athBind(cid)}catch(e){}
 useEffect(()=>{const H=document.documentElement;H.classList.add('cm-ci');return()=>{H.classList.remove('cm-ci');ATHP=prev.current||null;try{if(ATHP)athBind(ATHP)}catch(e){}}},[]);
 const go=k=>{if(!k||/^(bilans|main|bilan:)/.test(k))onClose()};
 return ReactDOM.createPortal(html`<div className="cmci"><div className="phone gphone"><${MountainBg}/><div className="scroll"><div className="tabv l"><${AthSafe}><${CheckIn} onBack=${onClose} prepa=${null} go=${go}/></${AthSafe}></div></div></div></div>`,document.body)}
function CmAth({id,go,opt}){useCS();let c=null;try{c=czClient(id)}catch(e){}const r=(()=>{try{return czR(1).find(x=>x.id===id)}catch(e){return null}})();
 const[pvi,setPvi]=useState((opt&&opt.pid)||null);const[mvp,setMvp]=useState(null);const[ci,setCi]=useState(false);const[mn,setMn]=useState(false);const[vq,setVq]=useState(false);const[sub,setSub0]=useState(()=>{const x=(opt&&opt.sub)||store.get('cm-sub-'+id,'ov');return x==='act'?'ov':x});const setSub=k=>{store.set('cm-sub-'+id,k);setSub0(k)};const[wi0,setWi]=useState(opt&&opt.wi!=null?opt.wi:null);const[di,setDi]=useState(opt&&opt.di!=null?opt.di:czTodayI());const[ed,setEd]=useState(null);const[bv,setBv]=useState(null);const[be,setBe]=useState(null);
 useEffect(()=>{if(opt&&opt.bil&&c){const b=czBilansOf(c).find(x=>x.id===opt.bil);if(b)setBv(b)}},[]);
 if(!c||!r)return html`<div className="cmpg"><${CmTop} t="Athlète" back=${()=>go('aths')}/><p className="cmmut">Dossier introuvable.</p></div>`;
 const cw=czCurWeek(c);const PTL=czProgTL(c);let pi=PTL.findIndex(x=>x.p.id===pvi);if(pi<0)pi=PTL.findIndex(x=>x.st==='cur');if(pi<0)pi=PTL.findIndex(x=>x.live);const PX=PTL[pi];const cp=PX&&!PX.live?czPmView(c,PX.p):c;const wiNow=cp._pm?(PX.st==='past'?PX.p.nw-1:0):czWeekIdx(c);const blk0=cp.maquette.ex[0];const nW=blk0?blk0.weeks.length:0;const wi=wi0==null?wiNow:Math.max(0,Math.min(nW-1,wi0));const pgo=(j,k)=>{if(PTL[j]){setPvi(PTL[j].p.id);setWi(k)}};
 const tst=!cp._pm&&wi===wiNow?czTW(cw):0;const D=nW?czAthDay(cp,di,wi,tst):null;const np=!cp._pm&&c._np&&wi===c._npWi;
 const wsv=PX?czAdd(PX.p.start,7*wi):null;const days=(cp.planning.days||[]).map((d,i,A)=>wsv?A[czMvSrc(c.id,wsv,i)]||d:d);const MW=nW&&wsv?czMvWeek(cp,wi,wsv):null;const mx=MW&&MW[di];const maj=CZS.ck('S'+weekNow().wn+'|'+id+'|maj',false);
 const B=(()=>{try{return[...czBilansOf(c)].sort((a,b)=>a.d<b.d?1:-1)}catch(e){return[]}})();
 return html`<div className="cmpg"><${CmTop} t=${r.full||r.n} sub=${[czNoEm(cw.ph),cw.s!=null?'S'+cw.s:''].filter(Boolean).join(' · ')} back=${()=>window.__cmBack?window.__cmBack():go('aths')} right=${html`<button className="cmic" onClick=${()=>go('chat',id)} aria-label="Messages"><${CIc} n="chat" s=${18}/></button><button className="cmic" onClick=${()=>setMn(true)} aria-label="Actions"><${CIc} n="dots" s=${18}/></button>`}/>
  <div className="cmseg c3"><${TabPill} k=${sub+B.length}/>${[['ov','Aperçu'],['sea','Séances'],['bil','Bilans']].map(([k,l])=>html`<button key=${k} className=${sub===k?'on':''} onClick=${()=>setSub(k)}>${l}</button>`)}</div>
  ${sub==='ov'&&html`<${CmOv} c=${c} r=${r} go=${go}/>`}
  ${sub==='sea'&&html`
   ${PTL.length>1&&html`<div className="phnl cm">${PTL.map((x,j)=>html`<button key=${x.p.id} className=${(j===pi?'on ':'')+x.st} onClick=${()=>pgo(j,null)}><em>${x.st==='past'?'Terminée':x.st==='cur'?'En cours':'À venir'}</em><b>${x.p.name&&x.p.name!=='Programmation en cours'?x.p.name:'Programmation'}</b><small>${czDM(x.p.start)} → ${czDM(czAdd(x.end,-1))}</small></button>`)}</div>`}${nW?html`<div className="cmwk"><button disabled=${wi<=0&&pi<=0} onClick=${()=>wi<=0?pgo(pi-1,PTL[pi-1].p.nw-1):setWi(wi-1)}><${CIc} n="chevL" s=${15}/></button><b>Semaine ${wi+1}<small> sur ${nW}</small></b><button disabled=${wi>=nW-1&&pi>=PTL.length-1} onClick=${()=>wi>=nW-1?pgo(pi+1,0):setWi(wi+1)}><${CIc} n="chevR" s=${15}/></button></div>
   <div className="cmdays">${CZ_JN7.map((j,i)=>{const d=days[i]||{};const se=d.type==='Séance';return html`<button key=${i} className=${(i===di?'on':'')+(se?'':' rest')+(i===czTodayI()&&wi===wiNow?' td':'')} onClick=${()=>setDi(i)}><small>${j.slice(0,1)}</small><i className=${se?'on':''}></i></button>`})}</div>
   ${D&&D.se?html`<h2 className="cmt2 djh2">${(days[di]||{}).nom||'Séance'}${mx&&mx.se&&!mx.done?html`<button className="cmtx" onClick=${()=>setMvp(mx)}>Déplacer</button>`:''}</h2>`:''}
   ${cp._pm?html`<p className="cmnote">${PX.st==='past'?'Prog terminée : consultation.':'Prog à venir : elle démarre seule le '+czDM(PX.p.start)+'. Modifiable sur l\'ordinateur.'}</p>`:''}
   ${np?html`<p className="cmnote">Nouvelle prog pas encore démarrée : l'athlète voit du repos cette semaine.</p>`:''}
   ${tst?html`<p className="cmnote">Semaine test : l'athlète voit les charges du test. Ajuste-les depuis l'ordinateur (onglet Force).</p>`:''}
   ${D&&!D.se?html`<div className="cmempty"><${CIc} n="moon" s=${20}/><b>${mx&&mx.off&&mx.se?'Pause':'Repos'}</b>${mx&&mx.off&&mx.se?html`<button className="cmtx" onClick=${()=>setMvp(mx)}>Placer ${mx.nom}</button>`:''}</div>`:''}
   ${D&&D.se&&html`<div className="cmexs">${D.ex.map((e,i)=>{const b=cp.maquette.ex.find(x=>x.seance===D.d.seance&&x.idx===(e.oi!=null?e.oi:i)+1);return html`<div key=${i} className=${'cmex'+(e.off?' off':'')}>
     <div className="cmexh"><span>${i+1}</span><div><b>${e.n}</b><small>${[e.X&&e.X.m,e.meth&&e.meth!=='normal'?(CZ_METH[e.meth]||{}).l:'',(()=>{const r=czRepU(e.X),k=czKgU(e.X);const w=(r||k||'').replace('/','');const n={jambe:'jambe',bras:'bras',j:'jambe',b:'bras'}[w];return!n?'':'par '+n})()].filter(Boolean).join(' · ')}</small></div></div>
     ${e.off?html`<p className="cmmut">Retiré cette semaine</p>`:e.S&&e.S.length?html`<div className=${"cmsets"+(e.S.length>3&&e.S.some(s=>(s.rep+czMobLoad(b,e.X,s).replace(/\/[jb]$/,"")).length>7)?" w2":"")}>${e.S.map((s,j)=>html`<button key=${j} className=${'cmset'+(s.crLock?' lk':'')} disabled=${!b||!!tst||np||!!cp._pm} onClick=${()=>setEd({e,s,j,b,wi})}>${s.m?html`<small>${((CZ_SETP.find(x=>x[0]===s.m)||[])[1]||'').split(' ·')[0]}</small>`:''}<b>${s.rep}<i>×</i>${(t=>{const m=/^(.*) kg$/.exec(t);return m?html`${m[1]}<u>kg</u>`:t})(czMobLoad(b,e.X,s).replace(/\/[jb]$/,''))}</b></button>`)}</div>`:html`<p className="cmmut">Pas de série programmée</p>`}
    </div>`})}</div>`}`:html`<p className="cmmut">Pas de programmation.</p>`}`}
  ${sub==='bil'&&html`<button className="cmcta" onClick=${()=>setCi(true)}><${CIc} n="plus" s=${16}/>Nouveau bilan</button>${B.length?html`${focAll([...B].reverse()).some(x=>x.H.length>1)?html`<div className="cmfoc"><${FocBoard} B=${[...B].reverse()}/></div>`:''}<div className="cmbils g">${B.map(b=>html`<button key=${b.id} className="cmbil" onClick=${()=>setBv(b)}><span className="cmbph">${(()=>{const cv=czCover(b);return cv&&cv.src?html`<${BImg} src=${cv.src}/>`:html`<${CIc} n="scale" s=${18}/>`})()}</span><b>${czDMY(b.d)}</b><small>${b.w?fmtW(+b.w)+' kg':''}</small></button>`)}</div>`:html`<p className="cmmut">Aucun bilan.</p>`}`}
  ${mn&&html`<${CmPop} title=${r.full||r.n} onClose=${()=>setMn(false)}><div className="cmpan ln">
   <${CmSw} l="Dossier à jour" s="Cette semaine" on=${maj} onClick=${async()=>{if(!czSyncReady())return;if(!(await CZS.freshCk()))return czToast('⚠ Hors ligne : rien n\'a été modifié');const k='S'+weekNow().wn+'|'+id+'|maj';CZS.setCk(k,!CZS.ck(k,false))}}/>
   ${(()=>{const en=czEnh(c);return html`<${CmSw} l="Page Protocole" s="Athlète enhanced" on=${en} onClick=${()=>{if(!czSyncReady())return;CZS.set(c.id,'cfg','v',{...((CZS.ov(c.id,'cfg')||{}).v||{}),enh:!en},en?'athlète natty':'athlète enhanced')}}/>`})()}
   <${CmRow} l="Demander une vidéo" on=${()=>{setMn(false);setVq(true)}}/><${CmRow} l="Nouveau bilan" on=${()=>{setMn(false);setCi(true)}}/></div></${CmPop}>`}${vq&&html`<${VidReqModal} c=${c} onClose=${()=>setVq(false)}/>`}
  ${mvp&&html`<${MvPick} x=${mvp} W=${MW} move=${(a,b)=>{if(czMvGo(cp,wi,wsv,a,b,MW))setDi(b)}} onClose=${()=>setMvp(null)}/>`}${ed&&html`<${CmSetSheet} c=${c} x=${ed} onClose=${()=>setEd(null)}/>`}
  ${bv&&html`<${BilanView} c=${c} b=${bv} onClose=${()=>setBv(null)} onPose=${()=>czToast('Analyse de posing : sur l\'ordinateur')} onEdit=${()=>{setBe(bv);setBv(null)}} onCmp=${null}/>`}${be&&html`<${CzCheckIn} c=${c} edit=${be} onClose=${b=>{setBe(null);if(b)czToast('Bilan du '+czDM(b.d)+' enregistré')}}/>`}${ci&&html`<${CmCheckIn} cid=${id} onClose=${()=>setCi(false)}/>`}</div>`}

function CmMore({setRole,toDesk,go}){useCS();const[acc,setAcc]=useState(false);const[nf,setNf]=useState(false);const[nt,setNt]=useState(false);const[im,setIm]=useState(false);const fi=useRef(null);let enc=null;try{const cM=czMonth(0);const act=czR(1).filter(r=>!r.me&&!r.archived);const LM=czfRecs().filter(x=>x.m===cM&&!x.hors);const ok=LM.reduce((a,x)=>a+x.eur,0);const paid=new Set(LM.map(x=>x.id||x.rid));enc={exp:act.reduce((a,r)=>a+(r.eur||0),0),ok,ko:act.filter(r=>(r.eur||0)>0&&!paid.has(r.id)).length}}catch(e){}
 return html`<div className="cmpg"><${CmTop} t="Plus"/>${nf&&html`<${AthForm} r=${null} onClose=${()=>setNf(false)} onDone=${id=>{setNf(false);id&&go('ath',id)}}/>`}<div className="cmpan ln">
  <${CmRow} ic="euro" col="#30D158" l="Finances" v=${enc?fmt(enc.ok)+' €':''} on=${()=>go('fin')}/>
  <${CmRow} ic="spark" col="#BF5AF2" l="Alfred" v=${(()=>{try{return czAlfTasks().length||''}catch(e){return''}})()} on=${()=>go('alf')}/>
  <${Nouveautes} mob row/>
  <${CmRow} ic="plus" col="#0A84FF" l="Nouvel athlète" on=${()=>setNf(true)}/></div>
 <div className="cmpan ln">
  <${CmRow} ic="chat" col="#FF453A" l="Notifications" v=${(()=>{try{return Notification.permission==='granted'?'Activées':'Désactivées'}catch(e){return''}})()} on=${()=>setNt(true)}/>
  <${CmRow} ic="cam" col="#64D2FF" l="Image d'accueil" on=${()=>fi.current&&fi.current.click()}/>
  <${CmRow} ic="lock" col="#FF9F0A" l=${window.SOMA_SUPA?'Accès et compte':'Passage Supabase'} on=${()=>setAcc(true)}/></div>
 <div className="cmpan ln">
  <${CmRow} ic="user1" col="#AEAEB2" l="Côté athlète" on=${()=>setRole('athlete')}/>
  <${CmRow} ic="grid" col="#AEAEB2" l="Version ordinateur" on=${toDesk}/></div>
 <${CmSync}/>
 <input ref=${fi} type="file" accept="image/*" hidden onChange=${async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{store.set('cm-hero',await cmHeroShrink(f));store.set('cm-herop',{x:50,y:50,z:1});go('home',null,null,1)}catch(err){czToast('Image illisible')}}}/>
 ${nt&&html`<${CmPop} title="Notifications" onClose=${()=>setNt(false)}><${NotifCard}/></${CmPop}>`}
 ${acc&&html`<${Modal} wide title=${window.SOMA_SUPA?'Accès et compte':'Passage Supabase'} onClose=${()=>setAcc(false)}><div className="cmacc">${window.SOMA_SUPA?html`<${SomaAccess}/>`:html`<${SomaExport}/>`}</div></${Modal}>`}</div>`}

/* ═════ v509 · coach téléphone : dossier athlète en consultation (1 page par rubrique), Finances, Alfred, nouvel athlète ═════ */
const CM_DOS=[['fiche','Fiche','note','#8E8E93'],['vis','Vision','target','#BF5AF2'],['prog','Programmation','lift','#0A84FF'],['diet','Diète','food','#30D158'],['body','Corps','body','#FF9F0A'],['force','Force','bolt','#F02D58'],['proto','Protocole','syr','#64D2FF'],['comp','Compète','trophy','#FFD60A'],['suc','Succès','star','#FFC53D'],['docs','Documents','note','#AEAEB2']];
/* v671 · coach : page « Qui je suis » de l'athlète en lecture seule (même visuel que dans son app) */
function CzProfilView({c,onClose}){useCS();useEffect(()=>{const k=e=>{if(e.key==='Escape')onClose()};addEventListener('keydown',k);return()=>removeEventListener('keydown',k)},[]);
 return ReactDOM.createPortal(html`<div className="cmci czprv"><div className="phone gphone"><${MountainBg}/><div className="scroll"><div className="tabv l"><${ProfilPage} onBack=${onClose} ro=${{A:athGet(c.id,'quest',{}),E:athGet(c.id,'evals',{}),nm:c.prenom||'cet athlète'}}/></div></div></div></div>`,document.body)}
const cmDosOf=c=>CM_DOS.filter(x=>x[0]==='comp'?czHasComp(c):x[0]==='proto'?czEnh(c):true);
function CmDosGrid({c,go}){const[pf,setPf]=useState(false);return html`<div className="cmpan cmdg">${cmDosOf(c).map(([k,l,ic,col])=>html`<button key=${k} style=${{'--kc':col}} onClick=${()=>go('dos',c.id,{tab:k})}><span className="cmdgi"><${CIc} n=${ic} s=${18}/></span><b>${l}</b></button>`)}<button style=${{'--kc':'#E8B4BE'}} onClick=${()=>setPf(true)}><span className="cmdgi"><${CIc} n="spark" s=${18}/></span><b>Profil</b></button></div>${pf&&html`<${CzProfilView} c=${c} onClose=${()=>setPf(false)}/>`}`}
function CmDos({id,tab,go}){useCS();const[md,setMd]=useState(false);let c=null;try{c=czClient(id)}catch(e){}const r=(()=>{try{return czR(1).find(x=>x.id===id)}catch(e){return null}})();const DL=c?cmDosOf(c):CM_DOS;const T=DL.find(x=>x[0]===tab)||DL[0];
 const back=()=>window.__cmBack?window.__cmBack():go('ath',id);
 if(!c||!r)return html`<div className="cmpg"><${CmTop} t=${T[1]} back=${back}/><p className="cmmut">Dossier introuvable.</p></div>`;const cur=czCurWeek(c);
 const i=DL.findIndex(x=>x[0]===T[0]);const pv=DL[i-1],nx=DL[i+1];
 return html`<div className="cmpg cmdos"><${CmTop} t=${T[1]} sub=${r.full||r.n} back=${back} right=${T[0]==='diet'||T[0]==='prog'?html`<button className="cmtx" onClick=${()=>setMd(!md)}>${md?'OK':'Modifier'}</button>`:''}/>
  <div className=${'cmdk t-'+T[0]}><${Safe} key=${T[0]}>${T[0]==='fiche'&&html`<${FicheInit} c=${c} r=${r}/>`}${T[0]==='vis'&&html`<${Vision} c=${c} setTab=${()=>{}}/>`}${T[0]==='prog'&&(md?html`<div className="cmpge"><${Prog} c=${c} cur=${cur}/></div>`:html`<${CmProg} c=${c} go=${go}/>`)}${T[0]==='diet'&&(md?html`<${Diet} c=${c} cur=${cur}/>`:html`<${CmDiet} c=${c} cur=${cur}/>`)}${T[0]==='body'&&html`<${Body} c=${c}/>`}${T[0]==='force'&&html`<${Force} c=${c}/>`}${T[0]==='proto'&&html`<${ProtoPage} c=${c}/>`}${T[0]==='comp'&&html`<${CompReview} c=${c}/>`}${T[0]==='suc'&&html`<${CzSucces} c=${c} r=${r}/>`}${T[0]==='docs'&&html`<${Docs} c=${c}/>`}</${Safe}></div></div>`}
/* v523 · Finances et Alfred en pages natives téléphone (les versions ordinateur écrasées étaient illisibles) */
function CmFin({go}){useCS();const[pd,setPd]=useState(false);const[off,setOff]=useState(0);const m=czMonth(off);let R=[];try{R=czR(1).filter(r=>!r.me&&!r.archived&&(r.eur||0)>0)}catch(e){}
 const rows=R.map(r=>{let p=0;try{p=czPaid(r,m)}catch(e){}return{r,p,due:r.eur||0}}).sort((a,b)=>(a.p>=a.due)-(b.p>=b.due)||(a.r.n||'').localeCompare(b.r.n||''));
 const exp=rows.reduce((a,x)=>a+x.due,0),ok=rows.reduce((a,x)=>a+Math.min(x.p,x.due),0);const todo=rows.filter(x=>x.p<x.due),done=rows.filter(x=>x.p>=x.due);
 const ml=CZMOIS[+m.slice(5)-1]+' '+m.slice(0,4);const set=(r,v)=>{let inc=0;try{inc=czIncFor(r.id,m)}catch(e){}CZS.set('_fin','pay',r.id+'|'+m,Math.max(0,v-inc),r.n+' · '+ml+' : '+(v?'payé':'non payé'));somaHap&&somaHap(10)};
 const row=(x,paid)=>html`<div key=${x.r.id} className="cmrow cmfrw"><${Av} id=${x.r.id} name=${x.r.n} s=${38}/><div onClick=${()=>go('ath',x.r.id)}><b>${x.r.full||x.r.n}</b><small>${!paid&&x.p>0?fmt(x.due-x.p)+' € restants':fmt(x.due)+' €'}</small></div>${paid?html`<button className="cmfund" onClick=${()=>set(x.r,0)}>Annuler</button>`:html`<button className="cmfpay" onClick=${()=>set(x.r,x.due)}>Payé</button>`}</div>`;
 return html`<div className="cmpg"><${CmTop} t="Finances" back=${()=>window.__cmBack&&window.__cmBack()}/>
  <div className="cmwk"><button onClick=${()=>setOff(off-1)} aria-label="Mois précédent"><${CIc} n="chevL" s=${15}/></button><b>${ml}</b><button disabled=${off>=0} onClick=${()=>setOff(off+1)} aria-label="Mois suivant"><${CIc} n="chevR" s=${15}/></button></div>
  <section className="cmpan cmwb"><div><small>Reste à encaisser</small><b className="num">${fmt(Math.max(0,exp-ok))} €<em> sur ${fmt(exp)} €</em></b></div><i><u style=${{width:(exp?Math.min(100,ok/exp*100):0)+'%'}}></u></i></section>
  ${todo.length>0&&html`<h2 className="cmt2">À régler</h2><div className="cmlist">${todo.map(x=>row(x,false))}</div>`}
  ${done.length>0&&html`<div className="cmpan ln"><button className="cmln" aria-expanded=${pd} onClick=${()=>setPd(!pd)}><b>Payé</b><em>${done.length}</em><${CIc} n=${pd?'down':'chev'} s=${13}/></button></div>${pd&&html`<div className="cmlist">${done.map(x=>row(x,true))}</div>`}`}
  ${!rows.length&&html`<p className="cmmut">Aucun athlète avec un tarif mensuel.</p>`}</div>`}
const CM_ALG=[['hot','Urgent','#FF9F0A'],['got','Réponses prêtes','#0A84FF'],['rel','Bilans en attente','#8E8E93'],['maj','Dossiers à mettre à jour','#30D158'],['cy','Fins de cycle et compétitions','#BF5AF2'],['oth','Autres','#AEAEB2']];
function CmAlf({go}){useCS();const[op,setOp]=useState(null);const[,re]=useState(0);let T=[];try{T=czAlfTasks()}catch(e){}
 const gOf=k=>k==='hot'?'hot':k==='got'||k==='simple'?'got':k==='rel'||k==='rel2'?'rel':k==='maj'?'maj':/^cy|comp/.test(k)?'cy':'oth';
 const send=t=>{try{czAlfDo(t);czToast('Envoyé à '+(t.p||''));somaHap&&somaHap(12)}catch(e){czToast('Envoi impossible')}setOp(null);re(x=>x+1)};
 const key=t=>t.k+'|'+t.id+'|'+(t.key||'');
 return html`<div className="cmpg"><${CmTop} t="Alfred" back=${()=>window.__cmBack&&window.__cmBack()}/>
  ${CM_ALG.map(([g,l,col])=>{const L=T.filter(t=>gOf(t.k)===g);if(!L.length)return null;const rel=g==='rel';
   return html`<${React.Fragment} key=${g}><h2 className="cmt2">${l}${rel&&html`<button onClick=${()=>{L.forEach(t=>{try{czAlfDo(t)}catch(e){}});czToast(L.length+' relances envoyées');re(x=>x+1)}}>Tout relancer</button>`}</h2>
    <div className="cmlist">${L.map(t=>{const k=key(t),o=op===k;return html`<div key=${k} className=${'cmalr'+(o?' on':'')} style=${{'--kc':col}}>
     <button className="cmalh" onClick=${()=>setOp(o?null:k)}>${t.r?html`<${Av} id=${t.id} name=${t.r.n} s=${36}/>`:html`<span className="cmchk"><${CIc} n="check" s=${15}/></span>`}<div><b>${t.r?String(t.t).split(' · ')[0]:t.t}</b>${!rel&&(t.r&&String(t.t).split(' · ').slice(1).join(' · ')||t.sub)?html`<small>${t.r&&String(t.t).split(' · ').slice(1).join(' · ')||t.sub}</small>`:''}</div><${CIc} n=${o?'down':'chev'} s=${13}/></button>
     ${o&&html`<div className="cmalb">${!rel&&t.r&&t.sub&&String(t.t).includes(' · ')?html`<p className="cmald">${t.sub}</p>`:''}${t.draft&&html`<p className="cmald">${t.draft}</p>`}<div className="cmala">${t.draft&&html`<button className="cmfpay" onClick=${()=>send(t)}>Envoyer</button>`}${t.r&&html`<button onClick=${()=>go('chat',t.id)}>Discussion</button>`}${t.r&&html`<button onClick=${()=>go('ath',t.id)}>Dossier</button>`}</div></div>`}</div>`})}</div></${React.Fragment}>`})}
  ${!T.length&&html`<div className="cmempty"><${CIc} n="check" s=${22}/><b>Rien à traiter</b></div>`}</div>`}

let _cmPos=null;const CM_POS=()=>_cmPos||(_cmPos=store.get('cm-pos',{})||{});
function CoachMobile({setRole,toDesk}){useCS();const[,re]=useState(0);
 useEffect(()=>{CZS.init();const rl=setTimeout(czProgRoll,6000),rl2=setInterval(czProgRoll,36e5);const f=()=>re(x=>x+1);addEventListener('cz-imp',f);try{CZ_IMP.load()}catch(e){}return()=>removeEventListener('cz-imp',f)},[]);
 const[v,setV]=useState(()=>SOMA_SESS.get('cmv',{t:'home'}));const HS=useRef([]);const cur0=useRef('home');const vr=useRef(v);vr.current=v;const cmScR=useRef();useLayoutEffect(()=>{if(cmScR.done)return;cmScR.done=1;const el=cmScR.current;const y=CM_POS()[v.t+'|'+(v.id||'')]||0;if(!el||y<5)return;let n=0;const tk=()=>{if(++n>40)return;el.scrollTop=y;if(Math.abs(el.scrollTop-y)>4)setTimeout(tk,100)};tk()},[]);
 const show=n=>{setV(n);store.set('cm-v',{t:n.t,id:n.id});SOMA_SESS.set('cmv',{t:n.t,id:n.id});const P=CM_POS();delete P[n.t+'|'+(n.id||'')];const el=document.querySelector('.cmscr');if(el)el.scrollTop=0};
 useEffect(()=>{const f=e=>go(e.detail);addEventListener('cm-go',f);return()=>removeEventListener('cm-go',f)},[]);const go=(t,id,opt,root)=>{if(t==='chat'){store.set('cz-inbox',{k:'ath',id});t='msg'}const n={t,id:id||null,opt:opt||null};{const O={home:0,aths:1,msg:2,more:3};document.documentElement.dataset.cmd=root&&O[t]<(O[cur0.current]||0)?'l':'r'}if(root)HS.current=[];else HS.current.push(vr.current);if(HS.current.length>20)HS.current.shift();show(n)};
 const back=()=>{document.documentElement.dataset.cmd='l';const p=HS.current.pop();if(p){if(p.t!=='msg')try{store.set('cz-inbox',null)}catch(e){}show(p);return true}show({t:'home'});return false};window.__cmBack=back;window.__cmBackChat=()=>{const p=HS.current[HS.current.length-1];if(p&&p.t==='ath'){try{store.set('cz-inbox',null)}catch(e){}back();return true}return false};
 let un=0;try{un=czInbox().reduce((a,x)=>a+x.un,0)}catch(e){}let hot=0;try{hot=czAlfTasks().filter(x=>x.k==='hot').length}catch(e){}
 const N=[['home',"Aujourd'hui",'home',0],['aths','Athlètes','users',0],['msg','Messages','chat',un],['more','Plus','dots',0]];const cur=v.t==='ath'||v.t==='dos'?'aths':v.t==='fin'||v.t==='alf'?'more':v.t;cur0.current=cur;
 return html`<div className="cz czm"><div className=${'cmscr'+(v.t==='msg'?' msgv':'')} ref=${cmScR} onScroll=${e=>{const P=CM_POS();P[v.t+'|'+(v.id||'')]=Math.round(e.currentTarget.scrollTop);clearTimeout(cmScR.t);cmScR.t=setTimeout(()=>store.set('cm-pos',P),250)}}><${Safe} key=${v.t+'|'+(v.id||'')}>
  ${v.t==='home'&&html`<${CmHome} go=${go}/>`}${v.t==='aths'&&html`<${CmAths} go=${go}/>`}${v.t==='ath'&&html`<${CmAth} key=${v.id} id=${v.id} go=${go} opt=${v.opt}/>`}
  ${v.t==='msg'&&html`<${CoachInbox} mob open=${id=>go('ath',id)}/>`}${v.t==='more'&&html`<${CmMore} setRole=${setRole} toDesk=${toDesk} go=${go}/>`}${v.t==='dos'&&html`<${CmDos} key=${v.id+(v.opt&&v.opt.tab)} id=${v.id} tab=${v.opt&&v.opt.tab} go=${go}/>`}${v.t==='fin'&&html`<${CmFin} go=${go}/>`}${v.t==='alf'&&html`<${CmAlf} go=${go}/>`}</${Safe}></div>
  <nav className="cmnav"><${TabPill} k=${cur}/>${N.map(([k,l,ic,b])=>html`<button key=${k} aria-current=${cur===k?'page':undefined} onClick=${()=>go(k,null,null,1)}><span><${CIc} n=${ic} s=${20}/>${b?html`<em>${b}</em>`:''}</span><small>${l}</small></button>`)}</nav><${Toasts}/></div>`}

function App(){
 const[role0,setRole0]=usePersist('role','athlete');const setRole=r=>{if(SOMA_CO&&r==='coach'){try{if(localStorage.getItem('soma.__codirty')){localStorage.setItem('soma.role','"coach"');location.reload();return}}catch(e){}}setRole0(r)};window.__somaSetRole=setRole;const role=SOMA_ATHONLY?'athlete':role0;window.__somaRole=role;
 const[theme,setTheme]=useState('dark');
 useEffect(()=>{document.documentElement.setAttribute('data-theme','dark');document.documentElement.classList.add('noir')},[theme]);
 const tog=()=>{};
 const vw=useVW();const[cv,setCv]=usePersist('cz-view','auto');const narrow=vw<CZ_MOB_W;const deskZ=role==='coach'&&cv==='desk'&&Math.min(screen.width,screen.height)<CZ_MOB_W;useEffect(()=>{const m=document.querySelector('meta[name=viewport]');if(!m||!deskZ)return;const o=m.getAttribute('content');m.setAttribute('content','width=1280,initial-scale='+(Math.min(screen.width,screen.height)/1280).toFixed(3)+',viewport-fit=cover');return()=>m.setAttribute('content',o)},[deskZ]);useEffect(()=>{const f=()=>{setCv('phone');setRole('coach')};addEventListener('soma-coachphone',f);return()=>removeEventListener('soma-coachphone',f)},[]);
 if(false&&role==='coach'&&!narrow&&cv==='phone')return html`<div className="czphv"><div className="czphvf"><${CoachMobile} setRole=${setRole} toDesk=${()=>setCv('auto')}/></div><div className="czphvs"><button className="chip" onClick=${()=>setCv('auto')}>Vue ordinateur coach</button><button className="chip" onClick=${()=>{setCv('auto');setRole('athlete')}}>Vue athlète</button></div></div>`;
 if(role==='coach'&&narrow&&cv!=='desk'&&cv!=='desk')return html`<${CoachMobile} setRole=${setRole} toDesk=${()=>setCv('desk')}/>`;
 if(role==='coach')return html`<${React.Fragment}><${CoachApp} setRole=${setRole} toggleTheme=${tog}/>${(narrow||deskZ)&&html`<button className=${'cmback'+(!narrow?' big':'')} onClick=${()=>setCv('auto')}><${CIc} n="home" s=${15}/>Version mobile</button>`}</${React.Fragment}>`;
 return html`<div className="wrap">
 <header className="top"><div className="logo">${I.mount}<b>SŌMA</b><small>espace athlète</small></div>
  <div className="row">${!SOMA_ATHONLY&&html`<div className="seg" role="group" aria-label="Espace">${[['athlete','Athlète'],['coach','Coach']].map(([k,l])=>html`<button key=${k} aria-pressed=${role===k} onClick=${()=>setRole(k)}>${l}</button>`)}</div>`}
  <button className="btn ghost" aria-label="Changer de thème" onClick=${()=>{const dark=theme?theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches;setTheme(dark?'light':'dark')}}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/></svg></button></div></header>
 <${Athlete}/>${SOMA_CO&&html`<${Toasts}/>${vw<CZ_DESK_W&&html`<button className="copill" onClick=${()=>setRole('coach')}><${CIc} n="chevL" s=${13}/>Espace coach</button>`}`}
 </div>`}
/* filet de sécurité : jamais d'écran noir, on affiche l'erreur et une sortie */
class Safe extends React.Component{constructor(p){super(p);this.state={e:null}}
 static getDerivedStateFromError(e){return{e}}
 componentDidCatch(e,info){try{console.error('[Soma]',e,info&&info.componentStack);try{CZS.dbg('render ERROR',{m:String(e&&e.message||e),s:String(e&&e.stack||'').slice(0,900),c:String(info&&info.componentStack||'').slice(0,500)})}catch(_){}localStorage.setItem('soma.lastError',JSON.stringify({m:String(e&&e.message||e),s:String(e&&e.stack||'').slice(0,900),c:String(info&&info.componentStack||'').slice(0,600),t:new Date().toISOString()}))}catch(_){}}
 render(){const e=this.state.e;if(!e)return this.props.children;const full=this.props.full;
  const reset=()=>{try{['cz-sel','cz-tab','atab','sidx','guided','cz-flt','cz-srt'].forEach(k=>localStorage.removeItem('soma.'+k));['atab','czsel','cztab','cmv'].forEach(k=>sessionStorage.removeItem('soma-s-'+k))}catch(_){}this.setState({e:null});if(full)location.reload()};
  const sw=r=>{try{localStorage.setItem('soma.role',JSON.stringify(r))}catch(_){}location.reload()};
  return html`<div className="safe"><b>Cet écran n'a pas pu s'afficher</b><p>Tes données sont intactes. Recharge l'affichage ou passe de l'autre côté.</p>
   <code>${String(e&&e.message||e)}</code>
   <div><button onClick=${reset}>Recharger l'affichage</button>${full&&html`<button onClick=${()=>sw('coach')}>Côté coach</button><button onClick=${()=>sw('athlete')}>Côté athlète</button>`}</div></div>`}}
try{document.documentElement.setAttribute('data-theme','dark');document.documentElement.classList.add('noir');const g=document.createElement('div');g.style.cssText='position:absolute;width:0;height:0;overflow:hidden';g.innerHTML='<svg width="0" height="0"><defs><filter id="nglow" filterUnits="userSpaceOnUse" x="-2000" y="-2000" width="6000" height="6000" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceGraphic" stdDeviation="2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter><filter id="nglow2" filterUnits="userSpaceOnUse" x="-2000" y="-2000" width="6000" height="6000" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceGraphic" stdDeviation="7" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs></svg>';document.body.appendChild(g)}catch(e){}
ReactDOM.createRoot(document.getElementById('root')).render(html`<${Safe} full><${App}/></${Safe}>`);
