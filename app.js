const CONFIG = {
  year: 2027, month: 1, day: 1,
  title: 'Happy New Year', fallback:'you', sender:'Ica', for:'For ', until:'Until ',
  verify:'A note for', placeholder:'Your name (optional)', confirm:'Open your note',
  lines:['I hope you get more time with','your favorite people this year.'],
  units: ['Days', 'Hrs', 'Min', 'Sec'],
  skip: 'Skip intro', read:'Read the note', replay: 'Replay', back:'Back',
  again: 'Fireworks', share: 'Share', mute: 'Mute sound',
  copied: 'Link copied', copy: 'Copy this link', offline: 'Open the website to share this greeting.',
  noAudio: 'Sound is unavailable in this browser.',
  colors: {
    glow:'#e6ac582e',night:'#050912', sky:'#070d16', cream:'#fff9ef', gold:'#f9ead5', honey:'#e7b888',
    pink:'#edc6b1', cyan:'#b7d5ff', lilac:'#c7c9de', pole:'#d3eaff',
    colors3D:['#618bc4','#93b5e4','#cad9ed','#ffd3a0','#ffe6cc'],
    fog:['#224678','#38475a','#ac6e40']
  }
};

(() => {
'use strict';
const C = CONFIG, P = C.colors, $ = id => document.getElementById(id);
const query = new URLSearchParams(location.search);
let who = Array.from(query.get('to')?.trim() || C.fallback).slice(0, 42).join('');
const preview = query.get('preview') === 'midnight';
const target = +new Date(C.year, C.month - 1, C.day);
const media = matchMedia('(prefers-reduced-motion: reduce)');
const calm = () => media.matches;
const palette = [P.gold, P.pink, P.cyan, P.honey];
const tau = Math.PI * 2, rand = Math.random, sin = Math.sin, cos = Math.cos;
const clamp = n => Math.min(1, Math.max(0, n));
const ease = t => t * t * (3 - 2 * t);
const ctx = id => $(id).getContext('2d');
const fx = ctx('effects'), sky = ctx('sky');
let W, H, sea, dpr, scale, time = 0, stars = [], ripples = [];
let dx = 0, dy = 0, tx = 0, ty = 0;
for (const [key, value] of Object.entries(P)) {
  if (typeof value === 'string') document.documentElement.style.setProperty('--' + key, value);
}
function label(id, value) { $(id).querySelector('span').textContent = value; }
document.title = C.title + ' ' + C.year;
label('signature',C.sender);
$('verify').textContent=C.verify;
$('you').textContent=C.fallback;
$('nick').setAttribute('aria-label',C.placeholder);
label('back',C.back);
$('open').setAttribute('aria-label',C.confirm);
$('nick').placeholder=C.placeholder;
$('nick').value=query.get('to')?.trim()?who:'';
for (const id of ['skip','replay','again','share']) label(id, C[id]);
$('sound').setAttribute('aria-label', C.mute);
$('sound').title = C.mute;
$('until').textContent = C.until + C.year;
label('title', C.title);
$('title').querySelector('b').textContent = C.year;
$('dear').textContent = C.for + who;
$('from').textContent = C.sender;
const digits = document.querySelectorAll('#timer strong');
document.querySelectorAll('#timer small').forEach((el,i) => el.textContent = C.units[i]);

function gradient(g, colors) {
  colors.forEach((color,i) => g.addColorStop(i / (colors.length - 1), color));
  return g;
}
function linear(g,x,y,u,v,colors) {
  return gradient(g.createLinearGradient(x,y,u,v), colors);
}
function halo(g,x,y,r,c,a) {
  g.save();
  g.globalAlpha *= a;
  g.fillStyle = gradient(g.createRadialGradient(x,y,0,x,y,r), [c,c+'45',c+'00']);
  g.fillRect(x-r,y-r,r*2,r*2);
  g.restore();
}
function star(g,x,y,r,c) {
  g.fillStyle = c;
  g.beginPath();
  for (let i=0;i<8;i++) {
    const a=i*tau/8, d=i%2 ? .19*r : r;
    g.lineTo(x+cos(a)*d*.72,y+sin(a)*d);
  }
  g.fill();
}
function background() {
  sky.fillStyle=linear(sky,0,0,0,H,[P.night,P.sky,P.night]);
  sky.fillRect(0,0,W,H);
  sky.save();
  sky.globalCompositeOperation='lighter';
  for(let i=0;i<Math.min(W*H/1300,1250);i++){
    sky.globalAlpha=.04+.41*rand();sky.fillStyle=P.cream;
    const r=.35+rand()**2*1.16;
    sky.fillRect(rand()*W,rand()*H,r,r);
  }
  sky.restore();
  stars=Array.from({length:92},()=>({x:rand()*W,y:rand()*sea,r:rand()*1.6,a:rand()*tau}));
  ripples=Array.from({length:170},()=>{
    const z=rand();
    return {x:W*(.55+(rand()+rand()-1)*(.12+z*.11)),y:sea+z*H*.138,
      w:(rand()**2*7+1)*scale/410,a:(1-z)*rand()*.46};
  });
}
function resize() {
  W=innerWidth; H=innerHeight; sea=Math.round(.76*H);
  dpr=Math.min(2,devicePixelRatio||1);scale=Math.min(W,H);
  for(const g of [sky,fx]) {
    g.canvas.width=Math.round(W*dpr);g.canvas.height=Math.round(H*dpr);
    g.setTransform(dpr,0,0,dpr,0,0);
  }
  background();
  initParticles();
}
function ambient(t){
  fx.globalCompositeOperation='lighter';
  fx.fillStyle=P.cream;
  for(const s of stars){
    if((state==="end" || state==="letter") && s.y>H*.4)continue;
    fx.globalAlpha=.4+.35*sin(s.a+t*1.4);
    fx.fillRect(s.x+dx*5,s.y+dy*4,s.r,s.r);
  }
  if(state==='intro' || state==='finale') {
    fx.fillStyle=P.gold;
    for(const [i,p] of ripples.entries()){
      fx.globalAlpha=p.a*(.5+.5*sin(i+t*2));
      fx.fillRect(p.x+sin(i+t)*3,p.y,p.w,.75);
    }
  }
  // Fade a few lingering embers into the long exposure.
  if(!calm() && (state==='letter'||state==='end') && time-letterAt<9){
    const phase=time-letterAt, alpha=fade(phase/1.8)*fade((9-phase)/3);
    if(W/H<.75){
      for(let k=0;k<67;k++){
        const u=k*.618%1, v=(k*.316+phase*.093)%1;
        const x=W*(.63+(u-.5)*1.07*v);
        const y=H*(.536-.132*sin(v*3.5)+.103*v*v+.06*(k*.157%1));
        fx.globalAlpha=alpha*sin(v*Math.PI)*(.5+.4*sin(phase*2+k));
        fx.fillStyle=P.gold;fx.fillRect(x,y,1.2,1.25);
        if(k%8===0)halo(fx,x,y,4,P.gold,.73);
      }
    }
    fx.globalAlpha=1;
  }
  if(state==='finale'||state==='letter'){
    for(let i=0;i<74;i++){
      const z=(i*.618+t*(.04+.013*(i%4)))%1;
      fx.globalAlpha=Math.sin(z*Math.PI)*.55;
      fx.fillStyle=i%3?P.gold:P.cyan;
      fx.fillRect((i*.791%1)*W+sin(t+i)*13,z*sea,1.15,1.8);
    }
  }
  fx.globalAlpha=1;
}

// Audio starts only after user input.
let audio, volume, noise, muted=false, noticeTimer;
function notice(text) {
  clearTimeout(noticeTimer);
  $('notice').textContent=text; $('notice').hidden=false;
  noticeTimer=setTimeout(()=>$('notice').hidden=true,3200);
}
function unlock() {
  if(muted) return;
  try {
    if(!audio) {
      audio=new (window.AudioContext || window.webkitAudioContext)();
      volume=audio.createGain(); volume.gain.value=.32; volume.connect(audio.destination);
      noise=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate);
      const data=noise.getChannelData(0);
      for(let i=0;i<data.length;i++) data[i]=rand()*2-1;
    }
    if(audio.state==='suspended') audio.resume().catch(()=>notice(C.noAudio));
  } catch { notice(C.noAudio); }
}
function sound(type) {
  if(!audio || !volume || !noise || muted || document.hidden) return;
  const t=audio.currentTime;
  function note(start,end,duration,level,delay=0) {
    const src=audio.createOscillator(), gain=audio.createGain(), at=t+delay;
    src.frequency.setValueAtTime(start,at);
    src.frequency.exponentialRampToValueAtTime(end,at+duration);
    gain.gain.setValueAtTime(.0001,at);
    gain.gain.exponentialRampToValueAtTime(level,at+.023);
    gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
    src.connect(gain).connect(volume);src.start(at);src.stop(at+duration);
  }
  if(type==='warp') {
    const src=audio.createBufferSource(),f=audio.createBiquadFilter(),a=audio.createGain();
    src.buffer=noise;src.loop=true;f.type='bandpass';
    f.frequency.setValueAtTime(100,t);f.frequency.exponentialRampToValueAtTime(3200,t+2.9);
    a.gain.setValueAtTime(.002,t);a.gain.exponentialRampToValueAtTime(.28,t+2.85);
    a.gain.linearRampToValueAtTime(.0001,t+3);
    src.connect(f).connect(a).connect(volume);src.start();src.stop(t+3);return;
  }
  if(type==='chime') { note(880,880,1.45,.22);note(1320,1320,1,.075,.065);return; }
  if(type==='up') {note(380,1560,.85,.09);return;}
  note(124,32,.76,.65);
  const src=audio.createBufferSource(), filter=audio.createBiquadFilter(), gain=audio.createGain();
  src.buffer=noise;
  filter.type='lowpass';filter.frequency.setValueAtTime(2300,t);
  filter.frequency.exponentialRampToValueAtTime(130,t+1.24);
  gain.gain.setValueAtTime(.8,t);gain.gain.exponentialRampToValueAtTime(.001,t+1.55);
  src.connect(filter).connect(gain).connect(volume);src.start();src.stop(t+1.57);
}
$('sound').onclick=()=>{
  muted=!muted;
  $('sound').setAttribute('aria-pressed',String(muted));
  unlock();
  if(volume) volume.gain.setTargetAtTime(muted?0:.32,audio.currentTime,.012);
  if(!muted) sound('chime');
};

// One particle set carries the sphere into the text and the spiral arms.
let dust=[],warp=[],identity=[],yearPoints=[],shades=[],newYear=[],reveal=0;
const mix=(a,b,f)=>a+(b-a)*f;
const fade=t=>ease(clamp(t));
function sample(text, display=false){
  const mask=document.createElement('canvas');mask.width=1040;mask.height=260;
  const m=mask.getContext('2d',{willReadFrequently:true});
  m.font='normal 221px Didot,"Times New Roman",serif';
  m.textAlign='center';m.textBaseline='middle';
  if(!display && m.measureText(text).width>1010) m.font='normal '+Math.max(25,221000/m.measureText(text).width)+'px Georgia,serif';
  if(display) m.letterSpacing='-12.15px';
  m.fillText(text,display?514:520,display?141:137,1000);
  const data=m.getImageData(0,0,1040,260).data,list=[];
  for(let i=3;i<data.length;i+=4) if(data[i]>115)list.push(i>>2);
  if(!list.length)return text===C.fallback ? Array(5600).fill([0,0]) : sample(C.fallback);
  return Array.from({length:5600},()=>{
    const j=list[Math.floor(rand()*list.length)];
    return [(j%1040-520)/1040,(Math.floor(j/1040)-130)/1040];
  });
}
function initParticles(){
  const n=calm()?3200:5600;
  identity=sample(who);yearPoints=sample(String(C.year-1));newYear=sample(String(C.year),true);
  shades=P.colors3D.flatMap((color,i,arr)=>{
    const rgb=c=>[1,3,5].map(j=>parseInt(c.slice(j,j+2),16));
    const a=rgb(color),b=rgb(arr[Math.min(i+1,arr.length-1)]);
    return Array.from({length:12},(_,j)=>'rgb('+a.map((x,q)=>Math.round(mix(x,b[q],j/12))).join(',')+')');
  });
  dust=Array.from({length:n},(_,i)=>{
    const angle=rand()*tau, band=i%5, scatter=(rand()+rand()+rand()-1.5);
    const lat=band===4?Math.asin(rand()*2-1):[-.88,-.25,.27,.87][band]+scatter*.13;
    const r=.02+.83*rand()**1.45;
    return {lat,angle,r,s:.55+rand()**2*1.35,seed:rand(),phase:i%3*tau/3+10*r+(rand()+rand()-1)*.74,
      lift:(rand()+rand()-1)*(.023+.14*r),spin:rand()*tau};
  });
  warp=Array.from({length:410},()=>({u:rand(),a:rand()*tau,s:.3+rand()}));
}
function space(t){
 const age=Math.max(0,t-since), cx=W*.5,cy=H*.46;
 const radius=Math.min(W*.35,H*(H<=540?.161:.187),310);
 const tw=Math.min(W*.89,H*.93,760);
 const morph=state==='intro'?0:state==='name'?fade(age/2):1;
 const prev=state==='old'?fade(age/1.75):['wait','three'].includes(state)?1:0;
 const gal=state==='wait'?(calm()?1:fade(age/1.68)):state==='three'?1:0;
 const speed=state==='three'?clamp(age/3):0;
 const globeY=H*(H<=540?.268:.313);
 const ox=cx+dx*11,oy=globeY+dy*8;
 const now=state==='three'?galaxyAge+age:age;
 const size=Math.min(W*1.03,H*.89,835);
 const angle=.205*t+dx*.53;
 const tilt=-.26+.09*sin(t*.36)+dy*.36;
 const pitch=.16*sin(t*.4)+.11,ct=cos(tilt),st=sin(tilt),cp=cos(pitch),sp=sin(pitch);
 const gy=H*(live?.35:.44);
 if(morph<1){
   fx.save();fx.globalAlpha=1-morph;
   halo(fx,ox-radius*.65,oy-radius*.18,radius*1.65,P.fog[0],.36);
   halo(fx,ox+radius*.48,oy+radius*.23,radius*1.35,P.fog[2],.23);
   halo(fx,ox,oy,radius*1.7,P.fog[1],.17);
   // Meridians carried by the same spherical wave as the motes.
   const rim=fx.createRadialGradient(ox,oy,radius*.72,ox,oy,radius);
   rim.addColorStop(0,P.cyan+'00');rim.addColorStop(.97,P.cyan+'09');rim.addColorStop(1,P.cyan+'25');
   fx.fillStyle=rim;fx.beginPath();fx.arc(ox,oy,radius,0,tau);fx.fill();
   const wave=(lat,a)=>lat+.29*cos(lat)*sin(2*a+lat*2+t*.4)+.12*sin(4*a+lat*3);
   for(let j=0;j<64;j++){
     const lat=[-.88,-.25,.27,.87][j%4]+.012*(Math.floor(j/4)-7.5);
     fx.beginPath();
     for(let k=0;k<=112;k++){
       const a=k*tau/112, b=wave(lat,a), X=cos(b)*cos(a+angle),Y=sin(b)*cp-cos(b)*sin(a+angle)*sp;
       fx.lineTo(ox+(X*ct-Y*st)*radius,oy+(X*st+Y*ct)*radius);
     }
     fx.strokeStyle=j%4<2?P.cyan:P.honey;fx.globalAlpha=(1-morph)*.14;
     fx.lineWidth=.74;fx.stroke();
   }
   const rot=tilt-.13;
   fx.beginPath();fx.ellipse(ox,oy,radius*1.36,radius*.239,rot,0,tau);
   fx.globalAlpha=(1-morph)*.52;fx.strokeStyle=P.gold;fx.lineWidth=.7;fx.stroke();
   for(let i=0;i<2;i++){
     const a=t*.31+i*Math.PI+.32;
     const x=radius*1.36*cos(a),y=radius*.239*sin(a);
     const X=ox+x*cos(rot)-y*sin(rot),Y=oy+x*sin(rot)+y*cos(rot);
     fx.globalAlpha=(1-morph)*.94;halo(fx,X,Y,13,P.honey,.76);star(fx,X,Y,4,P.cream);
     fx.save();fx.translate(X,Y);fx.scale(6,1);halo(fx,0,0,4,P.honey,.75);fx.restore();
   }
   fx.restore();
 }
 if(gal>0){
   fx.save();fx.globalAlpha=gal*(1-speed);
   halo(fx,cx,gy,.48*size,P.fog[1],.42);
   fx.translate(cx,gy);fx.rotate(-.4);fx.scale(1,.32);
   halo(fx,0,0,.43*size,P.fog[2],.54);halo(fx,0,0,.15*size,P.gold,.8);fx.restore();
 }
 if(state==='three' && speed>.41){tunnel(speed,cx,gy);return;}
 for(let i=0;i<dust.length;i++){
   const p=dust[i];
   let x=0,y=0,light=1,index=0,diameter=0;
   if(morph<1){
     const a=p.angle+angle;
     const lat=p.lat+.29*cos(p.lat)*sin(2*p.angle+2*p.lat+t*.4)+.12*sin(4*p.angle+p.lat*3);
     const X=cos(lat)*cos(a),Y=sin(lat),Z=cos(lat)*sin(a);
     const sy=Y*cp-Z*sp,sz=Y*sp+Z*cp;
     const perspective=1+(p.seed-.5)*.022;
     const px=(X*ct-sy*st)*perspective,py=(X*st+sy*ct)*perspective;
     x=ox+px*radius;y=oy+py*radius;
     light=(.32+.48*p.seed+.2*sin(p.spin+t*1.3))*(sz<0?.55:1);
     index=clamp(.45+.33*sin(p.lat*6+a*.8)+.17*py+.12*p.seed);
     diameter=Math.max(.75,radius/145)*(.4+1.3*p.seed**3)*(1+.22*sz);
   }
   if(morph>0 && gal<1){
     const u=mix(identity[i][0],yearPoints[i][0],prev);
     const v=mix(identity[i][1],yearPoints[i][1],prev);
     x=mix(x,cx+tw*u,morph);y=mix(y,cy+tw*v,morph);
     index=mix(index,.5+u+.13*sin(t*1.5+u*8),morph);
     light=mix(light,.67+.25*sin(p.spin+t*2),morph);
     diameter=mix(diameter,tw*.00345*p.s,morph);
     const spread=sin(morph*Math.PI)*p.seed*scale*.32;
     x+=spread*cos(p.spin);y+=spread*sin(p.spin);
     if(morph<1 && i%57===0){
       fx.save();fx.translate(x,y);fx.rotate(p.spin+age*3);
       fx.globalAlpha=sin(morph*Math.PI)*.74;fx.fillStyle=P.gold;
       fx.fillRect(-.9,-2.4,1.8,5*sin(age*4+p.spin));fx.restore();
     }
   }
   if(gal>0){
     const a=p.phase+now*(.19+.04/(.16+p.r));
     const ax=p.r*cos(a)*size,ay=(p.r*sin(a)*.57+p.lift)*size;
     x=mix(x,cx+ax*.925+ay*.38,gal);y=mix(y,gy-ax*.38+ay*.925,gal);
     const burst=sin(gal*Math.PI)*p.seed*size*.38;
     x+=burst*cos(p.spin);y+=burst*sin(p.spin);
     light=mix(light,.34+.53*p.seed,gal);
     diameter=mix(diameter,Math.max(.77,size*.00235)*p.s,gal);
     index=mix(index,.87-p.r+.12*sin(p.spin),gal);
     if(speed>0){x=cx+(x-cx)*(1+speed*4);y=gy+(y-gy)*(1+speed*4);light*=clamp(1-speed*2.5)}
   }
   fx.fillStyle=i%12===0?P.cream:shades[Math.floor(clamp(index)*57)];
   fx.globalAlpha=light;fx.fillRect(x,y,diameter,diameter);
   if(i%131===0 && (gal>0||morph<1)){
     halo(fx,x,y,diameter*5,P.honey,.58);star(fx,x,y,diameter*1.8,P.cream);
   }
   if(i%4===0){
     fx.globalAlpha=.085*light;fx.fillRect(x-diameter,y-diameter,diameter*3,diameter*3);
   }
 }
 fx.globalAlpha=1;
 if(state==='three')tunnel(speed,cx,gy);
}
let galaxyAge=0;
function tunnel(speed,cx,gy){
 const reach=Math.hypot(W,H)*.64;
 for(const p of warp){
   const z=(p.u+speed*(.58+speed*1.16))%1;
   const a=p.a+speed*.07,r=scale*.145+z*z*reach;
   const d=z*(.015+speed**2*.5)*reach;
   fx.globalAlpha=clamp(speed*5)*Math.sin(Math.PI*z)*.86;
   stroke(fx,cx+r*cos(a),gy+r*sin(a),cx+(r+d)*cos(a),gy+(r+d)*sin(a),
     p.u<.16?P.cream:shades[Math.floor(47*p.u)],p.s*(.8+speed));
 }
 fx.globalAlpha=1;
 const n=Number(lastNumber)||1;
 fx.save();fx.globalCompositeOperation='source-over';
 halo(fx,cx,gy,scale*.28,P.night,.92);
 fx.fillStyle=P.cream;fx.font='400 '+scale*(.26+.04*(3-n))+'px Didot,"Times New Roman",serif';
 fx.textBaseline='middle';fx.textAlign='center';fx.fillText(String(n),cx,gy);fx.restore();
}
// Allow one burst every 380 ms.
let rockets=[], sparks=[], blooms=[], lastShot=-2, lastBoom=-2, showAt=-100, cue=0;
const sequence=[
  [0,.2,.28,0,2],[.63,.78,.31,1,1],[1.35,.48,.16,0,0],
  [2.4,.29,.24,2,1],[3.25,.79,.24,0,2],[4.3,.5,.2,3,0],
  [5.8,.16,.24,1,0],[6.4,.83,.31,2,1],[7.45,.54,.18,3,0]
];
function launch(x,y,kind,color) {
  if(calm() || time-lastShot<.38 || rockets.length>=4) return;
  lastShot=time;
  rockets.push({x,y,kind,color,start:time,base:x+scale*(rand()-.5)*.36});
  sound('up');
}
function pathPoint(kind,a,r) {
  if(kind===2) return [sin(a)**3,-(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))/16];
  const radius=kind===1?1:kind===3?.64+.5*r:Math.sqrt(r);
  return [cos(a)*radius,sin(a)*radius*(kind===3?.72:1)];
}
function explode(b) {
  lastBoom=time;
  sound('boom');
  blooms.push({x:b.x,y:b.y,c:b.color,age:0});
  const willow=b.kind===3, count=willow?155:108, size=scale*(willow?.49:.36);
  if(sparks.length+count>760) sparks.splice(0,sparks.length+count-760);
  for(let i=0;i<count;i++) {
    const [u,v]=pathPoint(b.kind,i*tau/count,rand());
    const ttl=(willow?2.55:1.3)+rand()*.6;
    sparks.push({x:b.x,y:b.y,vx:u*size,vy:v*size,life:ttl,ttl,
      c:i%7?b.color:P.cream,willow,history:[]});
  }
}
function stroke(g,x,y,u,v,color,width) {
  g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=color;g.lineWidth=width;g.stroke();
}
function drawFire(dt) {
  const entry=sequence[cue];
  if(entry && showAt>=0 && time-showAt>=entry[0] && time-lastShot>=.38) {
    launch(W*entry[1],H*(entry[2]+.165),entry[3],palette[entry[4]]);cue++;
  }
  rockets=rockets.filter(b=>{
    const p=clamp((time-b.start)/.78);
    if(p===1 && time-lastBoom>=.38) {explode(b);return false;}
    const x=b.base+(b.x-b.base)*p, y=b.y+(sea-b.y)*(1-p)**1.6;
    const q=Math.max(0,p-.21), u=b.base+(b.x-b.base)*q, v=b.y+(sea-b.y)*(1-q)**1.6;
    stroke(fx,x,y,u,v,linear(fx,x,y,u,v,[P.cream,b.color+'00']),2);
    halo(fx,x,y,10,b.color,.85);star(fx,x,y,4,P.cream);return true;
  });
  for(const b of blooms) {
    b.age+=dt;
    const f=clamp(1-b.age/2);
    halo(fx,b.x,b.y,scale*.31,b.c,.28*f);
    halo(fx,b.x,sea,scale*.26,b.c,.32*f);
    fx.fillStyle=b.c;
    for(let i=0;i<45;i++) {
      const z=i/45;
      fx.globalAlpha=f*(1-z)*.39;
      fx.fillRect(b.x+scale*(.044*sin(i*32+time*2)-.035),sea+z*(H-sea),scale*(.027+.025*cos(i)),.75);
    }
    fx.globalAlpha=1;
  }
  blooms=blooms.filter(b=>b.age<2);
  const drag=Math.exp(-1.32*dt);
  for(const s of sparks) {
    s.life-=dt;
    const tail=s.history;
    tail.push(s.x,s.y);
    if(tail.length>(s.willow?76:16)) tail.splice(0,2);
    s.x+=s.vx*dt;s.y+=s.vy*dt;
    s.vx*=drag;s.vy=s.vy*drag+scale*(s.willow?.155:.145)*dt;
    const a=clamp(s.life/s.ttl);
    fx.globalAlpha=.8*a;
    if(s.willow){
      fx.beginPath();fx.moveTo(tail[0],tail[1]);
      for(let k=4;k<tail.length;k+=4)fx.lineTo(tail[k],tail[k+1]);
      fx.lineTo(s.x,s.y);fx.strokeStyle=s.c;fx.lineWidth=.88;fx.stroke();
    }else stroke(fx,tail[0],tail[1],s.x,s.y,s.c,1);
    fx.globalAlpha=.16*a;fx.fillStyle=s.c;fx.fillRect(s.x-3,s.y-3,6,6);
    fx.globalAlpha=Math.sqrt(a);fx.fillRect(s.x-1,s.y-1,2.4,2.4);
  }
  sparks=sparks.filter(s=>s.life>0 && s.y<H+5);
  fx.globalAlpha=1;
}
function fireShow() {
  if(calm()) {
    if(time-lastShot<.4) return;
    lastShot=time;
    blooms=[{x:.25*W,y:.25*H,c:P.gold,age:0},{x:.76*W,y:.34*H,c:P.pink,age:0}];
    sound('chime');return;
  }
  showAt=time+1.18;cue=0;
}

