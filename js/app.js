import { createClient } from './supabase.js?v=202612151740';
import { SUPABASE_URL, SUPABASE_KEY } from './config.js?v=202612151740';
import { createCorso } from './corso.js?v=202612151740';
import { createDoc } from './doc.js?v=202612151740';
import { createPO } from './po.js?v=202612151740';
import { createBudget } from './budget.js?v=202612151740';
import { createEquipaggio } from './equipaggio.js?v=202612151740';
import { createNumeri } from './numeri.js?v=202612151740';
import { createSpunti } from './spunti.js?v=202612151740';
import { createDomande } from './domande.js?v=202612151740';

const sb = createClient(SUPABASE_URL, SUPABASE_KEY);
let CZ; let DOC; let PO; let BD; let EQ; let NUM; let SP; let DQ;
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LOGO = 'img/logo-cn27.svg';

/* ---------- dati fissi ---------- */
const BLOB = {
  E: 'M-140 -10C-150 -90 -70 -140 10 -130C90 -125 150 -70 140 0C135 70 80 120 0 125C-80 130 -135 70 -140 -10Z',
  A: 'M-130 10C-140 -50 -80 -90 -10 -90C60 -95 130 -60 135 -5C140 50 80 90 10 90C-60 92 -125 70 -130 10Z',
  C: 'M-135 0C-130 -60 -60 -85 10 -85C85 -90 140 -45 135 10C132 65 70 95 0 92C-70 90 -138 60 -135 0Z',
};
const ISLE = [
  { k: 'Erranti', pre: 'ER', nome: 'ERRANTI', col: '#3de0b5', fill: '#0f4d44', cx: 235, cy: 300, blob: BLOB.E, zx: 29.4, zy: 22.5,
    off: [[-85, -50], [-25, -85], [50, -70], [-100, 20], [-30, -10], [45, 0], [-60, 70], [30, 70]], ctx: 'Giornata nel proprio sottocampo' },
  { k: 'Avamposto', pre: 'AV', nome: 'AVAMPOSTO', col: '#ffc233', fill: '#4e3a0c', cx: 585, cy: 165, blob: BLOB.A, zx: 73.1, zy: 5.5,
    off: [[-90, -10], [-40, -45], [15, -52], [75, -30], [-50, 32], [5, 2], [58, 25], [2, 55]], ctx: "Giornata nell'Avamposto" },
  { k: 'Crocevia', pre: 'CR', nome: 'CROCEVIA', col: '#ff5d4a', fill: '#55211d', cx: 580, cy: 395, blob: BLOB.C, zx: 72.5, zy: 55,
    off: [[-95, -20], [-45, -55], [15, -60], [75, -40], [-50, 30], [10, 0], [65, 25], [0, 58]], ctx: 'Giornata fuori campo' },
];
const AMB = Object.fromEntries(ISLE.map((i) => [i.k, i]));
const CONS = [
  ['abstract', 'Abstract', '2027-01-31'],
  ['scheda', 'Scheda di Corso', '2027-02-20'],
  ['completa', 'Scheda completa', '2027-03-21'],
  ['squadra', 'Squadra', '2027-03-31'],
  ['odp', 'Prova alle OdP', '2027-04-11'],
  ['congelato', 'Corso congelato', '2027-04-30'],
];
const ODP_DAL = '2027-04-09';
const CONS_LAB = { abstract: 'Abstract del corso', scheda: 'Prima Scheda di Corso', completa: 'Scheda completa', odp: 'Prova alle OdP', congelato: 'Corso congelato' };
const LABELS = ['acqua', 'fuoco', 'costruire', 'cura', 'racconto', 'natura', 'squadra', 'fatica', 'impegno per gli altri', 'scoperta'];
const LEVELS = ['Al molo', 'In rotta', 'In compagnia', 'Al largo', 'Approdati'];
const levelOf = (n) => (n >= 6 ? 4 : Math.min(3, Math.floor(n / 2)));
const STATO = { fatto: 'Abstract consegnato', corso: 'In progettazione', vuoto: 'Non ancora iniziata' };


const S = { recovery: /type=recovery/.test(location.hash), session: null, profilo: null, arc: [], ms: [], ri: [], cons: [], pronti: {}, scheda: null, schedaCorso: null, sel: null, ob: { mode: 'scelta', liberi: [], pick: '' }, auth: 'login', busy: false };
let saveTimer = null;

/* ---------- utilità ---------- */
const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const dt = (s) => new Date(s + 'T00:00:00');
const daysTo = (s) => Math.round((dt(s) - today()) / 86400000);
const fmt = (s, o = { day: 'numeric', month: 'short' }) => dt(s).toLocaleDateString('it-IT', o);
const fmtRange = (a, b) => (b && b !== a ? `${fmt(a, { day: 'numeric' })}–${fmt(b)}` : fmt(a));
function toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2600); }
CZ = createCorso({ sb, esc, toast });
CZ.bind(async () => { const y = window.scrollY; await render(true); window.scrollTo(0, y); });
BD = createBudget({ sb, esc, toast });
BD.bind(async () => { const y = window.scrollY; await render(true); window.scrollTo(0, y); });
EQ = createEquipaggio({ sb, esc, toast, me: () => S.profilo, arc: () => S.arc, amb: (n) => AMB[n] || { col: 'var(--muted)' } });
EQ.bind(async () => { const y = window.scrollY; await render(true); window.scrollTo(0, y); });
NUM = createNumeri({ sb, esc, amb: (n) => AMB[n] || { col: 'var(--muted)' } });
DOC = createDoc({ sb, esc }); DOC.bind();
SP = createSpunti({ sb, esc }); SP.bind();
PO = createPO({ sb, esc, me: () => S.profilo }); PO.bind();
DQ = createDomande({ sb, esc, toast, me: () => S.profilo, arc: () => S.arc });
DQ.bind(async () => { const y = window.scrollY; await render(true); window.scrollTo(0, y); });
const ruolo = () => S.profilo?.ruolo;
const isAdmin = () => ruolo() === 'admin';
const isGdl = () => ['admin', 'ambito', 'settore'].includes(ruolo());
const RUOLO_BREVE = (p) => (p.ruolo === 'ambito' ? 'RESP. ' + (p.ambito || '').toUpperCase() : p.ruolo === 'settore' ? 'RESP. SETTORE' : 'RESP. AT');
const RUOLO_ETI = (p) => (p.ruolo === 'maestro' ? 'MAESTRO ' + (p.corso || '') : p.ruolo === 'ambito' ? 'RESPONSABILE DI CONTESTO · ' + (p.ambito || '').toUpperCase() : p.ruolo === 'settore' ? 'RESPONSABILE SETTORE' : 'RESPONSABILE AT');
const nomeCorso = (c) => S.arc.find((x) => x.codice === c)?.nome || c;
function errMsg(e) { const m = e?.message || String(e); return m.replace(/^.*?:\s*/, (x) => (x.length < 30 ? '' : x)); }

/* ---------- caricamento ---------- */
async function loadProfilo() {
  const { data } = await sb.from('profili').select('*').eq('user_id', S.session.user.id).maybeSingle();
  S.profilo = data;
}
async function loadCommon() {
  const [a, m, r, cn] = await Promise.all([
    sb.rpc('arcipelago'),
    sb.from('milestones').select('*').order('data'),
    sb.from('riunioni').select('*, riunione_attivita(*)').order('ordine'),
    sb.from('consegne').select('*'),
  ]);
  S.arc = a.data || [];
  S.cons = cn.data || [];
  S.ms = m.data || [];
  S.ri = (r.data || []).map((x) => ({ ...x, riunione_attivita: (x.riunione_attivita || []).sort((p, q) => p.ordine - q.ordine) }));
}
async function loadScheda(code) {
  const [{ data }, sg, cs] = await Promise.all([
    sb.from('schede').select('*').eq('corso', code).maybeSingle(),
    sb.from('specialita_suggerite').select('specialita,ordine').eq('corso', code).order('ordine'),
    sb.from('corsi').select('specialita,principale_candidate').eq('codice', code).maybeSingle(),
  ]);
  S.scheda = data || { corso: code, dati: {}, stato: 'da_iniziare' };
  S.schedaCorso = code;
  /* la specialità principale arriva sempre dal database (corsi.specialita, prima voce): nessun ripiego sul nome del corso */
  S.sc = { corso: code, principale: cs.data?.specialita?.[0] || '', cand: cs.data?.principale_candidate || null, sugg: (sg.data || []).map((x) => x.specialita) };
  S.tutte = ruolo() === 'maestro' ? null : (await sb.from('schede').select('corso,dati')).data || [];
}
const myCourse = () => (ruolo() === 'maestro' ? S.profilo.corso : null);
const dlScheda = (code) => `<div><button class="btn" data-act="scaricascheda" data-c="${code}">${ruolo() === 'maestro' ? 'Scarica la tua scheda' : 'Scarica la scheda'}</button> <span class="note" style="margin-left:8px">${ruolo() === 'maestro' ? 'Un file Word con tutto quello che hai scritto, da condividere anche con chi non è nell\'app.' : 'Un file Word con quello che il Maestro ha scritto finora.'}</span></div>`;
/* scrive solo il Maestro del corso; responsabili e Settore guardano (stessa regola nel database) */
const canWrite = (code) => ruolo() === 'maestro' && !!code && S.profilo.corso === code;
function lockMain(main) {
  main.querySelectorAll('input,textarea').forEach((e) => { e.readOnly = true; });
  main.querySelectorAll('select').forEach((e) => { if (e.id !== 'cs' && e.id !== 'czsel' && e.id !== 'istsel') e.disabled = true; });
  main.querySelectorAll('button').forEach((b) => { if (!b.matches('[data-spk],[data-spk-close],[data-act="scaricascheda"],[data-act="riapri"]')) b.disabled = true; });
  if (!main.querySelector('.rolock') && !/Sola lettura/.test(main.textContent)) main.insertAdjacentHTML('afterbegin', '<p class="note rolock" style="margin:0 0 14px"><b>Sola lettura.</b> Puoi guardare, non modificare: lo scrive il Maestro del corso.</p>');
}

