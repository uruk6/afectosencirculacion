/* Equipo en círculo giratorio. Lee la lista .equipo; sin JavaScript la lista se ve tal cual. */
(() => {
  const lista = document.querySelector('.equipo');
  if (!lista) return;
  const fichas = [...lista.querySelectorAll('.ficha')];
  const crear = (etiqueta, clase, texto) => {
    const n = document.createElement(etiqueta);
    if (clase) n.className = clase;
    if (texto) n.textContent = texto;
    return n;
  };
  const leer = (f, s) => f.querySelector(s).textContent.trim();

  const raiz = crear('div', 'circulo');
  const pista = crear('div', 'circulo__pista');
  const panel = crear('div', 'circulo__panel');
  panel.id = 'circulo-perfil';
  panel.setAttribute('aria-live', 'polite');
  const invitacion = 'Detente en una persona para conocer su perfil.';

  let activo = null;
  let fijado = false;
  let pausaPropia = false;
  let visible = true;
  let angulo = 0;
  let anterior = 0;
  let cuadro = 0;
  let cierre = 0;
  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)');

  const personas = fichas.map((f) => {
    const img = f.querySelector('img');
    const datos = {
      foto: img.getAttribute('src'), alt: img.alt,
      nombre: leer(f, '.ficha__nombre'), rol: leer(f, '.ficha__rol'), texto: leer(f, '.ficha__texto')
    };
    const boton = crear('button', 'circulo__persona');
    boton.type = 'button';
    boton.setAttribute('aria-expanded', 'false');
    boton.setAttribute('aria-controls', panel.id);
    const retrato = crear('img', 'circulo__retrato');
    retrato.src = datos.foto;
    retrato.alt = '';
    boton.append(retrato, crear('span', 'circulo__nombre', datos.nombre), crear('span', 'circulo__rol', datos.rol));
    const persona = { boton, datos };
    boton.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') abrir(persona); });
    boton.addEventListener('focus', () => { if (boton.matches(':focus-visible')) abrir(persona); });
    boton.addEventListener('click', () => {
      abrir(persona);
      fijado = true;
      if (window.innerWidth < 800) panel.scrollIntoView({ block: 'nearest', behavior: reducido.matches ? 'auto' : 'smooth' });
    });
    pista.append(boton);
    return persona;
  });

  function vaciar() {
    panel.textContent = '';
    panel.classList.remove('es-abierto');
    panel.append(crear('p', 'circulo__invitacion', invitacion));
  }

  function abrir(persona) {
    clearTimeout(cierre);
    if (activo === persona) return;
    if (activo) activo.boton.setAttribute('aria-expanded', 'false');
    activo = persona;
    fijado = false;
    persona.boton.setAttribute('aria-expanded', 'true');
    const d = persona.datos;
    const foto = crear('img', 'circulo__foto-grande');
    foto.src = d.foto;
    foto.alt = d.alt;
    const cerrarBoton = crear('button', 'boton boton--secundario boton--chico circulo__cerrar', 'Cerrar');
    cerrarBoton.type = 'button';
    cerrarBoton.addEventListener('click', cerrar);
    panel.textContent = '';
    panel.classList.add('es-abierto');
    panel.append(foto, crear('h3', 'circulo__titulo', d.nombre), crear('p', 'circulo__cargo', d.rol),
      crear('p', 'circulo__texto', d.texto), cerrarBoton);
  }

  function cerrar() {
    clearTimeout(cierre);
    if (!activo) return;
    activo.boton.setAttribute('aria-expanded', 'false');
    activo = null;
    fijado = false;
    vaciar();
  }

  /* Con ratón se cierra al salir de la persona y del panel; el margen de tiempo permite ir de una al otro. */
  const salir = (e) => {
    if (e.pointerType !== 'mouse') return;
    clearTimeout(cierre);
    cierre = setTimeout(cerrar, 600);
  };
  personas.forEach((p) => p.boton.addEventListener('pointerleave', salir));
  panel.addEventListener('pointerenter', () => clearTimeout(cierre));
  panel.addEventListener('pointerleave', salir);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrar(); });
  document.addEventListener('pointerdown', (e) => {
    if (!e.target.closest('.circulo__persona, .circulo__panel, .circulo__pausa')) cerrar();
  });
  raiz.addEventListener('focusout', (e) => {
    if (!fijado && e.relatedTarget && !raiz.contains(e.relatedTarget)) cerrar();
  });

  const pausa = crear('button', 'boton boton--secundario boton--chico circulo__pausa', 'Pausar giro');
  pausa.type = 'button';
  pausa.setAttribute('aria-pressed', 'false');
  pausa.addEventListener('click', () => {
    pausaPropia = !pausaPropia;
    pausa.setAttribute('aria-pressed', String(pausaPropia));
    pausa.textContent = pausaPropia ? 'Reanudar giro' : 'Pausar giro';
  });

  function colocar() {
    personas.forEach((p, i) => {
      const a = angulo + (i * 2 * Math.PI) / personas.length;
      p.boton.style.setProperty('--x', Math.cos(a).toFixed(4));
      p.boton.style.setProperty('--y', Math.sin(a).toFixed(4));
    });
  }

  function girar(ahora) {
    const paso = anterior ? Math.min(ahora - anterior, 100) : 0;
    anterior = ahora;
    const pausaGeneral = document.querySelector('[data-pausa]')?.getAttribute('aria-pressed') === 'true';
    if (!activo && !pausaPropia && !pausaGeneral && !reducido.matches) {
      angulo += (paso / 60000) * 2 * Math.PI;
      colocar();
    }
    cuadro = visible ? requestAnimationFrame(girar) : 0;
  }

  vaciar();
  raiz.append(pista, panel);
  lista.after(raiz, pausa);
  lista.hidden = true;
  angulo = -Math.PI / 2;
  colocar();
  pausa.hidden = reducido.matches;

  new IntersectionObserver(([entrada]) => {
    visible = entrada.isIntersecting;
    if (visible && !cuadro) { anterior = 0; cuadro = requestAnimationFrame(girar); }
  }).observe(raiz);
})();
