/* Tesseract (4D hypercube) rendered with canvas 2D: rotates through 4D planes, then projects to 3D and 2D. */
(function(){
var cvs=[].slice.call(document.querySelectorAll('canvas[data-scene]'));if(!cvs.length)return;
var root=document.documentElement,rm=matchMedia('(prefers-reduced-motion:reduce)').matches,small=matchMedia('(max-width:700px)').matches;
var V=[],E=[],i,j;for(i=0;i<16;i++)V.push([i&1?1:-1,i&2?1:-1,i&4?1:-1,i&8?1:-1]);
for(i=0;i<16;i++)for(j=i+1;j<16;j++){var d=i^j;if(d&&!(d&(d-1)))E.push([i,j])}
var mouse={x:0,y:0},tm={x:0,y:0};addEventListener('pointermove',function(e){tm.x=e.clientX/innerWidth-.5;tm.y=e.clientY/innerHeight-.5},{passive:true});
var rgb=[200,162,122];function readColor(){var c=getComputedStyle(root).getPropertyValue('--acc').trim();if(/^#/.test(c)){if(c.length===4)c='#'+c[1]+c[1]+c[2]+c[2]+c[3]+c[3];rgb=[parseInt(c.substr(1,2),16),parseInt(c.substr(3,2),16),parseInt(c.substr(5,2),16)]}}
readColor();var boost=0;
function rot(p,a,b,t){var c=Math.cos(t),s=Math.sin(t),x=p[a],y=p[b];p[a]=x*c-y*s;p[b]=x*s+y*c}
function Scene(c){this.c=c;this.x=c.getContext('2d');this.vis=true;this.t=Math.random()*10;var s=this;
 new ResizeObserver(function(){s.size()}).observe(c);new IntersectionObserver(function(e){s.vis=e[0].isIntersecting},{threshold:0}).observe(c);this.size()}
Scene.prototype.size=function(){var dpr=Math.min(devicePixelRatio||1,small?1.25:1.75),r=this.c.getBoundingClientRect();this.w=r.width;this.h=r.height;this.c.width=Math.max(1,r.width*dpr);this.c.height=Math.max(1,r.height*dpr);this.dpr=dpr;if(rm)this.draw(0)};
Scene.prototype.draw=function(dt){
 var x=this.x,w=this.w,h=this.h;this.t+=dt*(1+boost*5);var t=this.t,sy=scrollY*.0016;
 x.setTransform(this.dpr,0,0,this.dpr,0,0);x.clearRect(0,0,w,h);
 var sc=Math.min(w,h)*.36,cx=w/2,cy=h/2,P=[],k;
 for(k=0;k<16;k++){var p=V[k].slice();
  rot(p,0,3,t*.5+mouse.x*2.2);rot(p,1,3,t*.37+mouse.y*2.2);rot(p,2,3,t*.23);
  rot(p,0,2,t*.3+sy);rot(p,1,2,t*.21-sy*.7+mouse.y*.8);rot(p,0,1,t*.12);
  var q=1/(2.7-p[3]),X=p[0]*q,Y=p[1]*q,Z=p[2]*q,s=1/(2.6-Z);P.push([cx+X*s*sc*1.5,cy+Y*s*sc*1.5,Z,s])}
 x.lineCap='round';var col=rgb.join(',');
 for(k=0;k<E.length;k++){var a=P[E[k][0]],b=P[E[k][1]],dz=(a[2]+b[2])/2,al=Math.max(.28,Math.min(1,.7+dz*.22));
  x.strokeStyle='rgba('+col+','+al+')';x.lineWidth=(1.5+(dz+1)*.7);x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke()}
 for(k=0;k<16;k++){var p2=P[k],r=2+p2[3]*2.2;x.fillStyle='rgba('+col+','+(.55+p2[2]*.2)+')';x.beginPath();x.arc(p2[0],p2[1],r,0,6.283);x.fill()}
};
var scenes=cvs.map(function(c){return new Scene(c)}),last=performance.now();
function loop(n){var dt=Math.min(.05,(n-last)/1000);last=n;mouse.x+=(tm.x-mouse.x)*.05;mouse.y+=(tm.y-mouse.y)*.05;boost*=.94;
 for(var k=0;k<scenes.length;k++)if(scenes[k].vis)scenes[k].draw(dt);requestAnimationFrame(loop)}
if(!rm)requestAnimationFrame(loop);
addEventListener('themechange',function(){readColor();boost=1;if(rm)scenes.forEach(function(s){s.draw(0)})});
document.addEventListener('visibilitychange',function(){last=performance.now()});
})();