/* ---------- logica della scheda ---------- */
const len = (x) => (x || '').trim().length;
const princ = (c) => (c && ((S.sc && S.sc.corso === c.codice && S.sc.principale) || c.specialita?.[0])) || '';
const provaOk = (d) => [1, 2, 3].includes(Number(d.prova_n)) && len(d.prova) >= 15;
const lqOf = (d) => [0, 1, 2].map((i) => (Array.isArray(d?.domande_livello) ? d.domande_livello[i] : '') || '');
const lqOk = (d) => lqOf(d).every((x) => len(x) >= 8);
/* stessa specialità principale e stessa prova in due contesti diversi: la pattuglia le farebbe due volte (avviso ai Responsabili, non blocca) */
const collisioni = (c) => {
  if (ruolo() === 'maestro' || !S.tutte) return [];
  const n = Number(S.scheda?.dati?.prova_n); const sp = princ(c); if (!sp || !n) return [];
  return S.tutte.filter((x) => x.corso !== c.codice && Number(x.dati?.prova_n) === n).map((x) => S.arc.find((y) => y.codice === x.corso)).filter((y) => y && y.ambito !== c.ambito && y.specialita?.[0] === sp);
};
function crit(d) {
  const g = (n, ok, part) => [n, ok ? 2 : part ? 1 : 0];
  return [
    g('Titolo', len(d.titolo) >= 3, len(d.titolo) > 0),
    g('Cosa si fa', len(d.cosa) >= 60, len(d.cosa) > 0),
    g('Cosa si porta a casa', len(d.output) >= 30, len(d.output) > 0),
    g('Prova di PO', provaOk(d), false),
    g('Impegno fisico', !!d.fisico, false),
    g('Cosa vi serve per partire', len(d.capacita) >= 3, len(d.capacita) > 0),
    g('Etichette', (d.etichette || []).length >= 1, false),
    g('Tre domande del livello', lqOk(d), lqOf(d).some((x) => len(x) > 0)),
  ];
}
const consOf = (code, k) => S.cons.find((x) => x.corso === code && x.tipo === k);
const consDone = (code, k) => { const c = consOf(code, k); return !!c && c.stato !== 'revisione'; };
function calcPronti(d, mom, mat, q) {
  const pb = (q?.piano_b || []).some((r) => (r.a || '').trim());
  const sc = [];
  if (!mom.length) sc.push('i momenti'); if (!mat.length) sc.push('i materiali'); if (!pb) sc.push('il Piano B'); if (len(q?.sicurezza_rischi) < 10) sc.push('i rischi');
  const rqs = q?.requisiti || {}; if (len(rqs.scelta?.cosa) < 5 || (rqs.scelta?.esiti || []).filter((x) => len(x) >= 3).length < 2) sc.push('la scelta reale (con almeno 2 esiti)'); if (len(rqs.output_concreto) < 20) sc.push('l’output concreto (cosa resta in mano alla pattuglia)'); if (!rqs.livello) sc.push('quanto guida la pattuglia'); if ((rqs.modi || []).length < 2) sc.push('almeno 2 modi di partecipare');
  const senza = mat.filter((m) => len(m.nome) && !m.da_casa && (m.costo_unitario == null || m.costo_unitario === '')).length;
  const co = [...sc]; if (senza) co.push(senza === 1 ? 'il costo di 1 materiale' : `il costo di ${senza} materiali`); if (len(q?.benessere_note) < 10) co.push('il benessere'); { const at = rqs.att || {}; if (len(at.titolo) < 3 || len(at.obiettivi) < 10 || len(at.cosa) < 30 || (at.scaletta || []).filter((x) => len(x.cosa) >= 3 && Number(x.min) > 0).length < 3 || len(at.materiali) < 5 || len(at.utilita) < 10) co.push('la scheda attività per il Reparto (completa)'); }
  return { abstract: crit(d).filter((x) => x[1] === 0).map((x) => x[0].toLowerCase()), scheda: sc, completa: co };
}
function approdi(code) {
  const d = S.scheda?.dati || {}; const pr = S.pronti || {};
  return CONS.map(([k, t, scad]) => {
    if (k === 'squadra') return { k, t, scad, on: !!d.timbri?.squadra, auto: true, manca: [] };
    const c = consOf(code, k); let manca = [...(pr[k] || [])];
    if (k === 'completa' && !consDone(code, 'scheda')) manca.unshift('la Scheda di Corso consegnata');
    if (k === 'odp') { manca = []; if (consOf(code, 'completa')?.stato !== 'ok') manca.push('l’Ok dei Responsabili sulla scheda completa'); if (daysTo(ODP_DAL) > 0) manca.push('la data: si sblocca il 9 aprile 2027'); }
    if (k === 'congelato') { manca = []; if (!consDone(code, 'completa')) manca.push('la scheda completa'); if (!consDone(code, 'odp')) manca.push('la prova alle OdP'); }
    return { k, t, scad, c, on: consDone(code, k), rev: c?.stato === 'revisione', manca };
  });
}
async function derivaTimbri() {
  const code = myCourse(); if (!code) return;
  if (S.schedaCorso !== code) await loadScheda(code);
  const [a, m, mt, z, q, cn] = await Promise.all([sb.from('capi_corso').select('stato').eq('corso', code), sb.from('momenti').select('id').eq('corso', code), sb.from('materiali').select('id,nome,costo_unitario,da_casa').eq('corso', code), sb.from('corsi').select('capi_corso').eq('codice', code).single(), sb.from('corso_quadro').select('piano_b,sicurezza_rischi,benessere_note,requisiti').eq('corso', code).maybeSingle(), sb.from('consegne').select('*')]);
  if (a.error || m.error || mt.error || z.error || q.error) return;
  if (!cn.error) S.cons = cn.data || [];
  const tot = z.data?.capi_corso || 6;
  S.pronti = calcPronti(S.scheda.dati || {}, m.data || [], mt.data || [], q.data);
  const squadra = (a.data || []).filter((x) => x.stato === 'Ci sta').length >= tot;
  const cur = S.scheda.dati?.timbri || {};
  if (!!cur.squadra !== squadra) { await saveScheda({ timbri: { ...cur, squadra } }, true); }
  const arc = await sb.rpc('arcipelago'); S.arc = arc.data || S.arc;
}
async function schedaBox(code) {
  if (!canWrite(code)) return '';
  try { await derivaTimbri(); } catch (e) { /* si usa lo stato già in memoria */ }
  const ap = approdi(code); if (!ap.find((a) => a.k === 'abstract')?.on) return '';
  const x = ['scheda', 'completa', 'odp', 'congelato'].map((k) => ap.find((a) => a.k === k)).find((a) => a && !a.on);
  if (!x) { const cg = consOf(code, 'congelato'); const att = cg && cg.stato !== 'ok'; return `<section class="panel softmint" id="schedabox"><h2 class="h2" style="margin:0 0 6px">${att ? 'Corso congelato, in attesa di conferma' : 'Corso congelato e confermato'}</h2><p class="note" style="margin:0">${att ? 'Hai consegnato tutto. Il Responsabile di Contesto deve ancora confermare il congelamento: se serve ti scrive con una nota, la trovi qui.' : 'Hai consegnato tutto e il Responsabile ha confermato: il corso non cambia più.'}</p></section>`; }
  const T = {
    scheda: ['Consegna la Scheda di Corso', 'Quando premi il pulsante, il Responsabile di Contesto e i Responsabili AT ricevono una mail e leggono la scheda. Se serve ti chiedono una revisione, con una nota: la trovi qui. Il pulsante controlla che non manchi nulla.', 'Consegno la Scheda di Corso'],
    completa: ['Consegna la scheda completa', 'È la Scheda di Corso con in più i costi di tutti i materiali, il benessere e la scheda attività per il Reparto scritta per intero. Il Responsabile di Contesto la legge: Ok oppure una revisione, con una nota.', 'Consegno la scheda completa'],
    odp: ['Prova alle OdP', 'Si sblocca dal 9 aprile 2027 e solo dopo l’Ok dei Responsabili sulla scheda completa. Dopo aver provato il corso alle OdP (Occasioni di Primavera, 9–11 aprile), premi il pulsante: la prova è segnata come svolta. Non serve nessuna revisione, ma il Responsabile di Contesto riceve una mail.', 'Ho fatto la prova alle OdP'],
    congelato: ['Congela il corso', 'Quando hai sistemato quello che è emerso dalla prova, premi il pulsante: da quel momento il corso non cambia più. Il Responsabile di Contesto lo conferma.', 'Congelo il corso'],
  }[x.k];
  const quando = fmt(x.scad);
  const corpo = `${x.rev ? `<div class="panel" style="background:var(--amber);color:#0b1026;border:0;margin-bottom:12px"><b>Ti è stata chiesta una revisione.</b> ${esc(x.c?.nota || '')}<div style="font-size:13px;font-weight:600;margin-top:4px">Sistema quello che serve qui sopra, poi consegna di nuovo.</div></div>` : ''}
    <p class="note" style="margin:0 0 10px">${T[1]}</p>
    ${x.manca.length ? `<p class="note" style="margin:0 0 10px"><b>Ancora da completare:</b> ${esc(x.manca.join(', '))}.</p>` : '<p class="note" style="margin:0 0 10px"><b>Tutto a posto.</b> Puoi consegnare.</p>'}
    <div class="row" style="align-items:center;gap:14px"><button class="btn" data-act="consegno" data-t="${x.k}">${x.rev ? T[2].replace(/^(Consegno|Ho fatto|Congelo)/, 'Consegno di nuovo ·') : T[2]}</button><span class="note">Scadenza: ${quando}</span></div>`;
  return `<section class="panel softmint" id="schedabox"><h2 class="h2" style="margin-bottom:8px">${T[0]}</h2>${corpo}</section>`;
}
async function saveScheda(patch, immediate) {
  if (!canWrite(S.schedaCorso)) return;
  if (['approvata', 'consegnata_app', 'consegnata_retro'].includes(S.scheda.stato) && Object.keys(patch || {}).some((k) => k !== 'timbri')) return; /* approvato = congelato; consegnato = in lettura, non si modifica */
  const d = { ...(S.scheda.dati || {}), ...patch };
  S.scheda.dati = d;
  const hint = $('#save');
  if (hint) hint.textContent = 'Salvo…';
  const run = async () => {
    const t = { ...(d.timbri || {}) };
    d.timbri = t;
    const stato = S.scheda.stato === 'da_iniziare' ? 'in_corso' : S.scheda.stato;
    const { error } = await sb.from('schede').update({ dati: d, stato }).eq('corso', S.schedaCorso);
    if (error) { const h = $('#save'); if (h) h.textContent = 'Errore: ' + error.message; return; }
    S.scheda.stato = stato;
    const h = $('#save'); if (h) h.textContent = 'Salvata · ' + new Date().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
  };
  clearTimeout(saveTimer);
  if (immediate) await run(); else saveTimer = setTimeout(run, 700);
}

/* ---------- pezzi di interfaccia ---------- */
const DESC = {
  isola: "Il campo a colpo d'occhio: 24 corsi sull'isola. Passa sopra un'isola per sapere cos'è, cliccala per aprire l'abstract.",
  istanze: 'Quante istanze ha ogni corso e quanti ragazzi ci sono dentro. Dove sono troppe o troppo poche, si ricalibra: Capi Corso, budget e materiali seguono.',
  numeri: 'Quanti ragazzi arrivano, in quante pattuglie e per quante ore. Servono per progettare il corso su misura.',
  equipaggio: "Chi c'è a bordo: Responsabili e Maestri, con foto, presentazione e contatti. Cerca per nome, sezione o corso.",
  carta: "Come ti presenti agli altri: una foto e tre righe, che gli altri leggono nell'equipaggio.",
  ambiti: 'I tre contesti del campo, come funziona la giornata in ciascuno e chi li segue.',
  vademecum: 'Cosa fare e a chi chiedere, per situazione. Il dettaglio sta nelle pagine dell\'app.',
  spunti: 'Idee e provocazioni per progettare il corso. Prendi quello che ti serve.',
  po: 'Le specialità della Progressione Personale e le prove che i corsi possono agganciare.',
  scheda: "L'abstract del tuo corso nell'app: quello che i ragazzi leggeranno quando sceglieranno. Scrivi a sinistra, la carta si costruisce a destra. Quando i Responsabili lo approvano, l'abstract si congela e non si cambia più. Non aspettare la squadra completa: puoi cominciare anche con soli 2 Capi Corso.",
  corso: 'Qui progetti il corso: i momenti della giornata, il time table, le attività passo per passo, i materiali e il Piano B.',
  capi: 'La squadra dei Capi Corso: chi hai in mente, a che punto sei, con che competenze. Si parte anche con soli 2 Capi Corso: gli altri si aggiungono man mano, entro il 31 marzo.',
  budget: 'Quanto puoi spendere per il tuo corso. La spesa prevista si calcola da sola dai materiali che inserisci in «Il corso».',
  calendario: 'Le scadenze e le tappe del cammino fino al campo. I tempi dell\u2019abstract sono stretti: non serve aspettare la squadra completa, si comincia anche con soli 2 Capi Corso.',
  riunioni: 'Gli incontri online: cosa si fa in ciascuno.',
  domande: 'Quello che non puoi decidere da solo: scrivilo qui, avvisiamo il Responsabile di Contesto. Dopo 5 giorni lavorativi sale ai Responsabili AT.',
  cruscotto: "Come va l'arcipelago: schede, corsi presi, dove serve una mano.",
  persone: 'Chi ha un ruolo nell’app, e chi aspetta di essere ammesso.',
};
const DESC_R = {
  scheda: "L'abstract del corso scelto, come lo leggeranno i ragazzi. Scegli il corso dal menu qui sotto.",
  corso: 'Il corso scelto: momenti, time table, attività, materiali e Piano B. Scegli il corso dal menu qui sotto.',
  capi: 'La squadra dei Capi Corso del corso scelto.',
  budget: 'Il tetto del corso scelto e la spesa prevista, calcolata dai materiali del Maestro.',
  domande: 'Le domande dei Maestri: rispondi, oppure girale ai Responsabili AT.',
  cruscotto: 'Le consegne da leggere, i corsi uno per uno e dove serve una spinta.',
};
function header(route) {
  const p = S.profilo;
  const maestro = p.ruolo === 'maestro';
  const G = {
    isola: ["L'isola", [['isola', 'La mappa', "I 24 corsi sull'isola"], ...(maestro ? [['passaporto', 'Gli approdi', 'I tuoi 6 timbri']] : []), ['numeri', 'I numeri', 'Su chi stai programmando'], ['carta', "La mia carta d'imbarco", 'Come ti presenti agli altri']]],
    rotta: ['La rotta', [['ambiti', 'I contesti', 'Erranti, Avamposti, Crocevia'], ['vademecum', 'Il portolano', 'Le regole del gioco'], ['spunti', 'Gli spunti', 'Idee per progettare'], ['po', 'Le prove PO', 'Il legame con le specialità']]],
    cantiere: ['Il diario di bordo', [['scheda', "L'abstract", 'Quello che leggono i ragazzi'], ['corso', 'Il corso', 'Attività, time table, materiali'], ['capi', 'I Capi Corso', 'Chi ci sta e chi manca'], ['budget', 'Il budget', 'Tetto e spesa prevista'], ['domande', 'Le domande', 'Quello che non decidi da solo']]],
    tappe: ['Il punto carta', [['calendario', 'Il calendario', 'Le scadenze'], ['riunioni', 'Le riunioni', 'Cosa si fa in ciascuna']]],
  };
  /* i Responsabili non hanno un diario: leggono il lavoro dei Maestri, corso per corso */
  const corsi = (voci) => ['I corsi', voci.map((r) => ({ scheda: ['scheda', "L'abstract", 'Cosa leggeranno i ragazzi'], corso: ['corso', 'Il corso', 'Time table, attività, materiali'], capi: ['capi', 'I Capi Corso', 'Chi ci sta e chi manca'], budget: ['budget', 'Il budget', 'Tetto e spesa prevista'] })[r])];
  const rt = (voci) => ['La rotta', G.rotta[1].filter((x) => voci.includes(x[0]))];
  const eq = ['equipaggio', "L'equipaggio", 'Chi c\'è a bordo, con i contatti'];
  const groups = maestro ? [
    ['isola', ...G.isola], ['rotta', ...G.rotta], ['cantiere', ...G.cantiere], ['tappe', ...G.tappe], ['plancia', 'La plancia', [eq]],
  ] : p.ruolo === 'admin' ? [
    ['plancia', 'La plancia', [['cruscotto', 'Il cruscotto', "Come va l'arcipelago"], ['istanze', 'Istanze e iscritti', 'Quante istanze, dove servono'], ['domande', 'Le domande', 'Quelle salite fino a voi'], eq, ['persone', 'Le persone', 'Chi ha un ruolo']]],
    ['cantiere', ...corsi(['scheda', 'corso', 'capi', 'budget'])], ['isola', ...G.isola], ['rotta', ...G.rotta], ['tappe', ...G.tappe],
  ] : p.ruolo === 'ambito' ? [
    ['plancia', 'La plancia', [['cruscotto', 'Il tuo contesto', 'I corsi, le consegne da leggere'], ['istanze', 'Istanze e iscritti', 'Le istanze del tuo contesto'], ['domande', 'Le domande', 'Dei Maestri del tuo contesto'], eq]],
    ['cantiere', ...corsi(['scheda', 'corso', 'capi', 'budget'])], ['isola', ...G.isola], ['rotta', ...rt(['ambiti', 'vademecum', 'po'])], ['tappe', ...G.tappe],
  ] : [
    ['plancia', 'La plancia', [['cruscotto', 'Il cruscotto', "Come va l'arcipelago"], ['istanze', 'Istanze e iscritti', 'Quante istanze, dove servono'], eq, ['persone', 'Le persone', 'Chi ha un ruolo']]],
    ['cantiere', ...corsi(['scheda', 'corso', 'budget'])], ['isola', ...G.isola], ['rotta', ...rt(['ambiti', 'vademecum'])], ['tappe', ...G.tappe],
  ];
  const links = groups;
  let chip;
  if (maestro) {
    chip = `<div class="av">${esc(p.corso)}</div><div><div class="lv">MAESTRO ${esc(p.corso)}</div><button data-act="logout">Esci</button></div>`;
  } else {
    const ini = ((p.nome || '?')[0] + ((p.cognome || '?')[0])).toUpperCase();
    chip = `<div class="av" style="background:var(--amber)">${esc(ini)}</div><div><div class="lv">${esc(RUOLO_BREVE(p))}</div><button data-act="logout">Esci</button></div>`;
  }
  return `<header class="top"><a class="brand" href="#/isola"><img src="${LOGO}" alt="Logo CN27 CNGEI"><div><b>AVVENTURE TECNICHE</b><span>Campo Nazionale 2027 · tavolo dei Maestri</span></div></a>
  <nav class="nav">${groups.map(([k, l, items]) => `<div class="ng${items.some((it) => it[0] === route) ? ' on' : ''}"><button type="button" class="ngb" aria-expanded="false">${l} <i>▾</i></button><div class="ngm">${items.map(([r, t, d]) => `<a href="#/${r}" class="${route === r ? 'on' : ''}"><b>${t}</b><small>${d}</small></a>`).join('')}</div></div>`).join('')}</nav><div class="chip">${chip}</div></header>`;
}

