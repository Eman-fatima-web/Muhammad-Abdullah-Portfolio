/* Project case-study popup: opens from gallery images and videos, with prev/next and video seeking. */
(function(){
var d=document,P=window.PROJECTS||{},ids=Object.keys(P),dlg=d.getElementById('pm');if(!dlg||!ids.length)return;
var media=d.getElementById('pm-media'),body=d.getElementById('pm-body'),cur=null;
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function list(a){return '<ul>'+a.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul>'}
function render(id){var p=P[id];cur=id;
 media.innerHTML=p.kind==='video'?'<video controls playsinline preload="metadata" poster="'+p.poster+'"><source src="'+p.video+'" type="video/mp4"></video>':'<img src="'+p.img+'" alt="'+esc(p.title)+'">';media.scrollTop=0;
 var h='<span class="pm-tag">'+esc(p.tag)+'</span><h3 id="pm-title">'+esc(p.title)+'</h3><p class="pm-lead">'+esc(p.summary)+'</p><div class="pm-sec"><h4>Overview</h4><p>'+esc(p.overview)+'</p></div>';
 if(p.walkthrough)h+='<div class="pm-sec"><h4>Video walkthrough</h4><ol class="wt">'+p.walkthrough.map(function(w){return '<li><button type="button" data-t="'+w.s+'"><b>'+w.t+'</b><span>'+esc(w.txt)+'</span></button></li>'}).join('')+'</ol></div>';
 p.sections.forEach(function(s){h+='<div class="pm-sec"><h4>'+esc(s.h)+'</h4>'+list(s.items)+'</div>'});
 if(p.stack&&p.stack.length)h+='<div class="pm-sec"><h4>Technologies</h4><ul class="tags">'+p.stack.map(function(t){return '<li>'+esc(t)+'</li>'}).join('')+'</ul></div>';
 h+='<dl class="pm-facts">'+p.facts.map(function(f){return '<div><dt>'+esc(f[0])+'</dt><dd>'+esc(f[1])+'</dd></div>'}).join('')+'</dl>';
 var links='';if(p.live)links+='<a class="btn" href="'+p.live+'" target="_blank" rel="noopener">Live demo ↗</a>';if(p.repo)links+='<a class="btn" href="'+p.repo+'" target="_blank" rel="noopener">Source code ↗</a>';
 h+='<div class="pm-cta">'+links+'<button class="btn primary" type="button" id="pm-talk">Discuss a similar project ↗</button></div>';
 body.innerHTML=h;body.scrollTop=0;dlg.setAttribute('aria-labelledby','pm-title')}
function open(id){render(id);if(!dlg.open)dlg.showModal()}
function step(n){var i=(ids.indexOf(cur)+n+ids.length)%ids.length;stopVideo();render(ids[i])}
function stopVideo(){var v=media.querySelector('video');if(v)v.pause()}
d.addEventListener('click',function(e){var t=e.target.closest('.shot,.vid');if(t&&t.dataset.id){open(t.dataset.id);return}
 var s=e.target.closest('.wt button');if(s){var v=media.querySelector('video');if(v){v.currentTime=+s.dataset.t;v.play()}return}
 if(e.target.id==='pm-talk'){var title=P[cur].title;dlg.close();var sub=d.querySelector('input[name=subject]');if(sub)sub.value='Project inquiry: '+title;location.hash='#contact'}});
d.getElementById('pmx').addEventListener('click',function(){dlg.close()});
d.getElementById('pm-prev').addEventListener('click',function(){step(-1)});d.getElementById('pm-next').addEventListener('click',function(){step(1)});
dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close()});
dlg.addEventListener('close',function(){media.innerHTML='';body.innerHTML=''});
dlg.addEventListener('keydown',function(e){if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)});
})();
