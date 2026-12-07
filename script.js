const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
$('#mb')?.addEventListener('click',()=>$('nav').classList.toggle('open'));
const io=new IntersectionObserver(e=>e.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{threshold:.15});
$$('.rv').forEach(e=>io.observe(e));
const co=new IntersectionObserver(e=>e.forEach(x=>{if(!x.isIntersecting)return;co.unobserve(x.target);const t=+x.target.dataset.n,s=performance.now();
(function f(n){const p=Math.min((n-s)/1200,1);x.target.textContent=Math.round(t*p).toLocaleString()+(x.target.dataset.s||'');p<1&&requestAnimationFrame(f)})(s)}));
$$('[data-n]').forEach(e=>co.observe(e));
$('#enq')?.addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.target);
const m=`Name: ${f.get('n')}\nPhone: ${f.get('p')}\nEmail: ${f.get('e')}\nClass: ${f.get('c')}\nSchool: ${f.get('sc')||'-'}\nExam: ${f.get('x')}\nMessage: ${f.get('m')}`;
$('#ok').textContent='Thanks '+f.get('n')+'! Opening WhatsApp so you can send your enquiry.';
window.open('https://wa.me/918452867618?text='+encodeURIComponent(m),'_blank')});
// lightbox: any img.zoom (results page)
if($('img.zoom')){const lb=document.createElement('div');lb.id='lb';lb.innerHTML='<img alt="">';document.body.append(lb);
lb.onclick=()=>lb.classList.remove('on');document.addEventListener('click',e=>{if(e.target.tagName=='IMG'&&e.target.classList.contains('zoom')){$('img',lb).src=e.target.src;lb.classList.add('on')}})}

// floating WhatsApp button (all pages)
(function(){if(/admin/.test(location.pathname))return;const a=document.createElement('a');a.className='wa-float';a.href='https://wa.me/918452867618?text='+encodeURIComponent('Hi, I would like to know more about Physics Mentor classes.');a.target='_blank';a.rel='noopener';a.setAttribute('aria-label','Chat on WhatsApp');
a.innerHTML='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16.04 3C8.84 3 3 8.8 3 15.95c0 2.28.6 4.5 1.74 6.46L3 29l6.77-1.7a13.1 13.1 0 0 0 6.27 1.6C23.2 28.9 29 23.1 29 15.95S23.2 3 16.04 3zm0 23.7c-1.95 0-3.86-.52-5.52-1.5l-.4-.23-4.02 1 1.07-3.9-.26-.4a10.6 10.6 0 0 1-1.63-5.7c0-5.9 4.84-10.7 10.8-10.7 5.95 0 10.8 4.8 10.8 10.7s-4.85 10.73-10.84 10.73zm5.93-8c-.32-.16-1.92-.94-2.22-1.05-.3-.1-.52-.16-.74.16s-.85 1.05-1.04 1.27c-.19.22-.38.24-.7.08-.33-.16-1.38-.5-2.62-1.6-.97-.85-1.62-1.9-1.8-2.22-.2-.32-.02-.5.14-.66.15-.14.33-.38.5-.57.16-.19.22-.32.33-.54.1-.22.05-.4-.03-.57-.08-.16-.74-1.77-1.01-2.42-.27-.64-.54-.55-.74-.56h-.63c-.22 0-.57.08-.87.4s-1.14 1.1-1.14 2.7 1.17 3.13 1.33 3.35c.16.22 2.3 3.5 5.57 4.9.78.33 1.38.53 1.86.68.78.25 1.5.21 2.06.13.63-.1 1.92-.78 2.19-1.54.27-.75.27-1.4.19-1.54-.08-.13-.3-.21-.62-.37z"/></svg><span>How can I help you?</span>';
document.body.appendChild(a)})();
