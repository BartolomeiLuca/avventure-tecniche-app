/* L'equipaggio: i Maestri si presentano. Foto, telefono ed email li vede solo chi ha fatto l'accesso. */
const GEMELLI = [['ER5', 'AV1', 'Pionierismo'], ['ER3', 'AV5', 'Fuochismo'], ['ER2', 'AV6', 'Cucina']];
const CAMPI = [['perche', 'Perché questo corso', 'Che cosa ti ha portato a sceglierlo? Una o due frasi.'], ['posso', 'Dove posso dare una mano', 'Cosa sai fare bene e puoi mettere a disposizione degli altri Maestri.'], ['cerco', 'Dove ho bisogno di una mano', 'Cosa non conosci o non hai ancora risolto. Chiedere è un segno di serietà.']];

export function createEquipaggio({ sb, esc, toast, me, arc: getArc, amb }) {
  const arc = { find: (f) => getArc().find(f), filter: (f) => getArc().filter(f), findIndex: (f) => getArc().findIndex(f) };
  const E = { rows: [], mine: null, urls: {}, timers: {} };
  const ini = (r) => (((r.nome || '?')[0] || '') + ((r.cognome || '')[0] || '')).toUpperCase();
  const nomeC = (r) => `${r.nome || ''} ${r.cognome || ''}`.trim();

  async function load() {
    const uid = me().user_id;
    const [a, b] = await Promise.all([sb.rpc('equipaggio'), sb.from('equipaggio_profilo').select('*').eq('user_id', uid).maybeSingle()]);
    if (a.error) throw a.error;
    E.rows = a.data || []; E.mine = b.data || { user_id: uid, perche: '', posso: '', cerco: '', foto_path: null };
    const paths = [...new Set([...E.rows.map((r) => r.foto_path), E.mine.foto_path].filter(Boolean))].filter((x) => !E.urls[x]);
    if (paths.length) {
      sb.storage.from('equipaggio').createSignedUrls(paths, 3600).then(({ data }) => {
        (data || []).forEach((x) => { if (x.signedUrl) E.urls[x.path] = x.signedUrl; });
        document.querySelectorAll('.eqb[data-p]').forEach((el) => { const u = E.urls[el.dataset.p]; if (!u || el.querySelector('img')) return; const im = document.createElement('img'); im.src = u; im.alt = ''; im.decoding = 'async'; im.loading = 'lazy'; im.width = 56; im.height = 56; el.textContent = ''; el.appendChild(im); });
      }).catch(() => {});
    }
  }

  const bollo = (r, big) => {
    const u = r.foto_path && E.urls[r.foto_path];
    return `<span class="eqb${big ? ' big' : ''}" ${!u && r.foto_path ? `data-p="${esc(r.foto_path)}" ` : ''}aria-hidden="${u ? 'false' : 'true'}">${u ? `<img src="${esc(u)}" alt="Foto di ${esc(nomeC(r))}" loading="lazy">` : esc(ini(r))}</span>`;
  };
  const contatti = (r) => [r.telefono ? `<a href="tel:${esc(r.telefono.replace(/[^\d+]/g, ''))}">${esc(r.telefono)}</a>` : '', r.email ? `<a href="mailto:${esc(r.email)}">${esc(r.email)}</a>` : ''].filter(Boolean).join(' · ');
  const gemello = (code) => { const g = GEMELLI.find((x) => x[0] === code || x[1] === code); if (!g) return ''; const other = g[0] === code ? g[1] : g[0]; return `<span class="pill" style="background:var(--sky);color:#0b1026">GEMELLO DI ${other}</span>`; };

  function card(r) {
    const c = arc.find((x) => x.codice === r.corso);
    const bio = CAMPI.map(([k, t]) => (r[k] ? `<div><small>${t.toUpperCase()}</small><p>${esc(r[k])}</p></div>` : '')).join('');
    const ct = contatti(r);
    return `<article class="panel eqc" data-q="${esc((nomeC(r) + ' ' + (r.sezione || '') + ' ' + (r.corso || '') + ' ' + (c?.nome || '')).toLowerCase())}">
      <div class="eqh">${bollo(r)}<div><b class="display" style="font-size:18px">${esc(nomeC(r))}</b><div class="note" style="font-size:13px;margin:0">${esc(r.sezione || '')}${c ? ` · <b>${esc(c.codice)}</b> ${esc(c.nome)}` : ''}${r.ruolo && r.ruolo !== 'maestro' ? `<br><b>${esc(({ admin: 'Responsabile AT', ambito: 'Responsabile di Contesto · ' + (r.ambito || ''), settore: 'Responsabile Settore' })[r.ruolo] || '')}</b>` : ''}</div></div>${c ? gemello(c.codice) : ''}</div>
      ${bio ? `<div class="eqbio">${bio}</div>` : '<p class="note" style="margin:0">Non ha ancora compilato la sua carta d\'imbarco.</p>'}
      ${ct ? `<div class="eqct">${ct}</div>` : ''}${r.user_id && r.user_id === E.mine?.user_id ? '<a class="btn alt sm" href="#/carta" style="align-self:flex-start;margin-top:8px">Modifica la mia carta</a>' : ''}</article>`;
  }

  function miaHtml() {
    const m = E.mine; const row = E.rows.find((r) => r.user_id === m.user_id) || { nome: me().nome, cognome: me().cognome, foto_path: m.foto_path };
    return `<section class="panel form"><div style="display:flex;flex-wrap:wrap;gap:16px;align-items:center;justify-content:space-between"><div class="eqh">${bollo({ ...row, foto_path: m.foto_path }, true)}<div><h2 class="h2">Presentati</h2></div></div>
      <div class="row" style="gap:10px"><button class="btn alt sm" type="button" data-eqact="foto">${m.foto_path ? 'Cambia foto' : 'Aggiungi una foto'}</button>${m.foto_path ? '<button class="btn alt sm" type="button" data-eqact="togli">Togli</button>' : ''}<input type="file" id="eq-file" accept="image/*" hidden></div></div>

      <div class="fld-row" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px">${[['nome', 'Nome'], ['cognome', 'Cognome'], ['sezione', 'Sezione'], ['telefono', 'Telefono']].map(([k, t]) => `<div class="fld"><label for="eqd-${k}">${t}</label><input id="eqd-${k}" data-eqd="${k}" maxlength="80" value="${esc(me()[k] || '')}" ${k === 'telefono' ? 'inputmode="tel"' : ''}></div>`).join('')}</div>
      <p class="note" style="margin:-4px 0 6px">L'email è quella con cui hai fatto l'accesso${me().email ? ': ' + esc(me().email) : ''} e non si cambia da qui.</p>
      ${CAMPI.map(([k, t, h]) => `<div class="fld"><label for="eq-${k}">${t}</label><textarea id="eq-${k}" rows="2" maxlength="400" data-eqf="${k}" placeholder="${esc(h)}">${esc(m[k] || '')}</textarea></div>`).join('')}
      <span class="save" id="eqsave" aria-live="polite">Salvato in automatico</span></section>`;
  }

  function gemelliHtml() {
    const by = (code) => E.rows.find((r) => r.corso === code);
    const items = GEMELLI.map(([a, b, t]) => { const x = by(a); const y = by(b); if (!x && !y) return '';
      const p = (r, code) => `<div><b>${code}</b> ${r ? esc(nomeC(r)) : '<span class="note">ancora libero</span>'}</div>`;
      return `<div class="item"><div><b>${t}</b><small>Erranti e Avamposto lavorano sulla stessa tecnica</small></div><div class="row" style="gap:22px;font-size:14px">${p(x, a)}${p(y, b)}</div></div>`; }).join('');
    return items ? `<section class="panel"><h2 class="h2" style="margin-bottom:6px">Corsi gemelli: parlatevi</h2><p class="note" style="margin:0 0 12px">Stessa tecnica in due contesti. Mettetevi d'accordo su prove, materiali e livello, così il ragazzo che li fa entrambi non ripete la stessa cosa.</p><div class="list">${items}</div></section>` : '';
  }

  function view() {
    const per = (name) => E.rows.filter((r) => r.ruolo === 'maestro' && arc.find((c) => c.codice === r.corso)?.ambito === name);
    const ord = (rows) => rows.sort((a, b) => arc.findIndex((c) => c.codice === a.corso) - arc.findIndex((c) => c.codice === b.corso));
    const sezioni = ['Erranti', 'Avamposto', 'Crocevia'].map((n) => { const a = amb(n); const rows = ord(per(n)); const liberi = arc.filter((c) => c.ambito === n && !rows.some((r) => r.corso === c.codice));
      return `<section class="eqsec"><h2 class="kicker" style="color:${a.col};border-bottom:2px solid ${a.col};padding-bottom:6px">${n.toUpperCase()}</h2><div class="eqgrid">${rows.map(card).join('')}</div>${liberi.length ? `<p class="note" style="margin:10px 0 0">Corsi ancora senza Maestro: ${liberi.map((c) => `<b>${esc(c.codice)}</b> ${esc(c.nome)}`).join(' · ')}</p>` : ''}</section>`; }).join('');
    const ordR = { settore: 0, admin: 1, ambito: 2 }; const ordA = { Erranti: 0, Avamposto: 1, Crocevia: 2 };
    const coord = E.rows.filter((r) => r.ruolo !== 'maestro').sort((a, b) => (ordR[a.ruolo] ?? 9) - (ordR[b.ruolo] ?? 9) || (ordA[a.ambito] ?? 9) - (ordA[b.ambito] ?? 9));
    const m = E.mine || {}; const vuota = !(m.perche || m.posso || m.cerco);
    return `<div><div class="kicker">La plancia</div><h1 class="display h1" style="font-size:clamp(30px,4vw,46px);margin-top:10px">L'<span class="amber">equipaggio</span></h1></div>
      ${vuota ? '' : `<p style="margin:0"><a class="btn alt sm" href="#/carta">Modifica la mia carta d'imbarco</a></p>`}
      ${vuota ? `<section class="panel softmint" style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between"><span><b>La tua carta d'imbarco è ancora vuota.</b> Gli altri leggono qui chi sei: bastano tre righe.</span><a class="btn sm" href="#/carta">Compilala</a></section>` : ''}
      <div class="eqtog" role="group" aria-label="Come vuoi vederli"><button type="button" class="on" data-eqview="carte">Le carte</button><button type="button" data-eqview="elenco">Elenco con contatti</button></div>
      <div class="fld" style="max-width:360px"><label for="eq-q">Cerca</label><input id="eq-q" type="search" placeholder="Nome, sezione o corso" autocomplete="off"></div>
      <div id="eq-carte" style="display:flex;flex-direction:column;gap:22px">
      ${coord.length ? `<section class="eqsec"><h2 class="kicker" style="color:var(--muted);border-bottom:2px solid var(--line2);padding-bottom:6px">RESPONSABILI</h2><div class="eqgrid">${coord.map(card).join('')}</div></section>` : ''}
      ${sezioni}${gemelliHtml()}</div>
      <div id="eq-elenco" hidden>${elenco()}</div>
      <p class="note">Qui compaiono solo le persone approvate.</p>`;
  }

  function elenco() {
    const ruoli = { admin: 'Responsabile AT', ambito: 'Responsabile di Contesto', settore: 'Responsabile Settore' };
    const ord = [...E.rows].sort((a, b) => (a.ruolo === 'maestro') - (b.ruolo === 'maestro') || nomeC(a).localeCompare(nomeC(b), 'it'));
    const rows = ord.map((r) => { const c = arc.find((x) => x.codice === r.corso); const ruolo = r.ruolo === 'maestro' ? `${r.corso || ''} ${c?.nome || ''}` : (ruoli[r.ruolo] || '') + (r.ruolo === 'ambito' ? ' · ' + (r.ambito || '') : '');
      return `<div class="eqr" data-q="${esc((nomeC(r) + ' ' + (r.sezione || '') + ' ' + ruolo).toLowerCase())}"><b>${esc(nomeC(r))}</b><span class="note" style="font-size:13px;margin:0">${esc(ruolo)}</span><span style="font-size:14px">${contatti(r) || '<span class="note" style="margin:0">Nessun contatto indicato</span>'}</span></div>`; }).join('');
    return `<div class="eqrub">${rows}</div>`;
  }

  function carta() {
    return `<div><div class="kicker">L'isola</div><h1 class="display h1" style="font-size:clamp(30px,4vw,46px);margin-top:10px">La mia <span class="amber">carta d'imbarco</span></h1><p class="note" style="margin:10px 0 0;max-width:620px">È come ti presenti agli altri nell'equipaggio: una foto e tre righe. Si salva da sola e puoi cambiarla quando vuoi: foto, tre righe e anche i tuoi dati.</p></div>
      ${miaHtml()}
      <p><a class="btn alt sm" href="#/equipaggio">Guarda chi c'è a bordo</a></p>`;
  }

  async function save(patch) {
    Object.assign(E.mine, patch);
    const { user_id, perche, posso, cerco, foto_path } = E.mine;
    const { error } = await sb.from('equipaggio_profilo').upsert({ user_id, perche, posso, cerco, foto_path, aggiornato_il: new Date().toISOString() }, { onConflict: 'user_id' });
    const s = document.getElementById('eqsave'); if (s) s.textContent = error ? 'Non salvato: ' + error.message : 'Salvato';
    if (error) toast('Errore: ' + error.message);
    return !error;
  }

  async function ridimensiona(file) {
    const bmp = await createImageBitmap(file); const n = 480; const c = document.createElement('canvas'); c.width = n; c.height = n;
    const s = Math.min(bmp.width, bmp.height); c.getContext('2d').drawImage(bmp, (bmp.width - s) / 2, (bmp.height - s) / 2, s, s, 0, 0, n, n);
    return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('Immagine non valida'))), 'image/jpeg', 0.85));
  }

  function bind(rerender) {
    document.addEventListener('input', (e) => {
      const t = e.target;
      if (t.id === 'eq-q') { const q = t.value.trim().toLowerCase(); document.querySelectorAll('.eqc, .eqr').forEach((c) => { c.hidden = !!q && !c.dataset.q.includes(q); }); return; }
      if (t.dataset?.eqd) {
        const sv = document.getElementById('eqsave'); if (sv) sv.textContent = 'Salvo…'; clearTimeout(E.timers.dati);
        E.timers.dati = setTimeout(async () => {
          const v = (k) => document.getElementById('eqd-' + k)?.value ?? '';
          if (!v('nome').trim() || !v('cognome').trim()) { if (sv) sv.textContent = 'Nome e cognome non possono essere vuoti'; return; }
          const { error } = await sb.rpc('profilo_aggiorna_dati', { p_nome: v('nome'), p_cognome: v('cognome'), p_sezione: v('sezione'), p_telefono: v('telefono') });
          if (error) { toast('Errore: ' + error.message); if (sv) sv.textContent = 'Non salvato'; return; }
          Object.assign(me(), { nome: v('nome').trim(), cognome: v('cognome').trim(), sezione: v('sezione').trim() || null, telefono: v('telefono').trim() || null }); if (sv) sv.textContent = 'Salvato';
        }, 700); return;
      }
      const k = t.dataset?.eqf; if (!k || t.type === 'checkbox') return;
      E.mine[k] = t.value; const s = document.getElementById('eqsave'); if (s) s.textContent = 'Salvo…';
      clearTimeout(E.timers[k]); E.timers[k] = setTimeout(() => save({ [k]: t.value }), 700);
    });
    document.addEventListener('change', async (e) => {
      const t = e.target;
      if (t.id === 'eq-file' && t.files?.[0]) {
        try {
          const f = t.files[0]; if (!f.type.startsWith('image/')) throw new Error('Scegli un file immagine.');
          const blob = await ridimensiona(f); const path = `${E.mine.user_id}/foto.jpg`;
          const up = await sb.storage.from('equipaggio').upload(path, blob, { upsert: true, contentType: 'image/jpeg' }); if (up.error) throw up.error;
          if (!(await save({ foto_path: path }))) return; toast('Foto caricata'); await rerender();
        } catch (err) { toast('Foto non caricata: ' + (err.message || err)); }
      }
    });
    document.addEventListener('click', async (e) => {
      const v = e.target.closest('[data-eqview]');
      if (v) { const el = v.dataset.eqview === 'elenco'; document.getElementById('eq-carte').hidden = el; document.getElementById('eq-elenco').hidden = !el; document.querySelectorAll('[data-eqview]').forEach((x) => x.classList.toggle('on', x === v)); return; }
      const b = e.target.closest('[data-eqact]'); if (!b) return;
      if (b.dataset.eqact === 'foto') document.getElementById('eq-file')?.click();
      if (b.dataset.eqact === 'togli') {
        try { if (E.mine.foto_path) await sb.storage.from('equipaggio').remove([E.mine.foto_path]); if (await save({ foto_path: null })) await rerender(); } catch (err) { toast('Errore: ' + (err.message || err)); }
      }
    });
  }
  return { load, view, carta, bind };
}
