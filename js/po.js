/* Specialità e prove PO: cercabili, con i corsi CN27 che le agganciano. I dati stanno nel database, dietro login. */
export function createPO({ sb, esc, me }) {
  const AREE = [
    ['Impegno Civile', 'var(--coral)'],
    ['Corporeità', 'var(--mint)'],
    ['Creatività', 'var(--amber)'],
    ['Carattere', 'var(--sky)'],
  ];
  const colOf = Object.fromEntries(AREE);
  const F = { q: '', area: '', tipo: '', scope: null };
  let D = null; let SFE = null;

  const norm = (s) => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

  /* corsi per specialità: quella principale del corso + le prove scelte nelle schede (anche secondarie, anche di altre specialità) */
  function buildCorsi(corsiRows, collegamenti) {
    const corsi = {};
    (corsiRows || []).forEach((r) => (r.specialita || []).forEach((n) => { (corsi[norm(n)] ||= []).push(r); }));
    const byCode = Object.fromEntries((corsiRows || []).map((r) => [r.codice, r]));
    (collegamenti || []).forEach((r) => {
      const k = norm(r.specialita); const cc = byCode[r.corso];
      if (cc && !(corsi[k] ||= []).some((x) => x.codice === cc.codice)) corsi[k].push(cc);
    });
    return corsi;
  }
  /* le schede cambiano mentre l'app è aperta: a ogni apertura della pagina si rileggono i collegamenti */
  async function refreshCorsi() {
    const [c, l] = await Promise.all([sb.from('corsi').select('codice,nome,ambito,specialita').order('ordine'), sb.rpc('po_collegamenti')]);
    if (!c.error) D.corsi = buildCorsi(c.data, l?.data);
  }

  async function load() {
    if (D) return D;
    const [s, p, c, l] = await Promise.all([
      sb.from('specialita').select('*').order('area').order('ordine'),
      sb.from('prove_po').select('*').order('n'),
      sb.from('corsi').select('codice,nome,ambito,specialita').order('ordine'),
      sb.rpc('po_collegamenti'),
    ]);
    if (s.error) throw s.error;
    const prove = {};
    (p.data || []).forEach((r) => { (prove[r.specialita] ||= []).push(r); });
    const corsi = buildCorsi(c.data, l?.data);
    try { SFE = await (await fetch('data/sfe.json', { cache: 'no-cache' })).json(); } catch { SFE = {}; }
    const sfeN = {}; Object.entries(SFE).forEach(([k, v]) => { sfeN[norm(k)] = v; });
    D = { spec: s.data || [], prove, corsi, sfe: sfeN };
    return D;
  }

  const mioCorso = () => me()?.corso || null;
  const ruolo = () => me()?.ruolo || null;
  const isMine = (nome) => {
    const cs = D.corsi[norm(nome)] || []; const m = me() || {};
    if (m.ruolo === 'maestro') return cs.some((c) => c.codice === m.corso);
    if (m.ruolo === 'ambito') return cs.some((c) => c.ambito === m.ambito);
    return false;
  };
  const scopeNow = () => F.scope || (ruolo() === 'maestro' || ruolo() === 'ambito' ? 'mie' : 'tutte');
  const proveFor = (nome) => { const k = norm(nome); const e = Object.keys(D.prove).find((x) => norm(x) === k); return e ? D.prove[e].filter((x) => x.n <= 3) : []; };
  function focus(nome) { F.q = nome; F.area = ''; F.tipo = ''; F.scope = 'tutte'; }

  function card(s) {
    const col = colOf[s.area] || 'var(--line2)';
    const pr = D.prove[s.nome] || [];
    const cs = D.corsi[norm(s.nome)] || [];
    const mio = cs.some((c) => c.codice === mioCorso());
    const body = pr.length
      ? `<ol class="po-prove">${pr.filter((x) => x.n <= 3).map((x) => `<li>${esc(x.testo)}</li>`).join('')}</ol><p class="po-free">Prova 4 · libera, proposta dall'Esploratore/trice e/o suggerita dallo staff di Reparto.</p>`
      : s.jolly
        ? '<p class="note">Specialità jolly: la prova si costruisce su misura con il Reparto, non ha prove fisse.</p>'
        : '<p class="note">Prove non ancora caricate: non sono nei PDF del progetto.</p>';
    const sf = D.sfe[norm(s.nome)];
    const sfe = sf ? `<details class="po-sfe" ${scopeNow() === 'mie' ? 'open' : ''}><summary>Sapere · Saper fare · Saper essere${sf.derivato ? ' <em class="po-der">desunti dalle prove, da validare</em>' : ''}</summary><div class="po-3">${[['Sapere', sf.sapere], ['Saper fare', sf.fare], ['Saper essere', sf.essere]].map(([t, a]) => `<div><h4>${t}</h4><ul>${a.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div></details>` : '';
    return `<article class="po-card${pr.length ? '' : ' empty'}" style="--ac:${col}">
      <header><div><h3>${esc(s.nome)}</h3>${s.obiettivo ? `<small>PEG ${esc(s.obiettivo)}</small>` : ''}</div>
      <div class="po-tags"><span class="po-t ${s.tipo}">${s.jolly ? 'jolly' : s.tipo}</span>${mio ? '<span class="po-t mio">del tuo corso</span>' : ''}</div></header>
      ${body}
      ${sfe}
      ${cs.length ? `<footer><span>Corsi CN27</span>${cs.map((c) => `<span class="po-c${c.codice === mioCorso() ? ' on' : ''}" title="${esc(c.ambito)}">${esc(c.codice)} · ${esc(c.nome)}</span>`).join('')}</footer>` : ''}
    </article>`;
  }

  function filtered() {
    const q = norm(F.q.trim());
    return D.spec.filter((s) => {
      if (F.area && s.area !== F.area) return false;
      if (F.tipo && s.tipo !== F.tipo) return false;
      const sc = scopeNow();
      if (sc === 'mie' && !isMine(s.nome)) return false;
      if (sc === 'cn27' && !(D.corsi[norm(s.nome)] || []).length) return false;
      if (!q) return true;
      return norm(s.nome).includes(q) || (D.prove[s.nome] || []).some((x) => norm(x.testo).includes(q)) || norm(s.obiettivo).includes(q);
    });
  }

  function list() {
    const r = filtered();
    if (!r.length) return `<p class="note">Nessuna specialità corrisponde${scopeNow() === 'mie' ? ' tra le tue. Prova «Tutte»' : ''}. Prova con una parola più corta.</p>`;
    return AREE.filter(([a]) => r.some((s) => s.area === a)).map(([a, col]) => {
      const rows = r.filter((s) => s.area === a);
      return `<section class="po-area" style="--ac:${col}"><h2><i></i>${esc(a)} <small>${rows.length}</small></h2><div class="po-grid">${rows.map(card).join('')}</div></section>`;
    }).join('');
  }

  async function view() {
    await load();
    await refreshCorsi();
    return `<div class="docbar"><div><div class="kicker">Specialità e prove</div><h1 class="display h1" style="font-size:clamp(30px,4vw,46px);margin-top:10px">Le prove da cui <span class="amber">parte il corso</span></h1>
      <p class="note" style="max-width:640px">Sono le prove nuove del Reparto, per area PEG. Servono per scegliere la specialità giusta e capire che cosa deve portarsi a casa un ragazzo.</p></div></div>
    <div class="po-bar"><input id="po-q" type="search" placeholder="Cerca una specialità o una parola nelle prove…" value="${esc(F.q)}" autocomplete="off">
    <div class="po-f" id="po-f">${AREE.map(([a, col]) => `<button type="button" data-poarea="${esc(a)}" class="${F.area === a ? 'on' : ''}" style="--ac:${col}">${esc(a)}</button>`).join('')}</div>
    <div class="po-f" id="po-f2"><button type="button" data-potipo="verde" class="${F.tipo === 'verde' ? 'on' : ''}" style="--ac:#6bbf59">Verdi</button><button type="button" data-potipo="gialla" class="${F.tipo === 'gialla' ? 'on' : ''}" style="--ac:#f1d83a">Gialle</button></div>
    <div class="po-f" id="po-f3">${[...(ruolo() === 'maestro' || ruolo() === 'ambito' ? [['mie', ruolo() === 'maestro' ? 'Le mie' : 'Del mio ambito']] : []), ['cn27', 'Tutte quelle di CN27'], ['tutte', 'Tutte le specialità']].map(([k, t]) => `<button type="button" data-poscope="${k}" class="${scopeNow() === k ? 'on' : ''}" style="--ac:var(--ink)">${t}</button>`).join('')}</div></div>
    <div id="po-list">${list()}</div>`;
  }

  function repaint() {
    const el = document.getElementById('po-list'); if (el) el.innerHTML = list();
    document.querySelectorAll('[data-poarea]').forEach((b) => b.classList.toggle('on', b.dataset.poarea === F.area));
    document.querySelectorAll('[data-potipo]').forEach((b) => b.classList.toggle('on', b.dataset.potipo === F.tipo));
    document.querySelectorAll('[data-poscope]').forEach((b) => b.classList.toggle('on', b.dataset.poscope === scopeNow()));
    const q = document.getElementById('po-q'); if (q && q.value !== F.q) q.value = F.q;
  }

  function bind() {
    document.addEventListener('input', (e) => { if (e.target.id === 'po-q') { F.q = e.target.value; repaint(); } });
    document.addEventListener('click', (e) => {
      const a = e.target.closest('[data-poarea]'); const t = e.target.closest('[data-potipo]'); const s = e.target.closest('[data-poscope]');
      if (a) { F.area = F.area === a.dataset.poarea ? '' : a.dataset.poarea; repaint(); }
      else if (t) { F.tipo = F.tipo === t.dataset.potipo ? '' : t.dataset.potipo; repaint(); }
      else if (s) { F.scope = s.dataset.poscope; repaint(); }
    });
  }

  return { view, bind, load: async () => { await load(); }, proveFor, focus, nomi: () => (D?.spec || []).map((x) => ({ nome: x.nome, area: x.area })) };
}
