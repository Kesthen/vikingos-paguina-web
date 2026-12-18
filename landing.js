function togglePromoVideo() {
  const video = document.getElementById('promoVideo');
  const overlay = document.getElementById('vpOverlay');
  if (video.paused) {
    video.play();
    overlay.classList.add('hidden');
  } else {
    video.pause();
    overlay.classList.remove('hidden');
  }
}
document.addEventListener('DOMContentLoaded', function () {
  const video = document.getElementById('promoVideo');
  const overlay = document.getElementById('vpOverlay');
  if (video) {
    video.addEventListener('ended', function () {
      overlay.classList.remove('hidden');
      video.currentTime = 0;
    });
    video.addEventListener('click', function () {
      if (!video.paused) {
        video.pause();
        overlay.classList.remove('hidden');
      }
    });
  }
});

/* ---- Copiar métodos de pago al portapapeles ---- */
function copyToClipboard(text, element) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(function () {
      showTooltipCopied(element);
    }).catch(function (err) {
      fallbackCopyToClipboard(text, element);
    });
  } else {
    fallbackCopyToClipboard(text, element);
  }
}

function fallbackCopyToClipboard(text, element) {
  const textArea = document.createElement("textarea");
  textArea.value = text;
  textArea.style.top = "0";
  textArea.style.left = "0";
  textArea.style.position = "fixed";
  textArea.style.opacity = "0";
  document.body.appendChild(textArea);
  textArea.focus();
  textArea.select();
  try {
    const successful = document.execCommand('copy');
    if (successful) {
      showTooltipCopied(element);
    } else {
      console.error('Fallback: Copiado fallido');
    }
  } catch (err) {
    console.error('Fallback: Error al copiar', err);
  }
  document.body.removeChild(textArea);
}

function showTooltipCopied(element) {
  const tooltip = element.querySelector('.pm-copy-tooltip');
  if (tooltip) {
    const originalText = tooltip.textContent;
    tooltip.textContent = '¡Copiado!';
    tooltip.style.opacity = '1';
    tooltip.style.color = 'var(--gold-light)';
    setTimeout(function () {
      tooltip.textContent = originalText;
      tooltip.style.opacity = '';
      tooltip.style.color = '';
    }, 2000);
  }
}

// =============================================================
// ██████╗  █████╗ ██╗     ███████╗██████╗ ██╗ █████╗
// ██╔════╝ ██╔══██╗██║     ██╔════╝██╔══██╗██║██╔══██╗
// ██║  ███╗███████║██║     █████╗  ██████╔╝██║███████║
// ██║   ██║██╔══██║██║     ██╔══╝  ██╔══██╗██║██╔══██║
// ╚██████╔╝██║  ██║███████╗███████╗██║  ██║██║██║  ██║
//  ╚═════╝ ╚═╝  ╚═╝╚══════╝╚══════╝╚═╝  ╚═╝╚═╝╚═╝  ╚═╝
//
// ┌─────────────────────────────────────────────────────────┐
// │  CONFIGURACION DE LA GALERIA — FACIL DE ACTUALIZAR      │
// │                                                         │
// │  Para agregar fotos:                                    │
// │  1. Copia la foto a la carpeta "galeria"                │
// │  2. Nombra la foto: gal_XX.jpeg  (ej: gal_27.jpeg)     │
// │  3. Cambia TOTAL_FOTOS al nuevo número total            │
// │                                                         │
// │  Para agregar videos:                                   │
// │  1. Copia el video a la carpeta "galeria"               │
// │  2. Nombra el video: gal_vid_XX.mp4  (ej: gal_vid_06)  │
// │  3. Cambia TOTAL_VIDEOS al nuevo número total           │
// └─────────────────────────────────────────────────────────┘

var TOTAL_FOTOS = 26;   // ← Cambia este número para más fotos
var TOTAL_VIDEOS = 6;    // ← Cambia este número para más videos

// =============================================================
// No necesitas modificar nada debajo de esta línea
// =============================================================

// Generar array de rutas de fotos automáticamente
var lbImages = [];
for (var f = 1; f <= TOTAL_FOTOS; f++) {
  var numF = f < 10 ? '0' + f : '' + f;
  lbImages.push('galeria/gal_' + numF + '.jpeg');
}

// Generar el grid de fotos
(function buildFotoGrid() {
  var grid = document.getElementById('gal-fotos');
  var zoom = '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>';
  grid.innerHTML = lbImages.map(function (src, i) {
    return '<button type="button" class="gal-item" onclick="lbOpen(' + i + ')" aria-label="Ampliar foto ' + (i + 1) + ' de la galería">' +
      '<img src="' + src + '" alt="Vikingos Classic foto ' + (i + 1) + '" loading="lazy"/>' +
      '<div class="gal-item-cap"><span>Vikingos Classic</span></div>' +
      '<div class="gal-zoom-icon" aria-hidden="true">' + zoom + '</div>' +
      '</button>';
  }).join('');
  document.getElementById('count-fotos').textContent = TOTAL_FOTOS;
  var btnToggle = document.getElementById('btnGalToggle');
  if (btnToggle) btnToggle.innerHTML = 'Ver todas las fotos (' + TOTAL_FOTOS + ') &#9662;';
})();

