/* I numeri veri del campo, letti dal foglio «6.1.2 Corsi ed Istanze» (tabella numeri_campo + colonne di corsi).
   Servono a far sapere a ogni Maestro su chi sta programmando. Nessun dato personale: solo totali. */
const nf = (n, d = 0) => new Intl.NumberFormat('it-IT', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: 'always' }).format(+n || 0);
const COLS = 'codice,nome,ambito,istanze_base,istanze,jolly,ragazzi_per_istanza,pattuglie_per_istanza,giorni,adulti_per_istanza,cr_in_staff,capi_corso,posti_cr_turno,esterni_necessari,ragazzi_iscritti';

export function createNumeri({ sb, esc, amb }) {
  const N = { v: {}, nota: {}, fonte: '', corsi: [], ok: false };

  async function load() {
    const [a, b] = await Promise.all([sb.from('numeri_campo').select('chiave,valore,nota,etichetta'), sb.from('corsi').select(COLS).order('ordine')]);
    if (a.error || b.error || !(a.data || []).length) { N.ok = false; return; }
    N.v = {}; N.nota = {};
    a.data.forEach((r) => { N.v[r.chiave] = r.valore == null ? null : Number(r.valore); N.nota[r.chiave] = r.nota; if (r.chiave === 'fonte') N.fonte = r.etichetta; });
    N.corsi = (b.data || []).map((c) => ({ ...c, ragazzi_per_istanza: Number(c.ragazzi_per_istanza), pattuglie_per_istanza: Number(c.pattuglie_per_istanza) }));
    N.ok = true;
  }

  const g = (k) => N.v[k] ?? 0;
  const ORE = () => g('ore_giorno') || 6;
  /* numero che si anima da 0 al valore (il valore finale è già nel testo: senza JS o con movimento ridotto resta quello) */
  const big = (v, d = 0, cls = '') => `<b class="nzn ${cls}" data-count="${v}" data-dec="${d}">${nf(v, d)}</b>`;
  const tile = (v, lab, sub, col, d = 0) => `<div class="nzt" style="--c:${col}"><span class="nzl">${lab}</span>${big(v, d)}${sub ? `<small>${sub}</small>` : ''}</div>`;

  /* ---- numeri di un corso ---- */
  function corsoCifre(code) {
    const c = N.corsi.find((x) => x.codice === code); if (!c) return null;
    const delAmbito = N.corsi.filter((x) => x.ambito === c.ambito).length || 8;
    const rgDay = c.istanze * c.ragazzi_per_istanza;
    const ptDay = c.istanze * c.pattuglie_per_istanza;
    return { c, rgDay, rgTot: rgDay * c.giorni, ptDay, ptTot: ptDay * c.giorni };
  }

  function corsoPanel(code, grande) {
    if (!N.ok) return '';
    const x = corsoCifre(code); if (!x) return '';
    const { c } = x; const col = (amb(c.ambito) || {}).col || 'var(--amber)';
    const rep = g('reparti'); const medRep = rep ? g('esploratori') / rep : 0; const medPt = g('pattuglie') ? g('esploratori') / g('pattuglie') : 0; const ptRep = rep ? g('pattuglie') / rep : 0;
    const staff = c.cr_in_staff ? `${c.adulti_per_istanza} adulti per istanza: 2 Capi Corso e 2 Capi Reparto del campo` : `${c.adulti_per_istanza} Capi Corso per istanza, senza Capi Reparto in staff`;
    const mancano = c.esterni_necessari > 0 ? `<p class="note" style="margin:10px 0 0"><b>Adulti ancora da trovare.</b> Per tenere 1 adulto ogni ${g('rapporto_adulti')} ragazzi nel tuo corso servono ${c.esterni_necessari} adulti esterni: se ne occupa il Responsabile di Contesto, tu non devi cercarli.</p>` : '';
    const jolly = c.jolly ? `<p class="note" style="margin:10px 0 0"><b>${c.istanze > c.istanze_base ? 'Istanze in più.' : 'Istanze ridotte.'}</b> Il tuo corso ha ${c.istanze} istanze con staff, non ${c.istanze_base}: ${c.istanze > c.istanze_base ? 'quelle in più sono assegnate in via provvisoria' : 'sono state ridotte in base alle iscrizioni'} e possono cambiare dopo le iscrizioni per specialità.</p>` : '';
    return `<section class="panel nzc" style="--c:${col}"><div class="kicker" style="color:${col}">${grande ? `Il tuo corso · ${esc(c.codice)}` : 'Su chi stai programmando'}</div>
      <h2 class="display" style="font-size:${grande ? 'clamp(24px,3.4vw,38px)' : '22px'};margin:8px 0 18px">Ogni giorno passano dal tuo corso <span style="color:${col}">${nf(x.rgDay)} ragazzi</span>.<br>In sei giorni sono <span style="color:${col}">${nf(x.rgTot)}</span>.</h2>
      <div class="nzgrid">${tile(c.istanze, 'Istanze in parallelo', c.jolly ? (c.istanze > c.istanze_base ? `${c.istanze_base} base + ${c.istanze - c.istanze_base} in più` : `${c.istanze_base} previste, ora ${c.istanze}`) : 'tutte con il loro staff', col)}${tile(c.ragazzi_per_istanza, 'Ragazzi per istanza', `in media · da ${g('ragazzi_min_istanza')} a ${g('ragazzi_max_istanza')}`, col, 1)}${tile(c.pattuglie_per_istanza, 'Pattuglie per istanza', `al massimo ${g('pattuglie_max_istanza')}`, col, 1)}${tile(Math.round(x.ptTot), 'Pattuglie nei 6 giorni', 'circa, tutte diverse', col)}${tile(c.giorni * ORE(), 'Ore per istanza', `${c.giorni} giorni × ${ORE()} ore`, col)}${tile(c.istanze * c.giorni * ORE(), 'Ore di corso in tutto', `${c.istanze} istanze × ${c.giorni * ORE()} ore`, col)}</div>
      <div class="nzwho"><div><small>CHI SONO</small><p>Esploratori ed esploratrici di <b>${nf(rep)} reparti</b>: ogni reparto porta in media <b>${nf(medRep)} ragazzi</b>, in <b>${nf(ptRep, 1)} pattuglie</b> da circa <b>${nf(medPt)}</b>.</p></div>
      <div><small>COME ARRIVANO</small><p>L'unità è la <b>pattuglia</b>, non il singolo: ognuna sceglie 6 corsi in ordine di preferenza (2 per contesto) e lo staff AT la assegna. Fa 3 giorni in un solo turno (5–7 o 9–11 agosto).</p></div>
      <div><small>CHI LAVORA CON TE</small><p><b>${esc(staff)}.</b> Per ogni istanza il rapporto minimo è 1 adulto ogni ${g('rapporto_adulti')} ragazzi.</p></div></div>${jolly}${mancano}
      ${grande ? '' : `<p class="note" style="margin:14px 0 0;font-size:12px">${esc(N.fonte || '')}. I ${nf(g('esterni'))} ragazzi esterni sono una stima da confermare.</p>`}</section>`;
  }

  /* ---- la home: i numeri del campo, in grande ---- */
  function home(mine, ruolo, ambito) {
    if (!N.ok) return '';
    const tot = g('ragazzi_totali'); const c = mine ? corsoCifre(mine) : null;
    const step = (v, lab, sub, d, on) => `<div class="nzs${on ? ' on' : ''}">${big(v, d)}<span>${lab}</span>${sub ? `<small>${sub}</small>` : ''}</div>`;
    const arr = '<i class="nza" aria-hidden="true">›</i>';
    const imbuto = `<div class="nzfun">${step(tot, 'ragazzi al campo', `${nf(g('esploratori'))} iscritti + ${nf(g('esterni'))} esterni stimati`)}${arr}${step(Math.round(N.corsi.reduce((s2, x) => s2 + x.istanze * x.ragazzi_per_istanza, 0)), 'ogni giorno nelle Avventure Tecniche', 'metà del campo, ogni giorno')}${arr}${step(Math.round(N.corsi.reduce((s2, x) => s2 + x.istanze * x.ragazzi_per_istanza, 0) / 3), 'per ognuno dei 3 contesti', 'in media: Crocevia, Avamposto, Erranti')}${arr}${step(c ? c.rgDay : g('ragazzi_ambito_giorno') / 8, c ? `nel tuo corso (${c.c.codice})` : 'per ogni corso', c ? 'ogni giorno' : 'ogni giorno, in media', 0, !!c)}${arr}${step(c ? c.c.ragazzi_per_istanza : 26.4, 'per istanza', `da ${g('ragazzi_min_istanza')} a ${g('ragazzi_max_istanza')}`, 1, !!c)}</div>`;
    const ambCard = (n) => {
      const cs = N.corsi.filter((x) => x.ambito === n); const col = (amb(n) || {}).col || 'var(--amber)';
      const ist = cs.reduce((s2, x) => s2 + x.istanze, 0); const rgA = cs.reduce((s2, x) => s2 + x.istanze * x.ragazzi_per_istanza, 0); const ore = cs.reduce((s2, x) => s2 + x.istanze * x.giorni * ORE(), 0);
      return `<div class="nza3" style="--c:${col}"><div class="display" style="font-size:14px;letter-spacing:.12em;color:${col}">${n.toUpperCase()}</div><div class="nzrow">${big(Math.round(rgA), 0)}<span>ragazzi al giorno</span></div>
        <ul><li><b>${cs.length}</b> corsi · <b>${ist}</b> istanze con staff</li><li><b>${nf(ore)}</b> ore di corso (${ORE()} ore al giorno)</li><li><b>${cs.reduce((s2, x) => s2 + (x.capi_corso || 0), 0)}</b> Capi Corso da trovare</li><li><b>${cs.reduce((s2, x) => s2 + (x.posti_cr_turno || 0), 0)}</b> posti per Capi Reparto, per turno</li>${cs.reduce((s2, x) => s2 + (x.esterni_necessari || 0), 0) ? `<li><b>${cs.reduce((s2, x) => s2 + (x.esterni_necessari || 0), 0)}</b> adulti esterni ancora da trovare</li>` : ''}</ul></div>`;
    };
    const oreTot = N.corsi.reduce((s2, x) => s2 + x.istanze * x.giorni * ORE(), 0);
    const ruoloM = (typeof ruolo === 'string' ? ruolo : '');
    let perTe;
    if (mine) perTe = corsoPanel(mine, true);
    else if (ruoloM === 'ambito' && ambito) perTe = `<div><div class="kicker" style="color:var(--amber);margin-bottom:12px">Il tuo contesto · ${esc(ambito)}</div><div class="nzgrid three">${ambCard(ambito)}</div></div>`;
    else perTe = `<div><div class="kicker" style="color:var(--amber);margin-bottom:12px">I tre contesti</div><div class="nzgrid three">${['Crocevia', 'Avamposto', 'Erranti'].map(ambCard).join('')}</div></div>`;
    return `<section class="nz"><div class="nzhero"><div class="kicker">I numeri veri · iscrizioni chiuse il 5 dicembre 2026</div>
      <h2 class="display nzh">Su chi stai <span class="amber">programmando</span></h2>
      <div class="nzmega">${big(tot, 0, 'mega')}<span>esploratori ed esploratrici<small>${nf(g('esploratori'))} iscritti · ${nf(g('esterni'))} esterni stimati</small></span></div></div>
      ${perTe}
      <div><div class="kicker" style="color:var(--muted);margin-bottom:12px">Il campo intero</div>
      <div class="nzgrid four">${tile(g('pattuglie'), 'Pattuglie', 'sono l\'unità di partecipazione', 'var(--mint)')}${tile(g('reparti'), 'Reparti', `${nf(g('esploratori') / (g('reparti') || 1))} ragazzi in media`, 'var(--sky)')}${tile(g('capi_reparto'), 'Capi Reparto', 'gli adulti iscritti con i reparti', 'var(--amber)')}${tile(N.corsi.reduce((s2, x) => s2 + Math.ceil(x.istanze * x.ragazzi_per_istanza / (g('rapporto_adulti') || 7)), 0), 'Adulti minimi ogni giorno', `nelle AT · 1 ogni ${g('rapporto_adulti')} ragazzi`, 'var(--coral)')}${tile(oreTot, 'Ore di corso', `${nf(N.corsi.reduce((s2, x) => s2 + x.istanze, 0))} istanze · ${ORE()} ore al giorno · ${nf(oreTot / 24, 1)} giorni di attività`, 'var(--sky)')}</div></div>
      <div class="panel nzpanel"><div class="kicker" style="color:var(--amber)">Dal campo al tuo tavolo</div>${imbuto}<p class="note" style="margin:6px 0 0">Ogni ragazzo fa <b>3 giorni</b> di Avventure Tecniche in un solo turno (5–7 o 9–11 agosto), una giornata in ciascun contesto: sono <b>${3 * ORE()} ore</b> di corso a testa. Il corso si ripete per <b>6 giorni</b> con gruppi sempre nuovi.</p></div>
      <p class="note" style="font-size:12px;margin:0">${esc(N.fonte || '')}. I ${nf(g('esterni'))} ragazzi esterni sono una stima da confermare con Stefano.</p></section>`;
  }


  /* ---- istanze e iscritti: dove ci sono troppe o troppo poche istanze (solo i Responsabili AT scrivono) ---- */
  async function istanzeView(editable, ambito) {
    await load(); if (!N.ok) return '<div class="panel"><p class="note">I numeri non sono ancora caricati.</p></div>';
    const bd = await sb.from('budget_corso').select('corso,tetto'); const tetti = Object.fromEntries((bd.data || []).map((x) => [x.corso, Number(x.tetto)]));
    const MIN = g('ragazzi_min_istanza') || 25; const MAX = g('ragazzi_max_istanza') || 35; const RAP = g('rapporto_adulti') || 7;
    const tutti = N.corsi; const lista = ambito ? tutti.filter((c) => c.ambito === ambito) : tutti;
    const sum = (arr, f) => arr.reduce((a, x) => a + f(x), 0);
    const day = (x) => x.istanze * x.ragazzi_per_istanza;
    const attesi = g('ragazzi_at_giorno'); const posti = sum(tutti, day);
    const conDato = tutti.filter((x) => x.ragazzi_iscritti != null);
    const assegnatiGiorno = sum(conDato, (x) => Number(x.ragazzi_iscritti)) / (tutti[0]?.giorni || 6);
    const stato = (x) => (x.ragazzi_per_istanza < MIN ? ['poco', 'poco pieno', 'var(--sky)'] : x.ragazzi_per_istanza > MAX ? ['troppo', 'troppo pieno', 'var(--coral)'] : ['ok', 'in equilibrio', 'var(--mint)']);
    const consiglio = (x) => {
      if (x.ragazzi_iscritti == null) return null;
      const tot = Number(x.ragazzi_iscritti) / x.giorni; const lo = Math.max(1, Math.ceil(tot / MAX)); const hi = Math.max(lo, Math.min(16, Math.floor(tot / MIN)));
      const ideale = Math.min(hi, Math.max(lo, Math.round(tot / ((MIN + MAX) / 2))));
      return { lo, hi, ideale };
    };
    const card = (x) => {
      const st = stato(x); const cs = consiglio(x); const t = tetti[x.codice];
      const ctrl = editable ? `<div class="istctl"><button type="button" class="btn alt sm" data-act="istdelta" data-c="${x.codice}" data-d="-1" ${x.istanze <= 1 ? 'disabled' : ''} aria-label="Una istanza in meno">−</button><b class="istn">${x.istanze}</b><button type="button" class="btn alt sm" data-act="istdelta" data-c="${x.codice}" data-d="1" ${x.istanze >= 16 ? 'disabled' : ''} aria-label="Una istanza in più">+</button></div>` : `<b class="istn">${x.istanze}</b>`;
      const inp = editable ? `<input type="number" inputmode="numeric" min="0" step="1" data-isc="${x.codice}" value="${x.ragazzi_iscritti == null ? '' : Math.round(Number(x.ragazzi_iscritti))}" placeholder="equa quota" aria-label="Ragazzi iscritti a ${esc(x.codice)}">` : `<span>${x.ragazzi_iscritti == null ? 'equa distribuzione' : nf(x.ragazzi_iscritti)}</span>`;
      const sug = cs && editable && (x.istanze < cs.lo || x.istanze > cs.hi) ? `<button type="button" class="btn sm" data-act="istdelta" data-c="${x.codice}" data-set="${cs.ideale}">Porta a ${cs.ideale} istanze</button>` : '';
      return `<div class="istcard"><div class="isthead"><b>${esc(x.codice)}</b> <span class="note" style="font-size:13px">${esc(x.nome)}</span><span class="istst" style="--c:${st[2]}">${st[1]}</span></div>
        <div class="istgrid"><div><small>ISTANZE</small>${ctrl}</div><div><small>RAGAZZI ISCRITTI AL CORSO</small>${inp}</div><div><small>PER ISTANZA, AL GIORNO</small><b>${nf(x.ragazzi_per_istanza, 1)}</b></div><div><small>CAPI CORSO</small><b>${x.capi_corso}</b></div><div><small>TETTO</small><b>${t != null ? new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(t) : '—'}</b></div></div>
        ${cs ? `<p class="note" style="margin:8px 0 0">Con ${nf(x.ragazzi_iscritti)} iscritti servono da <b>${cs.lo}</b> a <b>${cs.hi}</b> istanze (tra ${MIN} e ${MAX} ragazzi ciascuna). ${sug}</p>` : ''}</div>`;
    };
    const gruppo = (n) => { const cs = lista.filter((x) => x.ambito === n); if (!cs.length) return ''; const col = (amb(n) || {}).col || 'var(--amber)'; return `<section class="panel"><h2 class="h2" style="color:${col};margin-bottom:12px">${esc(n)} · ${sum(cs, (x) => x.istanze)} istanze</h2><div class="istlist">${cs.map(card).join('')}</div></section>`; };
    const diff = Math.round(posti - attesi);
    const msg = conDato.length ? `Hai inserito i ragazzi reali di <b>${conDato.length} corsi su ${tutti.length}</b>: ${nf(assegnatiGiorno)} al giorno assegnati su ${nf(attesi)} attesi.` : 'Per ora ogni corso ha la stessa quota di ragazzi (equa distribuzione). Quando saranno note le iscrizioni, a fine marzo, scrivi qui i ragazzi iscritti a ogni corso: istanze, Capi Corso, budget e materiali si ricalcolano da soli.';
    return `<section class="nz"><div class="nzgrid four">${tile(sum(tutti, (x) => x.istanze), 'Istanze con staff', `${tutti.length} corsi`, 'var(--mint)')}${tile(Math.round(posti), 'Ragazzi al giorno nei corsi', `${nf(attesi)} attesi · ${diff >= 0 ? '+' : ''}${nf(diff)}`, diff < -20 ? 'var(--coral)' : 'var(--sky)')}${tile(sum(tutti, (x) => x.capi_corso), 'Capi Corso da trovare', '2 per istanza', 'var(--amber)')}${tile(sum(tutti, (x) => x.esterni_necessari), 'Adulti esterni da trovare', `1 adulto ogni ${RAP} ragazzi`, 'var(--coral)')}</div>
      <p class="note" style="margin:14px 0 0">${msg}</p><p class="note" style="margin:6px 0 0">Il verde dice che un'istanza ha tra ${MIN} e ${MAX} ragazzi. Se cambi le istanze di un corso, con lo stesso numero di ragazzi per istanza cambiano i posti totali: controlla il numero qui sopra, per vedere se il campo resta coperto.</p></section>
      ${['Crocevia', 'Avamposto', 'Erranti'].map(gruppo).join('')}`;
  }

  /* anima i numeri dentro root (rispetta «riduci movimento») */
  function animate(root) {
    const els = (root || document).querySelectorAll('[data-count]'); if (!els.length) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t0 = performance.now(); const dur = 1100;
    els.forEach((el) => { el.textContent = nf(0, +el.dataset.dec || 0); });
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / dur); const e = 1 - Math.pow(1 - k, 3);
      els.forEach((el) => { el.textContent = nf(+el.dataset.count * e, +el.dataset.dec || 0); });
      if (k < 1) requestAnimationFrame(tick); else els.forEach((el) => { el.textContent = nf(+el.dataset.count, +el.dataset.dec || 0); });
    };
    requestAnimationFrame(tick);
  }

  return { load, home, corsoPanel, animate, istanze: istanzeView, cifre: corsoCifre, ok: () => N.ok, get: (k) => N.v[k] };
}
