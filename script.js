const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
$('#mb')?.addEventListener('click',()=>$('nav').classList.toggle('open'));
const io=new IntersectionObserver(e=>e.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{threshold:.15});
$$('.rv').forEach(e=>io.observe(e));
const co=new IntersectionObserver(e=>e.forEach(x=>{if(!x.isIntersecting)return;co.unobserve(x.target);const t=+x.target.dataset.n,s=performance.now();
(function f(n){const p=Math.min((n-s)/1200,1);x.target.textContent=Math.round(t*p).toLocaleString()+(x.target.dataset.s||'');p<1&&requestAnimationFrame(f)})(s)}));
$$('[data-n]').forEach(e=>co.observe(e));
$('#enq')?.addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.target);
const m=`Name: ${f.get('n')}\nPhone: ${f.get('p')}\nEmail: ${f.get('e')}\nClass: ${f.get('c')}\nSchool: ${f.get('sc')||'-'}\nExam: ${f.get('x')}\nService: ${f.get('s')}\nMessage: ${f.get('m')}`;
$('#ok').textContent='Thanks '+f.get('n')+'! Opening WhatsApp so you can send your enquiry.';
window.open('https://wa.me/918452867618?text='+encodeURIComponent(m),'_blank')});
// gallery: reads images/gallery.json (list of file names); falls back to placeholders
const g=$('#gal');if(g){fetch('images/gallery.json').then(r=>r.json()).then(l=>{if(!l.length)throw 0;g.innerHTML=l.map(n=>`<div class="ph"><img src="images/${n}" alt="Physics Mentor – ${n.replace(/\.[^.]+$/,'')}" loading="lazy"></div>`).join('')}).catch(()=>{})}
// lightbox: gallery images and any img.zoom (results page)
if(g||$('img.zoom')){const lb=document.createElement('div');lb.id='lb';lb.innerHTML='<img alt="">';document.body.append(lb);
lb.onclick=()=>lb.classList.remove('on');document.addEventListener('click',e=>{if(e.target.tagName=='IMG'&&(e.target.closest('#gal')||e.target.classList.contains('zoom'))){$('img',lb).src=e.target.src;lb.classList.add('on')}})}