// Generar el grid de videos automáticamente
(function buildVideoGrid() {
  var grid = document.getElementById('gal-videos');
  var html = '';
  for (var v = 1; v <= TOTAL_VIDEOS; v++) {
    var numV = v < 10 ? '0' + v : '' + v;
    html += '<div class="gal-vid-item show">' +
      '<div class="gal-vid-badge">&#9654; Video ' + v + '</div>' +
      '<video controls preload="metadata" playsinline>' +
      '<source src="galeria/gal_vid_' + numV + '.mp4" type="video/mp4">' +
      '</video></div>';
  }
  grid.innerHTML = html;
  document.getElementById('count-videos').textContent = TOTAL_VIDEOS;
})();

// ---- Gallery filter tabs ----
function toggleGaleriaFotos() {
  var fotos = document.getElementById('gal-fotos');
  var btn = document.getElementById('btnGalToggle');
  if (!fotos || !btn) return;
  var collapsed = fotos.classList.toggle('is-collapsed');
  btn.setAttribute('aria-expanded', String(!collapsed));
  if (collapsed) {
    btn.innerHTML = 'Ver todas las fotos (' + TOTAL_FOTOS + ') &#9662;';
    var galSection = document.getElementById('galeria');
    if (galSection) galSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } else {
    btn.innerHTML = 'Retraer fotos (mostrar 8) &#9652;';
  }
}

function galFilter(tab) {
  var fotos = document.getElementById('gal-fotos');
  var videos = document.getElementById('gal-videos');
  var toggleWrap = document.getElementById('galToggleWrap');
  var tF = document.getElementById('tab-fotos');
  var tV = document.getElementById('tab-videos');
  if (tab === 'fotos') {
    fotos.style.display = '';
    videos.style.display = 'none';
    if (toggleWrap) toggleWrap.style.display = 'flex';
    tF.classList.add('active');
    tV.classList.remove('active');
  } else {
    fotos.style.display = 'none';
    videos.style.display = '';
    if (toggleWrap) toggleWrap.style.display = 'none';
    tV.classList.add('active');
    tF.classList.remove('active');
  }
}

// ---- Lightbox ----
var lbIdx = 0;
function lbOpen(i) {
  lbIdx = i;
  document.getElementById('lb-img').src = lbImages[lbIdx];
  document.getElementById('lb-counter').textContent = (lbIdx + 1) + ' / ' + lbImages.length;
  document.getElementById('gal-lightbox').classList.add('open');
  document.body.style.overflow = 'hidden';
}
function lbClose() {
  document.getElementById('gal-lightbox').classList.remove('open');
  document.body.style.overflow = '';
}
function lbNav(dir) {
  lbIdx = (lbIdx + dir + lbImages.length) % lbImages.length;
  var img = document.getElementById('lb-img');
  img.style.opacity = '0';
  setTimeout(function () {
    img.src = lbImages[lbIdx];
    document.getElementById('lb-counter').textContent = (lbIdx + 1) + ' / ' + lbImages.length;
    img.style.transition = 'opacity .25s';
    img.style.opacity = '1';
  }, 150);
}
document.getElementById('gal-lightbox').addEventListener('click', function (e) {
  if (e.target === this) lbClose();
});
document.addEventListener('keydown', function (e) {
  if (!document.getElementById('gal-lightbox').classList.contains('open')) return;
  if (e.key === 'ArrowRight') lbNav(1);
  if (e.key === 'ArrowLeft') lbNav(-1);
  if (e.key === 'Escape') lbClose();
});

/* =============================================================
   HERO ROTATIVO (IMÁGENES E INFORMACIÓN)
   Para agregar o cambiar imágenes, edita este arreglo:
   ============================================================= */
const HERO_SLIDES = [
  {
    image: 'assets/viking.png',
    isPoster: false,
    eyebrow: 'Sexta Edición · 2027',
    titleHtml: '<span class="outline">VIKINGOS</span><br/>CLASSIC',
    sub: 'Fisicoculturismo & Fitness',
    slogan: '"Al mejor estilo vikingo"',
    cells: ['12 y 13 de Junio', '2027', 'Cajicá, Colombia'],
    primaryText: 'Inscríbete ahora',
    primaryAction: () => { if (typeof abrirInscripcion === 'function') abrirInscripcion(); },
    secondaryText: 'Ver detalles',
    secondaryHref: '#evento'
  },
  {
    image: 'assets/promo_natural_2027.jpg',
    isPoster: true,
    primaryText: 'Inscríbete ahora',
    primaryAction: () => { if (typeof abrirInscripcion === 'function') abrirInscripcion(); },
    secondaryText: 'Ver eventos 2027',
    secondaryHref: '#evento'
  }
];

