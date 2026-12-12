/* Spunti per progettare il corso: schede a tocco (finestra) e pagina intera. I testi stanno nel database (documenti, slug "spunti"), dietro login. */
const CARDS = [
  { id: 'protagonismo', pill: 'Protagonismo', gruppo: 'req' },
  { id: 'brave', pill: 'Brave Space', gruppo: 'req' },
  { id: 'ruoli', pill: 'Ruoli per annate', gruppo: 'req' },
  { id: 'output', pill: 'Output', gruppo: 'req' },
  { id: 'po', pill: 'Aggancio PO', gruppo: 'req' },
  { id: 'restituzione', pill: 'Restituzione', gruppo: 'req' },
  { id: 'costruire', pill: 'Costruire un’attività', gruppo: 'mestiere' },
  { id: 'tecnica', pill: 'Perché la tecnica educa', gruppo: 'mestiere' },
  { id: 'postura', pill: 'Postura del capo', gruppo: 'mestiere' },
  { id: 'erranti', pill: 'Spunti per gli Erranti', gruppo: 'erranti' },
];
const TONE = { 'come riconoscere': 'no', 'cosa fare invece': 'si' };

export function createSpunti({ sb, esc }) {
  let cache = null; let loading = null;

  const inline = (raw) => esc(raw).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[\s(«])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');

  function body(md) {
    const lines = md.split('\n').filter((l) => l.trim()); const out = []; let i = 0;
    while (i < lines.length) {
      const l = lines[i];
      if (/^- /.test(l)) {
        const items = [];
        while (i < lines.length && (/^- /.test(lines[i]) || /^\s+\d+\. /.test(lines[i]))) {
          if (/^- /.test(lines[i])) items.push({ t: lines[i].slice(2), sub: [] });
          else items[items.length - 1].sub.push(lines[i].replace(/^\s+\d+\. /, ''));
          i++;
        }
        out.push(`<ul>${items.map((x) => `<li>${inline(x.t)}${x.sub.length ? `<ol>${x.sub.map((s) => `<li>${inline(s)}</li>`).join('')}</ol>` : ''}</li>`).join('')}</ul>`);
      } else if (/^\d+\. /.test(l)) {
        const it = []; while (i < lines.length && /^\d+\. /.test(lines[i])) { it.push(lines[i].replace(/^\d+\. /, '')); i++; }
        out.push(`<ol>${it.map((x) => `<li>${inline(x)}</li>`).join('')}</ol>`);
      } else { out.push(`<p>${inline(l)}</p>`); i++; }
    }
    return out.join('');
  }

  function parse(md) {
    const cards = []; let c = null; let v = null;
    for (const l of md.split('\n')) {
      if (l.startsWith('## ')) { c = { titolo: l.slice(3).trim(), voci: [] }; cards.push(c); v = null; }
      else if (l.startsWith('### ') && c) { v = { t: l.slice(4).trim(), md: [] }; c.voci.push(v); }
      else if (v) v.md.push(l);
    }
    cards.forEach((k, n) => { Object.assign(k, CARDS[n] || { id: 'x' + n, pill: k.titolo, gruppo: 'mestiere' }); k.voci.forEach((x) => { x.html = body(x.md.join('\n')); }); });
    return cards;
  }

  async function load() {
    if (cache) return cache;
    if (!loading) {
      loading = sb.from('documenti').select('md').eq('slug', 'spunti').single().then(({ data, error }) => {
        if (error) { loading = null; throw error; }
        cache = parse(data.md); return cache;
      });
    }
    return loading;
  }

  const voceHtml = (x) => {
    const tone = Object.entries(TONE).find(([k]) => x.t.toLowerCase().startsWith(k))?.[1] || '';
    return `<section class="spv ${tone}"><h4>${esc(x.t)}</h4>${x.html}</section>`;
  };
  const cardBody = (k) => k.voci.map(voceHtml).join('');

  /* fascia di pulsanti da mettere accanto al punto di lavoro */
  function bar(ids, { titolo = 'Spunti', nota = '' } = {}) {
    const pills = CARDS.filter((c) => ids.includes(c.id)).map((c) => `<button type="button" class="pillbtn small" data-spk="${c.id}">${esc(c.pill)}</button>`).join('');
    return `<div class="spbar"><span class="spt">${esc(titolo)}</span>${nota ? `<span class="note">${esc(nota)}</span>` : ''}<div class="row" style="gap:8px">${pills}</div></div>`;
  }
  const mini = (id, txt = 'Spunti') => `<button type="button" class="spmini" data-spk="${id}" aria-label="${esc(txt)}: ${esc(CARDS.find((c) => c.id === id)?.pill || '')}">💡 ${esc(txt)}</button>`;

  /* pagina intera */
  async function view() {
    const cards = await load();
    const grp = (g, tit, sub) => `<section class="panel"><h2 class="h2" style="margin-bottom:4px">${tit}</h2><p class="note" style="margin:0 0 14px">${sub}</p><div class="list" style="gap:10px">${cards.filter((k) => k.gruppo === g).map((k) => `<details class="spk" id="spk-${k.id}"><summary>${esc(k.titolo)}</summary><div class="spbody">${cardBody(k)}</div></details>`).join('')}</div></section>`;
    return `<div><div class="kicker">Prima di scrivere il programma</div><h1 class="display h1" style="font-size:clamp(30px,4vw,46px);margin-top:10px">Spunti per <span class="amber">progettare il corso</span></h1><p class="note" style="font-size:15px;max-width:640px;margin-top:10px">Regole brevi, da leggere in due minuti. Non sono un esame: sono quello che fa la differenza tra un corso che i ragazzi subiscono e uno che fanno loro.</p></div>
    ${grp('req', 'I 6 requisiti educativi', 'Ogni corso deve averli. Per ognuno: cosa significa, come si fa, come ti accorgi che manca, cosa fare.')}
    ${grp('mestiere', 'Il mestiere', 'Come costruire un’attività, perché la tecnica educa, come stare davanti ai ragazzi.')}
    ${grp('erranti', 'Per gli Erranti', 'Idee dal GdL per i corsi che lavorano nel sottocampo.')}`;
  }

  /* finestra */
  function dlg() {
    let d = document.getElementById('spkdlg');
    if (!d) {
      d = document.createElement('dialog'); d.id = 'spkdlg'; d.className = 'spdlg';
      d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-spk-close]')) d.close(); });
      document.body.append(d);
    }
    return d;
  }
  async function open(id) {
    const d = dlg();
    d.innerHTML = '<div class="spin"><p class="note">Carico…</p></div>'; if (!d.open) d.showModal();
    try {
      const cards = await load(); const k = cards.find((c) => c.id === id); if (!k) throw new Error('Spunto non trovato');
      const others = cards.filter((c) => c.gruppo === k.gruppo && c.id !== id).map((c) => `<button type="button" class="pillbtn small" data-spk="${c.id}">${esc(c.pill)}</button>`).join('');
      d.innerHTML = `<div class="spin"><div class="sphead"><h3>${esc(k.titolo)}</h3><button type="button" class="spx" data-spk-close aria-label="Chiudi">✕</button></div><div class="spbody">${cardBody(k)}</div><div class="spfoot"><div class="row" style="gap:8px">${others}</div><a href="#/spunti" data-spk-close>Tutti gli spunti →</a></div></div>`;
      d.querySelector('.spin').scrollTop = 0;
    } catch (e) { d.innerHTML = `<div class="spin"><div class="sphead"><h3>Spunti</h3><button type="button" class="spx" data-spk-close aria-label="Chiudi">✕</button></div><p class="note">Non riesco a caricare gli spunti: ${esc(e.message)}</p></div>`; }
  }

  function bind() {
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-spk]'); if (!b) return;
      e.preventDefault(); open(b.dataset.spk);
    });
  }
  return { view, bar, mini, bind, open, ids: CARDS.map((c) => c.id) };
}
