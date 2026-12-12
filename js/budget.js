/* Budget per corso: tetto (compartimento stagno, solo il proprio corso) + spese registrate dal Maestro. */
const fmtE = (n) => new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', minimumFractionDigits: Number.isInteger(+n) ? 0 : 2, maximumFractionDigits: 2 }).format(+n || 0);
const num = (v) => { let t = String(v).trim().replace(/[€\s]/g, ''); if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.'); else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, ''); const n = /^\d+(\.\d+)?$/.test(t) ? parseFloat(t) : NaN; return n; };

export function createBudget({ sb, esc, toast }) {
  const B = { code: null, bud: null, sp: [], z: null };

  const tot = (rows, stato) => rows.filter((r) => r.stato === stato).reduce((s, r) => s + Number(r.importo), 0);
  function barHtml(sost, prev, tetto) {
    const base = tetto > 0 ? tetto : Math.max(sost + prev, 1);
    const a = Math.min(100, sost / base * 100); const b = Math.min(100 - a, prev / base * 100);
    const over = tetto > 0 && sost + prev > tetto;
    return `<div class="bdbar" role="img" aria-label="Sostenuto ${fmtE(sost)}, previsto ${fmtE(prev)}${tetto > 0 ? ' su ' + fmtE(tetto) : ''}"><i class="s" style="width:${a}%${over ? ';background:var(--coral)' : ''}"></i><i class="p" style="width:${b}%${over ? ';background:#ff5d4a66' : ''}"></i></div>`;
  }
  const li = (arr) => (arr.length ? `<ul>${arr.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '<p class="note" style="margin:0">Niente di particolare.</p>');

  function speseHtml() {
    const t = B.bud?.tetto != null ? Number(B.bud.tetto) : null;
    const sost = tot(B.sp, 'sostenuta'); const prev = tot(B.sp, 'prevista');
    const left = t != null ? t - sost - prev : null;
    const rows = B.sp.map((r) => `<div class="item bdrow"><div><b>${esc(r.voce)}</b><small>${new Date(r.creato_il).toLocaleDateString('it-IT', { day: 'numeric', month: 'short' })}</small></div>
      <div class="row" style="gap:10px;align-items:center"><b class="display" style="font-size:16px">${fmtE(r.importo)}</b>
      <button type="button" class="pillbtn small ${r.stato === 'sostenuta' ? 'on' : ''}" data-bd="stato" data-id="${r.id}" aria-pressed="${r.stato === 'sostenuta'}" title="Segna come già pagata / solo prevista">${r.stato === 'sostenuta' ? 'Pagata' : 'Prevista'}</button>
      <button type="button" class="btn alt sm" data-bd="del" data-id="${r.id}" aria-label="Elimina la voce ${esc(r.voce)}">Elimina</button></div></div>`).join('');
    return `<div class="bdhead"><div><small>SOSTENUTO</small><b style="color:var(--mint)">${fmtE(sost)}</b></div><div><small>PREVISTO</small><b style="color:var(--amber)">${fmtE(prev)}</b></div>
      <div><small>${t != null ? 'DISPONIBILE' : 'TETTO'}</small><b style="color:${left != null && left < 0 ? 'var(--coral)' : 'var(--ink)'}">${t != null ? fmtE(left) : '—'}</b></div></div>
      ${barHtml(sost, prev, t || 0)}
      ${left != null && left < 0 ? `<p class="note" style="color:var(--coral);font-weight:700;margin:6px 0 0">Hai superato il tetto di ${fmtE(-left)}. Parlane con il tuo Responsabile di Contesto prima di spendere altro.</p>` : ''}
      <div class="list" style="margin-top:14px">${rows || '<p class="note" style="margin:0">Nessuna spesa ancora. Scrivi qui ogni acquisto che prevedi o che hai fatto: i Responsabili vedono i totali aggiornati.</p>'}</div>
      <form class="bdform" data-bd="form" autocomplete="off"><div class="fld"><label for="sp-voce">Voce</label><input id="sp-voce" maxlength="120" required placeholder="Es. 20 pali di castagno"></div>
      <div class="fld" style="max-width:140px"><label for="sp-imp">Importo €</label><input id="sp-imp" inputmode="decimal" required placeholder="120,00"></div>
      <div class="fld" style="max-width:150px"><label for="sp-stato">Stato</label><select id="sp-stato"><option value="prevista">Prevista</option><option value="sostenuta">Già pagata</option></select></div>
      <button class="btn" type="submit">Aggiungi</button></form>`;
  }

  async function load(code) {
    B.code = code;
    const [a, b, z] = await Promise.all([sb.from('budget_corso').select('*').eq('corso', code).maybeSingle(), sb.from('spese').select('*').eq('corso', code).order('creato_il'), sb.from('corsi').select('istanze,istanze_base,ragazzi_per_istanza,giorni').eq('codice', code).maybeSingle()]);
    if (a.error) throw a.error; if (b.error) throw b.error;
    B.bud = a.data; B.sp = b.data || []; B.z = z.data || null;
  }

  async function view(code, scope, selector, nome) {
    await load(code);
    const b = B.bud; const t = b?.tetto;
    const nRag = B.z ? Math.round(Number(B.z.ragazzi_per_istanza) * B.z.istanze_base * B.z.giorni) : 0;
    const figs = t != null
      ? `<div class="bdhead"><div><small>A RAGAZZO</small><b>${fmtE(b.per_ragazzo)}</b>${b.classe ? `<em>classe ${esc(b.classe)} · ${nRag ? `su ${nRag} presenze` : ''}</em>` : (nRag ? `<em>su ${nRag} ragazzi in 6 giorni</em>` : '')}</div><div><small>PER ISTANZA</small><b>${fmtE(b.per_istanza)}</b>${B.z ? `<em>su ${B.z.istanze} istanze, tutti i giorni</em>` : ''}</div><div><small>TOTALE DEL CORSO</small><b class="amber">${fmtE(t)}</b><em>il tetto massimo</em></div></div>
         <p class="note" style="margin:8px 0 0">È il <b>tetto massimo di spesa</b> del corso e vale per <b>tutte le istanze e tutti i giorni</b>, non per una giornata.</p>`
      : `<p class="note" style="font-size:15px;margin:0">Per questo corso non c'è un budget assegnato.</p>`;
    return `${selector}<div><div class="kicker">Il tetto</div><h1 class="display h1" style="font-size:clamp(30px,4vw,46px);margin-top:10px">Il budget di ${esc(nome)}: <span class="amber">quanto puoi spendere</span></h1></div>
    <section class="panel"><h2 class="h2" style="margin-bottom:12px">Quanto hai a disposizione</h2>${figs}</section>
    <section class="panel bdcols"><div><h3 class="h3">Incluso</h3>${li(b?.incluso || [])}</div><div><h3 class="h3">Escluso</h3>${li(b?.escluso || [])}</div></section>
    <section class="panel" id="bdspese"><h2 class="h2" style="margin-bottom:12px">Come sta andando</h2><div id="bdbody">${speseHtml()}</div></section>
    <p class="note">Questo budget lo vedono il Maestro del corso, il Responsabile di Contesto, i Responsabili AT e il Responsabile di Settore.</p>`;
  }

  async function cruscotto(corsi) {
    const [a, b] = await Promise.all([sb.from('budget_corso').select('corso,tetto'), sb.from('spese').select('corso,importo,stato')]);
    if (a.error || b.error) return '';
    const tetti = Object.fromEntries((a.data || []).map((x) => [x.corso, x.tetto == null ? null : Number(x.tetto)]));
    const per = {}; (b.data || []).forEach((r) => { const o = per[r.corso] || (per[r.corso] = { s: 0, p: 0 }); (r.stato === 'sostenuta' ? (o.s += Number(r.importo)) : (o.p += Number(r.importo))); });
    const S = Object.values(per).reduce((x, o) => x + o.s, 0); const P = Object.values(per).reduce((x, o) => x + o.p, 0);
    const rows = corsi.map((c) => { const o = per[c.codice] || { s: 0, p: 0 }; const t = tetti[c.codice]; const over = t != null && o.s + o.p > t;
      return `<div class="bdc"><div><b>${esc(c.codice)}</b> <span class="note" style="font-size:12px">${esc(c.nome)}</span></div>${barHtml(o.s, o.p, t || 0)}<div class="bdn${over ? ' over' : ''}">${fmtE(o.s + o.p)} <span>/ ${t != null ? fmtE(t) : '—'}</span></div></div>`; }).join('');
    return `<section class="panel"><div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;align-items:baseline"><h2 class="h2">La spesa, corso per corso</h2><span class="muted" style="font-size:12px;font-weight:700">Pieno = pagato · chiaro = previsto</span></div>
      <div class="bdhead" style="margin:14px 0"><div><small>SOSTENUTO</small><b style="color:var(--mint)">${fmtE(S)}</b></div><div><small>PREVISTO</small><b style="color:var(--amber)">${fmtE(P)}</b></div><div><small>SPESA AGGIORNATA</small><b>${fmtE(S + P)}</b></div></div>
      <div class="bdgrid">${rows}</div></section>`;
  }

  function bind(rerender) {
    document.addEventListener('submit', async (e) => {
      if (e.target.dataset?.bd !== 'form') return; e.preventDefault();
      const voce = document.getElementById('sp-voce').value.trim(); const imp = num(document.getElementById('sp-imp').value); const stato = document.getElementById('sp-stato').value;
      if (!voce) return toast('Scrivi la voce di spesa.');
      if (!(imp >= 0) || !Number.isFinite(imp) || imp >= 1000000) return toast('Importo non valido: scrivi un numero, per esempio 120,50.');
      const { error } = await sb.from('spese').insert({ corso: B.code, voce, importo: Math.round(imp * 100) / 100, stato });
      if (error) return toast('Errore: ' + error.message);
      await rerender();
    });
    document.addEventListener('click', async (e) => {
      const b = e.target.closest('[data-bd]'); if (!b || b.dataset.bd === 'form') return;
      const id = b.dataset.id; const r = B.sp.find((x) => x.id === id); if (!r) return;
      try {
        if (b.dataset.bd === 'del') { if (!confirm('Eliminare questa voce di spesa?')) return; const { error } = await sb.from('spese').delete().eq('id', id); if (error) throw error; }
        if (b.dataset.bd === 'stato') { const { error } = await sb.from('spese').update({ stato: r.stato === 'sostenuta' ? 'prevista' : 'sostenuta' }).eq('id', id); if (error) throw error; }
        await rerender();
      } catch (err) { toast('Errore: ' + (err.message || err)); }
    });
  }
  return { view, cruscotto, bind, code: () => B.code };
}
