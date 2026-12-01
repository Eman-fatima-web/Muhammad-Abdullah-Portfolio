/* 3D / depth interactions: card tilt with glare, magnetic buttons, hero mouse-parallax, custom cursor. */
(function(){
var d=document,rm=matchMedia('(prefers-reduced-motion:reduce)').matches,fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
if(rm||!fine){d.documentElement.classList.add('no-fx');return}
var $$=function(s){return [].slice.call(d.querySelectorAll(s))};
/* tilt */
$$('.card,.shot,.vid,.item,.badge,.col').forEach(function(el){
 if(el.id==='form'||el.closest('form'))return;
 el.classList.add('tiltable');
 el.addEventListener('pointermove',function(e){var r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
  el.classList.add('tilting');el.style.transform='perspective(900px) rotateX('+((.5-y)*9)+'deg) rotateY('+((x-.5)*11)+'deg) translateZ(10px)';el.style.setProperty('--gx',x*100+'%');el.style.setProperty('--gy',y*100+'%')});
 el.addEventListener('pointerleave',function(){el.classList.remove('tilting');el.style.transform=''})});
/* magnetic buttons */
$$('.btn,.icon,.arrow').forEach(function(b){
 b.addEventListener('pointermove',function(e){var r=b.getBoundingClientRect();b.style.translate=((e.clientX-r.left-r.width/2)*.22)+'px '+((e.clientY-r.top-r.height/2)*.3)+'px'});
 b.addEventListener('pointerleave',function(){b.style.translate=''})});
/* hero parallax: CSS variables --mx / --my drive layered depth */
var hero=d.querySelector('.hero');
if(hero)addEventListener('pointermove',function(e){if(scrollY>innerHeight)return;hero.style.setProperty('--mx',(e.clientX/innerWidth-.5)*2);hero.style.setProperty('--my',(e.clientY/innerHeight-.5)*2)},{passive:true});
addEventListener('scroll',function(){if(hero&&scrollY<innerHeight*1.2)hero.style.setProperty('--sy',scrollY)},{passive:true});
/* cursor: dot follows instantly, ring eases behind it. Native arrow is hidden by CSS only while this is active. */
var ring=d.querySelector('.cursor'),dot=d.querySelector('.cursor-dot'),html=d.documentElement;
if(ring&&dot){var x=0,y=0,tx=0,ty=0,seen=false,raf=0;html.classList.add('has-cursor');
 var TEXT='input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]),textarea,select,[contenteditable=""],[contenteditable=true]',
     HOVER='a,button,summary,label,select,[role=button],.shot,.vid,.chip,.icon,.arrow,.prow';
 function put(el,px,py){el.style.transform='translate3d('+px+'px,'+py+'px,0)'}
 function loop(){x+=(tx-x)*.2;y+=(ty-y)*.2;put(ring,x,y);
  if(Math.abs(tx-x)>.1||Math.abs(ty-y)>.1)raf=requestAnimationFrame(loop);else{raf=0;put(ring,tx,ty)}}
 addEventListener('pointermove',function(e){if(e.pointerType==='touch')return;tx=e.clientX;ty=e.clientY;
  if(!seen){seen=true;x=tx;y=ty;put(ring,x,y);html.classList.add('cur-on')}
  put(dot,tx,ty);if(!raf)raf=requestAnimationFrame(loop)},{passive:true});
 d.addEventListener('pointerover',function(e){var t=e.target;if(!t.closest)return;
  var txt=!!t.closest(TEXT),big=!txt&&!!t.closest(HOVER);
  html.classList.toggle('cur-text',txt);ring.classList.toggle('big',big);dot.classList.toggle('big',big)});
 d.addEventListener('pointerdown',function(){ring.classList.add('down')});
 addEventListener('pointerup',function(){ring.classList.remove('down')});
 html.addEventListener('mouseleave',function(){html.classList.remove('cur-on')});
 html.addEventListener('mouseenter',function(){if(seen)html.classList.add('cur-on')});
 addEventListener('blur',function(){html.classList.remove('cur-on')});
 addEventListener('focus',function(){if(seen)html.classList.add('cur-on')});
 /* dialogs (project popup) render in the browser top layer, above any z-index: give the native cursor back there */
 $$('dialog').forEach(function(dl){new MutationObserver(function(){html.classList.toggle('pm-open',$$('dialog[open]').length>0)}).observe(dl,{attributes:true,attributeFilter:['open']})})}
})();
