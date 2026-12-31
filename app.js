const CONFIG = {
  year: 2027, month: 1, day: 1,
  title: 'Happy New Year', fallback:'you', sender:'Ica', for:'For ', until:'Until midnight',
  placeholder:'Your name (optional)', confirm:'Open your note',
  lines:['I hope we get more time','together this year.'],
  units: ['Days', 'Hrs', 'Min', 'Sec'],
  skip: 'Skip intro', read:'Read the note', replay: 'Replay', back:'Back',
  again: 'Fireworks', share: 'Share', mute: 'Mute sound',
  copied: 'Link copied', copy: 'Copy this link', offline: 'Open the website to share this greeting.',
  noAudio: 'Sound is unavailable in this browser.',
  colors: {
    cream:'#fff3d6',gold:'#ffe6a1',honey:'#ffc68d',pink:'#ffb59a',cyan:'#c2ddff',
    night:'#030821',moon:'#fff1bd',apricot:'#ffb382',blue:'#3059dd',
    distant:'#2c3882',hill:'#071037',cliff:'#06103b',
    dusk:[[0,'#02072a'],[.25,'#031044'],[.57,'#081d80'],[.78,'#1036be'],[.90,'#4167d7'],[.962,'#e0ada8'],[1,'#ffcb95']],
    tide:[[0,'#112fb0'],[.18,'#0c2691'],[.38,'#071956'],[.64,'#040b2c'],[1,'#030821']]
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
$('word').textContent=C.for+who;
$('word').classList.toggle('long',who.length>16);
$('nick').setAttribute('aria-label',C.placeholder);
label('back',C.back);
$('open').setAttribute('aria-label',C.confirm);
$('nick').placeholder=C.placeholder;
$('nick').value=query.get('to')?.trim()?who:'';
for (const id of ['skip','replay','again','share']) label(id, C[id]);
$('sound').setAttribute('aria-label', C.mute);
$('sound').title = C.mute;
$('until').textContent = C.until;
label('title', C.title);
$('year').textContent = C.year;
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
// Four solid vector glyphs share a cap height and a common stroke weight.
const forms={
  2:'M2 34C2 13 15 0 36 0C56 0 69 12 69 30C69 46 59 56 46 68L24 87H70V103H1V89L34 59C45 49 51 41 51 31C51 21 45 16 36 16C26 16 20 22 20 34Z',
  0:'M36 0C59 0 71 18 71 52S59 104 36 104S1 86 1 52S13 0 36 0ZM36 16C24 16 20 28 20 52S24 88 36 88S52 76 52 52S48 16 36 16Z',
  7:'M1 1H71V15C54 40 40 69 35 103H15C20 72 35 40 51 18H1Z',
  6:'M60 1L34 40Q38 38 44 38C60 38 72 51 72 70C72 90 57 104 36 104C16 104 1 90 1 70C1 57 6 47 14 34L36 1ZM36 53C26 53 20 60 20 70S26 88 36 88S53 80 53 70S46 53 36 53Z'
};
function glyph(digit){
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox','0 0 72 104');
  if(forms[digit]){
    const path=document.createElementNS(ns,'path');
    path.setAttribute('fill-rule','evenodd');path.setAttribute('d',forms[digit]);svg.append(path);
  }else{
    const text=document.createElementNS(ns,'text');
    text.setAttribute('x',36);text.setAttribute('y',101);text.setAttribute('font-size',139);
    text.setAttribute('text-anchor','middle');text.setAttribute('font-weight',700);
    text.textContent=digit;svg.append(text);
  }
  return svg;
}
function typeset(){
  const box=$('numerals');
  const current=String(C.year),prior=String(C.year-1);
  for(let i=0;i<current.length;i++){
    const slot=document.createElement('div');slot.className='glyph';
    const roll=document.createElement('div');roll.className='roll';
    roll.append(glyph(prior[i]));
    if(prior[i]!==current[i]) roll.append(glyph(current[i]));
    else roll.className='fixed';
    slot.append(roll);box.append(slot);
  }
  box.classList.add('new');
}
typeset();

function randomStream(seed){
  return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
}
function ramp(y1,y2,stops){
  const g=sky.createLinearGradient(0,y1,0,y2);
  stops.forEach(([p,c])=>g.addColorStop(p,c));
  return g;
}
function background(){
  const rng=randomStream(2027),unit=H/840;
  const r=scale*.097,cx=W*.5,cy=sea-Math.max(r*1.44,H*.09);
  sky.fillStyle=ramp(0,sea,P.dusk);sky.fillRect(0,0,W,sea+1);
  halo(sky,cx,cy,r*2.15,P.moon,.13);
  sky.fillStyle=P.moon;
  sky.beginPath();sky.arc(cx,cy,r,0,tau);sky.fill();
  stars=Array.from({length:Math.min(44,Math.ceil(W/22))},()=>{
    const x=rng()*W,y=sea*rng()*.81;
    return {x,y,r:unit*(.35+rng()*.8),phase:rng()*tau};
  });
  sky.fillStyle=ramp(sea,H,P.tide);sky.fillRect(0,sea,W,H-sea);
  // Texture and engraved streaks of reflected moonlight.
  for(let i=0;i<Math.min(18000,W*7);i++){
    const q=rng(),y=sea+q*H*.21;
    sky.fillStyle=rng()>.5?P.night:P.blue;
    sky.globalAlpha=(1-q)*rng()*.46;
    sky.fillRect(rng()*W,y,unit*(1+rng()*28),unit*(.35+rng()));
  }
  ripples=[];
  for(let i=0;i<74;i++){
    const z=(i+rng()*.87)/74, y=sea+z*H*.167, width=r*(.58+z*1.37);
    const x=cx+(rng()-.5)*width*.68;
    const len=(.34+rng()**2)*width*1.16;
    const a=(1-z)**1.25*(rng()*.96+.58);
    const h=unit*(.47+rng()*1.75);
    sky.globalAlpha=clamp(a);
    sky.fillStyle=linear(sky,x-len,y,x+len,y,[P.moon+'00',P.apricot,P.moon,P.moon,P.apricot,P.moon+'00']);
    sky.fillRect(x-len,y,len*2,h);
    ripples.push({x,y,w:len,h,a,phase:rng()*tau});
    for(let j=0;j<5;j++){
      sky.globalAlpha=rng()*a*.72;sky.fillStyle=P.cream;
      sky.fillRect(x+(rng()-.5)*len*3,y+unit*(rng()-.5)*3,unit*(1+rng()*9),unit*.7);
    }
  }
  sky.globalAlpha=1;
  function hill(right,span,base,height,col,profile){
    const width=W*span;
    sky.fillStyle=col;sky.beginPath();sky.moveTo(right?W:0,base);
    let jitter=0;
    for(let i=0;i<=300;i++){
      const u=i/300,p=u*(profile.length-1),j=Math.floor(p);
      jitter=.81*jitter+(rng()-.5)*.027;
      const v=profile[j]+((profile[j+1]||0)-profile[j])*ease(p-j);
      sky.lineTo(right?W-u*width:u*width,base-height*(v+jitter*(1-u)));
    }
    sky.closePath();sky.fill();
  }
  hill(false,.49,sea,H*.042,P.distant,[1,.88,.64,.62,.48,.28,.24,.12,0]);
  hill(true,.47,sea,H*.051,P.distant,[.9,.81,.6,.46,.37,.38,.26,.15,0]);
  hill(false,.405,sea+H*.006,H*.073,P.hill,[.97,.96,.78,.66,.62,.48,.42,.28,.2,.08,0]);
  hill(true,.399,sea+H*.004,H*.083,P.hill,[1,.92,.79,.7,.56,.39,.38,.3,.18,.09,0]);
  for(let i=0;i<W*.34;i++){
    const right=rng()<.5,u=rng()**1.4;
    const x=right?W-u*W*.344:u*W*.315, y=sea-H*(.001+rng()**2*.013*(1-u));
    const size=unit*(.4+rng()**3*1.95);
    sky.fillStyle=rng()>.45?P.apricot:P.moon;
    sky.globalAlpha=.28+rng()*.72;
    sky.fillRect(x,y,size,unit*(.4+rng()*1.4));
    if(i%4===0)halo(sky,x,y,unit*3,P.apricot,.29);
  }
  sky.globalAlpha=1;
  hill(false,.79,H*.84,H*.086,P.cliff,[1,.88,.79,.64,.52,.41,.25,.19,.08,0]);
  hill(true,1,H*.85,H*.101,P.night,[1,.84,.76,.57,.49,.36,.33,.26,.19,.15,.08,0]);
  sky.fillStyle=P.night;sky.fillRect(0,H*.848,W,.16*H);
  // Grain is printed into the background once. Type remains on a separate layer.
  const pixels=sky.getImageData(0,0,sky.canvas.width,sky.canvas.height),data=pixels.data;
  for(let i=0;i<data.length;i+=4){
    const intensity=5+Math.min(15,data[i+1]*.2);
    const n=(rng()+rng()-1)*intensity;
    data[i]+=n;data[i+1]+=n;data[i+2]+=n*1.18;
  }
  sky.putImageData(pixels,0,0);
}
function resize(){
  W=innerWidth;H=innerHeight;dpr=Math.min(devicePixelRatio||1,2);
  sea=Math.round(H*(W/H>.98?.68:.62));scale=Math.min(W,H*.69);
  for(const g of [fx,sky]){
    g.canvas.width=Math.round(W*dpr);g.canvas.height=Math.round(H*dpr);
    g.setTransform(dpr,0,0,dpr,0,0);
  }
  background();
}
function ambient(t){
  fx.globalCompositeOperation='lighter';fx.fillStyle=P.cream;
  for(const p of stars){
    fx.globalAlpha=.53+.33*sin(t*.8+p.phase);
    fx.beginPath();fx.arc(p.x+dx*5,p.y+dy*3,p.r,0,tau);fx.fill();
  }
  for(const p of ripples){
    const a=p.phase+t*1.7;
    fx.globalAlpha=clamp(p.a*(.32+.25*sin(a)));
    fx.fillRect(p.x+sin(a*.48)*p.w*.68-p.w*.35,p.y,p.w*.68,p.h*.8);
  }
  fx.globalAlpha=1;
}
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
  if(type==='chime') { note(660,660,1.58,.115);note(1320,1320,1,.036,.065);return; }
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

let rockets=[], sparks=[], blooms=[], lastShot=-2, lastBoom=-2, showAt=-100, cue=0;
const sequence=[
  [0,.2,.285,0,2],[.85,.78,.295,1,1],[1.65,.48,.245,0,0],
  [2.55,.24,.265,2,1],[3.35,.79,.27,0,2],[4.4,.51,.247,3,0],
  [5.9,.16,.265,1,0],[6.6,.83,.28,2,1],[7.5,.53,.244,3,0]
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
  const willow=b.kind===3, count=willow?72:50, size=scale*(willow?.41:.28);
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
    launch(W*entry[1],H*(entry[2]+.16),entry[3],palette[entry[4]]);cue++;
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
      fx.fillRect(b.x+scale*(.044*sin(i*32+time*2)-.035),sea+z*H*(W/H>.98?.1:.15),scale*(.027+.025*cos(i)),.75);
    }
    fx.globalAlpha=1;
  }
  blooms=blooms.filter(b=>b.age<2);
  const drag=Math.exp(-1.32*dt);
  for(const s of sparks) {
    s.life-=dt;
    const tail=s.history;
    tail.push(s.x,s.y);
    if(tail.length>(s.willow?82:46)) tail.splice(0,2);
    s.x+=s.vx*dt;s.y+=s.vy*dt;
    s.vx*=drag;s.vy=s.vy*drag+scale*(s.willow?.125:.085)*dt;
    const a=clamp(s.life/s.ttl);
    fx.globalAlpha=.93*Math.sqrt(a);
    if(tail.length>4){
      fx.beginPath();fx.moveTo(tail[0],tail[1]);
      for(let k=4;k<tail.length;k+=4)fx.lineTo(tail[k],tail[k+1]);
      fx.lineTo(s.x,s.y);fx.strokeStyle=s.c;fx.lineWidth=.88;fx.stroke();
    }else stroke(fx,tail[0],tail[1],s.x,s.y,s.c,.85);
    fx.globalAlpha=.11*a;fx.fillStyle=s.c;fx.fillRect(s.x-1.7,s.y-1.7,3.4,3.4);
    fx.globalAlpha=Math.sqrt(a);fx.fillRect(s.x-.7,s.y-.7,1.4,1.4);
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
  showAt=time+.08;cue=0;
}

let state='intro', since=0, live=false, lastNumber='', lineIndex=0, hasOpened=false;
$('nick').addEventListener('input',()=>{
  const name=$('nick').value.trim()||C.fallback;
  $('word').textContent=C.for+name;
  $('word').classList.toggle('long',name.length>16);
});
function change(next) {
  dirty=true;state=next;since=time;

  $('intro').hidden=next!=='intro';
  $('clock').hidden=next!=='wait'||!live;
  $('ending').hidden=!['finale','letter','end'].includes(next);
  $('card').hidden=!['letter','end'].includes(next);
  $('actions').hidden=next!=='end';
  $('skip').hidden=next==='end'||(next==='wait'&&live);
  label('skip',next==='intro'||live?C.skip:C.read);
  $('back').hidden=next!=='wait'||!live;
  document.body.dataset.scene=next;
  const current=['intro','finale','letter','end'].includes(next);
  $('numerals').classList.toggle('new',current);
  $('year').textContent=current?C.year:C.year-1;
  $('word').classList.toggle('long',who.length>16 && ['intro','name'].includes(next));
  $('word').textContent=['intro','name'].includes(next)?C.for+who:'';
  if(next==='old' && !live)launch(W*.22,H*.41,0,P.honey);
  if(next==='wait' && !live)launch(W*.75,H*.39,1,P.gold);
}
function reset(){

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
  $('dear').style.fontSize=who.length>16?'min(2.45dvh,19px)':'';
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
  personalize();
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
      if(age>=3.05){change('wait');clock();}
      break;
    case 'wait':
      if(live){
        if(lastClock!==Math.ceil(left)){clock();lastClock=Math.ceil(left);}
      }
      if(!calm() && (live?left<=3:age>=2.45)){
        change('three');lastNumber=String(live?Math.ceil(left):3);
        $('word').textContent=lastNumber;sound('chime');if(lastNumber==='3')sound('warp');
      }
      break;
    case 'three': {
      const n=Math.ceil(live?left:3-age);
      if(n<=0){celebrate();break;}
      if(lastNumber!==String(n)){lastNumber=String(n);$('word').textContent=lastNumber;sound('chime');}
      break;
    }
    case 'finale':
      if(age>=9.9) {prepareCard();change('letter');sound('chime');}
      break;
    case 'letter':
      if(lineIndex<C.lines.length && age>=.68+1.48*lineIndex) {addLine();}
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

    $('sky').style.transform='translate('+dx*5+'px,'+dy*3+'px) scale(1.014)';
    fx.clearRect(0,0,W,H);
    ambient(calm()?0:time);

    if(calm()){
      for(const b of blooms) stillBurst(fx,b.x,b.y,scale*.16,0,b.c);
      blooms=[];
    }else {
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
