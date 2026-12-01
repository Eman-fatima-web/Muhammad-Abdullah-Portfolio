/* Core behaviour: theme (with circular reveal), CV link, navigation, reveal-on-scroll, form. */
(function(){
var d=document,root=d.documentElement,rm=matchMedia('(prefers-reduced-motion:reduce)').matches,$=function(s){return d.querySelector(s)},$$=function(s){return [].slice.call(d.querySelectorAll(s))};
addEventListener('load',function(){setTimeout(function(){$('#loader').classList.add('hide')},550)});
$('#yr').textContent=new Date().getFullYear();
/* theme */
var cv=$('#cvbtn');
function applyTheme(t){root.dataset.theme=t;try{localStorage.setItem('theme',t)}catch(e){}
 var m=$('meta[name=theme-color]');if(m)m.content=t==='dark'?'#0D0805':'#FAF6F1';
 if(cv){cv.href=cv.dataset[t];cv.title='Download CV ('+t+' version)'}
 dispatchEvent(new CustomEvent('themechange',{detail:t}))}
applyTheme(root.dataset.theme||'dark');
$('#theme').addEventListener('click',function(e){var next=root.dataset.theme==='dark'?'light':'dark',r=e.currentTarget.getBoundingClientRect();
 root.style.setProperty('--vx',(r.left+r.width/2)+'px');root.style.setProperty('--vy',(r.top+r.height/2)+'px');
 if(d.startViewTransition&&!rm){root.classList.add('vt');d.startViewTransition(function(){applyTheme(next)}).finished.finally(function(){root.classList.remove('vt')})}
 else applyTheme(next)});
/* nav */
var menu=$('#menu'),burger=$('#burger');
burger.addEventListener('click',function(){var o=menu.classList.toggle('open');burger.setAttribute('aria-expanded',o)});
menu.addEventListener('click',function(e){if(e.target.tagName==='A'){menu.classList.remove('open');burger.setAttribute('aria-expanded',false)}});
var bar=$('#bar');addEventListener('scroll',function(){var h=root;bar.style.width=(h.scrollTop/(h.scrollHeight-h.clientHeight)*100)+'%'},{passive:true});
/* reveal */
var els=$$('.reveal');
if('IntersectionObserver' in window){
 var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var t=e.target;t.classList.add('in');io.unobserve(t);setTimeout(function(){t.classList.add('done')},1100)}})},{threshold:.1});
 els.forEach(function(el,i){el.style.transitionDelay=(i%4)*80+'ms';io.observe(el)});
 var links=$$('#menu a,.dots a'),so=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)links.forEach(function(a){a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id)})})},{rootMargin:'-45% 0px -50% 0px'});
 $$('main section').forEach(function(s){so.observe(s)})}else els.forEach(function(el){el.classList.add('in','done')});
/* filters */
$$('.chip').forEach(function(c){c.addEventListener('click',function(){$$('.chip').forEach(function(x){x.classList.toggle('on',x===c)});$$('.shot').forEach(function(s){s.classList.toggle('hide',c.dataset.f!=='all'&&s.dataset.cat!==c.dataset.f)})})});
/* contact form: posts JSON to our own Node.js backend (/api/contact -> netlify/functions/contact.js) */
var f=$('#form'),st=$('#status');
f.addEventListener('submit',function(e){e.preventDefault();var data=Object.fromEntries(new FormData(f)),bad=false;
 ['name','email','subject','message'].forEach(function(k){var el=f.elements[k],v=(data[k]||'').trim(),ok=v&&(k!=='email'||/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))&&(k!=='message'||v.length>=10);el.classList.toggle('bad',!ok);if(!ok)bad=true});
 if(bad){st.className='err';st.textContent='Please fill in every field with valid details (message: at least 10 characters).';return}
 var b=f.querySelector('button[type=submit]'),label=b.textContent,ctl=window.AbortController?new AbortController():null,timer=setTimeout(function(){ctl&&ctl.abort()},20000);
 b.disabled=true;b.textContent='Sending…';st.className='';st.textContent='Sending your message…';
 fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},signal:ctl?ctl.signal:undefined,
  body:JSON.stringify({name:data.name.trim(),email:data.email.trim(),subject:data.subject.trim(),message:data.message.trim(),website:data.website||''})})
 .then(function(r){return r.json().catch(function(){return {ok:false,message:'The contact service is not available.'}}).then(function(j){if(!r.ok||!j.ok)throw new Error(j.message||'Request failed');return j})})
 .then(function(){st.className='ok';st.textContent='Thank you! Your message was sent. I will reply soon.';f.reset()})
 .catch(function(err){var m=err.name==='AbortError'?'The request timed out.':err.message;st.className='err';st.innerHTML='Could not send ('+String(m).replace(/</g,'&lt;')+'). Please email <a href="mailto:chabdullahc080@gmail.com?subject='+encodeURIComponent(data.subject)+'&body='+encodeURIComponent(data.message)+'">chabdullahc080@gmail.com</a> directly.'})
 .finally(function(){clearTimeout(timer);b.disabled=false;b.textContent=label})});
})();