function mapSvg() {
  const grat = [100, 200, 300, 400, 500, 600, 700].map((x) => `<path d="M${x} 6V514"/>`).join('') + [100, 200, 300, 400].map((y) => `<path d="M6 ${y}H794"/>`).join('');
  const xl = [[100, '12°20′E'], [200, '12°30′'], [300, '12°40′'], [400, '12°50′'], [500, '13°00′'], [600, '13°10′'], [700, '13°20′']].map(([x, l]) => `<text x="${x + 4}" y="22">${l}</text>`).join('');
  const yl = [[100, '43°50′N'], [200, '43°40′'], [300, '43°30′'], [400, '43°20′']].map(([y, l]) => `<text x="12" y="${y - 4}">${l}</text>`).join('');
  const rh = Array.from({ length: 16 }, (_, k) => `<path d="M0 0V-760" transform="rotate(${k * 22.5})"/>`).join('');
  const snd = [[410, 250, 18], [400, 330, 24], [405, 430, 31], [360, 70, 12], [450, 36, 9], [740, 230, 27], [770, 320, 33], [300, 490, 22], [200, 470, 15], [760, 120, 14], [150, 95, 11], [430, 480, 28]].map(([x, y, n]) => `<text x="${x}" y="${y}">${n}</text>`).join('');
  const isl = ISLE.map((i) => {
    const cont = [.8, .6, .4, .22].map((k) => `<path d="${i.blob}" transform="scale(${k})"/>`).join('');
    return `<g transform="translate(${i.cx} ${i.cy})"><path d="${i.blob}" transform="scale(1.2)" fill="#143a6a" opacity=".6"/><path d="${i.blob}" transform="scale(1.1)" fill="#1a4a85" opacity=".7" stroke="#2e6bb5" stroke-dasharray="2 5"/><path d="${i.blob}" fill="${i.fill}" stroke="${i.col}" stroke-width="2.4"/><g stroke="${i.col}" stroke-width="1.1" opacity=".5">${cont}</g></g>`;
  }).join('');
  return `<svg aria-hidden="true" viewBox="0 0 800 520" fill="none" font-family="Manrope,sans-serif"><g stroke="#1e4178" stroke-width="1" opacity=".75">${grat}</g><rect x="6" y="6" width="788" height="508" rx="14" stroke="#3a64a8" stroke-width="2"/><g fill="#6f95d6" font-size="10" font-weight="700">${xl}${yl}</g><g transform="translate(95 455)" stroke="#6ea8ff" stroke-width="1" opacity=".2">${rh}</g><path d="M60 70C200 40 330 130 410 205S650 285 745 282" stroke="#ffc233" stroke-width="2" stroke-dasharray="3 8" opacity=".6"/>${isl}<g fill="#5f86c4" font-size="10" font-weight="700">${snd}</g><g transform="translate(95 455)" stroke="#6ea8ff" fill="none"><circle r="42" stroke-width="1.5"/><circle r="31" stroke-width="1" stroke-dasharray="2 4"/><polygon points="0,-48 8,-8 48,0 8,8 0,48 -8,8 -48,0 -8,-8" fill="#6ea8ff" fill-opacity=".35" stroke-width="1"/><text y="-54" x="-4" fill="#ffc233" stroke="none" font-size="12" font-weight="800">N</text></g><g transform="translate(610 496)" stroke="#6f95d6" stroke-width="1.5"><path d="M0 0H120M0 -4V4M60 -4V4M120 -4V4"/><text x="0" y="-9" fill="#6f95d6" stroke="none" font-size="10" font-weight="700">0 · 5 · 10 miglia</text></g></svg>`;
}

function pinsHtml() {
  const mine = myCourse();
  return ISLE.map((i) => i.off.map((o, n) => {
    const code = i.pre + (n + 1);
    const c = S.arc.find((x) => x.codice === code) || { stato: 'vuoto', nome: code };
    let st = c.stato === 'fatto' ? `background:${i.col};color:#0b1026;border:0;box-shadow:0 0 18px ${i.col}99`
      : c.stato === 'corso' ? `background:#0b1a3a;color:${i.col};border:3px solid ${i.col}`
        : `background:${i.col}24;color:${i.col};border:2px dashed ${i.col}`;
    return `<button class="pin${code === mine ? ' me' : ''}${code === S.sel ? ' sel' : ''}" data-act="pin" data-code="${code}" data-tip="${esc(code + ' · ' + c.nome + ' · ' + (AMB[c.ambito]?.ctx || ''))}" style="left:${(i.cx + o[0]) / 8}%;top:${(i.cy + o[1]) / 5.2}%;${st}" aria-label="${esc(code + ' ' + c.nome + ' · ' + STATO[c.stato])}">${n + 1}</button>`;
  }).join('')).join('');
}

function detailPanel() {
  const c = S.arc.find((x) => x.codice === S.sel);
  if (!c) return '';
  const a = AMB[c.ambito];
  const note = c.codice === myCourse() ? "È il tuo corso. Il prossimo passo è completare l'abstract del corso."
    : c.stato === 'fatto' ? 'Abstract consegnato: clicca l\'isola per leggerla come esempio.'
      : c.stato === 'corso' ? 'Il Maestro ci sta lavorando. Clicca l\'isola per leggerla.'
        : c.preso ? 'Il Maestro è entrato, ma non ha ancora iniziato a scrivere.' : 'Nessun Maestro ha ancora preso questo corso.';
  return `<div class="panel" style="display:flex;flex-direction:column;gap:14px"><div class="kicker" style="color:var(--muted)">Approdo selezionato</div>
  <div style="display:flex;align-items:center;gap:14px"><span class="display" style="width:68px;height:68px;border-radius:20px;background:${a.col};color:#0b1026;display:flex;align-items:center;justify-content:center;font-size:20px">${c.codice}</span>
  <div style="display:flex;flex-direction:column;gap:3px"><span class="display" style="font-size:19px;line-height:1.15">${esc(c.nome)}</span><span class="muted" style="font-size:12px;font-weight:700">${c.ambito}</span><span style="font-size:13px;font-weight:700;color:${a.col}">${STATO[c.stato]}</span></div></div>
  <div class="bar" style="height:10px"><i style="width:${c.timbri / 6 * 100}%;background:${a.col}"></i></div><span class="note">${c.timbri} timbri su 6. ${note}</span></div>`;
}

/* ---------- viste ---------- */
function pwField(id, label, autocomplete) {
  return `<div class="fld"><label for="${id}">${label} <small>· almeno 8 caratteri</small></label><div class="pwbox"><input id="${id}" type="password" minlength="8" autocomplete="${autocomplete}" required><button type="button" class="eye" data-act="pweye" data-for="${id}" aria-label="Mostra la password" aria-pressed="false" title="Mostra / nascondi">${EYE}</button></div></div>`;
}
const EYE = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const EYE_OFF = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.9 17.9A10.9 10.9 0 0 1 12 19c-6.4 0-10-7-10-7a18.7 18.7 0 0 1 4.1-5.1M9.9 5.2A10 10 0 0 1 12 5c6.4 0 10 7 10 7a18.6 18.6 0 0 1-2.2 3.2M1 1l22 22"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
const MAILHELP = 'La mail arriva da <b>noreply@at27.it</b> e può metterci un paio di minuti. Cercala anche in <b>Spam, Posta indesiderata, Promozioni</b>.';
const mailBox = (t, d, resend) => `<div class="mailnote" role="status"><span class="mi" aria-hidden="true">✉</span><div><b>${t}</b><span>${d}</span>${resend ? `<span class="mailhelp">${MAILHELP}</span><button type="button" class="mailresend" data-act="resendmail" data-kind="${resend.kind}" data-email="${resend.email.replace(/"/g, '&quot;')}">Non è arrivata? Rimanda la mail</button>` : ''}</div></div>`;
function viewAuth() {
  const login = S.auth === 'login';
  return `<div class="authwrap"><form class="auth" id="authform"><img src="${LOGO}" alt="Logo CN27 CNGEI · Coraggiosamente">
  <div><div class="kicker">Campo Nazionale 2027</div><h1 class="display" style="font-size:30px;margin-top:8px">Benvenuto sull'<span class="amber">isola delle tecniche</span></h1></div>
  <div class="tabs"><button type="button" data-act="authtab" data-m="login" class="${login ? 'on' : ''}">Entra</button><button type="button" data-act="authtab" data-m="signup" class="${login ? '' : 'on'}">Mi registro</button></div>
  <div class="fld"><label for="em">Email${login ? '' : ' <small>· obbligatoria</small>'}</label><input id="em" type="email" autocomplete="email" required></div>
  ${pwField('pw', 'Password', login ? 'current-password' : 'new-password')}
  <div class="err" id="err"></div>
  <button class="btn" type="submit">${login ? 'Entra' : 'Crea il mio accesso'}</button>
  ${login ? '<button type="button" class="btn alt sm" data-act="forgot" style="align-self:flex-start">Password dimenticata?</button>' : ''}
  <span class="note">${login ? 'Prima volta qui? Vai su «Mi registro».' : 'Dopo la registrazione scegli il tuo corso e sei dentro.'}</span></form></div>`;
}

function viewRecovery() {
  return `<div class="authwrap"><form class="auth" id="recform"><img src="${LOGO}" alt="Logo CN27 CNGEI"><div><div class="kicker">Nuova password</div><h1 class="display" style="font-size:28px;margin-top:8px">Scegline una <span class="amber">nuova</span></h1></div>
  ${pwField('pw1', 'Nuova password', 'new-password')}
  <div class="err" id="err"></div><button class="btn" type="submit">Salva e entra</button></form></div>`;
}

function viewOnboarding() {
  const o = S.ob; const p = S.profilo || {};
  if (o.mode === 'attesa') {
    return `<div class="authwrap"><div class="auth"><img src="${LOGO}" alt="Logo CN27"><h1 class="display" style="font-size:28px">Richiesta <span class="amber">inviata</span></h1>
    <p class="note" style="font-size:15px">Luca ti assegna il ruolo e al prossimo accesso trovi tutto. Nel frattempo puoi chiudere la pagina.</p><button class="btn alt" data-act="logout">Esci</button></div></div>`;
  }
  if (o.mode === 'dati') {
    return `<div class="authwrap"><form class="auth" id="obform"><img src="${LOGO}" alt="Logo CN27 CNGEI"><div><div class="kicker">Benvenuto a bordo</div><h1 class="display" style="font-size:28px;margin-top:8px">Come ti <span class="amber">chiami?</span></h1></div>
    <div class="row" style="gap:12px"><div class="fld grow"><label for="nome">Nome</label><input id="nome" required></div><div class="fld grow"><label for="cognome">Cognome</label><input id="cognome" required></div></div>
    <div class="fld"><label for="sezione">Sezione di provenienza</label><input id="sezione" required></div>
    <div class="fld"><label for="tel">Telefono <small>· obbligatorio</small></label><input id="tel" type="tel" inputmode="tel" autocomplete="tel" minlength="6" required></div>
    <div class="err" id="err"></div><button class="btn" type="submit">Entra</button><button type="button" class="btn alt sm" data-act="logout" style="align-self:flex-start">Esci</button></form></div>`;
  }
  const grid = o.liberi.map((c) => {
    const a = AMB[c.ambito]; const on = o.pick === c.codice;
    const st = c.preso ? '' : on ? `background:${a.col};color:#0b1026;border:1px solid ${a.col};box-shadow:0 0 22px ${a.col}66` : `border:1px solid ${a.col}`;
    return `<button type="button" class="cbtn" data-act="pickcorso" data-code="${c.codice}" ${c.preso ? 'disabled' : ''} style="${st}"><small><span>${c.codice} · ${c.ambito.toUpperCase()}</span><span>${c.preso ? 'PRESO' : on ? 'TUO' : 'LIBERO'}</span></small><b>${esc(c.nome)}</b></button>`;
  }).join('');
  return `<div class="authwrap"><form class="auth" id="obform" style="max-width:560px"><img src="${LOGO}" alt="Logo CN27 CNGEI">
  <div><div class="kicker">Ultimo passo</div><h1 class="display" style="font-size:28px;margin-top:8px">Chi sei e <span class="amber">dove sbarchi</span></h1></div>
  <div class="row" style="gap:12px"><div class="fld grow"><label for="nome">Nome</label><input id="nome" value="${esc(p.nome)}" required></div><div class="fld grow"><label for="cognome">Cognome</label><input id="cognome" value="${esc(p.cognome)}" required></div></div>
  <div class="fld"><label for="sezione">Sezione di provenienza</label><input id="sezione" value="${esc(p.sezione)}" required></div>
  <div class="fld"><label for="tel">Telefono <small>· obbligatorio</small></label><input id="tel" type="tel" inputmode="tel" autocomplete="tel" minlength="6" value="${esc(p.telefono)}" required></div>
  <div class="tabs"><button type="button" data-act="obmode" data-m="scelta" class="${o.mode === 'scelta' ? 'on' : ''}">Sono un Maestro</button><button type="button" data-act="obmode" data-m="gdl" class="${o.mode === 'gdl' ? 'on' : ''}">Sono un Responsabile</button></div>
  ${o.mode === 'scelta' ? `<div><div class="kicker" style="color:var(--muted);margin-bottom:8px">Il tuo corso</div><div class="cgrid">${grid || '<span class="note">Carico i corsi…</span>'}</div></div>` : '<p class="note">Responsabili di Settore, di AT e di Contesto: entrate con la vostra email CNGEI e il ruolo è già pronto. Se non lo vedete, scrivete a Luca.</p>'}
  <div class="err" id="err"></div>
  <button class="btn" type="submit" ${o.mode === 'scelta' && !o.pick ? 'disabled' : ''}>${o.mode === 'scelta' ? (o.pick ? 'Prendo ' + o.pick + ' · ' + esc(o.liberi.find((c) => c.codice === o.pick)?.nome || '') : 'Scegli un corso libero') : 'Invia la richiesta'}</button>
  <span class="note">Se scegli il corso sbagliato, Luca lo libera in un attimo.</span><button type="button" class="btn alt sm" data-act="logout" style="align-self:flex-start">Esci</button></form></div>`;
}