// Reassemble the warp into the exact screen position of the new year.
function arrival(age){
  const r=reveal;
  const gather=fade(age/1.42);
  const opacity=1-fade((age-1.42)/.76);
  $('title').style.opacity=String(1-opacity);
  if(!r || opacity===0)return;
  const cx=r.left+r.width/2,cy=r.top+r.height*.51;
  for(let i=0;i<newYear.length;i++){
    const p=dust[i],d=(1-gather)*scale*(.22+p.seed*.86);
    const x=cx+newYear[i][0]*r.height*4.57+cos(p.spin)*d;
    const y=cy+newYear[i][1]*r.height*4.57+sin(p.spin)*d;
    fx.globalAlpha=(.32+p.seed*.66)*opacity;
    fx.fillStyle=i%6?P.gold:P.cyan;
    fx.fillRect(x,y,p.s*1.24,p.s*1.24);
  }
  fx.globalAlpha=1;
}
let letterAt=-20,state='intro', since=0, live=false, lastNumber='', lineIndex=0, hasOpened=false;
function change(next) {
  dirty=true;state=next;since=time;
  if(next==='letter')letterAt=time;
  $('intro').hidden=next!=='intro';
  $('clock').hidden=next!=='wait'||!live;
  $('ending').hidden=!['finale','letter','end'].includes(next);
  $('card').hidden=!['letter','end'].includes(next);
  $('actions').hidden=next!=='end';
  $('skip').hidden=next==='end'||(next==='wait'&&live);
  label('skip',next==='intro'||live?C.skip:C.read);
  $('back').hidden=next!=='wait'||!live;
  $('ending').dataset.show=String(next==='finale');
  document.body.dataset.scene=next;
  $('title').style.opacity='1';
  reveal=0;
  if(next==='finale'&&!calm()){
    $('title').style.opacity='0';
    reveal=$('title').querySelector('b').getBoundingClientRect();
  }
  $('word').textContent=next==='old'?String(C.year-1):next==='name'?who:'';
}
function reset(){
  letterAt=-20;
  lastShot=lastBoom=time-1;
  $('notice').hidden=true;
  rockets=[];sparks=[];blooms=[];showAt=-100;cue=0;
  prepareCard();lastNumber='';lineIndex=0;
}
function clock() {
  const result=remaining(target);
  digits.forEach((el,i)=>{
    const str=String(result.parts[i]).padStart(2,'0');
    if(el.textContent!==str) el.textContent=str;
  });
  return result;
}
function celebrate() {
  change('finale');sound('boom');fireShow();
  if(navigator.vibrate && !muted && !calm()) navigator.vibrate(65);
}
function prepareCard() {
  $('message').replaceChildren();
  lineIndex=0;
  for(const line of C.lines) {
    const span=document.createElement('span');
    span.textContent=line;span.hidden=true;
    $('message').append(span,document.createTextNode(' '));
  }
  $('from').hidden=true;
}
function addLine() { $('message').children[lineIndex++].hidden=false; }
function finish() {
  showAt=-100;rockets=[];sparks=[];blooms=[];
  change('end');
  while(lineIndex<C.lines.length) addLine();
  $('from').hidden=false;
}
function personalize() {
  who=$('nick').value.trim()||C.fallback;
  $('dear').textContent=C.for+who;
  $('dear').style.fontSize=who.length>20?'17px':'';
  $('dear').dir='auto';
  $('nick').blur();
}
function skip() {
  if(state==='intro') personalize();
  unlock();reset();hasOpened=true;
  live=!preview && Date.now()<target;
  if(live) { clock();change('wait'); }
  else finish();
  sound('chime');
}
function start() {
  personalize();identity=sample(who);
  if(calm()) {skip();return;}
  unlock();reset();hasOpened=true;
  live=!preview && Date.now()<target;
  const left=(target-Date.now())/1000;
  if(live && left<6.9) {clock();change('wait');}
  else if(live && left<10.6) change('old');
  else change('name');
  sound('chime');
}
function advance(){
  const age=time-since,left=(target-Date.now())/1000;
  if(live && ['name','wait','old','three'].includes(state) && left<=0){
    live=false;
    if(calm()){finish();sound('chime');}else celebrate();
    return;
  }
  switch(state){
    case 'name':
      if(age>=3.05){change('old');sound('chime');}
      break;
    case 'old':
      if(age>=3.05){change('wait');clock();sound('boom');}
      break;
    case 'wait':
      if(live){
        if(lastClock!==Math.ceil(left)){clock();lastClock=Math.ceil(left);}
      }
      if(!calm() && (live?left<=3:age>=2.45)){
        galaxyAge=age;change('three');lastNumber=String(live?Math.ceil(left):3);
        sound('chime');if(lastNumber==='3')sound('warp');
      }
      break;
    case 'three': {
      const n=Math.ceil(live?left:3-age);
      if(n<=0){celebrate();break;}
      if(lastNumber!==String(n)){lastNumber=String(n);sound('chime');}
      break;
    }
    case 'finale':
      if(age>=9.9) {prepareCard();change('letter');sound('chime');}
      break;
    case 'letter':
      if(lineIndex<C.lines.length && age>=.68+1.48*lineIndex) {addLine();sound('chime');}
      if(age>=1.2+C.lines.length*1.48) $('from').hidden=false;
      if(age>=2.8+C.lines.length*1.48) finish();
      break;
  }
}
$('intro').onsubmit=e=>{e.preventDefault();start();};
$('skip').onclick=skip;
$('back').onclick=$('replay').onclick=()=>{
  reset();change('intro');hasOpened=false;
  window.scrollTo(0,0);
};
$('again').onclick=()=>{
  unlock();
  if(!calm()) change('finale');
  fireShow();
};
$('share').onclick=async()=>{
  const url=new URL(location.protocol==='https:'?location.href:document.querySelector('meta[property="og:url"]').content);
  if(location.protocol!=='https:' && query.has('to'))url.searchParams.set('to',query.get('to'));
  url.searchParams.delete('preview');url.searchParams.delete('poster');
  if(navigator.share) {
    try {await navigator.share({title:document.title,url:url.href});return;}
    catch(e) {if(e.name==='AbortError') return;}
  }
  try {await navigator.clipboard.writeText(url.href);notice(C.copied);}
  catch {window.prompt(C.copy,url.href);}
};
document.addEventListener('pointermove',e=>{
  tx=e.clientX/W-.5;ty=e.clientY/H-.5;
});
document.addEventListener('click',e=>{
  if(e.target.closest('button,form') || !hasOpened) return;
  unlock();tx=e.clientX/W-.5;ty=e.clientY/H-.5;
  if(calm()) {
    if(time-lastShot>.4) {
      lastShot=time;blooms=[{x:e.clientX,y:e.clientY,c:P.gold,age:0}];sound('chime');
    }
  } else launch(e.clientX,e.clientY,Math.floor(rand()*4),palette[Math.floor(rand()*4)]);
});
function stillBurst(g,x,y,r,kind,c) {
  g.save();g.globalCompositeOperation='lighter';
  halo(g,x,y,r,c,.19);
  for(let i=0;i<88;i++) {
    const [u,v]=pathPoint(kind,i*tau/88,rand()), d=kind===3?.5*rand():0;
    for(let j=3;j<=18;j++) {
      const z=j/18;
      g.globalAlpha=z*.86;
      g.fillStyle=j===18?P.cream:c;
      g.fillRect(x+u*r*z,y+(v*z+d*z*z)*r,j===18?3:1.7,2);
    }
  }
  g.restore();
}

