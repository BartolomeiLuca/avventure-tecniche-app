/* Specialità e prove PO: cercabili, con i corsi CN27 che le agganciano. I dati stanno nel database, dietro login. */
export function createPO({ sb, esc, me }) {
  const AREE = [
    ['Impegno Civile', 'var(--coral)'],
    ['Corporeità', 'var(--mint)'],
    ['Creatività', 'var(--amber)'],
    ['Carattere', 'var(--sky)'],
  ];
  const colOf = Object.fromEntries(AREE);
  const F = { q: '', area: '', tipo: '', solo: false };
  let D = null;

  const norm = (s) => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

  async function load() {
    if (D) return D;
    const [s, p, c] = await Promise.all([
      sb.from('specialita').select('*').order('area').order('ordine'),
      sb.from('prove_po').select('*').order('n'),
      sb.from('corsi').select('codice,nome,ambito,specialita').order('ordine'),
    ]);
    if (s.error) throw s.error;
    const prove = {};
    (p.data || []).forEach((r) => { (prove[r.specialita] ||= []).push(r); });
    const corsi = {};
    (c.data || []).forEach((r) => (r.specialita || []).forEach((n) => { (corsi[norm(n)] ||= []).push(r); }));
    D = { spec: s.data || [], prove, corsi };
    return D;
  }

  const mioCorso = () => me()?.corso || null;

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
    return `<article class="po-card${pr.length ? '' : ' empty'}" style="--ac:${col}">
      <header><div><h3>${esc(s.nome)}</h3>${s.obiettivo ? `<small>PEG ${esc(s.obiettivo)}</small>` : ''}</div>
      <div class="po-tags"><span class="po-t ${s.tipo}">${s.jolly ? 'jolly' : s.tipo}</span>${mio ? '<span class="po-t mio">del tuo corso</span>' : ''}</div></header>
      ${body}
      ${cs.length ? `<footer><span>Corsi CN27</span>${cs.map((c) => `<span class="po-c${c.codice === mioCorso() ? ' on' : ''}" title="${esc(c.ambito)}">${esc(c.codice)} · ${esc(c.nome)}</span>`).join('')}</footer>` : ''}
    </article>`;
  }

  function filtered() {
    const q = norm(F.q.trim());
    return D.spec.filter((s) => {
      if (F.area && s.area !== F.area) return false;
      if (F.tipo && s.tipo !== F.tipo) return false;
      if (F.solo && !(D.corsi[norm(s.nome)] || []).length) return false;
      if (!q) return true;
      return norm(s.nome).includes(q) || (D.prove[s.nome] || []).some((x) => norm(x.testo).includes(q)) || norm(s.obiettivo).includes(q);
    });
  }

  function list() {
    const r = filtered();
    if (!r.length) return '<p class="note">Nessuna specialità corrisponde. Prova con una parola più corta.</p>';
    return AREE.filter(([a]) => r.some((s) => s.area === a)).map(([a, col]) => {
      const rows = r.filter((s) => s.area === a);
      return `<section class="po-area" style="--ac:${col}"><h2><i></i>${esc(a)} <small>${rows.length}</small></h2><div class="po-grid">${rows.map(card).join('')}</div></section>`;
    }).join('');
  }

  async function view() {
    await load();
    const mioN = D.spec.filter((s) => (D.corsi[norm(s.nome)] || []).length).length;
    return `<div class="docbar"><div><div class="kicker">Specialità e prove</div><h1 class="display h1" style="font-size:clamp(30px,4vw,46px);margin-top:10px">Le prove da cui <span class="amber">parte il corso</span></h1>
      <p class="note" style="max-width:640px">Sono le prove nuove del Reparto, per area PEG. Servono per scegliere la specialità giusta e capire che cosa deve portarsi a casa un ragazzo. ${mioN} specialità sono agganciate a un corso CN27.</p></div></div>
    <div class="po-bar"><input id="po-q" type="search" placeholder="Cerca una specialità o una parola nelle prove…" value="${esc(F.q)}" autocomplete="off">
    <div class="po-f" id="po-f">${AREE.map(([a, col]) => `<button type="button" data-poarea="${esc(a)}" class="${F.area === a ? 'on' : ''}" style="--ac:${col}">${esc(a)}</button>`).join('')}</div>
    <div class="po-f" id="po-f2"><button type="button" data-potipo="verde" class="${F.tipo === 'verde' ? 'on' : ''}" style="--ac:#6bbf59">Verdi</button><button type="button" data-potipo="gialla" class="${F.tipo === 'gialla' ? 'on' : ''}" style="--ac:#f1d83a">Gialle</button><button type="button" data-posolo="1" class="${F.solo ? 'on' : ''}" style="--ac:var(--ink)">Solo quelle di CN27</button></div></div>
    <div id="po-list">${list()}</div>`;
  }

  function repaint() {
    const el = document.getElementById('po-list'); if (el) el.innerHTML = list();
    document.querySelectorAll('[data-poarea]').forEach((b) => b.classList.toggle('on', b.dataset.poarea === F.area));
    document.querySelectorAll('[data-potipo]').forEach((b) => b.classList.toggle('on', b.dataset.potipo === F.tipo));
    document.querySelectorAll('[data-posolo]').forEach((b) => b.classList.toggle('on', F.solo));
  }

  function bind() {
    document.addEventListener('input', (e) => { if (e.target.id === 'po-q') { F.q = e.target.value; repaint(); } });
    document.addEventListener('click', (e) => {
      const a = e.target.closest('[data-poarea]'); const t = e.target.closest('[data-potipo]'); const s = e.target.closest('[data-posolo]');
      if (a) { F.area = F.area === a.dataset.poarea ? '' : a.dataset.poarea; repaint(); }
      else if (t) { F.tipo = F.tipo === t.dataset.potipo ? '' : t.dataset.potipo; repaint(); }
      else if (s) { F.solo = !F.solo; repaint(); }
    });
  }

  return { view, bind };
}