function viewIsola(part) {
  const p = S.profilo; const mine = myCourse();
  const prox = S.ms.filter((m) => m.tipo === 'scadenza' && daysTo(m.data) >= 0)[0];
  const sc = S.ms.filter((m) => daysTo(m.data_fine || m.data) >= 0).slice(0, 5);
  const d = S.scheda?.dati || {};
  const n = mine ? (S.arc.find((x) => x.codice === mine)?.timbri || 0) : 0;
  const fatte = S.arc.filter((c) => c.stato === 'fatto').length;
  const c0 = mine ? S.arc.find((x) => x.codice === mine) : null;
  const hero2 = mine
    ? `<div class="stat panel" style="padding:18px 22px;border-radius:22px"><b class="mint">${n}<span style="font-size:24px;color:var(--muted)">/6</span></b><span>approdi timbrati</span><small class="muted">${n >= 6 ? 'tutti accesi' : 'ne mancano ' + (6 - n)}</small></div>`
    : `<div class="stat panel" style="padding:18px 22px;border-radius:22px"><b class="mint">${fatte}<span style="font-size:24px;color:var(--muted)">/24</span></b><span>abstract consegnati</span><small class="muted">${S.arc.filter((c) => c.preso).length} corsi già presi</small></div>`;
  const ap = mine ? approdi(mine) : [];
  const nextC = ap.find((x) => !x.on);
  const stampsHtml = mine ? `<section class="panel" style="display:flex;flex-direction:column;gap:20px"><div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:10px"><h2 class="h2">Gli approdi di ${mine} · ${esc(c0?.nome || '')}</h2><span class="muted" style="font-size:13px;font-weight:700">${n} timbri su 6 · livello ${LEVELS[levelOf(n)]}</span></div>
    <div class="stamps cons">${ap.map((x, i) => { const stl = x.on ? 'background:var(--mint);color:#0b1026;border:0;box-shadow:0 0 22px #3de0b555' : x.rev ? 'background:transparent;color:var(--amber);border:2px solid var(--amber)' : 'background:transparent;color:#7f88bf;border:2px dashed #4a5599'; const gg = daysTo(x.scad); const quando = fmt(x.scad) + (!x.on && gg >= 0 ? ` · fra ${gg} gg` : !x.on ? ' · scaduta' : ''); const stato = x.on ? (x.auto ? 'completa' : x.k === 'odp' ? 'fatta' : x.c?.stato === 'ok' ? (x.k === 'abstract' ? 'approvato, congelato' : 'letta: Ok') : 'consegnata, in lettura') : x.rev ? 'da rivedere' : x.auto ? 'quando i Capi Corso sono «Ci sta»' : ''; const nota = x.rev && x.c?.nota ? `<small style="color:var(--amber)">${esc(x.c.nota)}</small>` : ''; const manca = !x.on && !x.auto && x.manca.length ? `<small>Manca: ${esc(x.manca.slice(0, 3).join(', '))}</small>` : ''; const btn = !x.on && !x.auto && canWrite(mine) && !x.manca.length ? `<button class="btn sm" data-act="consegno" data-t="${x.k}">${x.rev ? 'Consegno di nuovo' : 'Consegno'}</button>` : ''; return `<div class="stamp"><i style="${stl};transform:rotate(${x.on ? (i % 2 ? 6 : -8) : 0}deg)">${x.on ? '✓' : i + 1}</i><b>${x.t}</b><small>${quando}</small>${stato ? `<small>${stato}</small>` : ''}${nota}${manca}${btn}</div>`; }).join('')}</div></section>` : '';
  const todo = [['Scrivi «Cosa si fa» in due frasi', 'f-cosa', len(d.cosa) >= 60], ['Scrivi cosa si porta a casa', 'f-output', len(d.output) >= 30], ['Scegli la prova di PO', 'f-prova', provaOk(d)], ['Scrivi cosa vi serve per partire', 'f-capacita', len(d.capacita) >= 3], ['Scegli le etichette', 'etichette', (d.etichette || []).length > 0], ['Scrivi le tre domande del livello', 'f-lq0', lqOk(d)]];
  const open = todo.filter((t) => !t[2]).slice(0, 3);
  const quests = mine ? `<section class="panel softmint"><div class="kicker" style="color:var(--mint)">Prossimi passi</div>${nextC ? `<p style="margin:0 0 8px;font-weight:800">Prossima consegna: ${esc(nextC.t)}, ${fmt(nextC.scad)}${daysTo(nextC.scad) >= 0 ? ` (fra ${daysTo(nextC.scad)} giorni)` : ' (scaduta)'}. <a href="#/passaporto" style="color:var(--mint)">Gli approdi →</a></p>` : ''}<ul>${open.length ? open.map((t) => `<li><a href="#/scheda" data-act="gof" data-f="${t[1]}" style="color:var(--mint);font-weight:700">${t[0]} →</a></li>`).join('') : '<li>L\'abstract è completo.</li>'}</ul></section>` : '';
  if (part === 'passaporto') {
    return mine ? `<section class="hero"><div style="display:flex;flex-direction:column;gap:12px;max-width:660px"><span class="kicker">${mine} · ${esc(c0?.nome || '')}</span>
      <h1 class="display h1">I tuoi<br><span class="amber">approdi</span></h1><span class="note" style="font-size:16px;max-width:560px">Sono 6 timbri, uno per consegna. Quando il pezzo è pronto premi «Consegno»: il timbro si accende e il tuo Responsabile di Contesto riceve una mail.</span></div><div class="row" style="gap:14px">${hero2}</div></section>${stampsHtml}${quests}`
      : '<section class="panel"><p class="note" style="margin:0">Ogni Maestro ha i suoi approdi, uno per corso. Tu i corsi li guardi dalla mappa.</p></section>';
  }
  return `<section class="hero"><div style="display:flex;flex-direction:column;gap:12px;max-width:660px"><span class="kicker">${mine ? `${p.ambito || c0?.ambito} · ${mine} ${esc(c0?.nome || '')}` : 'Il mare visto dalla torre'}</span>
    <h1 class="display h1">L'isola delle<br><span class="amber">tecniche</span></h1><span class="note" style="font-size:16px;max-width:520px">Ventiquattro approdi, un solo mare.</span></div>
    <div class="row" style="gap:14px">${mine ? '' : hero2}</div></section>
  <section class="row" style="align-items:stretch"><div class="panel grow" style="flex:3 1 620px;padding:16px;background:#0f1733;display:flex;flex-direction:column;gap:10px"><div class="mapbox">${mapSvg()}<span class="maptag" style="left:3%;top:10%">LA PARTENZA</span><span class="maptag" style="right:3%;top:49%">IL RITORNO</span>${ISLE.map((i) => `<span class="zone" style="left:${i.zx}%;top:${i.zy}%;color:${i.col}">${i.nome}</span>`).join('')}${pinsHtml()}</div>
    <div class="legend"><span><i style="background:#eef0ff"></i>consegnata</span><span><i style="border:3px solid #eef0ff"></i>in progettazione</span><span><i style="border:2px dashed #7f88bf"></i>non iniziata</span></div></div>
    <aside class="grow" style="flex:1 1 300px;display:flex;flex-direction:column;gap:18px">${detailPanel()}<div class="kicker" style="color:var(--mint)">Punto carta · le prossime tappe</div><section class="scad">${sc.map((m, i) => { const g = daysTo(m.data); return `<div class="${i === 0 ? 'first' : ''}"><small>${fmtRange(m.data, m.data_fine).toUpperCase()}${m.confermata === false ? ' · DA CONFERMARE' : ''}</small><b>${esc(m.titolo)}</b><em>${g <= 0 ? 'in corso' : 'tra ' + g + ' giorni'}</em></div>`; }).join('')}</section></aside></section>`;
}

const poListOf = (d) => (Array.isArray(d?.po_list) ? d.po_list : len(d?.prova) ? [{ spec: d.po_spec || '', n: d.po_n || 4, testo: d.prova, nota: d.prova_note || '' }] : []).slice(0, 1);
const poPatch = (list) => ({ po_list: list, prova: list[0]?.testo || '', prova_note: list[0]?.nota || '', po_spec: list[0]?.spec || '', po_n: list[0]?.n || null });
function poField(c, d) {
  const sp = princ(c);
  const pr = sp ? PO.proveFor(sp) : [];
  const cur = Number(d.prova_n);
  const nota = poListOf(d)[0]?.nota || '';
  const opts = pr.map((x) => `<button type="button" class="poopt ${cur === x.n ? 'on' : ''}" data-act="provasel" data-n="${x.n}" aria-pressed="${cur === x.n}"><b>Prova ${x.n}</b><span>${esc(x.testo)}</span></button>`).join('');
  const vecchia = !cur && len(d.prova) > 0 ? `<p class="note" style="color:var(--amber)"><b>Avevi scritto una prova a mano.</b> Ora la prova si sceglie tra le tre di ${esc(sp)}: scegline una.</p>` : '';
  const corpo = !sp ? '<p class="note">Prima serve la specialità principale del corso.</p>'
    : !pr.length ? '<p class="note">Le prove di questa specialità non sono ancora caricate: scrivilo al tuo Responsabile di Contesto.</p>'
    : `<div class="poopts" id="f-prova" tabindex="-1">${opts}</div>${cur >= 1 && cur <= 3 ? `<input data-poi="0" data-pof="nota" maxlength="140" value="${esc(nota)}" placeholder="Come la copre il tuo corso (facoltativo, una riga)">` : ''}<a href="#/po" class="note" data-act="vaipo" data-v="${esc(sp)}">Leggi tutta la specialità: Sapere, Saper fare, Saper essere →</a>`;
  return `<div class="fld"><label>4 · Prova di PO <small>· una delle tre prove della specialità principale${sp ? ': ' + esc(sp) : ''}. Al rientro il Capo Reparto riconosce la prova svolta.</small> ${SP.mini('po')}</label>${vecchia}${corpo}</div>`;
}
const specNome = (c) => princ(c);
/* principale: in chiaro, sola lettura (la decidono i Responsabili); eccezione: corsi marcati «da confermare», scelta una tantum del Maestro */
function princBlock(c) {
  const sp = princ(c); const mio = canWrite(c.codice); const cand = S.sc?.cand;
  const col = collisioni(c);
  const head = !sp
    ? `<div class="speclock warn"><b>Manca la specialità principale.</b> ${mio ? 'Scrivilo al tuo Responsabile di Contesto: la imposta lui.' : 'Va impostata nel database (corso_imposta_principale).'}</div>`
    : `<div class="speclock">${esc(sp)} <i class="pr">Principale</i></div>`;
  let extra = '';
  if (sp && cand && cand.length) {
    if (mio) {
      const pick = S.candPick || sp;
      extra = `<div class="poadd"><b>Questa principale è da confermare con te</b><span class="note">Scegli la specialità che rappresenta meglio il tuo corso. Lo fai una volta sola: dopo la conferma non si cambia più. Se cambi, la prova di PO va riscelta.</span><div class="row" style="gap:8px;flex-wrap:wrap">${cand.map((n) => `<button type="button" class="pillbtn small ${n === pick ? 'on' : ''}" data-act="candpick" data-v="${esc(n)}" aria-pressed="${n === pick}">${esc(n)}</button>`).join('')}</div><button type="button" class="btn sm" data-act="candok" style="align-self:flex-start">Confermo «${esc(pick)}»</button></div>`;
    } else extra = `<span class="note">Da confermare con il Maestro: ${cand.map(esc).join(', ')}.</span>`;
  } else if (sp && mio) {
    extra = S.nmOpen
      ? `<div class="poadd"><b>Non mi riconosco in «${esc(sp)}»</b><span class="note">Scrivi cosa fa davvero il tuo corso e quale specialità ti sembra più giusta. La principale la decidono i Responsabili: la tua domanda arriva a loro, la trovi in «Le domande».</span><textarea id="nm-motivo" rows="3" maxlength="1000"></textarea><div class="row" style="gap:10px"><button type="button" class="btn sm" data-act="nminvia">Invia la domanda</button><button type="button" class="pillbtn" data-act="nmchiudi">Annulla</button></div></div>`
      : '<button type="button" class="pillbtn" style="align-self:flex-start" data-act="nmapri">Non mi riconosco in questa specialità</button>';
  }
  const avv = col.length ? `<p class="note" style="color:var(--amber)"><b>Attenzione, stessa prova in due contesti:</b> ${esc(princ(c))} · prova ${esc(S.scheda.dati.prova_n)} è scelta anche da ${col.map((y) => esc(y.codice + ' ' + y.nome)).join(', ')}. Una pattuglia farebbe due volte la stessa prova.</p>` : '';
  return `<div class="fld"><label>Specialità principale <small>· la decide il catalogo, non si scrive</small></label>${head}${extra}${avv}</div>`;
}
function secBlock(c, d, chips) {
  const sp = princ(c); const lista = (S.sc?.sugg || []).filter((x) => x !== sp);
  if (!lista.length) return '';
  const cur = (d.specialita_collegate || []).filter((x) => lista.includes(x));
  return `<div class="fld"><label>Specialità secondarie <small>· da 0 a 2 · la prima conta di più</small></label><div class="row" style="gap:8px;flex-wrap:wrap" id="secondarie">${chips(lista, cur, 'secondaria', 'small')}</div>${FH("Sono le altre specialità di PO che il tuo corso tocca davvero, oltre alla principale. Nel catalogo servono a collegare il tuo corso agli altri: scegline solo se sono vere, metti prima quella che pesa di più. Puoi anche non sceglierne nessuna.")}</div>`;
}
const LQP = ['La più facile. Es. Avete già pagaiato su una canoa o un kayak?', 'Un po\' più difficile, a cui si risponde sì o no', 'La più difficile, diversa dalle altre due'];
function lqField(d) {
  const lq = lqOf(d);
  return `<div class="fld" id="f-lq"><label>8 · Le tre domande del livello <small>· sì o no, per capire a che punto è la pattuglia</small></label>${[0, 1, 2].map((i) => `<input id="f-lq${i}" data-lq="${i}" maxlength="220" value="${esc(lq[i])}" placeholder="${esc(LQP[i])}" aria-label="Domanda del livello ${i + 1}">`).join('')}${FH("Servono ai Capi Reparto per capire con che livello arriva la pattuglia e per formare gruppi che si abbinano bene. Scrivi tre domande concrete su cose che si possono verificare, tutte specifiche del tuo corso, a cui si risponde sì o no. Una sola cosa per domanda (niente «e... e...»), con parole da ragazzo di 12-16 anni. Mettile in scala, dalla più facile alla più difficile: la pattuglia si ferma al primo «no» e i «sì» successivi non contano. «Sì» vale solo se è vero per la maggior parte della pattuglia. Con 0 o 1 «sì» la pattuglia è a «È la prima volta», con 2 a «Ce la caviamo», con 3 a «Siamo già bravi». Niente domande vaghe sull'atteggiamento. Per dire «senza un adulto» puoi variare: in autonomia, senza supervisione, senza supporto, senza accompagnamento.", "per Canoa: «Avete già pagaiato su una canoa o un kayak, almeno una volta?», «Sapete andare dritti in canoa in due, senza ribaltarvi?», «Se la canoa si rovescia, sapete come mettervi in salvo?». Per Fuochismo (Erranti): «Sapete accendere un fuoco in sicurezza con fiammiferi e legna asciutta?», «Sapete costruire almeno due tipi di fuoco diversi, per esempio a capanna e a catasta?», «Sapete accendere un fuoco anche con il vento o con la legna umida?». Da evitare: «Sapete lavorare in gruppo?» e le domande doppie come «Sapete accendere un fuoco e spegnerlo del tutto?»")}</div>`;
}
const FH = (testo, esempio) => `<details class="fh"><summary>Come si scrive</summary><div>${testo}${esempio ? ` <em>Esempio: ${esempio}</em>` : ''}</div></details>`;

