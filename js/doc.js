/* Lettore di documenti (Markdown) con indice e ricerca. I testi stanno nel database, dietro login. */
export function createDoc({ sb, esc }) {
  const cache = {};
  const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  function inline(raw) {
    let s = esc(raw);
    s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
    s = s.replace(/\[([^\]]+)\]\((#\/[a-z-]+)\)/g, '<a href="$2">$1</a>');
    s = s.replace(/&lt;(https?:\/\/[^\s&]+)&gt;/g, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>');
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/(^|[\s(«])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
    return s;
  }
  const cells = (l) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());

  function render(md) {
    const lines = md.split('\n'); const out = []; const toc = [];
    let i = 0; let open = false;
    const closeSec = () => { if (open) { out.push('</section>'); open = false; } };
    while (i < lines.length) {
      const l = lines[i];
      if (!l.trim()) { i++; continue; }
      let m;
      if ((m = l.match(/^## (.+)/))) {
        closeSec(); const id = slug(m[1]); toc.push({ id, t: m[1], sub: [] });
        out.push(`<section class="dsec" id="${id}" data-sec><h2>${inline(m[1])}</h2>`); open = true; i++; continue;
      }
      if (!open) { out.push('<section class="dsec" data-sec>'); open = true; }
      if ((m = l.match(/^### (.+)/))) { const id = slug(m[1]); toc[toc.length - 1]?.sub.push({ id, t: m[1] }); out.push(`<h3 id="${id}">${inline(m[1])}</h3>`); i++; continue; }
      if (l.trim().startsWith('|') && /^\s*\|?\s*:?-+:?\s*\|/.test(lines[i + 1] || '')) {
        const head = cells(l); i += 2; const rows = [];
        while (i < lines.length && lines[i].trim().startsWith('|')) { rows.push(cells(lines[i])); i++; }
        out.push(`<div class="tbl"><table><thead><tr>${head.map((h) => `<th>${inline(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, k) => `<td${k === 0 ? ' class="k"' : ''}>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
        continue;
      }
      if (/^[-*] /.test(l)) { const it = []; while (i < lines.length && /^[-*] /.test(lines[i])) { it.push(lines[i].slice(2)); i++; } out.push(`<ul>${it.map((x) => `<li>${inline(x)}</li>`).join('')}</ul>`); continue; }
      if (/^\d+\. /.test(l)) { const it = []; while (i < lines.length && /^\d+\. /.test(lines[i])) { it.push(lines[i].replace(/^\d+\. /, '')); i++; } out.push(`<ol>${it.map((x) => `<li>${inline(x)}</li>`).join('')}</ol>`); continue; }
      const p = [l]; i++; while (i < lines.length && lines[i].trim() && !/^(#{2,3} |\||[-*] |\d+\. )/.test(lines[i])) { p.push(lines[i]); i++; }
      out.push(`<p>${inline(p.join(' '))}</p>`);
    }
    closeSec();
    return { html: out.join(''), toc };
  }

  async function load(slugName) {
    if (!cache[slugName]) {
      const { data, error } = await sb.from('documenti').select('slug,titolo,md,aggiornato_il').eq('slug', slugName).single();
      if (error) throw error; cache[slugName] = { ...data, ...render(data.md) };
    }
    return cache[slugName];
  }

  /* Blocco richiudibile da mettere in fondo a una pagina: il dettaglio sta dove serve. */
  async function block(slugName, label, hint) {
    try {
      const d = await load(slugName);
      return `<details class="guida"><summary><b>${esc(label)}</b><span>${esc(hint || '')}</span></summary><article class="doc">${d.html}</article></details>`;
    } catch (e) { return ''; }
  }

  async function view(slugName) {
    const d = await load(slugName);
    const toc = d.toc.map((s) => `<a href="#" data-goto="${s.id}" class="t1">${esc(s.t)}</a>${s.sub.map((x) => `<a href="#" data-goto="${x.id}" class="t2">${esc(x.t)}</a>`).join('')}`).join('');
    return `<div class="docbar"><div><div class="kicker">Documento</div><h1 class="display h1" style="font-size:clamp(28px,3.6vw,42px);margin-top:10px">${esc(d.titolo)}</h1></div>
      <div class="row" style="gap:10px;align-items:flex-end"><div class="fld"><label for="dq">Cerca nel documento</label><input id="dq" type="search" placeholder="es. buffer, piano B, 14 gennaio" autocomplete="off"></div><button class="btn alt sm" data-doc="print">Stampa / PDF</button></div></div>
      <div class="docwrap"><nav class="toc" aria-label="Indice"><details open><summary>Indice</summary>${toc}</details></nav><article class="doc" id="docbody">${d.html}</article></div>
      <p class="note" id="dcount"></p>`;
  }

  function search(q) {
    const body = document.getElementById('docbody'); if (!body) return;
    body.querySelectorAll('mark.hl').forEach((m) => m.replaceWith(document.createTextNode(m.textContent)));
    body.normalize();
    const secs = body.querySelectorAll('[data-sec]'); const term = q.trim().toLowerCase();
    let n = 0;
    secs.forEach((s) => {
      if (!term) { s.hidden = false; return; }
      const hit = s.textContent.toLowerCase().includes(term); s.hidden = !hit;
      if (hit) {
        const w = document.createTreeWalker(s, NodeFilter.SHOW_TEXT); const nodes = [];
        while (w.nextNode()) nodes.push(w.currentNode);
        nodes.forEach((t) => {
          const lo = t.nodeValue.toLowerCase(); let idx = lo.indexOf(term); if (idx < 0) return;
          const frag = document.createDocumentFragment(); let last = 0;
          while (idx >= 0) { frag.append(t.nodeValue.slice(last, idx)); const mk = document.createElement('mark'); mk.className = 'hl'; mk.textContent = t.nodeValue.slice(idx, idx + term.length); frag.append(mk); n++; last = idx + term.length; idx = lo.indexOf(term, last); }
          frag.append(t.nodeValue.slice(last)); t.replaceWith(frag);
        });
      }
    });
    const c = document.getElementById('dcount'); if (c) c.textContent = term ? (n ? `${n} risultati in ${[...secs].filter((s) => !s.hidden).length} sezioni.` : 'Nessun risultato.') : '';
  }

  function bind() {
    document.addEventListener('input', (e) => { if (e.target.id === 'dq') search(e.target.value); });
    document.addEventListener('click', (e) => {
      const g = e.target.closest('[data-goto]');
      if (g) { e.preventDefault(); const q = document.getElementById('dq'); if (q && q.value) { q.value = ''; search(''); } document.getElementById(g.dataset.goto)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      if (e.target.closest('[data-doc=print]')) window.print();
    });
  }
  return { view, block, bind };
}