let heroIndex = 0;
let heroTimer = null;

function initHeroSlider() {
  const slidesEl = document.getElementById('heroSlides');
  const dotsEl = document.getElementById('heroDots');
  if (!slidesEl || !dotsEl || !HERO_SLIDES.length) return;

  slidesEl.innerHTML = HERO_SLIDES.map((s, i) =>
    `<div class="hero-slide${s.isPoster ? ' is-poster' : ''}${i === 0 ? ' active' : ''}" style="background-image:url('${s.image}')"></div>`
  ).join('');

  dotsEl.innerHTML = HERO_SLIDES.map((_, i) =>
    `<button type="button" class="hero-dot${i === 0 ? ' active' : ''}" onclick="goHeroSlide(${i})" aria-label="Ir a diapositiva ${i + 1}"></button>`
  ).join('');

  const heroEl = document.getElementById('hero');
  if (heroEl) {
    heroEl.addEventListener('mouseenter', stopHeroTimer);
    heroEl.addEventListener('mouseleave', startHeroTimer);
  }
  startHeroTimer();
}

function renderHeroSlide(idx) {
  const slide = HERO_SLIDES[idx];
  const bgSlides = document.querySelectorAll('#heroSlides .hero-slide');
  const dots = document.querySelectorAll('#heroDots .hero-dot');
  bgSlides.forEach((el, i) => el.classList.toggle('active', i === idx));
  dots.forEach((el, i) => el.classList.toggle('active', i === idx));

  const heroEl = document.getElementById('hero');
  const content = document.getElementById('heroContent');
  if (!content || !slide) return;
  content.classList.add('is-fading');
  setTimeout(() => {
    if (heroEl) heroEl.classList.toggle('poster-mode', !!slide.isPoster);
    const eyebrow = document.getElementById('heroEyebrow');
    const title = document.getElementById('heroTitle');
    const sub = document.getElementById('heroSub');
    const slogan = document.getElementById('heroSlogan');
    const cA = document.getElementById('heroCellA');
    const cB = document.getElementById('heroCellB');
    const cC = document.getElementById('heroCellC');
    const btnP = document.getElementById('heroBtnPrimary');
    const btnS = document.getElementById('heroBtnSecondary');

    if (!slide.isPoster) {
      if (eyebrow) eyebrow.textContent = slide.eyebrow || '';
      if (title) title.innerHTML = slide.titleHtml || '';
      if (sub) sub.textContent = slide.sub || '';
      if (slogan) slogan.textContent = slide.slogan || '';
      if (cA) cA.textContent = slide.cells?.[0] || '';
      if (cB) cB.textContent = slide.cells?.[1] || '';
      if (cC) cC.textContent = slide.cells?.[2] || '';
    }
    if (btnP) {
      btnP.textContent = slide.primaryText;
      btnP.href = slide.primaryHref || '#inscripcion';
      btnP.onclick = slide.primaryAction
        ? (e) => { e.preventDefault(); slide.primaryAction(); }
        : null;
    }
    if (btnS) {
      btnS.textContent = slide.secondaryText;
      btnS.href = slide.secondaryHref || '#evento';
    }
    content.classList.remove('is-fading');
  }, 220);
}

function goHeroSlide(idx) {
  heroIndex = ((idx % HERO_SLIDES.length) + HERO_SLIDES.length) % HERO_SLIDES.length;
  renderHeroSlide(heroIndex);
  startHeroTimer();
}

function heroNav(dir) {
  goHeroSlide(heroIndex + dir);
}

function startHeroTimer() {
  stopHeroTimer();
  heroTimer = setInterval(() => {
    heroIndex = (heroIndex + 1) % HERO_SLIDES.length;
    renderHeroSlide(heroIndex);
  }, 6500);
}

function stopHeroTimer() {
  if (heroTimer) { clearInterval(heroTimer); heroTimer = null; }
}

initHeroSlider();

/* =============================================================
   CARRUSEL DE SECCIÓN "EL EVENTO" (Próximo Cajicá / Anterior Bogotá)
   ============================================================= */
let eventoIndex = 1;
let eventoTimer = null;
let eventoAutoPaused = false;

