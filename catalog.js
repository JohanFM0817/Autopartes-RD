// 1) Carga datos.xml y catalogo.xsl, 2) los transforma con XSLT, 3) activa filtros, orden y paginación.
(async function () {
  const $ = id => document.getElementById(id);
  const cont = $('catalogo');
  const POR_PAGINA = 6;
  let pag = 1;
  try {
    const [xmlTxt, xslTxt] = await Promise.all([fetch('datos.xml').then(r => r.text()), fetch('catalogo.xsl').then(r => r.text())]);
    const p = new DOMParser();
    const proc = new XSLTProcessor();
    proc.importStylesheet(p.parseFromString(xslTxt, 'application/xml'));
    cont.replaceChildren(proc.transformToFragment(p.parseFromString(xmlTxt, 'application/xml'), document));
  } catch (e) {
    console.error('Error del catálogo:', e);
    cont.innerHTML = '<p class="error">No se pudo cargar el catálogo (' + e.message + '). Abre el sitio desde un servidor (Live Server o GitHub Pages) y revisa que datos.xml, catalogo.xsl y xslt-polyfill.min.js estén junto a catalog.html.</p>';
    return;
  }
  const grid = cont.querySelector('.grid');
  const cards = [...grid.children];

  // Filtros con conteo, construidos a partir de los datos
  const lista = (k, el) => {
    const n = {};
    cards.forEach(c => n[c.dataset[k]] = (n[c.dataset[k]] || 0) + 1);
    el.innerHTML = Object.keys(n).sort().map(v => `<label class="chk"><input type="checkbox" value="${v}"> ${v} <span>(${n[v]})</span></label>`).join('');
  };
  lista('categoria', $('f-cats'));
  lista('marca', $('f-marcas'));
  const maxP = Math.ceil(Math.max(...cards.map(c => +c.dataset.precio)) / 100) * 100;
  $('f-precio').max = maxP; $('f-precio').value = maxP;

  const marcados = el => [...el.querySelectorAll('input:checked')].map(i => i.value);
  const orden = {
    'precio-asc': (a, b) => a.dataset.precio - b.dataset.precio,
    'precio-desc': (a, b) => b.dataset.precio - a.dataset.precio,
    'nombre': (a, b) => a.dataset.nombre.localeCompare(b.dataset.nombre, 'es')
  };

  function aplicar(reiniciar) {
    if (reiniciar) pag = 1;
    const q = $('buscar').value.toLowerCase(), cs = marcados($('f-cats')), ms = marcados($('f-marcas'));
    const tipo = $('f-tipo').value, max = +$('f-precio').value, disp = $('f-disp').checked;
    $('precio-val').textContent = 'RD$' + max.toLocaleString('es-DO');
    const res = cards.filter(c => {
      const d = c.dataset;
      return d.nombre.toLowerCase().includes(q) && (!cs.length || cs.includes(d.categoria)) && (!ms.length || ms.includes(d.marca))
        && (!tipo || d.tipo === tipo) && +d.precio <= max && (!disp || +d.stock > 0);
    });
    const f = orden[$('orden').value];
    if (f) res.sort(f);
    const paginas = Math.max(1, Math.ceil(res.length / POR_PAGINA));
    pag = Math.min(pag, paginas);
    cards.forEach(c => c.hidden = true);
    res.forEach((c, i) => { grid.appendChild(c); c.hidden = !(i >= (pag - 1) * POR_PAGINA && i < pag * POR_PAGINA); });
    const ini = res.length ? (pag - 1) * POR_PAGINA + 1 : 0, fin = Math.min(pag * POR_PAGINA, res.length);
    $('resumen').textContent = res.length ? `Mostrando ${ini}-${fin} de ${res.length} artículo(s)` : 'No hay piezas con esos filtros. Prueba quitando alguno.';
    let b = '';
    if (paginas > 1) for (let i = 1; i <= paginas; i++) b += `<button type="button" data-p="${i}" ${i === pag ? 'aria-current="page"' : ''}>${i}</button>`;
    $('paginacion').innerHTML = b;
  }

  $('filtros').addEventListener('input', () => aplicar(true));
  $('orden').addEventListener('change', () => aplicar(true));
  $('limpiar').addEventListener('click', () => {
    $('filtros').querySelectorAll('input[type=checkbox]').forEach(i => i.checked = false);
    $('buscar').value = ''; $('f-tipo').value = ''; $('f-precio').value = maxP; $('orden').value = ''; aplicar(true);
  });
  $('paginacion').addEventListener('click', e => {
    if (e.target.dataset.p) { pag = +e.target.dataset.p; aplicar(false); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  });
  // Permite entrar desde el inicio con catalog.html?cat=Frenos
  const cat = new URLSearchParams(location.search).get('cat');
  if (cat) [...$('f-cats').querySelectorAll('input')].forEach(i => i.checked = i.value === cat);
  aplicar(true);
})();
