import { docxBlob, scarica } from './docx.js?v=202612151740';
/* Sezioni "Il corso" (momenti + materiali) e "Capi Corso". Modulo autonomo: l'app gli passa sb, esc, toast. */
const etichOrd = (a) => { const l = Array.isArray(a) ? a.filter(Boolean) : []; return l.length ? `Principale: ${l[0]}${l.length > 1 ? ` · Secondarie: ${l.slice(1).join(', ')}` : ''}` : ''; };
const BASI = [['in_tutto', 'in tutto'], ['per_persona', 'per ragazzo'], ['per_pattuglia', 'per pattuglia']];
const NATURA = [['riutilizzabile', 'riutilizzabile'], ['monouso', 'monouso'], ['di_recupero', 'di recupero']];
const PR0 = 720; const PR1 = 810; /* pausa pranzo: 12:00–13:30, non negoziabile */
const FINE_STD = 990; /* termine 16:30, non negoziabile (Erranti) */
const FINE_AVA = 960; /* Avamposto: attività fino alle 16:00, poi lo spostamento al sottocampo */
const FINE_CRO = 1050; /* Crocevia: si finisce alle 17:30, poi il viaggio di rientro */
const APERTURA = 10; const CHIUSURA = 10; /* quadrati di apertura e chiusura automatici; la rielaborazione è automatica ma la sua durata la scrive il Maestro */
const INFO = {
  pianob: ['Piano B', ['Cosa fai se il programma non regge. Vale per tutto il corso e per tutte le istanze: si scrive una volta sola.', 'Deve essere praticabile nello stesso slot orario. È obbligatorio per tutti i corsi, in tutti i contesti. Lo attiva il Responsabile di Contesto.', 'Pensa a: pioggia o maltempo, caldo eccessivo, ritardo sul programma, materiali mancanti, pochi Capi presenti, un gruppo poco coinvolto, un infortunio.']],
  sicurezza: ['Sicurezza', ['I rischi del tuo corso e come li gestisci: attrezzi, fuoco, acqua, quota, percorsi. Descrivili in concreto.', 'Il Settore Sicurezza li valida e li inserisce nel Piano d\'Emergenza del campo.', 'Il Capo Corso dell\'istanza può fermare il corso in qualsiasi momento in caso di emergenza, e avvisa subito.']],
  scelta: ['Il momento in cui la pattuglia decide', ['Almeno una volta, durante la giornata, la pattuglia decide davvero. E la sua scelta cambia come va la giornata.', 'Il test: se scegliesse il contrario, la giornata andrebbe diversamente? Se no, non è ancora una scelta vera.', 'Non vale: un voto con la scelta già fatta, opzioni costruite per portarli dove vuoi tu, un parere chiesto e poi ignorato. Offri 2–3 strade che accetteresti davvero tutte.', 'Esempio, Pionierismo: la pattuglia decide se il ponte sarà alto o basso. Alto: servono due legature in più e una prova di carico. Basso: si passa subito alla prova di portata.']],
  livello: ['Quanto guida la pattuglia', ['Dichiara quanto, in questo corso, decide la pattuglia. Non c\'è un livello giusto: conta che sia onesto e che si veda nella giornata.', 'Consultazione: raccogli idee e pareri, poi decidi tu e spieghi perché. Se la decisione è già presa, chiamala consultazione, non protagonismo.', 'Collaborazione: decidete insieme, alla pari, su una parte della giornata.', 'Protagonismo reale: decidono loro, dentro i confini che hai dichiarato (sicurezza, tempi, spazi, valori). Tu sostieni, non guidi.', 'Dichiarare il livello evita aspettative sbagliate e riduce la partecipazione di facciata. Dillo anche ai ragazzi all\'inizio: «Qui decidete voi alcune cose vere. Non tutto: vi dico subito cosa non si può cambiare, ma il resto è vostro.»', 'Qualunque livello scegli, in un momento la pattuglia decide davvero: è il requisito, e si scrive qui sotto.']],
  partecip: ['Inclusione: far partecipare tutti', ['Includere non è fare tutto uguale per tutti: è progettare perché tutti possano contribuire davvero, con dignità e senza vergogna.', 'La regola semplice: se un\'attività richiede un solo modo di partecipare, qualcuno resta fuori. Prevedi almeno due modi tra fare, parlare, costruire, dimostrare, documentare, e ruoli diversi.', '## Perché conta', '- Senza accessibilità il protagonismo diventa per pochi: partecipano davvero solo i più estroversi, i più forti, chi fa meno fatica a esporsi.', '- Con più modi di partecipare la partecipazione è più ampia (non solo presenza), il clima è migliore e ruoli diversi fanno emergere competenze diverse.', '## Come si fa', '- Uno, due, quattro, tutti: un minuto di riflessione da soli, poi in coppie, poi in quattro, poi tutti insieme. Evita che decidano sempre i più sicuri.', '- Ruoli veri, che servono: facilitatore, chi tiene il tempo, chi racconta agli altri, chi cura il clima, chi gestisce i materiali. Se lo togli, qualcosa si ferma.', '- Più canali: parola, coppie, bigliettini. Riducono la pressione di dover parlare davanti a tutti.', '- Ritmo sostenibile: alterna momenti attivi e momenti più calmi.', '- Prevedibilità: di\' cosa succede ora e cosa dopo.', '- Pausa legittimata: fermarsi un momento non è un disonore.', '## Come ti accorgi che manca', '- Decidono sempre i più sicuri e i più chiassosi.', '- Chi parla poco non ha un compito vero.', '- Un ruolo vale «fare il pubblico».', '## Cosa scrivere nel campo', 'Un momento concreto, con due ragazzi diversi: cosa fa chi parla molto e cosa fa chi parla poco. Se i due hanno compiti di pari valore, ci sei.']],
  attivita: ['La scheda attività per il Reparto', ['Al rientro è la pattuglia che propone al suo Reparto un\'attività su quello che ha imparato, e la conduce. Il Capo Reparto non la prepara: ascolta, aiuta a trovare l\'occasione.', 'Questa è la scheda che la pattuglia si porta a casa. Deve bastarle per farlo senza di te: scrivila completa, non riassunta.', 'La domanda guida di ogni corso: cosa porterò nel mio Reparto tra un mese grazie a questo corso?', 'Noi Responsabili la leggiamo per capire se l\'attività funziona davvero: obiettivi, cosa si fa, scaletta con i tempi, materiali e quanto può essere utile al Reparto.']],
  output: ['Output concreto', ['È quello che la pattuglia porta a casa. Si decide prima del campo e si verifica a fine giornata: si vede, c’è o non c’è. Non «hanno imparato».', 'Deve essere della pattuglia, e la pattuglia deve poterlo raccontare, mostrare o insegnare ad altri, in Reparto. Domanda guida: «Cosa porterò nel mio Reparto grazie a questo corso?»', '## Esempi', '- Una scaletta di fuoco di bivacco pronta da riusare in Reparto (Fuochismo).', '- Un ponte che regge il peso di tutta la pattuglia, con la scheda per rifarlo (Pionierismo).', '- Un menu cotto sul fuoco per sei persone, con la lista della spesa (Cucina).', '- Un filmato di un minuto montato dalla pattuglia (Videomaking).', '- Una mappa del percorso disegnata dalla pattuglia, con tappe e pericoli (Hike).', '## Come si scrive e si controlla', '- Lo scrivi in una frase, adesso, prima del campo.', '- Spezzalo in pezzi finiti: meglio tre cose complete che una a metà. Dividi in tappe, ognuna con un risultato visibile.', '- La tecnica serve a qualcosa di vero: le legature si imparano costruendo la mensa, non su una corda appesa.', '- A fine giornata qualcuno può dire «sì, c’è», oppure «no». Chiedi di mostrarlo o insegnarlo a un’altra pattuglia; se il risultato è parziale, mostralo comunque: si impara anche da lì.', '- Collegalo alla scheda con cui la pattuglia, al rientro, propone un’attività al suo Reparto.', '## Non vale', '- «Hanno imparato» o «sanno fare il nodo»: non si vede.', '- Il nodo che si fa e si disfa dieci volte «così lo imparate».', '- Un progetto lasciato a metà, con solo la stanchezza a fine giornata.', '- Qualcosa che resta agli adulti e non va a casa con la pattuglia.']],
  sdg: ['Obiettivi di sviluppo sostenibile (facoltativo)', ['Gli SDG sono gli obiettivi ONU per un mondo più sostenibile. Servono da bussola: su quale tema, più grande del corso, stiamo incidendo?', 'Scegline uno, al massimo due. Sempre con un collegamento concreto: dall’obiettivo a un’azione vera del corso.', '## Cosa evitare', '- Farne una lezione, o chiedere ai ragazzi di spiegare l’SDG.', '- Usarne troppi insieme.', '- Il collegamento decorativo: se il corso non cambia per quell’obiettivo, non c’è.', '## Esempio', 'Corso di Cucina, SDG 12 (consumo e produzione responsabili): la pattuglia cucina con quello che c’è e non spreca niente.', 'Non è obbligatorio: se il collegamento non c’è, lascia vuoto.']],
  benessere: ['Benessere e Brave Space', ['Come stanno i ragazzi durante la giornata: acqua, ombra, pause, bisogni particolari.', 'Il corso è un Brave Space: ci si mette alla prova e si può anche fallire, ma nessuno viene sminuito, escluso o lasciato solo. Non promettiamo zero disagio: promettiamo che il disagio non diventi danno.', '## Brave Space: poche regole, agite', '- Rispetto: niente sarcasmo, niente attacchi.', '- Parlo per me: dico «io», non «voi» o «tutti».', '- Ascolto: non interrompo.', '- Critico le idee, non le persone.', '- Chi parla tanto lascia spazio, chi parla poco si fa avanti.', '- Diritto di passare: nessuno è obbligato a condividere cose personali.', 'Meglio 5 regole rispettate che 12 ignorate. Se scricchiola, intervieni subito: «Stop: qui critichiamo le idee, non le persone. Riformuliamo.»', '## In pratica', '- Normalizza chiedere aiuto: «se ti pesa, puoi dirlo». Resta su «cosa ti serve adesso?», senza fare lo psicologo.', '- Ciò che è delicato non diventa pettegolezzo, né dentro né fuori il gruppo.', '- Sai a chi passare la situazione quando non basta: il Capo Corso, poi il Maestro, poi il Responsabile di Contesto.', '- Prevedi la decompressione: una pausa, uno spazio calmo o un cambio di compito, senza disonore. Dopo la parte più dura, una pausa per respirare.', 'Stanchezza, fame, caldo e attese aumentano i conflitti: prevenire vuol dire anche gestire ritmo e pause.']],
};
const SDG = ['Sconfiggere la povertà', 'Sconfiggere la fame', 'Salute e benessere', 'Istruzione di qualità', 'Parità di genere', 'Acqua pulita e servizi igienico-sanitari', 'Energia pulita e accessibile', 'Lavoro dignitoso e crescita economica', 'Imprese, innovazione e infrastrutture', 'Ridurre le disuguaglianze', 'Città e comunità sostenibili', 'Consumo e produzione responsabili', 'Lotta contro il cambiamento climatico', 'La vita sott’acqua', 'La vita sulla terra', 'Pace, giustizia e istituzioni forti', 'Partnership per gli obiettivi'];
const infoBtn = (k) => `<button type="button" class="ibtn" data-info="${k}" aria-label="Spiegazione: ${INFO[k][0]}">i</button>`;
const SITUAZIONI = ['Pioggia o maltempo', 'Caldo eccessivo', 'Ritardo sul programma', 'Materiali mancanti', 'Infortunio', 'Gruppo poco coinvolto', 'Pochi Capi presenti'];
const STATI = [['Da contattare', '#4a5599'], ['Contattato', '#ffc233'], ['Ci sta', '#3de0b5'], ['Non può', '#ff5d4a']];

