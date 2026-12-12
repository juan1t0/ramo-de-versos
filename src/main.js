import { gsap } from 'gsap'
import './style.css'
import { flores } from './flores.js'

const NS = 'http://www.w3.org/2000/svg'
const BASE = { x: 200, y: 470 } // where all stems meet, inside the wrapping paper
const reducirMovimiento = matchMedia('(prefers-reduced-motion: reduce)').matches

const svg = document.querySelector('#ramo')
const dialog = document.querySelector('#poema')
const dialogTitulo = document.querySelector('#poema-titulo')
const dialogTexto = document.querySelector('#poema-texto')

function el(tag, attrs = {}, parent) {
  const node = document.createElementNS(NS, tag)
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v)
  if (parent) parent.appendChild(node)
  return node
}

// Petal with its base at (0, 0), pointing up.
function petalPath(largo, ancho) {
  return `M0,0 C${-ancho},${-largo * 0.3} ${-ancho},${-largo * 0.85} 0,${-largo}
          C${ancho},${-largo * 0.85} ${ancho},${-largo * 0.3} 0,0 Z`
}

// ---- Build the bouquet -------------------------------------------------

const capaTallos = el('g', { class: 'tallos' }, svg)
const capaPapel = el('g', { class: 'papel' }, svg)
const capaFlores = el('g', { class: 'flores' }, svg)

// Wrapping paper: a cone below the stems' meeting point.
el('path', { d: 'M120,360 L280,360 L215,505 L185,505 Z', fill: '#f3e3d3' }, capaPapel)
el('path', { d: 'M120,360 L200,380 L280,360 L270,385 L200,405 L130,385 Z', fill: '#e8cdb5' }, capaPapel)
// Bow: two loops, two tails and a knot.
const lazo = el('g', { fill: '#d9536f', transform: 'translate(200,415)' }, capaPapel)
el('path', { d: 'M0,0 C-14,-16 -34,-14 -32,-2 C-30,10 -12,8 0,0 Z' }, lazo)
el('path', { d: 'M0,0 C14,-16 34,-14 32,-2 C30,10 12,8 0,0 Z' }, lazo)
el('path', { d: 'M-3,2 L-16,30 L-8,27 L-4,34 L2,3 Z' }, lazo)
el('path', { d: 'M3,2 L16,30 L8,27 L4,34 L-2,3 Z' }, lazo)
el('circle', { r: 5, fill: '#b8405a' }, lazo)

const elementos = flores.map((flor, i) => {
  // Stem: a soft curve from the base to the flower head.
  const cx = (BASE.x + flor.x) / 2 + (flor.x - BASE.x) * 0.25
  const cy = (BASE.y + flor.y) / 2
  const tallo = el('path', {
    d: `M${BASE.x},${BASE.y} Q${cx},${cy} ${flor.x},${flor.y}`,
    stroke: '#5a8f5a', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round',
  }, capaTallos)

  // Leaf at the middle of the stem.
  const hoja = el('path', {
    d: 'M0,0 C10,-12 28,-12 36,0 C28,10 10,10 0,0 Z',
    fill: '#6fae6f',
    transform: `translate(${cx - 10},${cy + 20}) rotate(${flor.x < BASE.x ? 200 : -20})`,
  }, capaTallos)

  // Flower head: outer group for position, inner group for animations.
  const grupo = el('g', {
    class: 'flor', transform: `translate(${flor.x},${flor.y})`,
    tabindex: 0, role: 'button', 'aria-label': `Abrir ${flor.titulo}`,
  }, capaFlores)
  const cabeza = el('g', { class: 'cabeza' }, grupo)

  const petalos = []
  for (let p = 0; p < flor.petalos; p++) {
    const giro = el('g', { transform: `rotate(${(360 / flor.petalos) * p})` }, cabeza)
    petalos.push(el('path', {
      d: petalPath(40, 15), fill: flor.color, stroke: 'rgba(0,0,0,0.08)',
    }, giro))
  }
  const centro = el('circle', { r: 12, fill: flor.centro }, cabeza)
  gsap.set(cabeza, { transformOrigin: '50% 50%' }) // scale and sway around the flower's center

  grupo.addEventListener('click', () => abrirPoema(i))
  grupo.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrirPoema(i) }
  })
  grupo.addEventListener('mouseenter', () => gsap.to(cabeza, { scale: 1.1, duration: 0.3 }))
  grupo.addEventListener('mouseleave', () => gsap.to(cabeza, { scale: 1, duration: 0.3 }))

  return { tallo, hoja, grupo, cabeza, petalos, centro }
})