function goEventoSlide(idx) {
  const slides = document.querySelectorAll('#eventoCarousel .evento-slide');
  const tabs = document.querySelectorAll('#evento .ev-tab');
  const dots = document.querySelectorAll('#eventoDots .ev-dot');
  if (!slides.length) return;

  eventoIndex = ((idx % slides.length) + slides.length) % slides.length;
  slides.forEach((s, i) => s.classList.toggle('active', i === eventoIndex));
  tabs.forEach((t, i) => t.classList.toggle('active', i === eventoIndex));
  dots.forEach((d, i) => d.classList.toggle('active', i === eventoIndex));
  if (!eventoAutoPaused) startEventoTimer();
}

function toggleEventoAuto() {
  eventoAutoPaused = !eventoAutoPaused;
  const btn = document.getElementById('eventoPauseBtn');
  if (btn) {
    btn.setAttribute('aria-pressed', String(eventoAutoPaused));
    btn.textContent = eventoAutoPaused ? 'Reanudar' : 'Pausar';
  }
  if (eventoAutoPaused) stopEventoTimer();
  else startEventoTimer();
}

function startEventoTimer() {
  if (eventoAutoPaused) return;
  stopEventoTimer();
  eventoTimer = setInterval(() => {
    const slides = document.querySelectorAll('#eventoCarousel .evento-slide');
    if (!slides.length) return;
    eventoIndex = (eventoIndex + 1) % slides.length;
    slides.forEach((s, i) => s.classList.toggle('active', i === eventoIndex));
    document.querySelectorAll('#evento .ev-tab').forEach((t, i) => t.classList.toggle('active', i === eventoIndex));
    document.querySelectorAll('#eventoDots .ev-dot').forEach((d, i) => d.classList.toggle('active', i === eventoIndex));
  }, 8500);
}

function stopEventoTimer() {
  if (eventoTimer) { clearInterval(eventoTimer); eventoTimer = null; }
}

(function initEventoCarousel() {
  const eventoSection = document.getElementById('evento');
  if (!eventoSection) return;
  eventoSection.addEventListener('mouseenter', stopEventoTimer);
  eventoSection.addEventListener('mouseleave', startEventoTimer);
  eventoSection.addEventListener('focusin', stopEventoTimer);
  eventoSection.addEventListener('focusout', () => {
    if (!eventoAutoPaused) startEventoTimer();
  });
  startEventoTimer();
})();

// Gestión accesible de foco para diálogos y menú móvil
let activeDialogEl = null;
let lastFocusedBeforeDialog = null;

function getFocusableElements(container) {
  return Array.from(container.querySelectorAll(
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
  )).filter(el => el.offsetParent !== null || el === document.activeElement);
}

function openDialogFocus(dialogEl) {
  if (!dialogEl) return;
  lastFocusedBeforeDialog = document.activeElement;
  activeDialogEl = dialogEl;
  const focusables = getFocusableElements(dialogEl);
  if (focusables.length) focusables[0].focus();
}

function closeDialogFocus() {
  activeDialogEl = null;
  if (lastFocusedBeforeDialog && typeof lastFocusedBeforeDialog.focus === 'function') {
    lastFocusedBeforeDialog.focus();
  }
  lastFocusedBeforeDialog = null;
}

document.addEventListener('keydown', (e) => {
  if (!activeDialogEl || e.key !== 'Tab') return;
  const focusables = getFocusableElements(activeDialogEl);
  if (!focusables.length) return;
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
});

window.addEventListener('scroll', () => {
  document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 80);
});
function toggleMenu() {
  const menu = document.getElementById('mobileMenu');
  const burger = document.getElementById('hamburger');
  const isOpen = menu.classList.toggle('open');
  if (burger) burger.setAttribute('aria-expanded', String(isOpen));
  document.body.style.overflow = isOpen ? 'hidden' : '';
  if (isOpen) openDialogFocus(menu);
  else closeDialogFocus();
}
function tick() {
  const target = new Date('2027-06-12T16:00:00Z');
  const now = new Date();
  const diff = target - now;
  if (diff <= 0) { ['cd-d', 'cd-h', 'cd-m', 'cd-s'].forEach(id => document.getElementById(id).textContent = '00'); return; }
  const pad = n => String(n).padStart(2, '0');
  document.getElementById('cd-d').textContent = pad(Math.floor(diff / 86400000));
  document.getElementById('cd-h').textContent = pad(Math.floor((diff % 86400000) / 3600000));
  document.getElementById('cd-m').textContent = pad(Math.floor((diff % 3600000) / 60000));
  document.getElementById('cd-s').textContent = pad(Math.floor((diff % 60000) / 1000));
}
tick(); setInterval(tick, 1000);
const obs = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('up'); obs.unobserve(e.target); } });
}, { threshold: 0, rootMargin: '0px 0px 80px 0px' });
document.querySelectorAll('.reveal').forEach(el => obs.observe(el));