export function createCorso({ sb, esc, toast }) {
  const Z = { code: null, info: null, mom: [], mat: [], capi: [], q: null, open: new Set(), timers: {}, pend: {} };
  const num = (v) => { const n = parseFloat(String(v).replace(',', '.')); return Number.isFinite(n) ? n : 0; };
  const dstart = () => { const d = Z.info?.ambito === 'Crocevia' ? '10:00' : Z.info?.ambito === 'Avamposto' ? '09:30' : '09:00'; try { return localStorage.getItem('at_dstart') || d; } catch { return d; } };
  const toMin = (t) => { if (!t) return null; const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  const hhmm = (m) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  const durFmt = (m) => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ' ' + (m % 60) + ' min' : ''}` : `${m} min`);

  /* ---------- salvataggio ---------- */
  function status(txt) { document.querySelectorAll('.czsave').forEach((e) => { e.textContent = txt; }); }
  async function send(k) {
    const x = Z.pend[k]; if (!x) return; delete Z.pend[k]; clearTimeout(Z.timers[k]);
    const { error } = await sb.from(x.table).update(x.body).eq('id', x.id);
    status(error ? 'Errore: ' + error.message : 'Salvato · ' + new Date().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }));
  }
  function patch(table, id, obj) {
    const k = table + id;
    Z.pend[k] = { table, id, body: { ...(Z.pend[k]?.body || {}), ...obj } };
    clearTimeout(Z.timers[k]); status('Salvo…');
    Z.timers[k] = setTimeout(() => send(k), 600);
  }
  const flush = () => Promise.all(Object.keys(Z.pend).map(send));

  /* ---------- calcoli ---------- */
  const mult = (m) => (m.base === 'per_persona' ? Math.ceil(Z.info.ragazzi_per_istanza) : m.base === 'per_pattuglia' ? Math.ceil(Z.info.pattuglie_per_istanza) : 1);
  const perIst = (m) => num(m.quantita) * mult(m);
  const totale = (m) => perIst(m) * Z.info.istanze * (m.riutilizzabile ? 1 : Z.info.giorni);
  const natura = (m) => (m.riutilizzabile ? 'riutilizzabile' : m.di_recupero ? 'di_recupero' : 'monouso');
  const sumSc = (m) => (m.scaletta || []).reduce((a, r) => a + (Number(r.dur) || 0), 0);
  function syncDur(m) { const t = sumSc(m); if (t > 0 && m.durata_min !== t) { m.durata_min = t; patch('momenti', m.id, { durata_min: t }); } }
  const f1 = (n) => (Math.round(n * 100) / 100).toLocaleString('it-IT');
  const riel = () => Math.max(0, parseInt(Z.q?.rielaborazione_min, 10) || 0);
  const fineGiorno = () => (Z.info?.ambito === 'Crocevia' ? FINE_CRO : Z.info?.ambito === 'Avamposto' ? FINE_AVA : FINE_STD);
  const BLK = [['mattino', 'Mattino'], ['pomeriggio', 'Pomeriggio']];
  function timeline() {
    const d0 = toMin(dstart()); const fine = fineGiorno(); const finePom = fine - riel() - CHIUSURA; const out = [];
    for (const [blk] of BLK) {
      let t = blk === 'mattino' ? d0 + APERTURA : PR1;
      for (const m of Z.mom.filter((x) => x.blocco === blk)) {
        const fisso = toMin(m.ora_fissa ? m.ora_fissa.slice(0, 5) : null);
        const start = fisso ?? t; const end = start + (m.durata_min || 0);
        const warn = fisso != null && fisso < t ? "L'ora fissa cade prima della fine del momento precedente"
          : (blk === 'mattino' && end > PR0) ? 'finisce dopo le 12:00, quando comincia la pausa pranzo'
          : (blk === 'pomeriggio' && end > finePom) ? `finisce dopo le ${hhmm(finePom)}, quando comincia la rielaborazione` : '';
        out.push({ id: m.id, start, end, conflitto: !!warn, warn });
        t = end;
      }
    }
    return out;
  }
  function tableRows(tl) {
    const fine = fineGiorno(); const d0 = toMin(dstart());
    const rows = tl.map((t) => { const m = Z.mom.find((x) => x.id === t.id); return { s: t.start, e: t.end, label: m.titolo || 'Senza titolo', chi: m.affidato_a, warn: t.warn }; });
    rows.push({ s: d0, e: d0 + APERTURA, label: 'Quadrato di apertura', auto: true });
    rows.push({ s: PR0, e: PR1, label: 'Pausa pranzo', fixed: true });
    rows.push({ s: fine - riel() - CHIUSURA, e: riel() ? fine - CHIUSURA : null, label: 'Momento di rielaborazione' + (riel() ? '' : ' · durata da scrivere'), auto: true });
    rows.push({ s: fine - CHIUSURA, e: fine, label: 'Quadrato di chiusura', auto: true });
    rows.sort((x, y) => x.s - y.s);
    return rows;
  }
  function tableHtml(tl) {
    const rows = tableRows(tl);
    return `<div class="tt">${rows.map((r) => `<b${r.warn ? ' style="color:var(--coral)"' : ''}>${hhmm(r.s)}${r.e ? '–' + hhmm(r.e) : ''}</b><span>${esc(r.label)}${r.fixed ? ' <small class="fix">non negoziabile</small>' : ''}${r.auto ? ' <small class="fix">automatico</small>' : ''}${r.chi ? ` <small>· ${esc(r.chi)}</small>` : ''}${r.warn ? ` <small style="color:var(--coral)">· ${r.warn}</small>` : ''}</span><small>${r.e ? durFmt(r.e - r.s) : ''}</small>`).join('')}</div>`;
  }

  /* ---------- caricamento ---------- */
  async function loadCorso(code) {
    Z.code = code;
    const [i, m, a, q, sc] = await Promise.all([
      sb.from('corsi').select('*').eq('codice', code).single(),
      sb.from('momenti').select('*').eq('corso', code).order('ordine'),
      sb.from('materiali').select('*').eq('corso', code).order('nome'),
      sb.from('corso_quadro').select('*').eq('corso', code).maybeSingle(),
      sb.from('schede').select('dati').eq('corso', code).maybeSingle(),
    ]);
    if (i.error) throw i.error; if (m.error) throw m.error; if (a.error) throw a.error; if (q.error) throw q.error;
    let quadro = q.data;
    if (!quadro) { const ins = await sb.from('corso_quadro').insert({ corso: code }).select().single(); quadro = ins.data || null; }
    Z.info = i.data; Z.mom = (m.data || []).map((x) => ({ ...x, blocco: x.blocco === 'pomeriggio' ? 'pomeriggio' : 'mattino', scaletta: (Array.isArray(x.scaletta) ? x.scaletta : []).map((r) => ({ titolo: r.titolo ?? r.fase ?? '', dur: Number(r.dur) || 0, cosa: r.cosa ?? r.testo ?? '' })) })); Z.mom.sort((x, y) => (x.blocco === y.blocco ? x.ordine - y.ordine : x.blocco === 'mattino' ? -1 : 1)); Z.mat = a.data || []; Z.q = quadro || { id: null, piano_b: [] }; Z.dati = (sc && sc.data && sc.data.dati) || {}; Z.cap = Z.dati.capacita || '';
  }

  /* ---------- il corso ---------- */
  const opt = (arr, cur) => arr.map(([v, l]) => `<option value="${v}" ${v === cur ? 'selected' : ''}>${l}</option>`).join('');
  function matRow(m) {
    const d = `data-t="materiali" data-id="${m.id}"`;
    return `<div class="mrow" data-mid="${m.id}"><input ${d} data-k="nome" value="${esc(m.nome)}" placeholder="Cosa serve" aria-label="Materiale">
    <input ${d} data-k="quantita" data-n="1" inputmode="decimal" value="${esc(m.quantita)}" aria-label="Quantità" style="max-width:76px">
    <select ${d} data-k="base" aria-label="Base">${opt(BASI, m.base)}</select>
    <select ${d} data-k="natura" aria-label="Natura">${opt(NATURA, natura(m))}</select>
    <label class="note" style="display:flex;align-items:center;gap:6px;font-size:13px;font-weight:700;white-space:nowrap"><input ${d} data-k="da_casa" type="checkbox" ${m.da_casa ? 'checked' : ''} style="width:auto"> Lo portano i ragazzi da casa</label>
    ${m.da_casa ? '<span class="note" style="flex:2 1 240px;font-size:13px">A carico dei ragazzi: non entra nel budget.</span>' : `<input ${d} data-k="link" type="url" value="${esc(m.link || '')}" placeholder="Link per l'acquisto (es. Amazon)" aria-label="Link per l'acquisto" style="flex:2 1 240px">
    <input ${d} data-k="costo_unitario" inputmode="decimal" value="${m.costo_unitario != null ? String(m.costo_unitario).replace('.', ',') : ''}" placeholder="€ a pezzo" aria-label="Costo di un pezzo in euro" style="max-width:104px;flex:0 1 104px">`}
    <span class="tot" data-mc="${m.id}"></span><button class="x" data-cz="delmat" data-id="${m.id}" aria-label="Elimina materiale">✕</button></div>`;
  }
  function quadroHtml() {
    const q = Z.q || {};
    if (!q.id) return '<p class="note">Non riesco a caricare questa parte: ricarica la pagina.</p>';
    const d = `data-t="corso_quadro" data-id="${q.id}"`;
    const fld = (k, label, ph) => `<div class="fld"><label>${label}</label><textarea rows="4" ${d} data-k="${k}" placeholder="${ph}">${esc(q[k])}</textarea></div>`;
    const inp = (k, label) => `<div class="fld"><label>${label}</label><input type="text" ${d} data-k="${k}" value="${esc(q[k])}"></div>`;
    const pb = Array.isArray(q.piano_b) ? q.piano_b : [];
    const testo = pb.map((r) => (r.a || '').trim()).filter(Boolean).join('\n\n');
    return `<div class="form">
      <div class="fld"><label>Piano B ${infoBtn('pianob')}</label><textarea rows="4" data-pb="p" data-s="Piano B">${esc(testo)}</textarea></div>
      ${fld('sicurezza_rischi', 'Sicurezza ' + infoBtn('sicurezza'), '')}${fld('benessere_note', 'Benessere ' + infoBtn('benessere'), '')}
</div>`;
  }
  function scalettaHtml(m) {
    const sc = m.scaletta || [];
    return `<div class="fld"><label>Scaletta del momento <small>· ogni passo con la sua durata: la somma è la durata del momento</small></label><div class="list" style="gap:8px">${sc.map((r, j) => `<div class="srow2"><span class="sct" data-sct="${m.id}|${j}"></span>
      <input type="number" min="5" step="5" inputmode="numeric" data-sc="${m.id}" data-j="${j}" data-f="dur" value="${r.dur || ''}" placeholder="min" aria-label="Durata in minuti">
      <input type="text" data-sc="${m.id}" data-j="${j}" data-f="titolo" value="${esc(r.titolo)}" placeholder="Titolo del passo" aria-label="Titolo del passo">
      <span class="smv"><button data-cz="upfase" data-id="${m.id}" data-j="${j}" ${j === 0 ? 'disabled' : ''} aria-label="Sposta su">↑</button><button data-cz="downfase" data-id="${m.id}" data-j="${j}" ${j === sc.length - 1 ? 'disabled' : ''} aria-label="Sposta giù">↓</button><button class="x" data-cz="delfase" data-id="${m.id}" data-j="${j}" aria-label="Elimina passo">✕</button></span>
      <textarea rows="2" data-sc="${m.id}" data-j="${j}" data-f="cosa" placeholder="Cosa si fa in questo passo, in modo specifico" aria-label="Cosa si fa in questo passo">${esc(r.cosa)}</textarea></div>`).join('')}</div>
      <div class="row" style="align-items:center;gap:12px"><button class="btn alt sm" data-cz="addfase" data-id="${m.id}">+ passo</button><span class="note" data-sctot="${m.id}" style="margin:0"></span></div></div>`;
  }
  function momHtml(m, i, tl, can) {
    const fld = (k, label, ph, rows = 2) => `<div class="fld"><label>${label}</label><textarea rows="${rows}" data-t="momenti" data-id="${m.id}" data-k="${k}" placeholder="${ph || ''}">${esc(m[k])}</textarea></div>`;
    const inp = (k, label, type = 'text', extra = '') => `<div class="fld"><label>${label}</label><input type="${type}" data-t="momenti" data-id="${m.id}" data-k="${k}" ${extra} value="${esc(k === 'ora_fissa' ? (m[k] || '').slice(0, 5) : m[k])}"></div>`;
    const somma = sumSc(m) > 0;
    return `<details class="mom" data-mom="${m.id}" ${Z.open.has(m.id) ? 'open' : ''}><summary><span class="n">${i + 1}</span><b data-ttl="${m.id}">${esc(m.titolo)}</b><span class="when" data-when="${m.id}"></span>
      ${can ? `<span class="mv"><button data-cz="up" data-id="${m.id}" ${Z.mom[i - 1]?.blocco !== m.blocco ? 'disabled' : ''} aria-label="Sposta su">↑</button><button data-cz="down" data-id="${m.id}" ${Z.mom[i + 1]?.blocco !== m.blocco ? 'disabled' : ''} aria-label="Sposta giù">↓</button><button data-cz="delmom" data-id="${m.id}" aria-label="Elimina questo momento" title="Elimina questo momento">✕</button></span>` : ''}</summary>
      <fieldset class="mbody form" style="border:0;padding:0;margin:0;min-width:0" ${can ? '' : 'disabled'}>
      <div class="row" style="gap:12px">${inp('titolo', 'Titolo del momento')}<div class="fld"><label>Quando</label><select data-t="momenti" data-id="${m.id}" data-k="blocco">${opt(BLK, m.blocco)}</select></div>${inp('durata_min', 'Durata (minuti)' + (somma ? ' <small>· somma della scaletta</small>' : ''), 'number', `min="5" step="5" style="max-width:120px" ${somma ? 'readonly' : ''}`)}${inp('ora_fissa', 'Ora fissa <small>· solo se non può slittare</small>', 'time')}${inp('affidato_a', 'Chi lo conduce')}</div>
      ${fld('cosa_si_fa', 'Cosa si fa <small>· in generale</small>', 'In due frasi: cosa fanno i ragazzi in questo momento. Il dettaglio sta nella scaletta qui sotto.', 3)}
      ${scalettaHtml(m)}
      ${can ? `<div><button class="btn alt sm" data-cz="delmom" data-id="${m.id}" style="color:var(--coral)">Elimina questo momento</button></div>` : ''}</fieldset></details>`;
  }
  function totaliHtml() {
    const g = {};
    Z.mat.forEach((m) => { const k = (m.nome || '').trim().toLowerCase() + '|' + natura(m) + '|' + (m.da_casa ? 'c' : ''); g[k] = g[k] || { nome: m.nome, nat: natura(m), casa: !!m.da_casa, per: 0, tot: 0, cost: 0, conCosto: false, n: 0 }; g[k].per += perIst(m); g[k].tot += totale(m); if (!m.da_casa && m.costo_unitario != null && m.costo_unitario !== '') { g[k].cost += totale(m) * num(m.costo_unitario); g[k].conCosto = true; } g[k].n++; });
    const rows = Object.values(g).filter((r) => r.nome).sort((a, b) => a.nome.localeCompare(b.nome, 'it'));
    if (!rows.length) return '<span class="note">Quando aggiungi i materiali, qui compaiono i totali per tutto il campo.</span>';
    return `<div class="trow head"><span>Materiale</span><span>Per istanza</span><span>Totale corso</span><span>Costo</span></div>${rows.map((r) => `<div class="trow"><span>${esc(r.nome)}${r.nat ? ` <small class="muted">· ${NATURA.find((n) => n[0] === r.nat)[1]}${r.casa ? ' · da casa' : ''}</small>` : ''}</span><span>${f1(r.per)}</span><b>${f1(r.tot)}</b><span>${r.casa ? 'a carico dei ragazzi' : r.conCosto ? '€ ' + f1(r.cost) : '—'}</span></div>`).join('')}<div class="trow"><span><b>Costo stimato</b> <small class="muted">· solo dove hai indicato il costo</small></span><span></span><span></span><b>€ ${f1(rows.reduce((x, r) => x + r.cost, 0))}</b></div>`;
  }
  function refreshDerived() {
    const tl = timeline();
    tl.forEach((t) => { const e = document.querySelector(`[data-when="${t.id}"]`); if (e) { e.textContent = `${hhmm(t.start)}–${hhmm(t.end)}`; e.style.color = t.conflitto ? 'var(--coral)' : ''; e.title = t.warn || ''; } });
    Z.mom.forEach((m) => {
      const t0 = tl.find((x) => x.id === m.id); const sum = sumSc(m);
      const du = document.querySelector(`[data-t="momenti"][data-id="${m.id}"][data-k="durata_min"]`); if (du) { if (sum > 0) { du.value = sum; du.readOnly = true; } else du.readOnly = false; }
      let c = t0 ? t0.start : null;
      (m.scaletta || []).forEach((r, j) => { const e3 = document.querySelector(`[data-sct="${m.id}|${j}"]`); if (e3) e3.textContent = c != null ? hhmm(c) : ''; if (c != null) c += Number(r.dur) || 0; });
      const tot = document.querySelector(`[data-sctot="${m.id}"]`); if (tot) tot.textContent = sum > 0 ? `Il momento dura ${durFmt(sum)}${t0 ? ` · ${hhmm(t0.start)}–${hhmm(t0.end)}` : ''}` : '';
    });
    const tt = document.getElementById('cztable'); if (tt) tt.innerHTML = Z.mom.length ? tableHtml(tl) : '<span class="note">Quando aggiungi i momenti, qui compare il time table della giornata.</span>';
    const tot = Z.mom.reduce((s, m) => s + (m.durata_min || 0), 0);
    const e = document.getElementById('czdur'); if (e) e.textContent = durFmt(tot);
    Z.mat.forEach((m) => { const e2 = document.querySelector(`[data-mc="${m.id}"]`); if (e2) e2.textContent = `${f1(perIst(m))} / ist. · ${f1(totale(m))} tot.${m.da_casa ? ' · da casa' : m.costo_unitario != null && m.costo_unitario !== '' ? ' · € ' + f1(totale(m) * num(m.costo_unitario)) : ''}`; });
    const t = document.getElementById('cztot'); if (t) t.innerHTML = totaliHtml();
  }
  const selector = (scope) => (scope.length > 1 ? `<div class="fld" style="max-width:360px"><label for="czsel">Corso</label><select id="czsel">${scope.map((c) => `<option value="${c.codice}" ${c.codice === Z.code ? 'selected' : ''}>${c.codice} · ${esc(c.nome)}</option>`).join('')}</select></div>` : '');

  const TT = {
    Crocevia: [['09:00', 'Viaggio di andata', '60 min'], ['10:00', 'Quadrato di apertura', '10 min', 2], ['10:10', 'Attività del mattino', '1 h 50 min'], ['12:00', 'Pausa pranzo', '', 1], ['13:30', 'Attività del pomeriggio', '', 0], ['—', 'Momento di rielaborazione · durata libera', '', 2], ['17:20', 'Quadrato di chiusura', '10 min', 2], ['17:30', 'Viaggio di rientro', '60 min']],
    Avamposto: [['09:00', 'Spostamento verso l\'area', '30 min'], ['09:30', 'Quadrato di apertura', '10 min', 2], ['09:40', 'Attività del mattino', '2 h 20 min'], ['12:00', 'Pausa pranzo', '', 1], ['13:30', 'Attività del pomeriggio', '', 0], ['—', 'Momento di rielaborazione · durata libera', '', 2], ['15:50', 'Quadrato di chiusura', '10 min', 2], ['16:00', 'Termine', '', 1], ['16:00', 'Spostamento al sottocampo', '30 min']],
    std: [['09:00', 'Quadrato di apertura', '10 min', 2], ['09:10', 'Attività del mattino', '2 h 50 min'], ['12:00', 'Pausa pranzo', '', 1], ['13:30', 'Attività del pomeriggio', '', 0], ['—', 'Momento di rielaborazione · durata libera', '', 2], ['16:20', 'Quadrato di chiusura', '10 min', 2], ['16:30', 'Termine', '', 1]],
  };
  function timetable(i) {
    const rows = TT[i.ambito] || TT.std; const nome = i.ambito === 'Crocevia' ? 'Crocevia' : i.ambito === 'Avamposto' ? 'Avamposto' : 'Erranti';
    return `<section class="panel"><h2 class="h2" style="margin-bottom:2px">La giornata tipo · ${nome}</h2><p class="note" style="margin:0">${i.ambito === 'Crocevia' ? 'Gli orari sono orientativi, tranne le 12:00.' : 'Gli orari sono orientativi, tranne le <b>12:00</b> e le <b>' + (i.ambito === 'Avamposto' ? '16:00' : '16:30') + '</b>.'} Quelli segnati «non negoziabili» non si spostano: i momenti si disegnano dentro questa cornice.</p>
      <div class="tt">${rows.map(([h, t, d, f]) => `<b>${h}</b><span>${t}${f === 2 ? ' <small class="fix">automatico</small>' : f ? ' <small class="fix">non negoziabile</small>' : ''}</span><small>${d}</small>`).join('')}</div></section>`;
  }
  const ACC = { Erranti: '12997A', Avamposto: 'B7790A', Crocevia: 'D6402F' };
  async function scaricaScheda(code, specNome) {
    await loadCorso(code); const d = Z.dati || {}; const i = Z.info; const q = Z.q || {}; const tl = timeline(); const r = rq();
    const v = (x) => (String(x ?? '').trim() || '—'); const titolo = String(d.titolo || i.nome || '').trim();
    const B = [{ t: 'cover', kicker: `Avventure Tecniche · Campo Nazionale 2027 · ${i.ambito}`, title: titolo || i.nome, sub: `${code} · ${specNome || ''} · aggiornata il ${new Date().toLocaleDateString('it-IT')}` }];
    const sez = [['corso', 'Il corso in breve'], ['giornata', 'La giornata'], ['scelta', 'Scelta e partecipazione'], ['materiali', 'Materiali'], ['quadro', 'Piano B, sicurezza e benessere'], ['reparto', 'Scheda attività: la propone la pattuglia al Reparto']];
    const H = (a) => ({ t: 'h1', num: String(sez.findIndex((x) => x[0] === a) + 1).padStart(2, '0'), text: sez.find((x) => x[0] === a)[1], anchor: a });
    B.push(H('corso'));
    [['Cosa si fa', d.cosa], ['Cosa si porta a casa', d.output], ['Output concreto: cosa resta in mano alla pattuglia', rq().output_concreto], ['Specialità principale', specNome], ['Specialità secondarie', Array.isArray(d.specialita_collegate) ? d.specialita_collegate.join(' · ') : ''], ['Prova di PO', d.prova_n ? `${specNome} · prova ${d.prova_n}: ${d.prova}` : d.prova], ['Impegno fisico', d.fisico], ['Cosa vi serve per partire', d.capacita], ['Etichette (la prima è la principale)', etichOrd(d.etichette)], ['Tre domande del livello (sì/no)', (Array.isArray(d.domande_livello) ? d.domande_livello.filter((x) => String(x || '').trim()).map((x, n) => `${n + 1}. ${String(x).trim()}`).join('\n') : '')]].forEach(([l, t]) => B.push({ t: 'lab', label: l, text: v(t) }));
    B.push(H('giornata'));
    B.push({ t: 'table', widths: [1700, 4900, 1700, 1338], rows: [['Orario', 'Momento', 'Chi', 'Durata'], ...tableRows(tl).map((x) => [hhmm(x.s) + (x.e ? '–' + hhmm(x.e) : ''), x.label + (x.fixed ? ' (non negoziabile)' : x.auto ? ' (automatico)' : ''), x.chi || '', x.e ? durFmt(x.e - x.s) : ''])] });
    for (const [blk, nome] of BLK) {
      const ms = Z.mom.filter((m) => m.blocco === blk); if (!ms.length) continue;
      B.push({ t: 'h2', text: nome });
      for (const m of ms) {
        const t0 = tl.find((x) => x.id === m.id);
        B.push({ t: 'mom', title: m.titolo || 'Senza titolo', when: [t0 ? `${hhmm(t0.start)}–${hhmm(t0.end)}` : '', m.affidato_a ? `conduce ${m.affidato_a}` : ''].filter(Boolean).join(' · '), text: m.cosa_si_fa });
        const sc = m.scaletta || []; if (sc.length) { let c = t0 ? t0.start : null; B.push({ t: 'table', widths: [900, 1000, 2400, 5338], rows: [['Ora', 'Durata', 'Passo', 'Cosa si fa'], ...sc.map((x) => { const h = c != null ? hhmm(c) : ''; if (c != null) c += Number(x.dur) || 0; return [h, x.dur ? `${x.dur} min` : '', x.titolo, x.cosa]; })] }); }
      }
    }
    B.push(H('scelta'));
    const esiti = (r.scelta.esiti || []).map((e) => String(e || '').trim()).filter(Boolean);
    B.push({ t: 'lab', label: 'Quanto guida la pattuglia', text: (LIVELLI.find((l) => l[0] === r.livello) || [0, '—'])[1] });
    B.push({ t: 'lab', label: 'Il momento in cui la pattuglia decide', text: v(r.scelta.cosa) });
    B.push({ t: 'lab', label: 'Cosa cambia, a seconda di cosa sceglie', text: esiti.length ? esiti.map((e, n) => `Scelta ${'ABCDE'[n] || n + 1}: ${e}`).join('\n') : '—' });
    B.push({ t: 'lab', label: 'Come può partecipare ognuno', text: r.modi.length ? r.modi.map((k) => (MODI.find((m) => m[0] === k) || [0, k])[1]).join(' · ') : '—' });
    B.push({ t: 'lab', label: 'Un esempio: chi fa cosa', text: v(r.modi_dove) });
    const sd = r.sdg.filter(Boolean).map((k) => `SDG ${k} · ${SDG[k - 1] || ''}`);
    B.push({ t: 'lab', label: 'Obiettivi di sviluppo sostenibile', text: sd.length ? sd.join('\n') + (String(r.sdg_come || '').trim() ? '\n' + String(r.sdg_come).trim() : '') : '—' });
    B.push(H('materiali'));
    const mats = Z.mat.filter((m) => (m.nome || '').trim());
    if (mats.length) B.push({ t: 'table', widths: [2900, 1100, 1500, 1200, 2938], rows: [['Materiale (per una istanza)', 'Quantità', 'Base', 'Costo a pezzo', 'Note'], ...mats.map((m) => [m.nome, String(m.quantita ?? ''), (BASI.find((b) => b[0] === m.base) || [0, ''])[1], m.da_casa ? '—' : (m.costo_unitario != null && m.costo_unitario !== '' ? `${String(m.costo_unitario).replace('.', ',')} €` : ''), [m.da_casa ? 'lo portano i ragazzi da casa' : '', (NATURA.find((n) => n[0] === natura(m)) || [0, ''])[1], m.link || ''].filter(Boolean).join(' · ')])] });
    else B.push({ t: 'p', text: '—' });
    B.push(H('quadro'));
    const pb = (Array.isArray(q.piano_b) ? q.piano_b : []).map((x) => (x.a || '').trim()).filter(Boolean).join('\n');
    [['Piano B', pb], ['Sicurezza', q.sicurezza_rischi], ['Benessere', q.benessere_note]].forEach(([l, t]) => B.push({ t: 'lab', label: l, text: v(t) }));
    B.push(H('reparto'));
    B.push({ t: 'p', text: 'Al rientro è la pattuglia che propone questa attività al suo Reparto e la conduce.' });
    B.push({ t: 'lab', label: 'Titolo', text: v(r.att.titolo) }); B.push({ t: 'lab', label: 'Obiettivi', text: v(r.att.obiettivi) }); B.push({ t: 'lab', label: 'Cosa si fa', text: v(r.att.cosa) });
    const ps = r.att.scaletta.filter((x) => String(x.cosa || '').trim() || x.min); let ac = 0;
    B.push({ t: 'lab', label: 'Scaletta con i tempi', text: ps.length ? `Totale ${attMin(r)} min` : '—' });
    if (ps.length) B.push({ t: 'table', widths: [900, 1100, 7338], rows: [['N.', 'Minuti', 'Cosa si fa'], ...ps.map((x, n) => { ac += parseInt(x.min, 10) || 0; return [String(n + 1), x.min ? `${x.min}` : '', x.cosa || '']; })] });
    B.push({ t: 'lab', label: 'Materiali', text: v(r.att.materiali) }); B.push({ t: 'lab', label: 'Quanto può essere utile al Reparto', text: v(r.att.utilita) });
    const nome = `Scheda ${code} ${titolo.replace(/[^\p{L}\p{N} ._-]/gu, '').trim()}`.trim().slice(0, 80);
    scarica(docxBlob(B, { accent: '1E8449', footer: `Avventure Tecniche · CN27 · ${code} ${titolo}`.slice(0, 90) }), nome + '.docx');
  }
  const MODI = [['fare', 'Fare', 'metterci le mani'], ['parlare', 'Parlare', 'raccontare, spiegare, guidare'], ['costruire', 'Costruire', 'progettare e montare'], ['dimostrare', 'Dimostrare', 'far vedere agli altri come si fa'], ['documentare', 'Documentare', 'foto, disegni, appunti']];
  const rq = () => { const r = Z.q.requisiti = (Z.q.requisiti && typeof Z.q.requisiti === 'object') ? Z.q.requisiti : {}; r.scelta = r.scelta || { cosa: '', esiti: ['', ''] }; if (!Array.isArray(r.scelta.esiti) || r.scelta.esiti.length < 2) r.scelta.esiti = [...(r.scelta.esiti || []), '', ''].slice(0, Math.max(2, (r.scelta.esiti || []).length)); r.modi = Array.isArray(r.modi) ? r.modi : []; r.sdg = Array.isArray(r.sdg) ? [r.sdg[0] || '', r.sdg[1] || ''] : ['', '']; r.att = r.att || {}; if (!Array.isArray(r.att.scaletta)) r.att.scaletta = []; while (r.att.scaletta.length < 3) r.att.scaletta.push({ min: '', cosa: '' }); return r; };
  const LIVELLI = [['consultazione', 'Consultazione', 'Danno un parere, decidi tu. Lo tieni in conto davvero.'], ['collaborazione', 'Collaborazione', 'Decidete insieme, alla pari, su una parte della giornata.'], ['protagonismo', 'Protagonismo reale', 'Decidono loro dentro i confini che hai dichiarato. Tu sostieni.']];
  const attMin = (r) => r.att.scaletta.reduce((t, x) => t + (parseInt(x.min, 10) || 0), 0);
  function requisitiHtml(parte) {
    const q = Z.q || {}; if (!q.id) return ''; const r = rq();
    const get = (path) => path.split('.').reduce((o, k) => o?.[k], r) || '';
    const inp = (path, label, ph, rows) => `<div class="fld"><label>${label}</label>${rows ? `<textarea rows="${rows}" data-rq="${path}" placeholder="${esc(ph)}">${esc(get(path))}</textarea>` : `<input type="text" data-rq="${path}" placeholder="${esc(ph)}" value="${esc(get(path))}">`}</div>`;
    const esiti = r.scelta.esiti.map((e, j) => `<div class="row" style="gap:8px;align-items:center"><span class="note" style="margin:0;font-weight:800;min-width:64px">Scelta ${'ABCDE'[j] || j + 1}</span><input type="text" data-rq="scelta.esiti" data-j="${j}" style="flex:1 1 260px" placeholder="${j === 0 ? 'Se sceglie il ponte alto: servono due legature in più e una prova di carico' : 'Se sceglie il ponte basso: si passa subito alla prova di portata'}" value="${esc(e)}">${j >= 2 ? `<button class="x" data-cz="delesito" data-j="${j}" aria-label="Togli questa scelta">✕</button>` : ''}</div>`).join('');
    const passi = r.att.scaletta.map((x, j) => `<div class="row" style="gap:8px;align-items:flex-start"><input type="number" min="0" max="300" step="5" inputmode="numeric" data-rq="att.scaletta" data-j="${j}" data-f="min" value="${esc(x.min ?? '')}" placeholder="min" style="width:76px" aria-label="Minuti del passaggio ${j + 1}"><textarea rows="2" data-rq="att.scaletta" data-j="${j}" data-f="cosa" style="flex:1 1 240px" placeholder="${['Come comincia: cosa dice e fa la pattuglia per aprire', 'Il cuore: cosa si fa, chi fa cosa', 'Come finisce: cosa resta al Reparto'][j] || 'Cosa si fa in questo passaggio'}">${esc(x.cosa || '')}</textarea>${j >= 3 ? `<button class="x" data-cz="delpasso" data-j="${j}" aria-label="Togli questo passaggio">✕</button>` : ''}</div>`).join('');
    const sc = `<section class="panel"><h2 class="h2" style="margin-bottom:12px">Scelta e partecipazione</h2><fieldset style="border:0;padding:0;margin:0;min-width:0;display:flex;flex-direction:column;gap:18px" ${Z.can ? '' : 'disabled'}>
      <div class="fld"><label>1 · Quanto guida la pattuglia? ${infoBtn('livello')} <button type="button" class="spmini" data-spk="protagonismo">💡 Protagonismo</button></label><span class="note" style="margin:0 0 6px">Scegli quello che somiglia di più al tuo corso. Non c'è un livello giusto: conta che sia onesto.</span><div class="row" style="gap:8px">${LIVELLI.map(([k, n, g]) => `<button type="button" class="pillbtn small ${r.livello === k ? 'on' : ''}" data-cz="livello" data-v="${k}" aria-pressed="${r.livello === k}">${n} <small style="opacity:.75;font-weight:600">· ${g}</small></button>`).join('')}</div></div>
      <div class="fld"><label>2 · Il momento in cui la pattuglia decide ${infoBtn('scelta')}</label><span class="note" style="margin:0 0 6px">Qualunque livello tu abbia scelto, in un momento la pattuglia decide davvero. Esempio, Pionierismo: decidono se il ponte sarà alto o basso.</span>${inp('scelta.cosa', '<small>Su cosa decidono?</small>', 'Per esempio: se il ponte sarà alto o basso', 2)}
      <label style="margin-top:6px"><small>Cosa cambia nella giornata, a seconda di cosa scelgono? Servono almeno due scelte diverse.</small></label><div class="list" style="gap:8px">${esiti}</div><div><button class="btn alt sm" data-cz="addesito">+ un'altra scelta</button></div></div>
      <div class="fld"><label>3 · Come può partecipare ognuno ${infoBtn('partecip')}</label><span class="note" style="margin:0 0 6px">Scegli almeno due modi.</span><div class="row" style="gap:8px">${MODI.map(([k, n, g]) => `<button type="button" class="pillbtn small ${r.modi.includes(k) ? 'on' : ''}" data-cz="modo" data-v="${k}" aria-pressed="${r.modi.includes(k)}" title="${g}">${n} <small style="opacity:.75;font-weight:600">· ${g}</small></button>`).join('')}</div>
      ${inp('modi_dove', '<small>Un esempio: chi fa cosa?</small>', 'Per esempio: chi preferisce non parlare disegna la mappa del percorso mentre gli altri la raccontano', 2)}</div>
      <div class="fld"><label>4 · Obiettivi di sviluppo sostenibile <small>· facoltativo, al massimo 2</small> ${infoBtn('sdg')}</label><div class="row" style="gap:8px">${[0, 1].map((j) => `<select data-rq="sdg" data-j="${j}" style="flex:1 1 260px" aria-label="Obiettivo ${j + 1}"><option value="">${j ? 'Un secondo (se serve)' : 'Nessuno'}</option>${SDG.map((n, k) => `<option value="${k + 1}" ${String(r.sdg[j]) === String(k + 1) ? 'selected' : ''}>${k + 1} · ${n}</option>`).join('')}</select>`).join('')}</div>
      ${inp('sdg_come', '<small>Come, nel concreto, il corso lo tocca? Solo se ne hai scelto uno</small>', 'Per esempio: la pattuglia cucina con quello che c’è e non spreca niente', 2)}</div></fieldset></section>`;
    const att = `<section class="panel"><h2 class="h2" style="margin-bottom:2px">La scheda attività: la propone la pattuglia al Reparto ${infoBtn('attivita')}</h2><p class="note" style="margin:0 0 12px">Al rientro è la <b>pattuglia</b> che propone al suo Reparto un'attività su quello che ha imparato, e la conduce. Questa scheda deve bastarle per farlo senza di te. Scrivila completa, non riassunta: noi Responsabili la leggiamo per capire se funziona.</p><fieldset style="border:0;padding:0;margin:0;min-width:0;display:flex;flex-direction:column;gap:14px" ${Z.can ? '' : 'disabled'}>
      ${inp('att.titolo', 'Titolo dell\'attività', 'Per esempio: La serata dei fuochi del Reparto')}
      ${inp('att.obiettivi', 'Gli obiettivi <small>· cosa vuole che il Reparto provi o impari</small>', 'Due o tre obiettivi concreti. Per esempio: accendere il fuoco con un solo fiammifero; capire perché la legna si dispone così', 3)}
      ${inp('att.cosa', 'Cosa si fa <small>· la descrizione intera</small>', 'Come comincia, cosa fa la pattuglia, cosa fanno gli altri ragazzi, come finisce. Chi legge deve poterla immaginare', 5)}
      <div class="fld"><label>La scaletta con i tempi</label><span class="note" style="margin:0 0 6px">Passaggio per passaggio, con i minuti. Almeno tre.</span><div class="list" style="gap:8px">${passi}</div><div class="row" style="gap:12px;align-items:center;margin-top:6px"><button class="btn alt sm" data-cz="addpasso">+ un altro passaggio</button><span class="note" style="margin:0">Totale: <b id="attot">${attMin(r)}</b> min</span></div></div>
      ${inp('att.materiali', 'I materiali <small>· cosa serve, quanto, dove si trova</small>', 'Per esempio: legna secca, 3 fiammiferi a testa, un telo. Si trova in Reparto', 3)}
      ${inp('att.utilita', 'Quanto può essere utile al Reparto <small>· e perché</small>', 'Cosa porta al Reparto, quando conviene riproporla, cosa cambia dopo', 3)}</fieldset></section>`;
    const out = `<section class="panel"><h2 class="h2" style="margin-bottom:2px">Output concreto: cosa resta in mano alla pattuglia ${infoBtn('output')}</h2><p class="note" style="margin:0 0 10px">Non è la frase dell'abstract. Qui scrivi, nero su bianco, l'oggetto o il risultato che la pattuglia porta a casa: deciso prima del campo, verificabile a fine giornata, da raccontare, mostrare o insegnare ad altri. Lo vediamo solo noi.</p><fieldset style="border:0;padding:0;margin:0;min-width:0" ${Z.can ? '' : 'disabled'}>${inp('output_concreto', '<small>Cosa resta in mano alla pattuglia, in una o due frasi</small>', 'Per esempio: una scaletta di fuoco di bivacco scritta dalla pattuglia, con canti e tempi, pronta da riusare in Reparto', 2)}</fieldset></section>`;
    return parte === 'att' ? att : parte === 'out' ? out : sc;
  }
  function abstractHtml(can) {
    const d = Z.dati || {}; const row = (l, t, f, extra = '') => `<div style="padding:10px 0;border-top:1px solid #ffffff14"><div class="kicker" style="color:var(--muted);font-size:11px">${l} ${extra}</div>${String(t || '').trim() ? `<p style="margin:4px 0 0;font-size:15px">${esc(t)}</p>` : '<p class="note" style="margin:4px 0 0"><b>Non è ancora scritto.</b></p>'}</div>`;
    return `<section class="panel"><h2 class="h2" style="margin-bottom:2px">Dall'abstract, per completezza</h2><p class="note" style="margin:0 0 6px">Sono i campi dell'abstract, quelli che vedono i ragazzi e i Capi Reparto: qui in sola lettura, per controllare che la scheda sia coerente. Finiscono anche nel file Word.</p>
      ${row('Titolo', d.titolo, 'f-titolo')}${row('Cosa si fa', d.cosa, 'f-cosa')}${row('Cosa si porta a casa', d.output, 'f-output')}${row('Specialità principale', Z.info?.specialita?.[0] || '', '')}${row('Specialità secondarie', Array.isArray(d.specialita_collegate) ? d.specialita_collegate.join(' · ') : '', '')}${row('Prova di PO', d.prova_n ? `${Z.info?.specialita?.[0] || ''} · prova ${d.prova_n}: ${d.prova}` : d.prova, 'f-prova')}${row('Impegno fisico', d.fisico, '')}${row('Cosa vi serve per partire', d.capacita, 'f-capacita')}${row('Etichette (la prima è la principale)', etichOrd(d.etichette), 'etichette')}${row('Tre domande del livello', Array.isArray(d.domande_livello) ? d.domande_livello.filter((x) => String(x || '').trim()).map((x, n) => `${n + 1}. ${x}`).join(' · ') : '', 'f-lq0')}</section>`;
  }
  const autoCard = (t, d, n) => `<div class="panel autob"><div style="display:flex;flex-wrap:wrap;gap:6px 12px;align-items:baseline"><b>${t}</b><small class="fix">automatico</small><span class="muted" style="font-size:13px;font-weight:700">${d}</span></div><span class="note" style="margin:0;font-size:13px">${n}</span></div>`;
  function blocco(k, nome, tl, can) {
    const mine = Z.mom.map((m, i) => [m, i]).filter(([m]) => m.blocco === k);
    return `<div class="blk"><h3 class="h2" style="margin:6px 0 2px">${nome}</h3><div class="list" style="gap:12px">${mine.map(([m, i]) => momHtml(m, i, tl, can)).join('') || `<div class="panel"><span class="note" style="font-size:14px">Nessun momento ${k === 'mattino' ? 'al mattino' : 'al pomeriggio'} ancora.</span></div>`}</div>${can ? `<div style="margin-top:10px"><button class="btn alt sm" data-cz="addmom" data-blocco="${k}">+ Aggiungi un momento ${k === 'mattino' ? 'al mattino' : 'al pomeriggio'}</button></div>` : ''}</div>`;
  }
  async function viewCorso(code, scope, can, extra, fine) {
    await loadCorso(code); Z.can = can;
    const tl = timeline(); const i = Z.info;
    const html = `${selector(scope)}<div><div class="kicker">Il corso vero</div><h1 class="display h1" style="font-size:clamp(30px,4vw,46px);margin-top:10px">${esc(i.nome)}: <span class="amber">momento per momento</span></h1></div>
    <div><button class="btn" data-act="scaricascheda" data-c="${code}">${can ? 'Scarica la tua scheda' : 'Scarica la scheda'}</button> <span class="note" style="margin-left:8px">${can ? "Un file Word con tutto quello che hai scritto, da condividere anche con chi non è nell'app." : 'Un file Word con quello che il Maestro ha scritto finora.'}</span></div>
    ${extra || ''}
    ${timetable(i)}
    <section class="panel" style="display:flex;flex-wrap:wrap;gap:12px 28px;align-items:center;justify-content:space-between"><span class="note" style="font-size:14px">Ogni giornata ripete lo stesso corso: <b>${i.istanze} istanze</b> in parallelo, <b>${i.giorni} giorni</b>, circa <b>${Math.round(i.ragazzi_per_istanza)} ragazzi</b> e <b>${Math.ceil(i.pattuglie_per_istanza)} pattuglie</b> per istanza (la media: può andare da 25 a 35 ragazzi, tieni un margine). Le quantità dei materiali si scrivono per <b>una</b> istanza: i totali li calcola l'app.</span>
    <div class="row" style="gap:18px;align-items:center"><div class="fld"><label for="dstart">Inizio giornata</label><input id="dstart" type="time" value="${dstart()}" style="max-width:120px"></div><div><div class="kicker" style="color:var(--muted)">Durata</div><b class="display" id="czdur" style="font-size:20px"></b></div></div></section>
    ${can ? '' : '<p class="note">Sola lettura: puoi guardare, non modificare.</p>'}
    <section class="panel"><h2 class="h2" style="margin-bottom:2px">Il time table del corso</h2><p class="note" style="margin:0">Si compone da solo mentre aggiungi i momenti, dentro gli orari fissi. In rosso quello che non li rispetta.</p><div id="cztable"></div></section>
    <div id="czlist" style="display:flex;flex-direction:column;gap:12px">
      ${autoCard('Quadrato di apertura', '10 min', 'Si comincia tutti insieme. È già nel programma: non va scritto.')}
      ${blocco('mattino', 'Mattino', tl, can)}
      ${blocco('pomeriggio', 'Pomeriggio', tl, can)}
      <div class="panel autob"><div style="display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center"><b>Momento di rielaborazione</b><small class="fix">automatico</small><label class="note" style="display:flex;align-items:center;gap:6px;margin:0;font-weight:700">Durata <input type="number" min="5" max="180" step="5" inputmode="numeric" data-t="corso_quadro" data-id="${Z.q?.id}" data-k="rielaborazione_min" value="${Z.q?.rielaborazione_min ?? ''}" placeholder="minuti" ${can ? '' : 'disabled'} style="width:90px"></label></div><span class="note" style="margin:0;font-size:13px">Parlano i ragazzi: cosa ho imparato, cosa porto via. L'adulto ascolta e tiene il tempo. Il momento è già nel programma: scrivi solo quanto dura.</span></div>
      ${autoCard('Quadrato di chiusura', '10 min', 'Si chiude la giornata tutti insieme. È già nel programma: non va scritto.')}</div>
    ${can ? '<span class="save czsave"></span>' : ''}
    ${abstractHtml(can)}
    <section class="panel"><h2 class="h2" style="margin-bottom:2px">Materiali del corso</h2><p class="note" style="margin:0 0 12px">Valgono per tutto il corso, non per un momento solo. Quantità per <b>una</b> istanza. Metti il link dove si compra (anche Amazon) e il costo di un pezzo: i totali li calcola l'app. Se un materiale lo portano i ragazzi da casa, spunta la casella: non entra nel budget.</p><fieldset class="mats" style="border:0;padding:0;margin:0;min-width:0" ${can ? '' : 'disabled'}>${Z.mat.map(matRow).join('') || '<span class="note">Nessun materiale: se non serve niente, va bene così.</span>'}</fieldset>${can ? '<button class="btn alt sm" style="align-self:flex-start;margin-top:10px" data-cz="addmat">+ materiale</button>' : ''}</section>
    ${requisitiHtml('out')}
    ${requisitiHtml('sc')}
    <section class="panel"><h2 class="h2" style="margin-bottom:12px">Piano B, sicurezza e benessere</h2><fieldset style="border:0;padding:0;margin:0;min-width:0" ${can ? '' : 'disabled'}>${quadroHtml()}</fieldset></section>
    ${requisitiHtml('att')}
    <section class="panel"><h2 class="h2" style="margin-bottom:6px">Materiali: i totali per tutto il campo</h2><p class="note" style="margin:0 0 12px">Riutilizzabile = serve una volta per istanza. Monouso, di recupero e il resto si rinnovano ogni giorno (${i.giorni}).</p><div class="totals" id="cztot"></div></section>`;
    return html + (fine || '');
  }

  /* ---------- Capi Corso ---------- */
  async function viewCapi(code, scope, can, admin) {
    Z.code = code;
    const [a, b] = await Promise.all([sb.from('capi_corso').select('*').eq('corso', code).order('id'), sb.from('corsi').select('nome,capi_corso,istanze').eq('codice', code).single()]);
    if (a.error) throw a.error; Z.capi = a.data || []; Z.capiTot = b.data?.capi_corso || 6;
    const ok = Z.capi.filter((c) => c.stato === 'Ci sta').length;
    return `${selector(scope)}<div><div class="kicker">La squadra</div><h1 class="display h1" style="font-size:clamp(30px,4vw,46px);margin-top:10px">Capi Corso di <span class="amber">${esc(b.data?.nome || code)}</span></h1></div>
    <section class="panel"><div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;align-items:baseline"><h2 class="h2">Ne hai trovati <span id="capiok">${ok}</span> su ${Z.capiTot}</h2><span class="muted" style="font-size:13px;font-weight:700">2 per istanza · un profilo tecnico e uno educativo · si chiude il 31 marzo</span></div>
    <div class="seg" id="capiseg" style="margin-top:14px"></div>${admin ? `<div class="fld" style="max-width:260px;margin-top:14px"><label for="istsel">Istanze del corso <small>· solo Responsabili AT</small></label><select id="istsel">${Array.from({ length: 16 }, (_, k) => k + 1).map((n) => `<option value="${n}" ${n === b.data?.istanze ? 'selected' : ''}>${n} istanze · ${n * 2} Capi Corso</option>`).join('')}</select></div>` : ''}</section>
    <div class="list" id="capilist" style="gap:12px">${Z.capi.map(capoHtml).join('') || '<div class="panel"><span class="note" style="font-size:15px">Nessun nome ancora. Aggiungi chi hai in mente anche solo come ipotesi: lo stato dice a che punto sei.</span></div>'}</div>
    <div class="row" style="align-items:center;gap:14px"><button class="btn" data-cz="addcapo">+ Aggiungi un Capo Corso</button><span class="save czsave"></span></div>`;
  }
  function capoHtml(c) {
    const col = STATI.find((s) => s[0] === c.stato)?.[1] || '#4a5599';
    const f = (k, label, ph, type = 'text') => `<div class="fld grow"><label>${label}</label><input type="${type}" data-t="capi_corso" data-id="${c.id}" data-k="${k}" value="${esc(c[k])}" placeholder="${ph || ''}"></div>`;
    const sel = (k, label, arr) => `<div class="fld"><label>${label}</label><select data-t="capi_corso" data-id="${c.id}" data-k="${k}">${arr.map((v) => `<option ${v === c[k] ? 'selected' : ''}>${v}</option>`).join('')}</select></div>`;
    return `<div class="panel capo" data-capo="${c.id}" style="border-left:6px solid ${col}"><div class="row" style="gap:12px;align-items:flex-end">${f('nome', 'Nome e cognome', 'Chi è')}${f('sezione', 'Sezione', 'Es. Pesaro')}${f('telefono', 'Telefono', '', 'tel')}${f('email', 'Email', '', 'email')}
    ${sel('profilo', 'Profilo', ['Tecnico', 'Educativo', 'Misto'])}${sel('stato', 'Stato', STATI.map((s) => s[0]))}<button class="x" data-cz="delcapo" data-id="${c.id}" aria-label="Elimina">✕</button></div>${f('note', 'Note', 'Cosa si sono detti, cosa manca')}</div>`;
  }
  function refreshCapi() {
    const ok = Z.capi.filter((c) => c.stato === 'Ci sta').length; const e = document.getElementById('capiok'); if (e) e.textContent = ok;
    const seg = document.getElementById('capiseg'); if (seg) seg.innerHTML = STATI.map(([n, c]) => `<div style="width:${Z.capi.filter((x) => x.stato === n).length / (Z.capiTot || 6) * 100}%;background:${c}" title="${n}"></div>`).join('');
    Z.capi.forEach((c) => { const p = document.querySelector(`[data-capo="${c.id}"]`); if (p) p.style.borderLeftColor = STATI.find((s) => s[0] === c.stato)?.[1] || '#4a5599'; });
  }

  /* ---------- eventi ---------- */
  async function reorder(id, dir) {
    const i = Z.mom.findIndex((m) => m.id === id); const j = i + dir; if (j < 0 || j >= Z.mom.length || Z.mom[j].blocco !== Z.mom[i].blocco) return false;
    [Z.mom[i], Z.mom[j]] = [Z.mom[j], Z.mom[i]];
    await Promise.all(Z.mom.map((m, k) => (m.ordine !== k ? (m.ordine = k, sb.from('momenti').update({ ordine: k }).eq('id', m.id)) : null)).filter(Boolean));
    return true;
  }
  function bind(rerender) {
    document.addEventListener('toggle', (e) => { const d = e.target; if (d.dataset?.mom) { d.open ? Z.open.add(d.dataset.mom) : Z.open.delete(d.dataset.mom); } }, true);
    document.addEventListener('input', (e) => {
      const t = e.target;
      if (t.id === 'dstart') { try { localStorage.setItem('at_dstart', t.value); } catch { /* ok */ } refreshDerived(); return; }
      if (t.dataset?.rq) { const r = rq(); const path = t.dataset.rq;
        if (path === 'scelta.esiti') r.scelta.esiti[+t.dataset.j] = t.value;
        else if (path === 'sdg') r.sdg[+t.dataset.j] = t.value;
        else if (path === 'att.scaletta') { const x = r.att.scaletta[+t.dataset.j]; x[t.dataset.f] = t.value; const tot = document.getElementById('attot'); if (tot) tot.textContent = attMin(r); }
        else { const ks = path.split('.'); let o = r; ks.slice(0, -1).forEach((k) => { o[k] = o[k] || {}; o = o[k]; }); o[ks[ks.length - 1]] = t.value; }
        patch('corso_quadro', Z.q.id, { requisiti: r }); return; }
      if (t.dataset?.pb) { const pb = Z.q.piano_b = Array.isArray(Z.q.piano_b) ? Z.q.piano_b : []; const kind = t.dataset.pb;
        if (kind === 'p') { let r = pb.find((x) => !x.c && x.s === t.dataset.s); if (!r) { r = { s: t.dataset.s, a: '' }; pb.push(r); } r.a = t.value; }
        else { const r = pb.filter((x) => x.c)[+t.dataset.j]; if (r) r[kind === 'cn' ? 's' : 'a'] = t.value; }
        patch('corso_quadro', Z.q.id, { piano_b: pb.filter((x) => x.c || (x.a || '').trim()) }); return; }
      if (t.dataset?.sc) { const m = Z.mom.find((x) => x.id === t.dataset.sc); const f = t.dataset.f; const r = m.scaletta[+t.dataset.j];
        r[f] = f === 'dur' ? Math.max(0, parseInt(t.value, 10) || 0) : t.value; syncDur(m); patch('momenti', m.id, { scaletta: m.scaletta }); refreshDerived(); return; }
      const tb = t.dataset?.t; if (!tb) return;
      const id = t.dataset.id; const k = t.dataset.k;
      const rows = tb === 'momenti' ? Z.mom : tb === 'materiali' ? Z.mat : tb === 'corso_quadro' ? [Z.q] : Z.capi; const r = rows.find((x) => String(x.id) === String(id)); if (!r) return;
      let val = t.type === 'checkbox' ? t.checked : t.value;
      if (tb === 'materiali' && k === 'natura') {
        const up = { riutilizzabile: val === 'riutilizzabile', monouso: val === 'monouso', di_recupero: val === 'di_recupero' }; Object.assign(r, up); patch(tb, id, up); refreshDerived(); return;
      }
      if (tb === 'materiali' && k === 'da_casa') { r.da_casa = !!val; patch(tb, id, { da_casa: !!val }); flush().then(() => rerender()); return; }
      if (k === 'costo_unitario') { const n = String(val).trim() === '' ? null : Math.max(0, num(val)); r.costo_unitario = n; patch(tb, id, { costo_unitario: n }); refreshDerived(); return; }
      if (k === 'quantita') { const n = num(val); r.quantita = n > 0 ? n : r.quantita; if (n > 0) patch(tb, id, { quantita: n }); refreshDerived(); return; }
      if (k === 'blocco') { r.blocco = val; Z.mom.sort((x, y) => (x.blocco === y.blocco ? x.ordine - y.ordine : x.blocco === 'mattino' ? -1 : 1)); Z.open.add(r.id); Promise.all(Z.mom.map((m, n) => { m.ordine = n; return sb.from('momenti').update(n === Z.mom.indexOf(r) ? { ordine: n, blocco: val } : { ordine: n }).eq('id', m.id); })).then(() => rerender()); return; }
      if (k === 'rielaborazione_min') { const n = parseInt(val, 10); val = Number.isFinite(n) ? Math.min(180, Math.max(5, n)) : null; }
      if (k === 'durata_min') { val = Math.max(5, parseInt(val, 10) || 5); }
      if (k === 'ora_fissa') { val = val || null; }
      r[k] = val; patch(tb, id, { [k]: val });
      if (k === 'titolo') { const e2 = document.querySelector(`[data-ttl="${id}"]`); if (e2) e2.textContent = val || 'Senza titolo'; }
      if (tb === 'capi_corso') refreshCapi(); else refreshDerived();
    });
    document.addEventListener('click', (e) => {
      const ib = e.target.closest('[data-info]'); if (!ib) return;
      const [t, ps] = INFO[ib.dataset.info]; const dlg = document.createElement('dialog'); dlg.className = 'infodlg';
      let h = ''; let ul = false;
      for (const x of ps) { const li = x.startsWith('- '); if (ul && !li) { h += '</ul>'; ul = false; } if (li && !ul) { h += '<ul>'; ul = true; }
        h += li ? `<li>${esc(x.slice(2))}</li>` : x.startsWith('## ') ? `<h4>${esc(x.slice(3))}</h4>` : `<p>${esc(x)}</p>`; }
      if (ul) h += '</ul>';
      dlg.innerHTML = `<h3>${t}</h3>${h}<button type="button" class="btn alt sm" autofocus>Ho capito</button>`;
      dlg.addEventListener('click', (ev) => { if (ev.target === dlg || ev.target.tagName === 'BUTTON') dlg.close(); }); dlg.addEventListener('close', () => dlg.remove());
      document.body.appendChild(dlg); dlg.showModal(); dlg.scrollTop = 0;
    });
    document.addEventListener('click', async (e) => {
      const b = e.target.closest('[data-cz]'); if (!b) return;
      const a = b.dataset.cz; const id = b.dataset.id;
      try {
        await flush();
        if (a === 'addmom') { const { data, error } = await sb.from('momenti').insert({ corso: Z.code, ordine: Z.mom.length, blocco: b.dataset.blocco === 'pomeriggio' ? 'pomeriggio' : 'mattino' }).select().single(); if (error) throw error; Z.open.add(data.id); await rerender(); }
        if (a === 'delmom') { if (!confirm('Eliminare questo momento?')) return; await sb.from('materiali').update({ momento_id: null }).eq('momento_id', id); const { error } = await sb.from('momenti').delete().eq('id', id); if (error) throw error; await rerender(); }
        if (a === 'up' || a === 'down') { e.preventDefault(); Z.open.add(id); if (await reorder(id, a === 'up' ? -1 : 1)) await rerender(); }
        if (a === 'addmat') { const { error } = await sb.from('materiali').insert({ corso: Z.code, nome: '', quantita: 1, monouso: true }); if (error) throw error; await rerender(); }
        if (a === 'delmat') { const { error } = await sb.from('materiali').delete().eq('id', id); if (error) throw error; await rerender(); }
        if (['addfase', 'delfase', 'upfase', 'downfase'].includes(a)) {
          const m = Z.mom.find((x) => x.id === id); const j = +b.dataset.j; const A = [...(m.scaletta || [])];
          if (a === 'addfase') A.push({ titolo: '', dur: 15, cosa: '' });
          if (a === 'delfase') A.splice(j, 1);
          if (a === 'upfase' && j > 0) [A[j - 1], A[j]] = [A[j], A[j - 1]];
          if (a === 'downfase' && j < A.length - 1) [A[j + 1], A[j]] = [A[j], A[j + 1]];
          m.scaletta = A; const body = { scaletta: A }; const t = sumSc(m); if (t > 0) { m.durata_min = t; body.durata_min = t; }
          const { error } = await sb.from('momenti').update(body).eq('id', id); if (error) throw error; Z.open.add(id); await rerender();
        }
        if (a === 'addesito') { rq().scelta.esiti.push(''); const { error } = await sb.from('corso_quadro').update({ requisiti: Z.q.requisiti }).eq('id', Z.q.id); if (error) throw error; await rerender(); }
        if (a === 'delesito') { rq().scelta.esiti.splice(+b.dataset.j, 1); const { error } = await sb.from('corso_quadro').update({ requisiti: Z.q.requisiti }).eq('id', Z.q.id); if (error) throw error; await rerender(); }
        if (a === 'livello') { const r = rq(); r.livello = b.dataset.v; const { error } = await sb.from('corso_quadro').update({ requisiti: r }).eq('id', Z.q.id); if (error) throw error; await rerender(); }
        if (a === 'addpasso') { rq().att.scaletta.push({ min: '', cosa: '' }); const { error } = await sb.from('corso_quadro').update({ requisiti: Z.q.requisiti }).eq('id', Z.q.id); if (error) throw error; await rerender(); }
        if (a === 'delpasso') { rq().att.scaletta.splice(+b.dataset.j, 1); const { error } = await sb.from('corso_quadro').update({ requisiti: Z.q.requisiti }).eq('id', Z.q.id); if (error) throw error; await rerender(); }
        if (a === 'modo') { const r = rq(); const v = b.dataset.v; r.modi = r.modi.includes(v) ? r.modi.filter((x) => x !== v) : [...r.modi, v]; const { error } = await sb.from('corso_quadro').update({ requisiti: r }).eq('id', Z.q.id); if (error) throw error; await rerender(); }
        if (a === 'addpb') { const pb = Z.q.piano_b = Array.isArray(Z.q.piano_b) ? Z.q.piano_b : []; pb.push({ s: '', a: '', c: true }); const { error } = await sb.from('corso_quadro').update({ piano_b: pb }).eq('id', Z.q.id); if (error) throw error; await rerender(); }
        if (a === 'delpb') { const pb = Array.isArray(Z.q.piano_b) ? Z.q.piano_b : []; const cu = pb.filter((x) => x.c); const r = cu[+b.dataset.j]; Z.q.piano_b = pb.filter((x) => x !== r); const { error } = await sb.from('corso_quadro').update({ piano_b: Z.q.piano_b }).eq('id', Z.q.id); if (error) throw error; await rerender(); }
        if (a === 'addcapo') { const { error } = await sb.from('capi_corso').insert({ corso: Z.code }); if (error) throw error; await rerender(); }
        if (a === 'delcapo') { if (!confirm('Togliere questa persona dall\'elenco?')) return; const { error } = await sb.from('capi_corso').delete().eq('id', id); if (error) throw error; await rerender(); }
      } catch (err) { toast('Errore: ' + (err.message || err)); }
    });
  }
  function afterRender(kind) { if (kind === 'corso') refreshDerived(); if (kind === 'capi') refreshCapi(); }
  return { viewCorso, viewCapi, bind, afterRender, flush, scaricaScheda, code: () => Z.code };
}
