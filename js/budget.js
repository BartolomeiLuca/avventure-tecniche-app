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

  function calcSpese() {
    const t = B.bud?.tetto != null ? Number(B.bud.tetto) : null;
    const righe = B.mat.filter((m) => (m.nome || '').trim() && !m.da_casa).map((m) => ({ m, c: costoMat(m, B.z) }));
    const prev = righe.reduce((x, r) => x + (r.c ? r.c.euro : 0), 0);
    return { t, righe, prev, senza: righe.filter((r) => !r.c).length, left: t != null ? t - prev : null };
  }
  function speseHtml() {
    const { righe, senza } = calcSpese();
    const rows = righe.map(({ m, c }) => `<div class="bdl"><b>${esc(m.nome)}</b><span class="bde" style="${c ? '' : 'color:var(--muted)'}">${c ? fmtE(c.euro) : '—'}</span><small>${c ? `${Math.round(c.pezzi * 100) / 100} pezzi in tutto il corso · € ${esc(String(m.costo_unitario).replace('.', ','))} l'uno` : 'manca il costo di un pezzo'}</small></div>`).join('');
    return `${senza ? `<p class="note" style="margin:0 0 8px">Per ${senza} ${senza === 1 ? 'materiale manca' : 'materiali mancano'} il costo di un pezzo: il previsto è per difetto.</p>` : ''}
      <div class="bdls">${rows || '<p class="note" style="margin:0">Ancora niente: i materiali che inserisci in «Il corso» compaiono qui con il loro costo.</p>'}</div>
      <p class="note" style="margin:12px 0 0">Per aggiungere o cambiare un materiale vai in <a href="#/corso" style="color:var(--mint);font-weight:800">Il corso</a>.</p>`;
  }

  async function load(code) {
    B.code = code;
    const [a, b, z] = await Promise.all([sb.from('budget_corso').select('*').eq('corso', code).maybeSingle(), sb.from('materiali').select('*').eq('corso', code).order('nome'), sb.from('corsi').select('istanze,istanze_base,capi_corso,ragazzi_per_istanza,pattuglie_per_istanza,giorni').eq('codice', code).maybeSingle()]);
    if (a.error) throw a.error; if (b.error) throw b.error;
    B.bud = a.data; B.mat = b.data || []; B.z = z.data || null;
  }

  async function view(code, scope, selector, nome) {
    await load(code);
    const b = B.bud; const { t, prev, left } = calcSpese();
    const nRag = B.z ? Math.round(Number(B.z.ragazzi_per_istanza) * ((B.z.capi_corso || B.z.istanze * 2) / 2) * B.z.giorni * 10) / 10 : 0;
    const quadro = t != null
      ? `<div class="bdhead"><div><small>TETTO DEL CORSO</small><b class="amber">${fmtE(t)}</b></div><div><small>PREVISTO</small><b>${fmtE(prev)}</b></div><div><small>DISPONIBILE</small><b style="color:${left < 0 ? 'var(--coral)' : 'var(--mint)'}">${fmtE(left)}</b></div></div>
         ${barHtml(0, prev, t)}
         ${left < 0 ? `<p class="note" style="color:var(--coral);font-weight:700;margin:8px 0 0">I materiali superano il tetto di ${fmtE(-left)}. Parlane con il tuo Responsabile di Contesto prima di comprare.</p>` : ''}
         <p class="bdmini"><span>A ragazzo <b>${fmtE(b.per_ragazzo)}</b>${nRag ? ` su ${nRag.toLocaleString('it-IT')} presenze` : ''}</span><span>Per istanza <b>${fmtE(b.per_istanza)}</b>${B.z ? ` (${B.z.istanze} istanze)` : ''}</span></p>
         <p class="note" style="margin:6px 0 0;font-size:13px">Il tetto vale per <b>tutte le istanze e tutti i giorni</b>, non per una giornata. Il previsto si calcola dai materiali di «Il corso».</p>`
      : `<p class="note" style="font-size:15px;margin:0">Per questo corso non c'è un budget assegnato.</p>`;
    return `${selector}<div><div class="kicker">Il tetto</div><h1 class="display h1" style="font-size:clamp(28px,3.6vw,40px);margin-top:10px">Il budget di ${esc(nome)}</h1></div>
    <section class="panel">${quadro}</section>
    <section class="panel" id="bdspese"><h2 class="h2" style="font-size:20px;margin-bottom:10px">Dove va la spesa prevista</h2><div id="bdbody">${speseHtml()}</div></section>
    ${(b?.incluso || []).length || (b?.escluso || []).length ? `<details class="panel bdcopre"><summary><h2 class="h2" style="font-size:18px;display:inline">Cosa c'è da sapere sul tetto</h2></summary><div class="bdcols" style="margin-top:12px">${(b.incluso || []).length ? `<div><h3 class="h3">Incluso</h3>${li(b.incluso)}</div>` : ''}${(b.escluso || []).length ? `<div><h3 class="h3">Escluso</h3>${li(b.escluso)}</div>` : ''}</div></details>` : ''}`;
  }

  /* spesa prevista e tetto di ogni corso, per il cruscotto */
  async function riepilogo() {
    const [a, b, z] = await Promise.all([sb.from('budget_corso').select('corso,tetto'), sb.from('materiali').select('corso,quantita,base,riutilizzabile,costo_unitario,da_casa'), sb.from('corsi').select('codice,istanze,ragazzi_per_istanza,pattuglie_per_istanza,giorni')]);
    if (a.error || b.error || z.error) return { per: {}, tetti: {} };
    const tetti = Object.fromEntries((a.data || []).map((x) => [x.corso, x.tetto == null ? null : Number(x.tetto)]));
    const zz = Object.fromEntries((z.data || []).map((x) => [x.codice, x]));
    const per = {}; (b.data || []).forEach((r) => { const c = costoMat(r, zz[r.corso]); if (c) per[r.corso] = (per[r.corso] || 0) + c.euro; });
    return { per, tetti };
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
  return { view, cruscotto, riepilogo, fmtE, bind, code: () => B.code };
}
