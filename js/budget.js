/* Budget per corso: tetto (compartimento stagno, solo il proprio corso) + spese registrate dal Maestro. */
const fmtE = (n) => new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', minimumFractionDigits: Number.isInteger(+n) ? 0 : 2, maximumFractionDigits: 2 }).format(+n || 0);
const num = (v) => { let t = String(v).trim().replace(/[€\s]/g, ''); if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.'); else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, ''); const n = /^\d+(\.\d+)?$/.test(t) ? parseFloat(t) : NaN; return n; };

export function createBudget({ sb, esc, toast }) {
  const B = { code: null, bud: null, mat: [], z: null };

  /* la spesa prevista non si scrive: si calcola dai materiali inseriti in «Il corso» (stessa formula) */
  const nn = (v) => { const n = parseFloat(String(v).replace(',', '.')); return Number.isFinite(n) ? n : 0; };
  const costoMat = (m, z) => {
    if (m.da_casa || m.costo_unitario == null || m.costo_unitario === '' || !z) return null;
    const mult = m.base === 'per_persona' ? Math.ceil(Number(z.ragazzi_per_istanza)) : m.base === 'per_pattuglia' ? Math.ceil(Number(z.pattuglie_per_istanza)) : 1;
    const pezzi = nn(m.quantita) * mult * Number(z.istanze) * (m.riutilizzabile ? 1 : Number(z.giorni));
    return { pezzi, euro: pezzi * nn(m.costo_unitario) };
  };
  function barHtml(sost, prev, tetto) {
    const base = tetto > 0 ? tetto : Math.max(sost + prev, 1);
    const a = Math.min(100, sost / base * 100); const b = Math.min(100 - a, prev / base * 100);
    const over = tetto > 0 && sost + prev > tetto;
    return `<div class="bdbar" role="img" aria-label="Sostenuto ${fmtE(sost)}, previsto ${fmtE(prev)}${tetto > 0 ? ' su ' + fmtE(tetto) : ''}"><i class="s" style="width:${a}%${over ? ';background:var(--coral)' : ''}"></i><i class="p" style="width:${b}%${over ? ';background:#ff5d4a66' : ''}"></i></div>`;
  }
  const li = (arr) => (arr.length ? `<ul>${arr.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '<p class="note" style="margin:0">Niente di particolare.</p>');

  function speseHtml() {
    const t = B.bud?.tetto != null ? Number(B.bud.tetto) : null;
    const righe = B.mat.filter((m) => (m.nome || '').trim() && !m.da_casa).map((m) => ({ m, c: costoMat(m, B.z) }));
    const prev = righe.reduce((x, r) => x + (r.c ? r.c.euro : 0), 0);
    const senza = righe.filter((r) => !r.c).length;
    const left = t != null ? t - prev : null;
    const rows = righe.map(({ m, c }) => `<div class="item bdrow"><div><b>${esc(m.nome)}</b><small>${c ? `${Math.round(c.pezzi * 100) / 100} pezzi in tutto il corso · € ${esc(String(m.costo_unitario).replace('.', ','))} l'uno` : 'manca il costo di un pezzo'}</small></div>
      <b class="display" style="font-size:16px;${c ? '' : 'color:var(--muted)'}">${c ? fmtE(c.euro) : '—'}</b></div>`).join('');
    return `<div class="bdhead"><div><small>PREVISTO</small><b style="color:var(--amber)">${fmtE(prev)}</b></div>
      <div><small>${t != null ? 'DISPONIBILE' : 'TETTO'}</small><b style="color:${left != null && left < 0 ? 'var(--coral)' : 'var(--ink)'}">${t != null ? fmtE(left) : '—'}</b></div></div>
      ${barHtml(0, prev, t || 0)}
      ${left != null && left < 0 ? `<p class="note" style="color:var(--coral);font-weight:700;margin:6px 0 0">I materiali superano il tetto di ${fmtE(-left)}. Parlane con il tuo Responsabile di Contesto prima di comprare.</p>` : ''}
      ${senza ? `<p class="note" style="margin:6px 0 0">Per ${senza} ${senza === 1 ? 'materiale manca' : 'materiali mancano'} il costo di un pezzo: il previsto è per difetto.</p>` : ''}
      <div class="list" style="margin-top:14px">${rows || '<p class="note" style="margin:0">Ancora niente: i materiali che inserisci in «Il corso» compaiono qui con il loro costo.</p>'}</div>
      <p class="note" style="margin:14px 0 0">Per aggiungere o cambiare un materiale vai in <a href="#/corso" style="color:var(--mint);font-weight:800">Il corso</a>.</p>`;
  }

  async function load(code) {
    B.code = code;
    const [a, b, z] = await Promise.all([sb.from('budget_corso').select('*').eq('corso', code).maybeSingle(), sb.from('materiali').select('*').eq('corso', code).order('nome'), sb.from('corsi').select('istanze,istanze_base,ragazzi_per_istanza,pattuglie_per_istanza,giorni').eq('codice', code).maybeSingle()]);
    if (a.error) throw a.error; if (b.error) throw b.error;
    B.bud = a.data; B.mat = b.data || []; B.z = z.data || null;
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
    <section class="panel" id="bdspese"><h2 class="h2" style="margin-bottom:12px">Quanto prevedi di spendere</h2><div id="bdbody">${speseHtml()}</div></section>`;
  }

  async function cruscotto(corsi) {
    const [a, b, z] = await Promise.all([sb.from('budget_corso').select('corso,tetto'), sb.from('materiali').select('corso,quantita,base,riutilizzabile,costo_unitario'), sb.from('corsi').select('codice,istanze,ragazzi_per_istanza,pattuglie_per_istanza,giorni')]);
    if (a.error || b.error || z.error) return '';
    const tetti = Object.fromEntries((a.data || []).map((x) => [x.corso, x.tetto == null ? null : Number(x.tetto)]));
    const zz = Object.fromEntries((z.data || []).map((x) => [x.codice, x]));
    const per = {}; (b.data || []).forEach((r) => { const c = costoMat(r, zz[r.corso]); if (c) per[r.corso] = (per[r.corso] || 0) + c.euro; });
    const P = Object.values(per).reduce((x, v) => x + v, 0);
    const rows = corsi.map((c) => { const p = per[c.codice] || 0; const t = tetti[c.codice]; const over = t != null && p > t;
      return `<div class="bdc"><div><b>${esc(c.codice)}</b> <span class="note" style="font-size:12px">${esc(c.nome)}</span></div>${barHtml(0, p, t || 0)}<div class="bdn${over ? ' over' : ''}">${fmtE(p)} <span>/ ${t != null ? fmtE(t) : '—'}</span></div></div>`; }).join('');
    return `<section class="panel"><div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;align-items:baseline"><h2 class="h2">La spesa prevista, corso per corso</h2><span class="muted" style="font-size:12px;font-weight:700">Calcolata dai materiali inseriti in «Il corso»</span></div>
      <div class="bdhead" style="margin:14px 0"><div><small>SPESA PREVISTA</small><b style="color:var(--amber)">${fmtE(P)}</b></div></div>
      <div class="bdgrid">${rows}</div></section>`;
  }

  function bind() { /* il budget è in sola lettura: i materiali si scrivono in «Il corso» */ }
  return { view, cruscotto, bind, code: () => B.code };
}
