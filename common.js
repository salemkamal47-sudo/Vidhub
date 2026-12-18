const sb = supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_KEY);
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ytId = u => (u.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/) || [])[1];
const fmt = s => `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
function toast(t){const e=$('toast');e.textContent=t;e.style.display='block';clearTimeout(e._t);e._t=setTimeout(()=>e.style.display='none',3500)}
async function getProfile(){
  const {data:{session}} = await sb.auth.getSession(); if(!session) return null;
  const u = session.user, {data} = await sb.from('profiles').select('*').eq('id',u.id).single();
  return {id:u.id, name:data?.name || u.user_metadata?.name || u.email, role:data?.role || 'user', banned:!!data?.banned};
}
// سياق الزائر: مصدر + جهاز + دولة تقريبية + معرّف جهاز (لكشف الحسابات المتعددة)
const ctx = (() => {
  const g = k => { try { return localStorage.getItem(k) } catch (e) { return null } };
  let did = g('did'); if (!did) { did = crypto.randomUUID(); try { localStorage.setItem('did', did) } catch (e) {} }
  let source = sessionStorage.getItem('src');
  if (!source) {
    source = new URLSearchParams(location.search).get('utm_source');
    if (!source) { try { const h = new URL(document.referrer).hostname.replace('www.',''); source = h && h !== location.hostname ? h : 'مباشر' } catch (e) { source = 'مباشر' } }
    sessionStorage.setItem('src', source);
  }
  const c = { did, source, device: /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) ? 'موبايل' : 'كمبيوتر', country: sessionStorage.getItem('cc') || '' };
  if (!c.country) fetch('https://ipapi.co/country/').then(r => r.ok ? r.text() : '').then(t => { t = t.trim(); if (/^[A-Z]{2}$/.test(t)) { c.country = t; sessionStorage.setItem('cc', t) } }).catch(() => {});
  return c;
})();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
document.addEventListener('DOMContentLoaded',()=>{const m=$('authM');if(m)m.onclick=e=>{if(e.target===m)m.classList.remove('on')}});
