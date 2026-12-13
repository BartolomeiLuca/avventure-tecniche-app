/* I numeri veri del campo, letti dal foglio «6.1.2 Corsi ed Istanze» (tabella numeri_campo + colonne di corsi).
   Servono a far sapere a ogni Maestro su chi sta programmando. Nessun dato personale: solo totali. */
const nf = (n, d = 0) => new Intl.NumberFormat('it-IT', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: 'always' }).format(+n || 0);
const COLS = 'codice,nome,ambito,istanze_base,istanze,jolly,ragazzi_per_istanza,pattuglie_per_istanza,giorni,adulti_per_istanza,cr_in_staff,capi_corso,posti_cr_turno,esterni_necessari';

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
    const rgDay = c.istanze_base * c.ragazzi_per_istanza;
    const ptDay = g('pattuglie_ambito_giorno') / delAmbito;
    return { c, rgDay, rgTot: rgDay * c.giorni, ptDay, ptTot: ptDay * c.giorni };
  }

  function corsoPanel(code, grande) {
    if (!N.ok) return '';
    const x = corsoCifre(code); if (!x) return '';
    const { c } = x; const col = (amb(c.ambito) || {}).col || 'var(--amber)';
    const rep = g('reparti'); const medRep = rep ? g('esploratori') / rep : 0; const medPt = g('pattuglie') ? g('esploratori') / g('pattuglie') : 0; const ptRep = rep ? g('pattuglie') / rep : 0;
    const staff = c.cr_in_staff ? `${c.adulti_per_istanza} adulti per istanza: 2 Capi Corso e 2 Capi Reparto del campo` : `${c.adulti_per_istanza} Capi Corso per istanza, senza Capi Reparto in staff`;
    const mancano = c.esterni_necessari > 0 ? `<p class="note" style="margin:10px 0 0"><b>Adulti ancora da trovare.</b> Per tenere 1 adulto ogni ${g('rapporto_adulti')} ragazzi nel tuo corso servono ${c.esterni_necessari} adulti esterni: se ne occupa il Responsabile di Contesto, tu non devi cercarli.</p>` : '';
    const jolly = c.jolly ? `<p class="note" style="margin:10px 0 0"><b>Istanza jolly.</b> Il tuo corso ha ${c.istanze} istanze con staff, non ${c.istanze_base}: la quarta è assegnata in via provvisoria e potrebbe cambiare dopo le iscrizioni per specialità.</p>` : '';
    return `<section class="panel nzc" style="--c:${col}"><div class="kicker" style="color:${col}">${grande ? `Il tuo corso · ${esc(c.codice)}` : 'Su chi stai programmando'}</div>
      <h2 class="display" style="font-size:${grande ? 'clamp(24px,3.4vw,38px)' : '22px'};margin:8px 0 18px">Ogni giorno passano dal tuo corso <span style="color:${col}">${nf(x.rgDay)} ragazzi</span>.<br>In sei giorni sono <span style="color:${col}">${nf(x.rgTot)}</span>.</h2>
      <div class="nzgrid">${tile(c.istanze, 'Istanze in parallelo', c.jolly ? `${c.istanze_base} base + 1 jolly` : 'tutte con il loro staff', col)}${tile(c.ragazzi_per_istanza, 'Ragazzi per istanza', `in media · da ${g('ragazzi_min_istanza')} a ${g('ragazzi_max_istanza')}`, col, 1)}${tile(c.pattuglie_per_istanza, 'Pattuglie per istanza', `al massimo ${g('pattuglie_max_istanza')}`, col, 1)}${tile(Math.round(x.ptTot), 'Pattuglie nei 6 giorni', 'circa, tutte diverse', col)}${tile(c.giorni * ORE(), 'Ore per istanza', `${c.giorni} giorni × ${ORE()} ore`, col)}${tile(c.istanze * c.giorni * ORE(), 'Ore di corso in tutto', `${c.istanze} istanze × ${c.giorni * ORE()} ore`, col)}</div>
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
    const imbuto = `<div class="nzfun">${step(tot, 'ragazzi al campo', `${nf(g('esploratori'))} iscritti + ${nf(g('esterni'))} esterni stimati`)}${arr}${step(g('ragazzi_at_giorno'), 'ogni giorno nelle Avventure Tecniche', 'metà del campo, ogni giorno')}${arr}${step(g('ragazzi_ambito_giorno'), 'per ognuno dei 3 contesti', 'Crocevia, Avamposto, Erranti')}${arr}${step(c ? c.rgDay : g('ragazzi_ambito_giorno') / 8, c ? `nel tuo corso (${c.c.codice})` : 'per ogni corso', c ? 'ogni giorno' : 'ogni giorno, in media', 0, !!c)}${arr}${step(c ? c.c.ragazzi_per_istanza : 26.4, 'per istanza', `da ${g('ragazzi_min_istanza')} a ${g('ragazzi_max_istanza')}`, 1, !!c)}</div>`;
    const ambCard = (n) => {
      const cs = N.corsi.filter((x) => x.ambito === n); const col = (amb(n) || {}).col || 'var(--amber)';
      const ist = cs.reduce((s2, x) => s2 + x.istanze, 0); const ore = cs.reduce((s2, x) => s2 + x.istanze * x.giorni * ORE(), 0);
      return `<div class="nza3" style="--c:${col}"><div class="display" style="font-size:14px;letter-spacing:.12em;color:${col}">${n.toUpperCase()}</div><div class="nzrow">${big(g('ragazzi_ambito_giorno'), 0)}<span>ragazzi al giorno</span></div>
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
      <div class="nzgrid four">${tile(g('pattuglie'), 'Pattuglie', 'sono l\'unità di partecipazione', 'var(--mint)')}${tile(g('reparti'), 'Reparti', `${nf(g('esploratori') / (g('reparti') || 1))} ragazzi in media`, 'var(--sky)')}${tile(g('capi_reparto'), 'Capi Reparto', 'gli adulti iscritti con i reparti', 'var(--amber)')}${tile(g('adulti_min_giorno'), 'Adulti minimi ogni giorno', `nelle AT · 1 ogni ${g('rapporto_adulti')} ragazzi`, 'var(--coral)')}${tile(oreTot, 'Ore di corso', `${nf(N.corsi.reduce((s2, x) => s2 + x.istanze, 0))} istanze · ${ORE()} ore al giorno · ${nf(oreTot / 24, 1)} giorni di attività`, 'var(--sky)')}</div></div>
      <div class="panel nzpanel"><div class="kicker" style="color:var(--amber)">Dal campo al tuo tavolo</div>${imbuto}<p class="note" style="margin:6px 0 0">Ogni ragazzo fa <b>3 giorni</b> di Avventure Tecniche in un solo turno (5–7 o 9–11 agosto), una giornata in ciascun contesto: sono <b>${3 * ORE()} ore</b> di corso a testa. Il corso si ripete per <b>6 giorni</b> con gruppi sempre nuovi.</p></div>
      <p class="note" style="font-size:12px;margin:0">${esc(N.fonte || '')}. I ${nf(g('esterni'))} ragazzi esterni sono una stima da confermare con Stefano.</p></section>`;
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

  return { load, home, corsoPanel, animate, cifre: corsoCifre, ok: () => N.ok, get: (k) => N.v[k] };
}