// ---- Intro: stems grow, then flowers open --------------------------------

function intro() {
  const tl = gsap.timeline({ defaults: { ease: 'power2.out' } })

  tl.from(capaPapel, { y: 40, opacity: 0, duration: 0.8 })

  elementos.forEach(({ tallo }) => {
    const largo = tallo.getTotalLength()
    gsap.set(tallo, { strokeDasharray: largo, strokeDashoffset: largo })
  })
  tl.to(elementos.map((e) => e.tallo), { strokeDashoffset: 0, duration: 1.2, stagger: 0.12 }, '-=0.3')
  tl.from(elementos.map((e) => e.hoja), {
    scale: 0, transformOrigin: '0% 50%', duration: 0.5, stagger: 0.08, ease: 'back.out(2)',
  }, '-=0.6')

  elementos.forEach(({ petalos, centro }, i) => {
    const t = 1.9 + i * 0.15
    tl.from(centro, { scale: 0, transformOrigin: '50% 50%', duration: 0.4, ease: 'back.out(3)' }, t)
    tl.from(petalos, {
      scaleY: 0, scaleX: 0.3, transformOrigin: '50% 100%',
      duration: 0.7, stagger: 0.04, ease: 'back.out(1.7)',
    }, t + 0.1)
  })

  tl.from(['.titulo', '.pista'], { opacity: 0, y: -10, duration: 0.8, stagger: 0.2 }, '-=0.3')

  // Gentle sway once the bouquet is open (skipped for reduced motion).
  if (!reducirMovimiento) tl.add(() => {
    elementos.forEach(({ grupo }, i) => {
      gsap.to(grupo.querySelector('.cabeza'), {
        rotation: i % 2 ? 4 : -4, transformOrigin: '50% 50%',
        duration: 2.5 + i * 0.3, repeat: -1, yoyo: true, ease: 'sine.inOut',
      })
    })
  })

  if (reducirMovimiento) tl.progress(1)
}

// ---- Poem dialog --------------------------------------------------------

function abrirPoema(i) {
  const flor = flores[i]
  const { cabeza, grupo } = elementos[i]

  gsap.timeline()
    .to(cabeza, { scale: 1.3, duration: 0.2, ease: 'power1.out' })
    .to(cabeza, { scale: 1, duration: 0.5, ease: 'elastic.out(1, 0.4)' })

  lluviaDePetalos(flor.color)
  grupo.classList.add('leida')

  dialogTitulo.textContent = flor.titulo
  dialogTexto.textContent = flor.poema
  dialog.showModal()
  gsap.fromTo(dialog, { opacity: 0, y: 30, scale: 0.95 }, { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: 'power3.out' })
  gsap.fromTo(dialogTexto, { opacity: 0 }, { opacity: 1, duration: 0.8, delay: 0.25 })
}

function cerrarPoema() {
  gsap.to(dialog, {
    opacity: 0, y: 20, duration: 0.25, ease: 'power1.in',
    onComplete: () => dialog.close(),
  })
}

dialog.querySelector('.cerrar').addEventListener('click', cerrarPoema)
dialog.addEventListener('click', (e) => { if (e.target === dialog) cerrarPoema() }) // click on backdrop
dialog.addEventListener('cancel', (e) => { e.preventDefault(); cerrarPoema() }) // Esc key

// ---- Falling petals ----------------------------------------------------

function lluviaDePetalos(color, cantidad = 14) {
  if (reducirMovimiento) return
  for (let n = 0; n < cantidad; n++) {
    const p = document.createElement('span')
    p.className = 'petalo-cayendo'
    p.style.background = color
    document.body.appendChild(p)
    gsap.fromTo(p,
      { x: gsap.utils.random(0, innerWidth), y: -20, rotation: gsap.utils.random(0, 360) },
      {
        y: innerHeight + 40,
        x: `+=${gsap.utils.random(-120, 120)}`,
        rotation: `+=${gsap.utils.random(180, 540)}`,
        duration: gsap.utils.random(2.5, 4.5),
        delay: gsap.utils.random(0, 0.6),
        ease: 'sine.in',
        onComplete: () => p.remove(),
      })
  }
}

intro()