let raf,prev=0,dirty=true, lastClock=-1;
function draw(now) {
  const dt=prev?Math.max(0,(now-prev)/1000):0;
  if(prev && !dirty && dt < (calm()?.095:W<700?.028:.014)){
    raf=requestAnimationFrame(draw);return;
  }
  prev=now;
  time+=dt;
  const before=state;
  advance();
  if(!calm() || dirty || state!==before || blooms.length) {
    dirty=false;
    const step=Math.min(.05,dt);
    dx=calm()?0:dx+(tx-dx)*step*4;dy=calm()?0:dy+(ty-dy)*step*4;
    $('city').style.transform='translate('+dx*13+'px,'+dy*5+'px) scale(1.024)';
    $('sky').style.transform='translate('+dx*5+'px,'+dy*3+'px) scale(1.014)';
    fx.clearRect(0,0,W,H);
    ambient(calm()?0:time);
    if(['intro','name','old','wait','three'].includes(state)) space(calm()?0:time);
    if(calm()){
      for(const b of blooms) stillBurst(fx,b.x,b.y,scale*.16,0,b.c);
      blooms=[];
    }else {
      if(state==='finale' && reveal) {
        arrival(time-since);
        if(time-since>2.2)reveal=0;
      }
      drawFire(step);
    }
    fx.globalCompositeOperation='source-over';
  }
  raf=requestAnimationFrame(draw);
}
media.addEventListener('change',()=>{
  dirty=true;
  if(calm() && hasOpened) {
    reset();
    if(live && Date.now()<target) {change('wait');clock();}
    else finish();
  }
});
window.addEventListener('resize',()=>{
  resize();dirty=true;
  if(reveal)reveal=$('title').querySelector('b').getBoundingClientRect();
});
document.addEventListener('visibilitychange',()=>{
  cancelAnimationFrame(raf);prev=0;
  if(document.hidden) {if(audio) audio.suspend().catch(()=>{});}
  else {
    if(audio && !muted) audio.resume().catch(()=>{});
    raf=requestAnimationFrame(draw);
  }
});
resize();
raf=requestAnimationFrame(draw);
})();
