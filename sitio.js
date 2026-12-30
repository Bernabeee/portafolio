{
  const $ = id => document.getElementById(id);
  const nuevo = (tag, clase, texto) => {
    const e = document.createElement(tag);
    if (clase) e.className = clase;
    if (texto) e.textContent = texto;
    return e;
  };
  const { curriculum, proyectos, referencias } = window.CONTENIDO;
  const calma = matchMedia('(prefers-reduced-motion: reduce)');
  const fuente = p => calma.matches && p.fija ? p.fija : p.imagen;

  // Menú móvil
  const hamb = document.querySelector('.hamb'), menu = $('menu');
  const abrirMenu = si => {
    menu.classList.toggle('abierto', si);
    hamb.setAttribute('aria-expanded', si);
    hamb.setAttribute('aria-label', si ? 'Cerrar menú' : 'Menú');
  };
  hamb.addEventListener('click', () => abrirMenu(!menu.classList.contains('abierto')));
  menu.addEventListener('click', e => { if (e.target.closest('a')) abrirMenu(false); });
  document.addEventListener('click', e => { if (!e.target.closest('header')) abrirMenu(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('abierto')) { abrirMenu(false); hamb.focus(); }
  });

  // Sección actual en el menú
  const enlaces = [...menu.querySelectorAll('a')];
  const secciones = enlaces.map(a => document.querySelector(a.getAttribute('href')));
  let elegida = -1; // la opción pulsada manda hasta que la persona se desplaza
  const marcar = () => {
    let n = 0;
    secciones.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * 0.4) n = i; });
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) n = secciones.length - 1;
    if (elegida >= 0) n = elegida;
    enlaces.forEach((a, i) => i === n ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  };
  enlaces.forEach((a, i) => a.addEventListener('click', () => { elegida = i; marcar(); }));
  for (const t of ['wheel', 'touchmove', 'keydown', 'pointerdown']) addEventListener(t, () => { elegida = -1; }, { passive: true });
  addEventListener('scroll', marcar, { passive: true });
  addEventListener('resize', marcar);

  // Currículum
  if (curriculum) {
    const a = nuevo('a', 'boton', 'Ver currículum');
    a.href = curriculum; a.target = '_blank'; a.rel = 'noopener';
    $('cv').append(a);
  } else {
    const b = nuevo('button', 'boton', 'Ver currículum');
    const nota = nuevo('span', 'falta', 'Por agregar: tu currículum en PDF');
    b.type = 'button';
    nota.setAttribute('role', 'status');
    b.addEventListener('click', () => {
      nota.textContent = 'El botón abrirá tu currículum cuando agregues el PDF';
      nota.classList.add('aviso');
    });
    $('cv').append(b, nota);
  }

  // Galería y filtros
  const muro = $('muro'), filtros = [...document.querySelectorAll('.filtros button')];
  let visibles = [], actual = 0;
  const filtrar = cat => {
    filtros.forEach(f => f.setAttribute('aria-pressed', f.textContent === cat));
    const lista = proyectos.filter(p => p.categorias.includes(cat));
    visibles = lista.filter(p => p.imagen);
    muro.className = 'muro' + ({ 3: ' tres', 5: ' cinco' }[lista.length] || '');
    muro.replaceChildren(...lista.map(p => {
      if (!p.imagen) {
        const v = nuevo('div', 'obra vacia');
        v.append(nuevo('span', 'falta', 'Espacio para tu proyecto'));
        return v;
      }
      const b = nuevo('button', 'obra'), img = nuevo('img'), capa = nuevo('span', 'capa');
      b.type = 'button';
      b.setAttribute('aria-label', 'Ampliar: ' + p.titulo);
      img.src = fuente(p); img.alt = '';
      capa.append(nuevo('b', '', p.titulo), nuevo('span', '', p.descripcion));
      b.append(img);
      if (p.ejemplo) b.append(nuevo('span', 'falta marca', 'Ejemplo'));
      b.append(capa);
      b.addEventListener('click', () => abrir(visibles.indexOf(p)));
      return b;
    }));
  };
  filtros.forEach(f => f.addEventListener('click', () => filtrar(f.textContent)));

  // Ventana
  const ventana = $('ventana');
  const mostrar = i => {
    actual = (i + visibles.length) % visibles.length;
    const p = visibles[actual];
    $('v-img').src = fuente(p);
    $('v-img').alt = p.titulo;
    $('v-tit').textContent = p.titulo;
    $('v-des').textContent = p.descripcion;
    $('v-ej').hidden = !p.ejemplo;
    $('v-ant').hidden = $('v-sig').hidden = visibles.length < 2;
  };
  const abrir = i => { mostrar(i); ventana.showModal(); document.body.classList.add('fijo'); };
  ventana.addEventListener('close', () => document.body.classList.remove('fijo'));
  $('v-cerrar').addEventListener('click', () => ventana.close());
  $('v-ant').addEventListener('click', () => mostrar(actual - 1));
  $('v-sig').addEventListener('click', () => mostrar(actual + 1));
  ventana.addEventListener('click', e => { if (!e.target.closest('figure,button')) ventana.close(); });
  ventana.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') mostrar(actual - 1);
    if (e.key === 'ArrowRight') mostrar(actual + 1);
  });

  // Recomendaciones
  const citas = $('citas');
  citas.append(...referencias.map(r => {
    const f = nuevo('figure', 'cita');
    f.append(r.texto ? nuevo('blockquote', '', '“' + r.texto + '”') : nuevo('span', 'falta', 'Espacio para una recomendación real'));
    f.append(nuevo('figcaption', '', [r.nombre || 'Nombre y apellido', r.cargo].filter(Boolean).join(', ')));
    return f;
  }));
  const mover = d => {
    const n = referencias.length, i = Math.round(citas.scrollLeft / citas.clientWidth);
    citas.scrollTo({ left: (i + d + n) % n * citas.clientWidth, behavior: calma.matches ? 'auto' : 'smooth' });
  };
  $('cita-ant').addEventListener('click', () => mover(-1));
  $('cita-sig').addEventListener('click', () => mover(1));
  citas.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); mover(e.key === 'ArrowLeft' ? -1 : 1); }
  });

  filtrar('Diseño web');
  marcar();
}
