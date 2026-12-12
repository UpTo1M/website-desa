// Website Gampong Reukih Dayah v3 - Supabase + animasi
const SUPABASE_URL = 'https://bmvqtxgozxfbjffjrnzj.supabase.co';
const SUPABASE_KEY = 'sb_publishable_9n9V2tPHEesmcbNKNgadeA_10xWH4rp';
const menuBtn = document.getElementById('menuBtn');
const nav = document.getElementById('nav');
const topBar = document.querySelector('.top');
const heroBg = document.querySelector('.hero-bg');
const toTop = document.getElementById('toTop');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (menuBtn && nav) {
  menuBtn.addEventListener('click', () => nav.classList.toggle('open'));
  nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => nav.classList.remove('open')));
}
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

function onScroll() {
  const y = window.scrollY || 0;
  if (topBar) topBar.classList.toggle('scrolled', y > 40);
  if (toTop) toTop.classList.toggle('show', y > 600);
  if (heroBg && !reduceMotion) heroBg.style.setProperty('--parallax', Math.round(y * 0.22) + 'px');
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();
if (toTop) toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));

function animateCount(el) {
  const target = Number(el.dataset.count || 0);
  if (!target) return;
  if (reduceMotion) { el.textContent = target.toLocaleString('id-ID'); return; }
  const duration = 1600;
  const start = performance.now();
  function step(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(target * eased).toLocaleString('id-ID');
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}
function animateBar(el) { el.style.width = Number(el.dataset.width || 0) + '%'; }

let revealObserver = null;
function observeReveals(scope) {
  const els = (scope || document).querySelectorAll('.reveal:not(.visible), [data-count], .bar i');
  if (!('IntersectionObserver' in window) || reduceMotion) {
    els.forEach((el) => { el.classList.add('visible'); if (el.hasAttribute('data-count')) animateCount(el); if (el.matches('.bar i')) animateBar(el); });
    return;
  }
  if (!revealObserver) {
    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        if (entry.target.hasAttribute('data-count')) animateCount(entry.target);
        if (entry.target.matches('.bar i')) animateBar(entry.target);
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  }
  els.forEach((el) => revealObserver.observe(el));
}
observeReveals(document);

// ---- Supabase REST (anon/publishable key, dilindungi RLS) ----
async function sbGet(path) {
  const res = await fetch(SUPABASE_URL + '/rest/v1/' + path, { headers: { apikey: SUPABASE_KEY, Authorization: 'Bearer ' + SUPABASE_KEY } });
  if (!res.ok) throw new Error('Gagal memuat data');
  return res.json();
}
async function sbInsert(table, payload) {
  const res = await fetch(SUPABASE_URL + '/rest/v1/' + table, { method: 'POST', headers: { apikey: SUPABASE_KEY, Authorization: 'Bearer ' + SUPABASE_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(payload) });
  if (!res.ok) throw new Error('Gagal mengirim');
}
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}
function formatDate(value) {
  if (!value) return 'Data menyusul';
  const d = new Date(value);
  if (isNaN(d)) return String(value);
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
}
function safeImg(src, alt) {
  const img = document.createElement('img');
  img.alt = alt || '';
  img.loading = 'lazy';
  if (src && /^https:\/\//i.test(src)) img.src = src;
  return img;
}

function sanitizeHtml(html) { const doc = new DOMParser().parseFromString(html || '', 'text/html'); const allowed = { B: 'B', STRONG: 'B', I: 'I', EM: 'I', UL: 'UL', OL: 'OL', LI: 'LI', P: 'P', BR: 'BR', A: 'A' }; function clean(node) { const frag = document.createDocumentFragment(); node.childNodes.forEach((child) => { if (child.nodeType === 3) { frag.appendChild(document.createTextNode(child.textContent)); return; } if (child.nodeType !== 1) return; const tag = allowed[child.tagName]; if (!tag) { frag.appendChild(clean(child)); return; } if (tag === 'BR') { frag.appendChild(document.createElement('br')); return; } const out = document.createElement(tag.toLowerCase()); if (tag === 'A') { const href = child.getAttribute('href') || ''; if (/^https:\/\//i.test(href)) { out.setAttribute('href', href); out.setAttribute('rel', 'noopener noreferrer'); out.setAttribute('target', '_blank'); } } out.appendChild(clean(child)); frag.appendChild(out); }); return frag; } const holder = document.createElement('div'); holder.appendChild(clean(doc.body)); return holder.innerHTML; } async function loadProfil() {
  async function loadProfil() { const rows = await sbGet('profil_gampong?select=kunci,nilai');
  const map = {};
  rows.forEach((r) => { map[r.kunci] = r.nilai; });
  document.querySelectorAll('[data-profil]').forEach((node) => {
    const value = map[node.dataset.profil];
    if (value) node.textContent = value;
  });
  const penduduk = Number(map.penduduk || 0);
  const statPenduduk = document.getElementById('statPenduduk');
  if (statPenduduk && penduduk) { statPenduduk.dataset.count = String(penduduk); animateCount(statPenduduk); }
  const note = document.getElementById('statPendudukNote');
  if (note && map.penduduk_catatan) note.textContent = map.penduduk_catatan;
  const setStat = (id, value) => {
    const node = document.getElementById(id);
    if (node && value) { node.textContent = value; node.classList.remove('pending'); }
  };
  setStat('statKK', map.kepala_keluarga);
  setStat('statLuas', map.luas_wilayah);
  setStat('statDusun', map.dusun);
  const namaKeuchik = document.getElementById('namaKeuchik');
  if (namaKeuchik && map.nama_keuchik) namaKeuchik.textContent = map.nama_keuchik;
  const sambutan = document.getElementById('sambutanText');
  if (sambutan && map.sambutan_keuchik) sambutan.textContent = map.sambutan_keuchik;
  const keuchikNote = document.getElementById('keuchikNote');
  if (keuchikNote && (map.visi || map.misi)) keuchikNote.textContent = 'Visi: ' + (map.visi || '-') + ' | Misi: ' + (map.misi || '-');
  const sejarah = document.getElementById('sejarahText');
  if (sejarah && map.sejarah) sejarah.textContent = map.sejarah;
}

async function loadBerita() {
  const rows = await sbGet('berita?select=id,judul,isi,foto_url,created_at&status=eq.terbit&order=created_at.desc&limit=3');
  if (!rows.length) return;
  const wrap = document.getElementById('beritaList');
  wrap.textContent = '';
  rows.forEach((r) => {
    const card = el('article', 'news-card reveal');
    card.appendChild(safeImg(r.foto_url || 'assets/gotong.jpg', r.judul));
    const body = el('div');
    body.appendChild(el('small', '', formatDate(r.created_at)));
    body.appendChild(el('h3', '', r.judul));
    const isiBox = el('div', 'rich-text'); isiBox.innerHTML = sanitizeHtml(r.isi || ''); body.appendChild(isiBox);
    card.appendChild(body);
    wrap.appendChild(card);
  });
  observeReveals(wrap);
}

async function loadPengumuman() {
  const rows = await sbGet('pengumuman?select=id,judul,isi,created_at&order=created_at.desc&limit=3');
  if (!rows.length) return;
  const wrap = document.getElementById('pengumumanList');
  wrap.textContent = '';
  rows.forEach((r) => {
    const card = el('div', 'card reveal');
    card.appendChild(el('small', '', formatDate(r.created_at)));
    card.appendChild(el('h3', '', r.judul));
    card.appendChild(el('p', '', r.isi || ''));
    wrap.appendChild(card);
  });
  observeReveals(wrap);
}

async function loadAgenda() {
  const rows = await sbGet('agenda?select=id,judul,tanggal,keterangan&order=tanggal.asc&limit=6');
  if (!rows.length) return;
  const wrap = document.getElementById('agendaList');
  wrap.textContent = '';
  rows.forEach((r) => {
    const li = document.createElement('li');
    li.appendChild(el('span', 'dot'));
    const body = el('div');
    body.appendChild(el('b', '', formatDate(r.tanggal) + ' - ' + r.judul));
    body.appendChild(el('p', '', r.keterangan || ''));
    li.appendChild(body);
    wrap.appendChild(li);
  });
  observeReveals(wrap);
}

async function loadApbdes() {
  const rows = await sbGet('apbdes?select=bidang,pendapatan,belanja,tahun&order=belanja.desc');
  if (!rows.length) return;
  const totalBelanja = rows.reduce((sum, r) => sum + Number(r.belanja || 0), 0);
  const totalPendapatan = rows.reduce((sum, r) => sum + Number(r.pendapatan || 0), 0);
  const tahun = rows[0].tahun || '';
  const intro = document.getElementById('apbdesIntro');
  if (intro) intro.textContent = 'Ringkasan APBGampong' + (tahun ? ' tahun ' + tahun : '') + ': total pendapatan Rp' + totalPendapatan.toLocaleString('id-ID') + ', total belanja Rp' + totalBelanja.toLocaleString('id-ID') + '.';
  const wrap = document.getElementById('apbdesBars');
  wrap.textContent = '';
  rows.forEach((r) => {
    const pct = totalBelanja ? Math.round(Number(r.belanja || 0) / totalBelanja * 100) : 0;
    const bar = el('div', 'bar');
    bar.appendChild(el('span', '', r.bidang));
    const track = el('div', 'track');
    const fill = el('i');
    fill.dataset.width = String(pct);
    track.appendChild(fill);
    bar.appendChild(track);
    bar.appendChild(el('b', '', pct + '% - Rp' + Number(r.belanja || 0).toLocaleString('id-ID')));
    wrap.appendChild(bar);
  });
  observeReveals(wrap);
}

async function loadGaleri() {
  const rows = await sbGet('galeri?select=id,judul,foto_url&order=created_at.desc&limit=8');
  if (!rows.length) return;
  const wrap = document.getElementById('galeriGrid');
  wrap.textContent = '';
  rows.forEach((r) => {
    const fig = el('figure', 'reveal');
    fig.appendChild(safeImg(r.foto_url, r.judul));
    const cap = el('figcaption', '', r.judul || 'Galeri Gampong');
    cap.appendChild(el('span', '', 'Foto Gampong Reukih Dayah'));
    fig.appendChild(cap);
    wrap.appendChild(fig);
  });
  observeReveals(wrap);
}

function wireForm(formId, msgId, table, fields, successText) {
  const form = document.getElementById(formId);
  if (!form) return;
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const msg = document.getElementById(msgId);
    const btn = form.querySelector('button[type="submit"]');
    const payload = {};
    fields.forEach((f) => { payload[f] = form.elements[f].value.trim(); });
    if (btn) btn.disabled = true;
    if (msg) msg.textContent = 'Mengirim...';
    try {
      await sbInsert(table, payload);
      form.reset();
      if (msg) msg.textContent = successText;
    } catch (err) {
      if (msg) msg.textContent = 'Pengiriman gagal. Periksa koneksi lalu coba lagi.';
    } finally {
      if (btn) btn.disabled = false;
    }
  });
}
wireForm('suratForm', 'suratMsg', 'surat_online', ['nama', 'nik', 'jenis_surat', 'keperluan'], 'Pengajuan surat berhasil terkirim. Petugas gampong akan menindaklanjuti.');
wireForm('pengaduanForm', 'pengaduanMsg', 'pengaduan', ['nama', 'isi'], 'Pengaduan berhasil terkirim. Terima kasih atas laporan Anda.');

(async () => {
  try { await loadProfil(); } catch (e) {}
  try { await loadBerita(); } catch (e) {}
  try { await loadPengumuman(); } catch (e) {}
  try { await loadAgenda(); } catch (e) {}
  try { await loadApbdes(); } catch (e) {}
  try { await loadGaleri(); } catch (e) {}
})();