// Datos detallados de las categorías
const categoryDetails = {
  bodybuilding: {
    title: "Bodybuilding",
    gender: "Masculino",
    badgeClass: "m",
    image: "categorias/cat_bodybuilding.jpeg",
    description: "En esta categoría observamos un desarrollo exuberante de la masa muscular, en la cual priman la proporción, la simetría, la separación muscular, la estriación muscular y la profundidad en los cortes, conservando siempre una proporción en X y en V.",
    poses: [
      "1. Doble bíceps de frente",
      "2. Expansión de frente",
      "3. Pecho de lado",
      "4. Doble bíceps de espalda",
      "5. Expansión de espalda",
      "6. Tríceps de lado",
      "7. Abdomen y muslos"
    ],
    suit: {
      type: "Tanga tipo V",
      rules: "Es una tanga tipo V. No se permite tipo hilo ni tampoco ajustarlo por encima de los glúteos."
    },
    choreography: "Coreografía individual obligatoria de 1 minuto."
  },
  classic_physique: {
    title: "Classic Physique",
    gender: "Masculino",
    badgeClass: "m",
    image: "categorias/cat_classic_physique.jpeg",
    description: "Esta categoría busca un punto intermedio entre Men's Physique y Culturismo, conservando una línea clásica con proporción en X hacia la cintura y excelente simetría con una relación peso con altura.",
    poses: [
      "1. Doble bíceps de frente",
      "2. Pecho de lado",
      "3. Doble bíceps de espalda",
      "4. Abdomen y muslos",
      "5. Pose clásica favorita"
    ],
    suit: {
      type: "Bañador tipo tanga",
      rules: "Debe ser un bañador tipo tanga. No puede ser bóxer."
    },
    choreography: "Coreografía individual obligatoria de 1 minuto.",
    classes: [
      {
        name: "CLASE \"A\" (Hasta 170 cm)",
        limits: [
          { height: "Hasta 1.63 m", weight: "Hasta 75.5 kg" },
          { height: "Hasta 1.65 m", weight: "Hasta 78.0 kg" },
          { height: "Hasta 1.68 m", weight: "Hasta 80.3 kg" },
          { height: "Hasta 1.70 m", weight: "Hasta 82.6 kg" }
        ]
      },
      {
        name: "CLASE \"B\" (Hasta 178 cm)",
        limits: [
          { height: "Hasta 1.73 m", weight: "Hasta 84.8 kg" },
          { height: "Hasta 1.75 m", weight: "Hasta 88.0 kg" },
          { height: "Hasta 1.78 m", weight: "Hasta 91.6 kg" }
        ]
      },
      {
        name: "CLASE \"C\" (Hasta 183 cm)",
        limits: [
          { height: "Hasta 1.80 m", weight: "Hasta 94.8 kg" },
          { height: "Hasta 1.83 m", weight: "Hasta 98.4 kg" }
        ]
      },
      {
        name: "CLASE \"D\" (Más de 183 cm)",
        limits: [
          { height: "Hasta 1.85 m", weight: "Hasta 101.6 kg" },
          { height: "Hasta 1.88 m", weight: "Hasta 105.2 kg" },
          { height: "Hasta 1.91 m", weight: "Hasta 108.4 kg" },
          { height: "Hasta 1.93 m", weight: "Hasta 111.6 kg" },
          { height: "Hasta 1.96 m", weight: "Hasta 114.8 kg" },
          { height: "Hasta 1.98 m", weight: "Hasta 117.9 kg" },
          { height: "Hasta 2.01 m", weight: "Hasta 121.1 kg" },
          { height: "Más de 2.01 m", weight: "Hasta 124.3 kg" }
        ]
      }
    ]
  },
  mens_physique: {
    title: "Men's Physique",
    gender: "Masculino",
    badgeClass: "m",
    image: "categorias/cat_mens_physique.jpeg",
    description: "La categoría cuenta con un físico atlético, de musculatura no tan exuberante como en culturismo pero conservando la proporción y la simetría. Buena separación de hombros y proporción en V con relación a la cintura.",
    poses: [
      "1. De frente",
      "2. De espalda (al posar es opcional llevar la mano a la cintura)"
    ],
    suit: {
      type: "Bermuda de competencia",
      rules: "Es un bañador tipo bermuda. No puede llevar distintivos que no sean de fábrica, el cordón no debe llevarse suelto."
    }
  },
  wheelchair: {
    title: "Wheelchair",
    gender: "Masculino",
    badgeClass: "m",
    image: "categorias/cat_wheelchair.jpeg",
    description: "Categoría diseñada para atletas que compiten en silla de ruedas. Se evalúa principalmente el desarrollo de la masa muscular superior, la simetría, la densidad y la definición del tren superior.",
    poses: [
      "1. Doble bíceps de frente",
      "2. Pecho de lado",
      "3. Doble bíceps de espalda",
      "4. Tríceps de lado",
      "5. Más musculoso"
    ],
    suit: {
      type: "Pantalón largo / Bermuda",
      rules: "Pantalón deportivo largo o bermuda holgada. Silla de ruedas limpia y de presentación formal."
    }
  },
  womans_physique: {
    title: "Woman's Physique",
    gender: "Femenino",
    badgeClass: "f",
    image: "categorias/cat_womans_physique.jpeg",
    description: "Busca un desarrollo muscular femenino superior al de la categoría Figure pero sin llegar a la hipertrofia extrema del culturismo femenino tradicional. Se valora la definición, simetría y una presentación estética muy elegante.",
    poses: [
      "1. Doble bíceps de frente (con manos abiertas)",
      "2. Perfil de pecho",
      "3. Doble bíceps de espalda (con manos abiertas)",
      "4. Perfil de tríceps",
      "5. Abdomen y muslos"
    ],
    suit: {
      type: "Bikini en V de 2 piezas (Sin tacones)",
      rules: "Las competidoras posan descalzas (sin tacones). Bañador de dos piezas tipo bikini en V. Joyería opcional."
    }
  },
  wellness: {
    title: "Wellness Fitness",
    gender: "Femenino",
    badgeClass: "f",
    image: "categorias/cat_wellness.jpeg",
    description: "La categoría cuenta con un físico atlético, con mayor desarrollo de la masa corporal en caderas, glúteos y muslos. El tren superior cuenta con un desarrollo mucho menor al de la parte inferior.",
    poses: [
      "1. De frente",
      "2. Perfil izquierdo",
      "3. De espalda",
      "4. Perfil derecho"
    ],
    suit: {
      type: "Bikini en V de 2 piezas",
      rules: "Tacón máximo 12cm (obligatorio), joyería a elección. El bañador de competencia consta de 2 piezas tipo bikini en V, la parte inferior no puede ser hilo o similares."
    }
  },
  figure: {
    title: "Figure",
    gender: "Femenino",
    badgeClass: "f",
    image: "categorias/cat_figure.jpeg",
    description: "Esta categoría busca un mayor desarrollo muscular en general, en la profundidad de la espalda y su ancho, conservando la simetría y una pequeña separación muscular.",
    poses: [
      "1. De frente",
      "2. Perfil izquierdo",
      "3. De espalda",
      "4. Perfil derecho"
    ],
    suit: {
      type: "Bikini en V de 2 piezas",
      rules: "Tacón obligatorio, joyería opcional. El bañador de competencia consta de 2 piezas tipo bikini en V, la parte inferior no puede ser hilo o similares."
    }
  },
  bikini: {
    title: "Bikini Fitness",
    gender: "Femenino",
    badgeClass: "f",
    image: "categorias/cat_bikini.jpeg",
    description: "Se evalúa la proporción, simetría, el tono muscular, el dominio de tarima y la correcta presentación. Recordemos que no se debe contar con una definición extrema ni un desarrollo muscular exuberante.",
    poses: [
      "1. De frente",
      "2. De espalda (las poses deben ser muy femeninas sin pasar a lo vulgar)"
    ],
    suit: {
      type: "Bikini de 2 piezas",
      rules: "Tacón máximo 12cm (obligatorio), joyería a elección. El bañador de competencia consta de 2 piezas tipo bikini, la parte inferior no puede ser hilo o similares."
    }
  },
  fit_model: {
    title: "Fit Model",
    gender: "Femenino",
    badgeClass: "f",
    image: "categorias/cat_fit_model.jpeg",
    description: "Pequeña cantidad de músculo y forma femenina, menos músculo y menos acondicionamiento a la Bikini, equilibrio entre la parte superior e inferior, no separación en ninguna parte del cuerpo, no hombros redondos, sin grabados en las secciones medias, glúteos llenos.",
    poses: [
      "1. De frente",
      "2. De espalda"
    ],
    suit: {
      type: "Bikini de 2 piezas (Sin brillos)",
      rules: "Tacón máximo 12cm (obligatorio), joyería a elección. El bañador de competencia consta de 2 piezas tipo bikini, la parte inferior no puede ser hilo o similares. No brillos."
    }
  }
};

