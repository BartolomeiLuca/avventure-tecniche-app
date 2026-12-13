/* "Le domande": il Maestro scrive quello che non può decidere da solo; arriva una mail al Responsabile di Contesto;
   dopo 5 giorni lavorativi senza risposta sale in automatico ai Responsabili AT (lo fa il database). */
export function createDomande({ sb, esc, toast, me, arc }) {
  const ST = { aperta: ['APERTA', 'var(--amber)'], salita: ['SALITA AI RESPONSABILI AT', 'var(--coral)'], risposta: ['RISPOSTA', 'var(--mint)'] };
  const fmtD = (s) => new Date(s).toLocaleDateString('it-IT', { day: 'numeric', month: 'short' });
  const eta = (s) => { const g = Math.floor((Date.now() - new Date(s)) / 86400000); return g <= 0 ? 'oggi' : g === 1 ? 'ieri' : g + ' giorni fa'; };
  let rerender = async () => {};

  function card(d, nomi, ruolo) {
    const c = arc().find((x) => x.codice === d.corso);
    const [lab, col] = ST[d.stato] || ST.aperta;
    const puoRisp = d.stato !== 'risposta' && (ruolo === 'admin' || (ruolo === 'ambito' && d.stato === 'aperta'));
    const puoSalire = d.stato === 'aperta' && (ruolo === 'ambito' || ruolo === 'admin');
    return `<article class="panel dq" data-id="${d.id}">
      <div class="dqh"><b>${esc(d.corso)}${c ? ' · ' + esc(c.nome) : ''}</b><span class="pillst" style="color:${col};border-color:${col}">${lab}</span></div>
      <p class="dqt">${esc(d.testo)}</p>
      ${d.motivo ? `<p class="note"><b>Perché.</b> ${esc(d.motivo)}</p>` : ''}
      <p class="note dqm">${esc(nomi[d.autore] || 'Maestro')} · ${eta(d.creata_il)}${d.entro ? ` · serve entro il <b>${fmtD(d.entro)}</b>` : ''}${d.salita_il ? ` · salita il ${fmtD(d.salita_il)}` : ''}</p>
      ${d.risposta ? `<div class="dqr"><b>Risposta${d.risposta_il ? ' · ' + fmtD(d.risposta_il) : ''}</b><p>${esc(d.risposta)}</p></div>` : ''}
      ${puoRisp ? `<div class="fld"><label for="dr-${d.id}">La tua risposta</label><textarea id="dr-${d.id}" rows="3" maxlength="3000"></textarea></div>
        <div class="dqb"><button type="button" class="btn sm" data-dq="rispondi" data-id="${d.id}">Rispondi</button>${puoSalire ? `<button type="button" class="btn alt sm" data-dq="sali" data-id="${d.id}">Gira ai Responsabili AT</button>` : ''}</div>` : ''}
    </article>`;
  }

  async function view() {
    const p = me(); const ruolo = p.ruolo; const maestro = ruolo === 'maestro';
    const [{ data: ds, error }, { data: pr }] = await Promise.all([
      sb.from('domande').select('*').order('creata_il', { ascending: false }),
      sb.from('profili').select('user_id,nome,cognome')
    ]);
    const nomi = {}; (pr || []).forEach((x) => { nomi[x.user_id] = `${x.nome || ''} ${x.cognome || ''}`.trim(); });
    const lista = ds || [];
    const gruppo = (stato, titolo, vuoto) => {
      const x = lista.filter((d) => d.stato === stato);
      return `<section class="dqg"><h2 class="dqgt">${titolo} <small>${x.length}</small></h2>${x.length ? x.map((d) => card(d, nomi, ruolo)).join('') : `<p class="note">${vuoto}</p>`}</section>`;
    };
    const oggi = new Date().toISOString().slice(0, 10);
    const form = maestro ? `<section class="panel"><div class="kicker">Una nuova domanda</div>
      <div class="fld"><label for="dq-testo">Cosa non puoi decidere da solo?</label><textarea id="dq-testo" rows="3" maxlength="1500" placeholder="Scrivila come la diresti a voce."></textarea></div>
      <div class="fld"><label for="dq-motivo">Perché ti serve <small>· facoltativo</small></label><textarea id="dq-motivo" rows="2" maxlength="1500"></textarea></div>
      <div class="fld" style="max-width:240px"><label for="dq-entro">Serve una risposta entro <small>· facoltativo</small></label><input id="dq-entro" type="date" min="${oggi}"></div>
      <p class="note">Appena la pubblichi arriva una mail al tuo Responsabile di Contesto. Se entro 5 giorni lavorativi nessuno risponde, sale ai Responsabili AT.</p>
      <div class="dqb"><button type="button" class="btn" data-dq="invia">Pubblica la domanda</button></div></section>` : '';
    const intro = maestro ? '' : `<p class="note">${ruolo === 'ambito' ? 'Qui trovi le domande dei Maestri dei tuoi corsi. Rispondi, oppure giràle ai Responsabili AT.' : ruolo === 'admin' ? 'Le domande salite perché senza risposta dopo 5 giorni lavorativi, o girate dai Responsabili di Contesto, sono in alto.' : 'Tutte le domande dei Maestri, in sola lettura.'}</p>`;
    return `<div><div class="kicker">${maestro ? 'Il tuo diario di bordo' : 'Il diario di bordo'}</div><h1 class="display h1" style="font-size:clamp(30px,4vw,46px);margin-top:10px">Le domande <span class="amber">aperte</span></h1></div>
      ${error ? `<p class="err">${esc(error.message)}</p>` : ''}${intro}${form}
      ${gruppo('salita', 'Salite ai Responsabili AT', 'Nessuna.')}${gruppo('aperta', 'In attesa di risposta', maestro ? 'Nessuna domanda in attesa.' : 'Nessuna in attesa.')}${gruppo('risposta', 'Con risposta', 'Ancora nessuna.')}`;
  }

  function bind(fn) {
    rerender = fn;
    document.addEventListener('click', async (e) => {
      const b = e.target.closest('[data-dq]'); if (!b) return;
      const a = b.dataset.dq; b.disabled = true;
      try {
        if (a === 'invia') {
          const testo = document.getElementById('dq-testo').value.trim();
          if (testo.length < 5) { toast('Scrivi la domanda (almeno qualche parola).'); b.disabled = false; return; }
          const motivo = document.getElementById('dq-motivo').value.trim() || null;
          const entro = document.getElementById('dq-entro').value || null;
          const { error } = await sb.from('domande').insert({ corso: me().corso, testo, motivo, entro });
          if (error) throw error;
          toast('Domanda pubblicata: il tuo Responsabile di Contesto è stato avvisato.');
        } else if (a === 'rispondi') {
          const t = document.getElementById('dr-' + b.dataset.id).value.trim();
          if (t.length < 2) { toast('Scrivi la risposta.'); b.disabled = false; return; }
          const { error } = await sb.rpc('domanda_rispondi', { p_id: b.dataset.id, p_testo: t });
          if (error) throw error;
          toast('Risposta inviata.');
        } else if (a === 'sali') {
          const { error } = await sb.rpc('domanda_sali', { p_id: b.dataset.id });
          if (error) throw error;
          toast('Girata ai Responsabili AT.');
        }
        await rerender();
      } catch (err) { toast('Errore: ' + (err.message || err)); b.disabled = false; }
    });
  }
  return { view, bind };
}