function viewScheda() {
  const gdl = isGdl();
  const scope = S.arc.filter((c) => (ruolo() === 'ambito' ? c.ambito === S.profilo.ambito : true));
  const code = S.schedaCorso;
  const c = S.arc.find((x) => x.codice === code);
  if (!c) return '<p class="note">Nessun corso da mostrare.</p>';
  const a = AMB[c.ambito]; const d = S.scheda.dati || {};
  const sel = gdl ? `<div class="fld" style="max-width:360px"><label for="cs">Corso</label><select id="cs">${scope.map((x) => `<option value="${x.codice}" ${x.codice === code ? 'selected' : ''}>${x.codice} · ${esc(x.nome)}</option>`).join('')}</select></div>` : '';
  const chips = (arr, cur, act, cls) => arr.map((n) => `<button type="button" class="pillbtn ${cls} ${cur.includes(n) ? 'on' : ''}" data-act="${act}" data-v="${esc(n)}" aria-pressed="${cur.includes(n)}">${esc(n)}</button>`).join('');
  const CONG_HTML = `<div class="panel" style="background:var(--mint);color:#0b1026;border:0"><b>Abstract approvato e congelato.</b> È nel catalogo così com'è e non si cambia più.<div style="font-size:13px;font-weight:600;margin-top:4px">Se serve davvero una correzione, scrivi ai Responsabili AT.</div></div>`;
  const LETT_HTML = `<div class="panel" style="background:var(--amber);color:#0b1026;border:0"><b>Abstract consegnato, in lettura.</b> I Responsabili lo stanno leggendo: finché non rispondono non si modifica.<div style="font-size:13px;font-weight:600;margin-top:4px">Se chiedono una revisione, torna modificabile; se danno l'Ok, si congela.</div></div>`;
  const revA = consOf(code, 'abstract')?.stato === 'revisione' ? consOf(code, 'abstract') : null;
  const revHtml = revA ? `<div class="panel" style="background:var(--amber);color:#0b1026;border:0"><b>Ti è stata chiesta una revisione.</b> ${esc(revA.nota || '')}<div style="font-size:13px;font-weight:600;margin-top:4px">Sistemala e consegna di nuovo.</div></div>` : '';
  return `${sel}<div>${dlScheda(code)}${S.scheda.stato === 'approvata' ? CONG_HTML : S.scheda.stato === 'consegnata_app' || S.scheda.stato === 'consegnata_retro' ? LETT_HTML : ''}${revHtml}<section class="row" style="align-items:flex-start;gap:24px"><div class="grow form" style="flex:1 1 560px">
  <div class="panel" style="display:flex;flex-direction:column;gap:12px"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px"><span class="muted" style="font-size:13px;font-weight:800">Avanzamento abstract</span><span class="display amber" style="font-size:34px" id="pct"></span></div><div class="bar" style="height:12px"><i id="pbar" style="width:0"></i></div><span class="note" id="msg"></span><div class="checks" id="checks"></div></div>
  ${SP.bar(['protagonismo', 'brave', 'ruoli', 'po', 'restituzione'], { titolo: 'Prima di scrivere: i requisiti', nota: 'Tocca per leggere la regola in due minuti.' })}
  <div class="panel form">
  ${princBlock(c)}${secBlock(c, d, chips)}
  <div class="fld"><label for="f-titolo">1 · Titolo del corso</label><input id="f-titolo" data-f="titolo" value="${esc(d.titolo ?? '')}" placeholder="${esc(c.nome)} · scrivi il tuo titolo">${FH("Il nome con cui la pattuglia sceglie il corso: breve, senza gergo tecnico. Qui il corso si vende: fallo suonare come una sfida, con un richiamo al coraggio che incuriosisca e faccia venire voglia di dire «io ci sto».", "«Il coraggio di accendere il fuoco» al posto di «Corso di fuochismo».")}</div>
  <div class="fld"><label for="f-cosa">2 · Cosa si fa <small>· 2-3 frasi che fanno venire voglia</small></label><textarea id="f-cosa" rows="3" data-f="cosa">${esc(d.cosa)}</textarea><span class="save" id="ncosa"></span>${FH("È la vetrina: la pattuglia legge questo e decide. Sii evocativo e suggestivo, non didascalico. Non spiegare il programma: fai vedere la scena, metti la pattuglia dentro e lascia una domanda aperta. Anche se le idee non sono chiare, scrivi qualcosa che stuzzichi. Due o tre frasi, niente gergo tecnico.", "«Il sottocampo diventa il vostro palcoscenico. Scegliete un momento della sua vita e trasformatelo in uno spettacolo che nessuno ha ancora osato provare: scene, canti e quel brivido prima di entrare in scena.»")}</div>
  <div class="fld"><label for="f-output">3 · Cosa si porta a casa <small>· l'output, in due righe</small></label><textarea id="f-output" rows="2" data-f="output">${esc(d.output)}</textarea>${FH("Una frase che fa venire voglia: cosa porta a casa la pattuglia. Generica e accattivante. Il risultato preciso lo scrivi poi nella scheda del corso.", "«Il fuoco che sanno accendere anche sotto la pioggia, e il racconto per farlo accendere a tutto il Reparto.»")}</div>
  ${poField(c, d)}
  <div class="fld"><label>5 · Impegno fisico</label><div class="row" style="gap:10px" id="fisico">${['Basso', 'Medio', 'Alto'].map((n) => `<button type="button" class="pillbtn ${d.fisico === n ? 'on' : ''}" data-act="fisico" data-v="${n}" aria-pressed="${d.fisico === n}">${n}</button>`).join('')}</div>${FH("Basso, Medio o Alto. Il motivo lo scrivi nella scheda completa, alla voce accessibilità.")}</div>
  <div class="fld"><label for="f-capacita">6 · Cosa vi serve per partire <small>· cosa deve già saper fare un ragazzo</small></label><textarea id="f-capacita" rows="2" data-f="capacita" placeholder="Es. saper nuotare. Se non serve niente, scrivi «Niente». Se non sei sicuro, lascia vuoto.">${esc(d.capacita)}</textarea>${FH("Solo le capacità senza le quali il corso non si può fare o non è sicuro. Le leggono i ragazzi quando scelgono: se è una cosa che si può imparare lì, non va qui. Se non serve niente, scrivi «Nessuna». Se non sai ancora cosa serve, lascia il campo vuoto: nel catalogo non compare niente e se ne parla con gli AT. Quando una capacità vale per tutta la pattuglia (come nuotare), la conferma il Capo Reparto all'iscrizione: non si fa nessun test il primo giorno.", "«Saper nuotare per almeno 50 metri, in acqua dove non si tocca il fondo.»")}</div>
  <div class="fld"><label>7 · Etichette <small>· da 1 a 3</small></label><div class="row" style="gap:8px" id="etichette">${chips(LABELS, d.etichette || [], 'etichetta', 'small')}</div>${FH("Servono alla Missione di Pattuglia per suggerire il tuo corso a chi ha quei gusti. Scegli solo quelle che descrivono davvero la giornata. Spunta per prima l'etichetta che descrive meglio il corso: conta di più della seconda e della terza.")}</div>
  ${lqField(d)}
  <div class="row" style="align-items:center;gap:14px;border-top:1px dashed var(--line2);padding-top:18px"><button class="btn" data-act="consegno" data-t="abstract" id="timbra">Consegno l'abstract</button><span class="save" id="save">${S.scheda.stato === 'approvata' ? 'Abstract approvato e congelato' : consDone(code, 'abstract') ? 'Abstract già consegnato, in lettura dai Responsabili' : 'Salvata in automatico'}</span></div>${S.scheda.stato === 'approvata' ? '' : '<p class="note" style="margin:10px 0 0">Quando i Responsabili lo approvano con un Ok, l\'abstract va nel catalogo e <b>si congela: non si cambia più</b>. Rileggilo bene prima di consegnare.</p>'}</div></div>
  <aside class="grow" style="flex:1 1 400px;max-width:520px;display:flex;flex-direction:column;gap:14px"><div><div class="kicker amber" style="color:var(--amber)">Il simulatore</div><span class="note">Così i ragazzi vedranno il tuo corso nell'app delle iscrizioni. Scrivi a sinistra: la carta cambia qui.</span></div>
  <div class="card" style="box-shadow:0 0 0 1px ${a.col},0 24px 60px ${a.col}2e"><div class="band" style="background:${a.col}"><span>${a.ctx.toUpperCase()}</span><b style="color:${a.col}">${code}</b></div><div class="body"><div class="cspec">${princ(c) ? `${esc(princ(c))} <i class="pr">Principale</i>` : '—'}</div><div class="csec" id="v-sec"></div><h2 id="v-titolo"></h2><div class="tags" id="v-tags"></div><p id="v-cosa"></p><dl><div><dt>PROVA DI PO</dt><dd id="v-prova"></dd></div><div><dt>COSA SI PORTA A CASA</dt><dd id="v-output"></dd></div><div><dt>COSA VI SERVE PER PARTIRE</dt><dd id="v-capacita"></dd></div></dl></div></div>
  <div class="panel" style="background:var(--amber);color:#0b1026;border:0;padding:16px 18px"><b>Prova la lettura a freddo</b><div style="font-size:13px;font-weight:600;line-height:1.5;margin-top:3px">Fai leggere la carta a una persona che non conosce il corso. Se non capisce cosa fa la pattuglia, o non le viene voglia di sceglierlo, riscrivi «Cosa si fa».</div></div></aside></section>`;
}
function refreshScheda() {
  const d = S.scheda.dati || {}; const cr = crit(d); const done = cr.filter((x) => x[1] === 2).length;
  const sty = [['Manca', 'var(--coral)'], ['Quasi', 'var(--amber)'], ['Fatto', 'var(--mint)']];
  const set = (id, v) => { const e = $('#' + id); if (e) e.textContent = v; };
  set('pct', Math.round(done / cr.length * 100) + '%');
  const pb = $('#pbar'); if (pb) pb.style.width = done / cr.length * 100 + '%';
  set('msg', ['consegnata_app', 'consegnata_retro', 'approvata'].includes(S.scheda.stato) ? (done === cr.length ? 'L\'abstract è completo.' : 'Abstract consegnato.') : done === cr.length ? 'Tutto l\'abstract è pronto: puoi consegnarlo.' : cr.every((x) => x[1] >= 1) ? 'Ogni campo ha qualcosa: puoi consegnare. Rileggi quelli «Quasi»: sono un po\' brevi.' : done >= cr.length - 2 ? `Ci sei quasi. Ne mancano ${cr.length - done} e puoi consegnare.` : 'Partenza buona. Ogni campo completato accende un pezzo della carta.');
  const ch = $('#checks'); if (ch) ch.innerHTML = cr.map(([n, s]) => `<div><span class="pill" style="background:${sty[s][1]}">${sty[s][0]}</span><span>${n}</span></div>`).join('');
  set('ncosa', len(d.cosa) + ' caratteri · ne bastano circa 120');
  set('v-titolo', len(d.titolo) ? d.titolo : 'Titolo del corso');
  set('v-cosa', len(d.cosa) ? d.cosa : 'Qui comparirà quello che scrivi in «Cosa si fa».');
  const vp = $('#v-prova'); if (vp) { const L = poListOf(d).filter((e) => len(e.testo)); vp.innerHTML = L.length ? L.map((e, i) => `<div><b>${esc(e.spec || 'Prova libera')} · prova ${e.n}</b><br>${esc(e.testo)}${len(e.nota) ? `<br><i>${esc(e.nota)}</i>` : ''}</div>`).join('') : 'Da scegliere: la prova di PO che chiude la specialità.'; }
  set('v-output', len(d.output) ? d.output : 'Da scrivere.');
  set('v-capacita', len(d.capacita) ? d.capacita : 'Da scrivere.');
  { const sec = (d.specialita_collegate || []); set('v-sec', sec.length ? 'Anche: ' + sec.join(' · ') : ''); }
  document.querySelectorAll('#secondarie .pillbtn').forEach((b) => { const k = (d.specialita_collegate || []).indexOf(b.dataset.v); const on = k >= 0; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.textContent = on ? `${k + 1} · ${b.dataset.v}` : b.dataset.v; });
  const tg = $('#v-tags'); if (tg) tg.innerHTML = (d.fisico ? `<span class="dark">Impegno ${esc(d.fisico)}</span>` : '') + (d.etichette || []).map((e, i) => `<span${i === 0 ? ' class="main" title="Etichetta principale"' : ''}>${esc(e)}</span>`).join('');
  const tb = $('#timbra'); if (tb) { const gia = consDone(S.schedaCorso, 'abstract'); tb.disabled = !canWrite(S.schedaCorso) || !cr.every((x) => x[1] >= 1) || gia; tb.textContent = gia ? (S.scheda.stato === 'approvata' ? 'Abstract approvato ✓' : 'Abstract consegnato ✓') : consOf(S.schedaCorso, 'abstract') ? 'Consegno di nuovo' : 'Consegno l\'abstract'; }
  if (S.scheda.stato === 'approvata' || S.scheda.stato === 'consegnata_app' || S.scheda.stato === 'consegnata_retro') { set('save', S.scheda.stato === 'approvata' ? 'Abstract approvato e congelato' : 'Abstract in lettura: non si modifica'); document.querySelectorAll('.panel.form input, .panel.form textarea, .panel.form select, .panel.form button').forEach((e) => { if (!e.closest('details')) e.disabled = true; }); }
  document.querySelectorAll('#fisico .pillbtn').forEach((b) => { const on = b.dataset.v === d.fisico; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  document.querySelectorAll('#etichette .pillbtn').forEach((b) => { const k = (d.etichette || []).indexOf(b.dataset.v); const on = k >= 0; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.textContent = on ? `${k + 1} · ${b.dataset.v}` : b.dataset.v; });
}

const GUIDE = {
  riunioni: ['guida-riunioni', 'Come condurre le riunioni', 'Chi partecipa, correzione fraterna, appunti, dopo le OdP'],
  calendario: ['guida-calendario', 'Consegne, soglie e fasi', 'Cosa consegnare e quando è pronta'],
  scheda: ['guida-scheda', 'Come si compila l\'abstract e la scheda completa', 'Cosa scrivere, fac-simile, app del catalogo'],
  numeri: ['guida-numeri', 'I numeri del campo', 'Istanze, staff, rapporto 1:7'],
  corso: ['guida-corso', 'Cosa deve garantire il corso', 'Requisiti, minimi di qualità, chi decide cosa'],
  capi: ['guida-capi', 'Lavorare con i Capi Corso', 'Come si trovano, la postura, cosa evitare']
};
const gb = (r) => (GUIDE[r] ? DOC.block(...GUIDE[r]) : '');

function viewRiunioni() {
  const LAB = { apertura: 'APERTURA', odg: 'LAVORO', intermedia: 'ATTIVITÀ INTERMEDIA', chiusura: 'CHIUSURA' };
  const hm = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
  const riga = (r) => { let t = 0; return r.riunione_attivita.map((a) => { const d = a.durata_min || 10; const da = t; t += d;
    const steps = (a.come || '').split('\n').map((x) => x.trim()).filter(Boolean);
    return `<div class="sc ${a.tipo || ''}"><div class="sct"><b>${hm(da)}</b><small>${d}'</small></div><div class="scb"><small class="tg">${LAB[a.tipo] || ''}</small><b>${esc(a.titolo)}</b><span class="note" style="font-size:13px">${esc(a.testo)}</span>${steps.length ? `<ol>${steps.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>` : ''}${a.esce ? `<p class="note" style="margin:0;font-size:13px"><b>Ne esce:</b> ${esc(a.esce)}</p>` : ''}</div></div>`; }).join(''); };
  const tot = (r) => r.riunione_attivita.reduce((x, a) => x + (a.durata_min || 10), 0);
  return `<div><div class="kicker">Il percorso</div><h1 class="display h1" style="font-size:clamp(30px,4vw,46px);margin-top:10px">Le cinque <span class="amber">riunioni</span></h1><p class="note" style="margin:10px 0 0;max-width:640px">Ogni riunione dura circa 2 ore e ha una scaletta consigliata: ordine, tempi e passi. Le riunioni non hanno una data, le scadenze sì: sono nel calendario. Clicca una riunione per aprirla.</p></div><div class="list" style="gap:12px">${S.ri.map((r, n) => `<details class="panel riu"><summary><div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px 14px;align-items:baseline"><h2 class="h2" style="font-size:20px">${esc(r.titolo)}</h2><span style="display:flex;gap:10px;align-items:center"><span class="pill" style="background:var(--amber);color:#0b1026">${esc(r.verso || '')}</span><span class="muted" style="font-size:13px;font-weight:700">${tot(r)} min</span><i class="chev" aria-hidden="true">▾</i></span></div></summary>
  <div style="display:flex;flex-direction:column;gap:14px;margin-top:14px"><p class="note" style="font-size:14px;margin:0"><b>Obiettivo.</b> ${esc(r.obiettivo)}</p><p class="note" style="margin:0"><b>Cosa deve uscirne.</b> ${esc(r.attesi)}</p>${r.se_non_succede ? `<p class="note" style="margin:0"><b>Se non succede.</b> ${esc(r.se_non_succede)}</p>` : ''}
  <div class="kicker" style="color:var(--muted);margin-top:4px">La scaletta consigliata · ${tot(r)} minuti</div><div class="scal">${riga(r)}</div></div></details>`).join('')}</div>`;
}

function viewCalendario() {
  const by = {};
  S.ms.forEach((m) => { const k = dt(m.data).toLocaleDateString('it-IT', { month: 'long', year: 'numeric' }); (by[k] = by[k] || []).push(m); });
  const tipo = { scadenza: ['SCADENZA', 'var(--coral)'], fase: ['FASE', 'var(--sky)'], evento: ['EVENTO', 'var(--mint)'] };
  return `<div><div class="kicker">La rotta</div><h1 class="display h1" style="font-size:clamp(30px,4vw,46px);margin-top:10px">Dove sei, <span class="amber">dove devi andare</span></h1></div>${Object.entries(by).map(([mese, arr]) => `<section class="panel"><h2 class="h2" style="text-transform:capitalize;margin-bottom:14px">${mese}</h2><div class="list">${arr.map((m) => { const g = daysTo(m.data_fine || m.data); const t = tipo[m.tipo] || tipo.evento; return `<div class="item" style="${g < 0 ? 'opacity:.5' : ''}"><div style="display:flex;gap:14px;align-items:center"><span class="display" style="font-size:15px;min-width:88px">${fmtRange(m.data, m.data_fine)}</span><div><b>${esc(m.titolo)}</b>${m.confermata === false ? ' <span class="pill" style="background:var(--amber);color:#0b1026">DA CONFERMARE</span>' : ''}<small>${esc(m.descrizione || '')}</small></div></div><span class="pill" style="background:${t[1]};color:#0b1026">${t[0]}${g >= 0 ? ' · ' + (g === 0 ? 'oggi' : g + ' gg') : ''}</span></div>`; }).join('')}</div></section>`).join('')}`;
}

function consegneBox(arc, mine) {
  const tutte = S.cons.filter((c) => mine.has(c.corso));
  const daLeggere = tutte.filter((c) => c.stato === 'consegnata' && c.tipo !== 'odp').sort((x, y) => (x.consegnata_il < y.consegnata_il ? -1 : 1));
  const inRev = tutte.filter((c) => c.stato === 'revisione').length;
  const puo = ruolo() === 'ambito' || isAdmin();
  const eta = (v) => { const g = Math.floor((Date.now() - new Date(v)) / 86400000); return g <= 0 ? 'oggi' : g === 1 ? 'ieri' : g + ' giorni fa'; };
  const card = (c) => { const cc = arc.find((x) => x.codice === c.corso); const link = c.tipo === 'abstract' ? `<a href="#/scheda?c=${c.corso}" style="color:var(--mint);font-weight:800">Apri l'abstract →</a>` : `<a href="#/corso" data-act="vaicorso" data-c="${c.corso}" style="color:var(--mint);font-weight:800">Apri il corso →</a>`;
    return `<div class="item" style="flex-direction:column;align-items:stretch;gap:10px"><div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px"><b>${esc(c.corso)} · ${esc(cc?.nome || '')} — ${CONS_LAB[c.tipo]}</b><small class="muted">consegnata ${eta(c.consegnata_il)}${c.giri > 1 ? ' · giro ' + c.giri : ''}</small></div>${link}
    ${puo && c.tipo === 'abstract' ? '<p class="note" style="margin:0;font-size:13px"><b>Ok</b> = approvato: va nel catalogo e si congela, non si cambia più. <b>Chiedi revisione</b> = torna al Maestro con la tua nota.</p>' : ''}${puo ? `<textarea id="en-${c.corso}-${c.tipo}" rows="2" maxlength="1500" placeholder="Nota per il Maestro (obbligatoria se chiedi una revisione)"></textarea><div class="row" style="gap:8px"><button class="btn sm" data-act="esito" data-c="${c.corso}" data-t="${c.tipo}" data-e="ok">Ok</button><button class="btn alt sm" data-act="esito" data-c="${c.corso}" data-t="${c.tipo}" data-e="revisione">Chiedi revisione</button></div>` : ''}</div>`; };
  const lette = isAdmin() ? tutte.filter((c) => c.stato === 'ok' && c.tipo !== 'odp').sort((x, y) => (x.corso + x.tipo < y.corso + y.tipo ? -1 : 1)) : [];
  const riapri = lette.length ? `<details class="panel" style="margin-top:14px"><summary style="cursor:pointer;font-weight:800">Riaprire una consegna già approvata (${lette.length})</summary><p class="note" style="margin:10px 0 0">Solo i Responsabili AT. La consegna torna al Maestro come revisione, con la tua nota, e lui riceve una mail. Se riapri un abstract approvato, esce dal catalogo finché non viene riletto.</p><div class="list" style="margin-top:12px">${lette.map((c) => { const cc = arc.find((x) => x.codice === c.corso); return `<div class="item" style="flex-direction:column;align-items:stretch;gap:8px"><b>${esc(c.corso)} · ${esc(cc?.nome || '')} — ${CONS_LAB[c.tipo]}</b><textarea id="ri-${c.corso}-${c.tipo}" rows="2" maxlength="1500" placeholder="Perché la riapri (obbligatorio: il Maestro lo legge)"></textarea><div class="row"><button class="btn alt sm" data-act="riapri" data-c="${c.corso}" data-t="${c.tipo}">Riapri</button></div></div>`; }).join('')}</div></details>` : '';
  return `<section class="panel"><div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;align-items:baseline"><h2 class="h2">Consegne da leggere</h2><span class="muted" style="font-size:13px;font-weight:700">${daLeggere.length} in attesa${inRev ? ` · ${inRev} in revisione dal Maestro` : ''}</span></div><div class="list" style="margin-top:12px">${daLeggere.length ? daLeggere.map(card).join('') : '<p class="note" style="margin:0">Niente da leggere.</p>'}</div></section>${riapri}`;
}
async function viewCruscotto() {
  const sup = ruolo() === 'ambito';
  const arc = sup ? S.arc.filter((c) => c.ambito === S.profilo.ambito) : S.arc; /* il supervisore vede solo il suo ambito */
  const mine = new Set(arc.map((c) => c.codice));
  const [pr, cp, co, cn, mo, qu, sc, bg] = await Promise.all([sb.from('profili').select('*'), sb.from('capi_corso').select('stato,corso'), sb.from('corsi').select('codice,capi_corso'), sb.from('consegne').select('*'), sb.from('momenti').select('corso,aggiornato_il'), sb.from('corso_quadro').select('corso,piano_b'), sb.from('schede').select('corso,aggiornata_il'), BD.riepilogo()]);
  if (!cn.error) S.cons = cn.data || [];
  const profili = pr.data || []; const capi = (cp.data || []).filter((c) => mine.has(c.corso));
  const capiTot = (co.data || []).filter((c) => mine.has(c.codice)).reduce((s, c) => s + (c.capi_corso || 0), 0) || arc.length * 6;
  const maestri = profili.filter((p) => p.ruolo === 'maestro' && p.approvato && mine.has(p.corso)).length;
  const fatte = arc.filter((c) => c.stato === 'fatto').length;
  const tim = arc.reduce((s, c) => s + c.timbri, 0);
  const trovati = capi.filter((c) => c.stato === 'Ci sta').length;
  const kp = [['MAESTRI ENTRATI', maestri, arc.length, 'var(--mint)'], ['ABSTRACT CONSEGNATI', fatte, arc.length, 'var(--amber)'], ['CAPI CORSO TROVATI', trovati, capiTot, 'var(--sky)'], ['TIMBRI ASSEGNATI', tim, arc.length * 6, 'var(--coral)']];
  const st = [['Ci sta', '#3de0b5'], ['Contattato', '#ffc233'], ['Da contattare', '#4a5599'], ['Non può', '#ff5d4a']].map(([n, c]) => [n, c, capi.filter((x) => x.stato === n).length]);
  const prox = S.ms.find((m) => /consegna dell.abstract/i.test(m.titolo) && daysTo(m.data) >= 0);
  const senza = arc.filter((c) => !c.preso).length; const fermi = arc.filter((c) => c.preso && c.timbri === 0).length;
  const pend = profili.filter((p) => !p.approvato).length;
  const spinte = [senza ? [`${senza} CORSI`, 'Nessun Maestro ha ancora scelto il corso.'] : null, fermi ? [`${fermi} FERMI`, 'Il Maestro è entrato ma gli approdi non hanno timbri.'] : null, prox ? [fmt(prox.data).toUpperCase(), `La consegna dell'abstract è fra ${daysTo(prox.data)} giorni: oggi ${fatte} abstract su ${arc.length}.`] : null, pend && isAdmin() ? [`${pend} PERSONE`, 'Aspettano che tu assegni il ruolo (vai su Persone).'] : null].filter(Boolean);
  const eta = (v) => { if (!v) return '—'; const g = Math.floor((Date.now() - new Date(v)) / 86400000); return g <= 0 ? 'oggi' : g === 1 ? 'ieri' : g < 14 ? g + ' giorni fa' : Math.floor(g / 7) + ' settimane fa'; };
  const ult = {}; [...(mo.data || []).map((x) => [x.corso, x.aggiornato_il]), ...(sc.data || []).map((x) => [x.corso, x.aggiornata_il])].forEach(([c, d]) => { if (d && (!ult[c] || d > ult[c])) ult[c] = d; });
  const pbOk = new Set((qu.data || []).filter((q) => (Array.isArray(q.piano_b) ? q.piano_b : []).some((r) => (r.a || '').trim())).map((q) => q.corso));
  const nMom = {}; (mo.data || []).forEach((x) => { nMom[x.corso] = (nMom[x.corso] || 0) + 1; });
  const capiTotC = Object.fromEntries((co.data || []).map((x) => [x.codice, x.capi_corso || 0]));
  const capiOkC = {}; capi.filter((x) => x.stato === 'Ci sta').forEach((x) => { capiOkC[x.corso] = (capiOkC[x.corso] || 0) + 1; });
  const maestroDi = (code) => { const m = profili.find((x) => x.ruolo === 'maestro' && x.approvato && x.corso === code); return m ? `${m.nome || ''} ${m.cognome || ''}`.trim() : ''; };
  const spesaTot = arc.reduce((x, c) => x + (bg.per[c.codice] || 0), 0); const tettoTot = arc.reduce((x, c) => x + (bg.tetti[c.codice] || 0), 0);
  const riga = (c, col) => { const t = bg.tetti[c.codice]; const pv = bg.per[c.codice] || 0; const over = t != null && pv > t; const m = maestroDi(c.codice);
    const ab = c.stato === 'fatto' ? '<b style="color:var(--mint)">Consegnato</b>' : c.stato === 'corso' ? '<b style="color:var(--amber)">In corso</b>' : '<span class="muted">Non iniziato</span>';
    const nm = nMom[c.codice] || 0; const ct = capiTotC[c.codice] || 0; const co_ = capiOkC[c.codice] || 0;
    const cel = (l, v) => `<div><small>${l}</small><span>${v}</span></div>`;
    return `<div class="czr"><div class="czt"><a href="#/corso" data-act="vaicorso" data-c="${c.codice}" class="ttc"><b style="color:${col}">${c.codice}</b> ${esc(c.nome)}</a><span class="czm">${m ? esc(m) : '<span class="muted">senza Maestro</span>'}</span><span class="ttl"><a href="#/scheda?c=${c.codice}">Abstract</a> · <a href="#/corso" data-act="vaicorso" data-c="${c.codice}">Scheda del corso</a> · <a href="#/budget" data-act="vaibudget" data-c="${c.codice}">Budget</a></span></div>
      <div class="czg">${cel('Abstract', ab)}${cel('Consegne', `<span class="sq">${Array.from({ length: 6 }, (_, j) => `<i style="${j < c.timbri ? `background:${col}` : 'border:1px dashed #4a5599'}"></i>`).join('')}</span> ${c.timbri} su 6`)}${cel('Capi Corso trovati', `${co_} su ${ct}`)}${cel('Giornata scritta', nm ? `${nm} ${nm === 1 ? 'momento' : 'momenti'}` : '<span class="muted">vuota</span>')}${cel('Budget', `<span style="${over ? 'color:var(--coral);font-weight:800' : ''}">${BD.fmtE(pv)} su ${t != null ? BD.fmtE(t) : '—'}</span>`)}${cel('Piano B', pbOk.has(c.codice) ? 'scritto' : '<span class="muted">manca</span>')}${cel('Aggiornato', `<span class="muted">${eta(ult[c.codice])}</span>`)}</div></div>`; };
  const tutti = `<section class="panel"><div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;align-items:baseline"><h2 class="h2">Tutti i corsi</h2><span class="muted" style="font-size:13px;font-weight:700">Budget previsto ${BD.fmtE(spesaTot)} su ${BD.fmtE(tettoTot)} di tetto</span></div>
    <p class="note" style="margin:6px 0 8px">Clicca il nome di un corso per aprirlo.</p>
    <div class="leg"><b>Le 6 consegne</b> (la colonna «Consegne» conta quante sono fatte): ${['Abstract', 'Scheda di Corso', 'Scheda completa', 'Squadra dei Capi Corso', 'Prova alle OdP (Occasioni di Primavera)', 'Corso congelato'].map((n, j) => `<span><i>${j + 1}</i>${n}</span>`).join('')}</div>
    ${ISLE.filter((i) => !sup || i.k === S.profilo.ambito).map((i) => `<div class="czl"><h3 style="color:${i.col}">${i.nome.toUpperCase()}</h3>${S.arc.filter((c) => c.ambito === i.k).map((c) => riga(c, i.col)).join('')}</div>`).join('')}</section>`;
  return `<div><div class="kicker">${sup ? `Il tuo contesto · ${esc(S.profilo.ambito || '')}` : 'Torre di controllo'}</div><h1 class="display h1" style="font-size:clamp(30px,4vw,46px);margin-top:10px">Dove siamo, <span class="amber">a colpo d'occhio</span></h1></div>
  <section class="kpis">${kp.map(([n, v, t, c]) => `<div class="panel kpi"><small>${n}</small><b style="color:${c}">${v}<span style="font-size:20px;color:#7f88bf"> /${t}</span></b><div class="bar" style="height:8px"><i style="width:${v / t * 100}%;background:${c}"></i></div></div>`).join('')}</section>
  ${consegneBox(arc, mine)}
  <section class="panel"><div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;align-items:baseline"><h2 class="h2">Ricerca dei Capi Corso</h2><span class="muted" style="font-size:13px;font-weight:700">2 per istanza, ${capiTot} in tutto · si chiude il 31 marzo</span></div><div class="seg" style="margin:14px 0">${st.map(([n, c, v]) => `<div style="width:${v / (capiTot || 1) * 100}%;background:${c}"></div>`).join('')}</div><div class="row" style="gap:8px 28px;font-size:13px;font-weight:700">${st.map(([n, c, v]) => `<span><i style="display:inline-block;width:14px;height:14px;border-radius:5px;background:${c};margin-right:8px;vertical-align:-2px"></i>${n} · ${v}</span>`).join('')}</div></section>
  ${tutti}
  ${spinte.length ? `<section class="panel" style="background:var(--coral);color:#0b1026;border:0"><div class="kicker" style="color:#0b1026">Da guardare oggi</div><h2 class="display" style="font-size:22px;margin:8px 0 12px">Dove serve una spinta</h2><div class="list">${spinte.map(([t, x]) => `<div class="item" style="background:rgba(11,16,38,.12);justify-content:flex-start;gap:14px"><span class="pill" style="background:#0b1026;color:var(--amber)">${t}</span><b style="font-size:14px">${esc(x)}</b></div>`).join('')}</div></section>` : ''}
`;
}

async function viewPersone() {
  const [pr, co] = await Promise.all([sb.from('profili').select('*').order('creato_il', { ascending: false }), sb.from('corsi').select('codice,nome,ambito').order('ordine')]);
  const profili = pr.data || []; const corsi = co.data || [];
  const pend = profili.filter((p) => !p.approvato); const ok = profili.filter((p) => p.approvato);
  const nm = (p) => (p.nome ? `${esc(p.nome)} ${esc(p.cognome || '')}` : '<i class="muted">nome non ancora inserito</i>');
  const sez = (p) => `${esc(p.email)}${p.sezione ? ' · ' + esc(p.sezione) : ''}${p.telefono ? ' · ' + esc(p.telefono) : ''}`;
  const copts = `<option value="">Corso…</option>${corsi.map((c) => `<option value="${c.codice}">${c.codice} · ${esc(c.nome)}</option>`).join('')}`;
  return `<div><div class="kicker">Chi c'è a bordo</div><h1 class="display h1" style="font-size:clamp(30px,4vw,46px);margin-top:10px">Le <span class="amber">persone</span></h1></div>
  <section class="panel"><h2 class="h2" style="margin-bottom:6px">In attesa di un ruolo (${pend.length})</h2><p class="note" style="margin:0 0 14px">I Maestri si assegnano da soli scegliendo il corso. Qui arrivano i Responsabili senza email pre-ammessa, o chi non ha ancora scelto.</p><div class="list">${pend.map((p) => `<div class="item" data-uid="${p.user_id}" style="flex-direction:column;align-items:stretch"><div><b>${nm(p)}</b><small>${sez(p)}</small></div><div class="row" style="gap:8px;align-items:center"><select data-r style="max-width:150px"><option value="maestro">Maestro</option><option value="ambito">Responsabile di Contesto</option><option value="admin">Responsabile AT</option><option value="settore">Responsabile di Settore</option></select><select data-a style="max-width:150px"><option value="">Contesto…</option><option>Erranti</option><option>Avamposto</option><option>Crocevia</option></select><select data-c style="max-width:230px">${copts}</select><button class="btn sm" data-act="approva">Assegna</button></div></div>`).join('') || '<span class="note">Nessuno in attesa.</span>'}</div></section>
  <section class="panel"><h2 class="h2" style="margin-bottom:14px">A bordo (${ok.length})</h2><div class="list">${ok.map((p) => `<div class="item" data-uid="${p.user_id}"><div><b>${nm(p)}</b><small>${sez(p)}</small></div><div style="display:flex;gap:10px;align-items:center"><span class="pill" style="background:var(--mint);color:#0b1026">${esc(RUOLO_ETI(p))}</span>${p.user_id !== S.session.user.id ? '<button class="btn alt sm" data-act="revoca">Libera ruolo</button>' : ''}</div></div>`).join('')}</div></section>`;
}

const SOON = {
};
function viewSoon(k) {
  const [t, x] = SOON[k] || ['In arrivo', ''];
  return `<div class="soon"><span class="kicker">In costruzione</span><h1 class="display h1" style="font-size:clamp(30px,4vw,46px)">${t}</h1><p class="note" style="font-size:16px;max-width:620px">${x}</p><span class="pill" style="background:var(--amber);color:#0b1026">Questa sezione si accende nei prossimi giorni</span></div>`;
}

/* ---------- regia ---------- */
async function render(soft) {
  await CZ.flush();
  const app = $('#app');
  if (!S.session) { S.lastRoute = null; app.innerHTML = viewAuth(); return; }
  if (S.recovery) { S.lastRoute = null; app.innerHTML = viewRecovery(); return; }
  if (!S.profilo || !S.profilo.approvato || !S.profilo.nome) {
    if (S.profilo?.approvato) S.ob.mode = 'dati';
    if (S.ob.mode === 'scelta' && !S.ob.liberi.length) S.ob.liberi = (await sb.rpc('corsi_liberi')).data || [];
    S.lastRoute = null; app.innerHTML = viewOnboarding(); return;
  }
  let route = (location.hash.replace(/^#\//, '') || (isGdl() ? 'cruscotto' : 'isola')).split('?')[0]; if (route === 'rubrica') route = 'equipaggio';
  /* soft: dopo un'azione dentro la pagina non si butta via tutto (niente lampo blu): si tiene la pagina e si cambia solo il contenuto quando è pronto */
  const keep = soft !== false && S.lastRoute === route && $('#main') && app.querySelector('.wrap'); S.lastRoute = route;
  if (!keep) app.innerHTML = `<div class="wrap">${header(route)}<main id="main"><p class="note">Carico…</p></main></div>`;
  const main = $('#main');
  try {
    if (route === 'isola' || route === 'passaporto') { if (!S.sel) S.sel = myCourse() || 'ER1'; await Promise.all([route === 'passaporto' && myCourse() ? derivaTimbri() : Promise.resolve(), route === 'isola' && myCourse() && S.schedaCorso !== myCourse() ? loadScheda(myCourse()) : Promise.resolve(), NUM.load()]); main.innerHTML = `<div style="display:flex;flex-direction:column;gap:26px">${viewIsola(route === 'passaporto' ? 'passaporto' : 'mappa')}</div>`; }
    else if (route === 'numeri') { await NUM.load(); main.innerHTML = `<div style="display:flex;flex-direction:column;gap:26px">${await gb('numeri')}${NUM.home(myCourse(), ruolo(), S.profilo.ambito)}</div>`; NUM.animate(main); }
    else if (route === 'istanze' && ruolo() !== 'maestro') { main.innerHTML = `<div style="display:flex;flex-direction:column;gap:22px">${await gb('istanze')}${await NUM.istanze(ruolo() === 'admin', ruolo() === 'ambito' ? S.profilo.ambito : null)}</div>`; NUM.animate(main); }
    else if (route === 'scheda') {
      const qc = new URLSearchParams(location.hash.split('?')[1] || '').get('c'); const qok = qc && S.arc.some((x) => x.codice === qc) ? qc : null;
      const want = qok || myCourse() || S.schedaCorso || (ruolo() === 'ambito' ? S.arc.find((c) => c.ambito === S.profilo.ambito)?.codice : S.arc[0]?.codice);
      if (want && S.schedaCorso !== want) await loadScheda(want);
      await PO.load();
      main.innerHTML = `<div style="display:flex;flex-direction:column;gap:22px">${await gb('scheda')}<div><div class="kicker">${S.schedaCorso ? 'Abstract per l\'app · consegna 31 gennaio' : ''}</div><h1 class="display h1" style="font-size:clamp(30px,4vw,46px);margin-top:10px">${myCourse() && S.schedaCorso !== myCourse() ? `L\'abstract <span class="amber">di ${esc(S.schedaCorso)}</span></h1></div><div class="panel softmint"><b>Stai guardando l'abstract di ${esc(S.schedaCorso)} in sola lettura.</b> Serve a non sovrapporvi e a prendere ispirazione. <a href="#/scheda" style="color:var(--mint);font-weight:800">Torna alla tua →</a></div>` : 'L\'abstract <span class="amber">del tuo corso</span></h1></div>'}${viewScheda()}</div>`;
      refreshScheda();
      if (S.focus) { const f = document.getElementById(S.focus); S.focus = null; if (f) { f.scrollIntoView({ block: 'center' }); if (f.focus) f.focus(); } }
      if (!canWrite(S.schedaCorso)) lockMain(main);
    }
    else if (route === 'corso' || route === 'capi' || route === 'budget') {
      const scope = ruolo() === 'maestro' ? S.arc.filter((c) => c.codice === S.profilo.corso) : ruolo() === 'ambito' ? S.arc.filter((c) => c.ambito === S.profilo.ambito) : S.arc;
      const code = (scope.find((c) => c.codice === myCourse()) || scope.find((c) => c.codice === S.czCode) || scope[0])?.codice;
      if (!code) main.innerHTML = '<p class="note">Nessun corso da mostrare.</p>';
      else {
        S.czCode = code;
        if (route === 'budget') {
          const sel = scope.length > 1 ? `<div class="fld" style="max-width:360px"><label for="czsel">Corso</label><select id="czsel">${scope.map((c) => `<option value="${c.codice}" ${c.codice === code ? 'selected' : ''}>${c.codice} · ${esc(c.nome)}</option>`).join('')}</select></div>` : '';
          main.innerHTML = `<div style="display:flex;flex-direction:column;gap:22px">${await BD.view(code, scope, sel, scope.find((c) => c.codice === code).nome)}</div>`;
          if (!canWrite(code)) lockMain(main);
        } else {
          if (route === 'corso') await NUM.load();
          main.innerHTML = `<div style="display:flex;flex-direction:column;gap:22px">${await gb(route)}${route === 'corso' ? await CZ.viewCorso(code, scope, canWrite(code), SP.bar(['costruire', 'tecnica', 'protagonismo', 'brave', 'ruoli', 'restituzione', 'postura'], { titolo: 'Mentre costruisci i momenti', nota: 'Lancio, sviluppo, conclusione: tocca per le regole.' }), await schedaBox(code)) : await CZ.viewCapi(code, scope, canWrite(code), isAdmin())}</div>`;
          if (route === 'corso') NUM.animate(main);
          CZ.afterRender(route);
          if (!canWrite(code)) lockMain(main);
        }
      }
    }
    else if (route === 'vademecum') main.innerHTML = `<div style="display:flex;flex-direction:column;gap:22px">${await DOC.view('vademecum')}</div>`;
    else if (route === 'spunti') main.innerHTML = `<div style="display:flex;flex-direction:column;gap:22px">${await SP.view()}</div>`;
    else if (route === 'ambiti') main.innerHTML = `<div style="display:flex;flex-direction:column;gap:22px">${await DOC.view('ambiti')}</div>`;
    else if (route === 'equipaggio') { await EQ.load(); main.innerHTML = `<div style="display:flex;flex-direction:column;gap:22px">${EQ.view()}</div>`; }
    else if (route === 'po') main.innerHTML = `<div style="display:flex;flex-direction:column;gap:22px">${await PO.view()}</div>`;
    else if (route === 'domande') main.innerHTML = `<div style="display:flex;flex-direction:column;gap:22px">${await DQ.view()}</div>`;
    else if (route === 'riunioni') main.innerHTML = `<div style="display:flex;flex-direction:column;gap:22px">${await gb('riunioni')}${viewRiunioni()}</div>`;
    else if (route === 'calendario') main.innerHTML = `<div style="display:flex;flex-direction:column;gap:22px">${await gb('calendario')}${viewCalendario()}</div>`;
    else if (route === 'cruscotto' && isGdl()) main.innerHTML = `<div style="display:flex;flex-direction:column;gap:22px">${await viewCruscotto()}</div>`;
    else if (route === 'persone' && (isAdmin() || ruolo() === 'settore')) { main.innerHTML = `<div style="display:flex;flex-direction:column;gap:22px">${await viewPersone()}</div>`; if (!isAdmin()) lockMain(main); }
    else if (route === 'carta') { await EQ.load(); main.innerHTML = `<div style="display:flex;flex-direction:column;gap:22px">${EQ.carta()}</div>`; }
    else main.innerHTML = viewSoon(route);
    const dsc = ruolo() !== 'maestro' && DESC_R[route] ? DESC_R[route] : DESC[route];
    if (dsc && route !== 'isola') { const h1 = main.querySelector('h1'); if (h1 && !main.querySelector('.pdesc')) h1.insertAdjacentHTML('afterend', `<p class="pdesc">${esc(dsc)}</p>`); }
  } catch (e) { main.innerHTML = `<p class="err">Qualcosa non va: ${esc(errMsg(e))}</p>`; }
}

async function boot() {
  const { data } = await sb.auth.getSession();
  S.session = data.session;
  if (S.recovery) history.replaceState(null, '', location.pathname);
  if (S.session) await Promise.all([loadProfilo(), loadCommon(), NUM.load().catch(() => {})]);
  await render();
  sb.auth.onAuthStateChange(async (ev, session) => {
    if (ev === 'TOKEN_REFRESHED') return;
    if (ev === 'PASSWORD_RECOVERY') { S.recovery = true; history.replaceState(null, '', location.pathname); S.session = session; await render(); return; }
    const was = S.session?.user?.id; S.session = session;
    if (!session) { S.profilo = null; S.scheda = null; S.schedaCorso = null; await render(); return; }
    if (was !== session.user.id) { await Promise.all([loadProfilo(), loadCommon()]); await render(); }
  });
}

/* ---------- tendine del menu ---------- */
document.addEventListener('click', (e) => {
  const b = e.target.closest('.ngb');
  document.querySelectorAll('.ng.open').forEach((g) => { if (!b || g !== b.parentElement) { g.classList.remove('open'); g.firstElementChild?.setAttribute('aria-expanded', 'false'); } });
  if (b) { const g = b.parentElement; g.classList.toggle('open'); b.setAttribute('aria-expanded', g.classList.contains('open') ? 'true' : 'false'); }
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') document.querySelectorAll('.ng.open').forEach((g) => g.classList.remove('open')); });

/* ---------- eventi ---------- */
document.addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target; const err = $('#err');
  if (f.id === 'authform') {
    const email = $('#em').value.trim(); const password = $('#pw').value; err.textContent = '';
    const r = S.auth === 'login' ? await sb.auth.signInWithPassword({ email, password }) : await sb.auth.signUp({ email, password });
    if (r.error) { err.textContent = r.error.message.includes('Invalid login') ? 'Email o password non corrette.' : r.error.message; return; }
    if (!r.data.session) {
      if (S.auth !== 'login' && r.data.user && Array.isArray(r.data.user.identities) && r.data.user.identities.length === 0) {
        err.innerHTML = mailBox('Questa email è già registrata', 'Non ti mandiamo una nuova mail: premi «Entra» con la tua password. Se non la ricordi, usa «Password dimenticata».');
      } else {
        err.innerHTML = mailBox('Controlla la tua mail', 'Ti abbiamo scritto: apri il link per confermare l’email, poi torna qui e premi «Entra».', { kind: 'signup', email });
      }
      err.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  }
  if (f.id === 'recform') {
    const { error } = await sb.auth.updateUser({ password: $('#pw1').value });
    if (error) { err.textContent = error.message; return; }
    S.recovery = false; history.replaceState(null, '', location.pathname + '#/isola'); toast('Password aggiornata'); await render(); return;
  }
  if (f.id === 'obform') {
    err.textContent = '';
    const v = { p_nome: $('#nome').value.trim(), p_cognome: $('#cognome').value.trim(), p_telefono: $('#tel').value.trim(), p_sezione: $('#sezione').value.trim() };
    if ((v.p_telefono.match(/\d/g) || []).length < 6) { err.textContent = 'Il telefono è obbligatorio: scrivi un numero valido.'; return; }
    if (S.ob.mode === 'dati') {
      const r = await sb.rpc('profilo_completa', { ...v, p_ruolo: null, p_ambito: null, p_corso: null });
      if (r.error) { err.textContent = r.error.message; return; }
      await Promise.all([loadProfilo(), loadCommon()]); S.ob.mode = 'scelta'; location.hash = '#/isola'; await render(); return;
    }
    if (S.ob.mode === 'scelta') {
      const r = await sb.rpc('profilo_prendi_corso', { ...v, p_corso: S.ob.pick });
      if (r.error) { err.textContent = r.error.message; S.ob.liberi = (await sb.rpc('corsi_liberi')).data || []; S.ob.pick = ''; await render(); return; }
      await Promise.all([loadProfilo(), loadCommon()]); location.hash = '#/isola'; await render();
    } else {
      const r = await sb.rpc('profilo_completa', { ...v, p_ruolo: null, p_ambito: null, p_corso: null });
      if (r.error) { err.textContent = r.error.message; return; }
      S.ob.mode = 'attesa'; await render();
    }
  }
});

document.addEventListener('input', (e) => {
  if (e.target.dataset?.lq !== undefined && S.scheda) {
    const lq = lqOf(S.scheda.dati); lq[Number(e.target.dataset.lq)] = e.target.value;
    S.scheda.dati = { ...S.scheda.dati, domande_livello: lq }; refreshScheda(); saveScheda({ domande_livello: lq });
    return;
  }
  if (e.target.dataset?.poi !== undefined && S.scheda) {
    const list = poListOf(S.scheda.dati).map((x) => ({ ...x })); const i = Number(e.target.dataset.poi);
    if (list[i]) { list[i][e.target.dataset.pof] = e.target.value; S.scheda.dati = { ...S.scheda.dati, ...poPatch(list) }; refreshScheda(); saveScheda(poPatch(list)); }
    return;
  }
  const f = e.target.dataset?.f; if (!f || !S.scheda) return;
  S.scheda.dati = { ...(S.scheda.dati || {}), [f]: e.target.value };
  refreshScheda(); saveScheda({ [f]: e.target.value });
});
document.addEventListener('change', async (e) => {
  if (e.target.dataset?.isc !== undefined) {
    const c = e.target.dataset.isc; const raw = e.target.value.trim(); const v = raw === '' ? null : Number(raw);
    if (v !== null && (!Number.isFinite(v) || v < 0)) { toast('Scrivi un numero di ragazzi.'); return; }
    const { error } = await sb.rpc('corso_imposta_iscritti', { p_corso: c, p_iscritti: v }); if (error) { toast('Errore: ' + error.message); return; }
    S.arc = (await sb.rpc('arcipelago')).data || S.arc; toast(v === null ? `${c}: tornato all'equa distribuzione.` : `${c}: ${v} ragazzi iscritti. Tutto ricalcolato.`); await render(true); return;
  }
  if (e.target.id === 'czsel') { S.czCode = e.target.value; await render(); return; }
  if (e.target.id === 'istsel') { const r = await sb.rpc('corso_imposta_istanze', { p_corso: S.czCode, p_istanze: +e.target.value }); if (r.error) toast('Errore: ' + r.error.message); else { const arc = await sb.rpc('arcipelago'); S.arc = arc.data || S.arc; } await render(); return; }
  if (e.target.id === 'cs') { await loadScheda(e.target.value); await render(); }
});

document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const a = b.dataset.act;
  if (a === 'pweye') {
    const i = document.getElementById(b.dataset.for); const show = i.type === 'password';
    i.type = show ? 'text' : 'password'; b.innerHTML = show ? EYE_OFF : EYE;
    b.setAttribute('aria-pressed', show ? 'true' : 'false'); b.setAttribute('aria-label', show ? 'Nascondi la password' : 'Mostra la password'); i.focus(); return;
  }
  if (a === 'logout') { await sb.auth.signOut(); S.ob = { mode: 'scelta', liberi: [], pick: '' }; }
  if (a === 'forgot') {
    const email = $('#em').value.trim(); const err = $('#err');
    if (!email) { err.textContent = "Scrivi prima la tua email qui sopra, poi premi di nuovo."; return; }
    const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
    if (error) { err.textContent = error.message; return; }
    err.innerHTML = mailBox('Controlla la tua mail', 'Se l’email è registrata, ti arriva il link per scegliere una nuova password.', { kind: 'recover', email }); err.scrollIntoView({ block: 'center', behavior: 'smooth' });
    return;
  }
  if (a === 'resendmail') {
    const now = Date.now(); if (S.lastResend && now - S.lastResend < 60000) { toast('Aspetta un minuto prima di rimandarla'); return; }
    S.lastResend = now; b.disabled = true;
    const email = b.dataset.email;
    const { error } = b.dataset.kind === 'signup' ? await sb.auth.resend({ type: 'signup', email }) : await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
    b.textContent = error ? 'Non sono riuscito a rimandarla: riprova tra poco' : 'Rimandata. Controlla tra un paio di minuti'; setTimeout(() => { b.disabled = false; }, error ? 3000 : 60000);
    return;
  }
  if (a === 'authtab') { S.auth = b.dataset.m; await render(); }
  if (a === 'obmode') { S.ob.mode = b.dataset.m; keepOb(); await render(); }
  if (a === 'pickcorso') { S.ob.pick = b.dataset.code; keepOb(); await render(); }
  if (a === 'gof') { S.focus = b.dataset.f; return; }
  if (a === 'pin') {
    const code = b.dataset.code; S.sel = code; const c = S.arc.find((x) => x.codice === code);
    const vai = !!c;
    if (vai) { location.hash = '#/scheda?c=' + code; return; }
    await render();
  }
  if (a === 'stamp') {
    const k = b.dataset.k; const t = { ...(S.scheda.dati.timbri || {}) }; t[k] = !t[k];
    await saveScheda({ timbri: t }, true);
    const arc = await sb.rpc('arcipelago'); S.arc = arc.data || S.arc; await render();
  }
  if (a === 'provasel') {
    const n = Number(b.dataset.n); const sp = S.sc?.principale; if (!sp || ![1, 2, 3].includes(n)) return;
    const nota = poListOf(S.scheda.dati)[0]?.nota || '';
    const patch = { ...poPatch([{ spec: sp, n, testo: PO.proveFor(sp).find((x) => x.n === n)?.testo || '', nota }]), prova_n: n };
    S.scheda.dati = { ...S.scheda.dati, ...patch };
    await saveScheda(patch, true); await render(); return;
  }
  if (a === 'secondaria') {
    const cur = S.scheda.dati.specialita_collegate || []; const v = b.dataset.v;
    const nx = cur.includes(v) ? cur.filter((x) => x !== v) : cur.length < 2 ? [...cur, v] : cur;
    S.scheda.dati.specialita_collegate = nx; refreshScheda(); saveScheda({ specialita_collegate: nx }); return;
  }
  if (a === 'nmapri') { S.nmOpen = true; await render(); return; }
  if (a === 'nmchiudi') { S.nmOpen = false; await render(); return; }
  if (a === 'nminvia') {
    const code = myCourse(); const m = ($('#nm-motivo')?.value || '').trim();
    if (!code || m.length < 10) { toast('Scrivi in una o due frasi cosa non ti torna.'); return; }
    b.disabled = true;
    const { error } = await sb.from('domande').insert({ corso: code, testo: `Non mi riconosco nella specialità principale «${S.sc?.principale || ''}» del mio corso. Quale specialità è più giusta?`, motivo: m });
    if (error) { toast('Errore: ' + error.message); b.disabled = false; return; }
    S.nmOpen = false; toast('Inviata. La trovi in «Le domande»: ti rispondono i Responsabili.'); await render(); return;
  }
  if (a === 'candpick') { S.candPick = b.dataset.v; await render(); return; }
  if (a === 'candok') {
    const sp = S.candPick || S.sc?.principale; if (!sp) return; b.disabled = true;
    const { error } = await sb.rpc('corso_scegli_principale', { p_corso: S.schedaCorso, p_specialita: sp });
    if (error) { toast('Errore: ' + error.message); b.disabled = false; return; }
    S.candPick = null; S.arc = (await sb.rpc('arcipelago')).data || S.arc; await loadScheda(S.schedaCorso);
    toast(`Confermata: ${sp}. Ora scegli la prova di PO.`); await render(); return;
  }
  if (a === 'vaipo') { PO.focus(b.dataset.v); return; }
  if (a === 'fisico') { await saveScheda({ fisico: b.dataset.v }); S.scheda.dati.fisico = b.dataset.v; refreshScheda(); }
  if (a === 'etichetta') {
    const cur = S.scheda.dati.etichette || []; const v = b.dataset.v;
    const nx = cur.includes(v) ? cur.filter((x) => x !== v) : cur.length < 3 ? [...cur, v] : cur;
    S.scheda.dati.etichette = nx; refreshScheda(); saveScheda({ etichette: nx });
  }
  if (a === 'consegno' || a === 'timbra') {
    const tipo = b.dataset.t || 'abstract'; const code = myCourse(); if (!code) return;
    b.disabled = true;
    if (tipo !== 'abstract') { try { await derivaTimbri(); } catch (e) { /* ok */ } const ap = approdi(code).find((q) => q.k === tipo); if (ap && ap.manca.length) { toast('Manca ancora: ' + ap.manca.slice(0, 4).join(', ')); b.disabled = false; await render(true); return; } }
    if (tipo === 'abstract') { clearTimeout(saveTimer); const sv = await sb.from('schede').update({ dati: S.scheda.dati }).eq('corso', code); if (sv.error) { toast('Errore: ' + sv.error.message); b.disabled = false; return; } }
    const { error } = await sb.rpc('consegna', { p_corso: code, p_tipo: tipo });
    if (error) { toast('Errore: ' + error.message); b.disabled = false; return; }
    S.cons = (await sb.from('consegne').select('*')).data || S.cons;
    if (tipo === 'abstract' && S.scheda) S.scheda.stato = 'consegnata_app';
    S.arc = (await sb.rpc('arcipelago')).data || S.arc;
    toast(tipo === 'odp' ? 'Segnata: la prova alle OdP è fatta.' : tipo === 'abstract' ? 'Consegnato! I Responsabili ricevono una mail. Quando lo approvano, l\'abstract si congela e non si cambia più.' : 'Consegnato! Il tuo Responsabile di Contesto riceve una mail.');
    await render(true); return;
  }
  if (a === 'istdelta') {
    const c = b.dataset.c; const cur = (await sb.from('corsi').select('istanze').eq('codice', c).single()).data?.istanze; if (!cur) return;
    const n = b.dataset.set ? +b.dataset.set : cur + +b.dataset.d; b.disabled = true;
    const { error } = await sb.rpc('corso_imposta_istanze', { p_corso: c, p_istanze: n }); if (error) { toast('Errore: ' + error.message); b.disabled = false; return; }
    S.arc = (await sb.rpc('arcipelago')).data || S.arc; toast(`${c}: ${n} ${n === 1 ? 'istanza' : 'istanze'}, ${2 * n} Capi Corso. Budget e numeri ricalcolati.`); await render(true); return;
  }
  if (a === 'esito') {
    const c = b.dataset.c, t = b.dataset.t, e = b.dataset.e; const nota = ($('#en-' + c + '-' + t)?.value || '').trim();
    if (e === 'revisione' && !nota) { toast('Scrivi cosa va rivisto.'); return; }
    b.disabled = true;
    const { error } = await sb.rpc('consegna_esito', { p_corso: c, p_tipo: t, p_esito: e, p_nota: nota });
    if (error) { toast('Errore: ' + error.message); b.disabled = false; return; }
    toast(e === 'ok' ? 'Letta: Ok. Il Maestro riceve una mail.' : 'Revisione richiesta: il Maestro riceve una mail.');
    S.arc = (await sb.rpc('arcipelago')).data || S.arc; await render(true); return;
  }
  if (a === 'riapri') {
    const c = b.dataset.c, t = b.dataset.t; const nota = ($('#ri-' + c + '-' + t)?.value || '').trim();
    if (!nota) { toast('Scrivi perché la riapri: il Maestro la legge.'); return; }
    b.disabled = true;
    const { error } = await sb.rpc('consegna_riapri', { p_corso: c, p_tipo: t, p_nota: nota });
    if (error) { toast('Errore: ' + error.message); b.disabled = false; return; }
    toast('Riaperta: ' + c + ' torna al Maestro come revisione. Gli arriva una mail.');
    S.cons = (await sb.from('consegne').select('*')).data || S.cons;
    S.arc = (await sb.rpc('arcipelago')).data || S.arc; await render(true); return;
  }
  if (a === 'scaricascheda') { try { await CZ.flush?.(); const cc = S.arc.find((x) => x.codice === b.dataset.c); await CZ.scaricaScheda(b.dataset.c, cc ? specNome(cc) : ''); } catch (err) { toast('Non riesco a creare il file: ' + (err.message || err)); } return; }
  if (a === 'vaicorso') { S.czCode = b.dataset.c; location.hash = '#/corso'; return; }
  if (a === 'vaibudget') { S.czCode = b.dataset.c; location.hash = '#/budget'; return; }
  if (a === 'approva') {
    const row = b.closest('[data-uid]'); const r = $('[data-r]', row).value; const am = $('[data-a]', row).value; const co = $('[data-c]', row).value;
    if (r === 'maestro' && !co) return toast('Scegli il corso');
    if (r === 'ambito' && !am) return toast('Scegli il contesto');
    const res = await sb.rpc('profilo_approva', { p_user: row.dataset.uid, p_ruolo: r, p_ambito: r === 'ambito' ? am : null, p_corso: r === 'maestro' ? co : null });
    if (res.error) return toast(res.error.message);
    toast('Ruolo assegnato'); await render();
  }
  if (a === 'revoca') {
    const row = b.closest('[data-uid]');
    if (!confirm('Liberare il ruolo di questa persona? Potrà rifare la scelta.')) return;
    const res = await sb.rpc('profilo_revoca', { p_user: row.dataset.uid });
    if (res.error) return toast(res.error.message);
    toast('Ruolo liberato'); await render();
  }
});

function keepOb() {
  const v = (id) => $('#' + id)?.value;
  S.profilo = { ...(S.profilo || {}), nome: v('nome') ?? S.profilo?.nome, cognome: v('cognome') ?? S.profilo?.cognome, sezione: v('sezione') ?? S.profilo?.sezione, telefono: v('tel') ?? S.profilo?.telefono };
}

window.addEventListener('hashchange', render);
boot();


/* Tutti i campi di testo si allungano mentre si scrive, senza barra di scorrimento. */
{
  const grow = (t) => { if (!t.offsetParent) return; t.style.height = 'auto'; t.style.height = (t.scrollHeight + 2) + 'px'; };
  const growAll = () => document.querySelectorAll('textarea').forEach(grow);
  let pend = false; const later = () => { if (pend) return; pend = true; requestAnimationFrame(() => { pend = false; growAll(); }); };
  document.addEventListener('input', (e) => { if (e.target.tagName === 'TEXTAREA') grow(e.target); });
  document.addEventListener('toggle', later, true);
  window.addEventListener('resize', later);
  new MutationObserver(later).observe(document.body, { childList: true, subtree: true });
}