function openCategoryModal(catId) {
  const data = categoryDetails[catId];
  if (!data) return;

  document.getElementById('modalTitle').textContent = data.title;
  document.getElementById('modalTitle').setAttribute('data-cat-key', catId);

  const badge = document.getElementById('modalBadge');
  badge.textContent = data.gender;
  badge.className = 'cat-modal-badge ' + data.badgeClass;

  document.getElementById('modalDesc').textContent = data.description;

  // Render image if exists and load it dynamically
  const imageWrap = document.getElementById('modalImageWrap');
  const modalImg = document.getElementById('modalImage');
  if (data.image) {
    // Definimos los eventos ANTES de asignar el src para asegurar que se capturen correctamente
    modalImg.onload = function () {
      imageWrap.style.display = 'block';
    };
    modalImg.onerror = function () {
      imageWrap.style.display = 'none';
    };
    modalImg.src = data.image;
    modalImg.alt = data.title;
  } else {
    imageWrap.style.display = 'none';
  }

  // Render poses list
  const posesList = document.getElementById('modalPoses');
  posesList.innerHTML = '';
  data.poses.forEach(pose => {
    const li = document.createElement('li');
    li.textContent = pose;
    posesList.appendChild(li);
  });

  // Render suit info
  const suitDiv = document.getElementById('modalSuit');
  suitDiv.innerHTML = `
    <div class="cat-modal-suit-type">${data.suit.type}</div>
    <div class="cat-modal-suit-rules">${data.suit.rules}</div>
  `;

  // Render height/weight classes if they exist
  const classesSection = document.getElementById('modalClassesSection');
  const classesDiv = document.getElementById('modalClasses');
  if (data.classes) {
    classesDiv.innerHTML = '';
    data.classes.forEach(group => {
      const groupDiv = document.createElement('div');
      groupDiv.className = 'cat-modal-class-group';

      const title = document.createElement('div');
      title.className = 'cat-modal-class-name';
      title.textContent = group.name;
      groupDiv.appendChild(title);

      const table = document.createElement('table');
      table.className = 'cat-modal-class-table';
      group.limits.forEach(row => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>${row.height}</td>
          <td>Límite: ${row.weight}</td>
        `;
        table.appendChild(tr);
      });
      groupDiv.appendChild(table);
      classesDiv.appendChild(groupDiv);
    });
    classesSection.style.display = 'block';
  } else {
    classesSection.style.display = 'none';
  }

  // Choreography section
  const choreoSection = document.getElementById('modalChoreographySection');
  if (data.choreography) {
    document.getElementById('modalChoreography').textContent = data.choreography;
    choreoSection.style.display = 'block';
  } else {
    choreoSection.style.display = 'none';
  }

  const modal = document.getElementById('categoryModal');
  modal.classList.add('open');
  document.body.style.overflow = 'hidden'; // Lock background scrolling
  openDialogFocus(modal);
}

function closeCategoryModal(e) {
  const modal = document.getElementById('categoryModal');
  if (!modal.classList.contains('open')) return;
  modal.classList.remove('open');
  document.body.style.overflow = ''; // Unlock background scrolling
  closeDialogFocus();
}

// Datos de las subcategorías / divisiones
const divisionDetails = {
  pre_juvenil: {
    title: "División Pre-Juvenil",
    gender: "Clase Única",
    badgeClass: "m",
    image: "categorias/sub_pre_juvenil.jpeg",
    description: "División de edad diseñada para los competidores más jóvenes que inician su trayectoria en el fisicoculturismo y fitness.",
    poses: [
      "Competidores con edad máxima a 19 años.",
      "Esta división es de clase única.",
      "El atleta que se inscriba en esta división puede participar de manera opcional en la división Semi Novato o Novato."
    ],
    suit: {
      type: "Normativa de Vestimenta",
      rules: "Se rige bajo el reglamento de bañador y accesorios de la categoría principal en la que se inscriba."
    }
  },
  juvenil: {
    title: "División Juvenil",
    gender: "Clase Única",
    badgeClass: "m",
    image: "categorias/sub_juvenil.jpeg",
    description: "División de edad para jóvenes atletas en etapa de desarrollo competitivo.",
    poses: [
      "Competidores con edad máxima a 24 años.",
      "Esta división es de clase única.",
      "El atleta que se inscriba en esta división puede participar de manera opcional en la división Semi Novato o Novato."
    ],
    suit: {
      type: "Normativa de Vestimenta",
      rules: "Se rige bajo el reglamento de bañador y accesorios de la categoría principal en la que se inscriba."
    }
  },
  semi_novato: {
    title: "División Semi-Novato",
    gender: "Clase Única",
    badgeClass: "f",
    image: "categorias/sub_semi_novato.jpeg",
    description: "División especial para atletas que están dando sus primeros pasos en los escenarios competitivos.",
    poses: [
      "Atletas que compiten por primera vez en competencias de Vikingos Classic.",
      "Esta división es de clase única.",
      "El atleta que se inscriba en esta división puede participar de manera opcional en las divisiónes por edad (Pre-Juvenil, Juvenil, Master)."
    ],
    suit: {
      type: "Normativa de Vestimenta",
      rules: "Se rige bajo el reglamento de bañador y accesorios de la categoría principal en la que se inscriba."
    }
  },
  novato: {
    title: "División Novato",
    gender: "Nivel Inicial",
    badgeClass: "f",
    image: "categorias/sub_novato.jpeg",
    description: "División enfocada en atletas con experiencia previa que aún no han alcanzado el primer puesto absoluto.",
    poses: [
      "Podrán participar en esta división los atletas que no hayan ganado el primer 1° puesto en la categoría inscrita en competencias anteriores de Vikingos Classic.",
      "El atleta que haya participado en esta división y obtengan el 1° primer puesto automáticamente deberá inscribirse en próximas competencias de Vikingos Classic en la división Open (Avanzados).",
      "El atleta que se inscriba en esta división puede participar de manera opcional en las división Open y/o por edad (Pre-Juvenil, Juvenil, Master) según corresponda."
    ],
    suit: {
      type: "Normativa de Vestimenta",
      rules: "Se rige bajo el reglamento de bañador y accesorios de la categoría principal en la que se inscriba."
    }
  },
  master: {
    title: "División Master Gold",
    gender: "Clase Única",
    badgeClass: "m",
    image: "categorias/sub_master.jpeg",
    description: "División de madurez muscular diseñada para competidores veteranos de alto nivel.",
    poses: [
      "Competidores división femenina: más de 35 años.",
      "Competidores división masculina: más de 40 años.",
      "Esta división es de clase única.",
      "El atleta que se inscriba en esta división puede participar de manera opcional en la división Semi Novato, Novato y/o Open."
    ],
    suit: {
      type: "Normativa de Vestimenta",
      rules: "Se rige bajo el reglamento de bañador y accesorios de la categoría principal en la que se inscriba."
    }
  },
  natural: {
    title: "División Natural (Nueva 2027)",
    gender: "Todas las Categorías · Abierta",
    badgeClass: "m",
    image: "assets/promo_natural_2027.jpg",
    description: "Nueva división oficial lanzada para la temporada 2027. Aplica a todas las categorías del campeonato para atletas que compiten de forma natural.",
    poses: [
      "Aplica para todas las categorías oficiales (Fit Model, Bikini, Wellness, Figure, Woman's Physique, Classic Physique, Men's Physique, Bodybuilding y Wheelchair).",
      "Las poses reglamentarias corresponden a la categoría principal en la que se inscriba el atleta."
    ],
    suit: {
      type: "Normativa de Vestimenta",
      rules: "Se rige bajo el reglamento de bañador, calzado y accesorios de la categoría principal en la que compita."
    }
  }
};

function openDivisionModal(divId) {
  const data = divisionDetails[divId];
  if (!data) return;

  document.getElementById('modalTitle').textContent = data.title;

  const badge = document.getElementById('modalBadge');
  badge.textContent = data.gender;
  badge.className = 'cat-modal-badge ' + data.badgeClass;

  document.getElementById('modalDesc').textContent = data.description;

  // Render image if exists
  const imageWrap = document.getElementById('modalImageWrap');
  const modalImg = document.getElementById('modalImage');
  if (data.image) {
    modalImg.onload = function () {
      imageWrap.style.display = 'block';
    };
    modalImg.onerror = function () {
      imageWrap.style.display = 'none';
    };
    modalImg.src = data.image;
    modalImg.alt = data.title;
  } else {
    imageWrap.style.display = 'none';
  }

  // Render rules
  const posesList = document.getElementById('modalPoses');
  posesList.innerHTML = '';
  data.poses.forEach(rule => {
    const li = document.createElement('li');
    li.textContent = rule;
    posesList.appendChild(li);
  });

  // Render suit info
  const suitDiv = document.getElementById('modalSuit');
  suitDiv.innerHTML = `
    <div class="cat-modal-suit-type">${data.suit.type}</div>
    <div class="cat-modal-suit-rules">${data.suit.rules}</div>
  `;

  // Hide choreography section for divisions
  document.getElementById('modalChoreographySection').style.display = 'none';

  const modal = document.getElementById('categoryModal');
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
  openDialogFocus(modal);
}

// Close modal with Escape key
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const mobileMenu = document.getElementById('mobileMenu');
    if (mobileMenu && mobileMenu.classList.contains('open')) toggleMenu();
    closeCategoryModal();
    closeLightbox();
  }
});

// Lightbox para Afiches del Reglamento
function openLightbox(imgUrl, imgAlt) {
  const lightbox = document.getElementById('imageLightbox');
  const img = document.getElementById('lightboxImg');
  img.src = imgUrl;
  img.alt = imgAlt;
  lightbox.classList.add('open');
  document.body.style.overflow = 'hidden';
  openDialogFocus(lightbox);
}
function closeLightbox() {
  const lightbox = document.getElementById('imageLightbox');
  if (!lightbox.classList.contains('open')) return;
  lightbox.classList.remove('open');
  document.body.style.overflow = '';
  closeDialogFocus();
}
