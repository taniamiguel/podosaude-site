const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Fundo animado do hero
if (!reduzido) {
  const s = document.createElement('script');
  s.src = 'https://cdn.jsdelivr.net/gh/hiunicornstudio/unicornstudio.js@v1.4.29/dist/unicornStudio.umd.js';
  s.onload = () => UnicornStudio.init();
  document.body.appendChild(s);
}

// Fotos e vídeo do topo: cada foto fica 6 segundos e o vídeo toca até o fim
const fotos = [...document.querySelectorAll('.foto')];
const pontos = [...document.querySelectorAll('.ponto')];
const painel = document.getElementById('fotos');
const video = painel.querySelector('video');
let atual = 0;
let parado = reduzido;
let sobre = false;
let relogio;
function agendar(ms) {
  clearTimeout(relogio);
  if (!parado) relogio = setTimeout(avancar, ms);
}
function avancar() {
  if (sobre || document.hidden) return agendar(1000);
  mostrar((atual + 1) % fotos.length);
}
function mostrar(n) {
  if (n === atual) return;
  fotos.forEach((f, i) => {
    f.classList.remove('primeira');
    f.classList.toggle('anterior', i === atual);
    f.classList.toggle('ativa', i === n);
  });
  pontos.forEach((p, i) => i === n ? p.setAttribute('aria-current', 'true') : p.removeAttribute('aria-current'));
  atual = n;
  if (fotos[n] === video) {
    video.currentTime = 0;
    agendar(30000); // reserva, caso o vídeo trave
    video.play().catch(() => agendar(6000));
  } else {
    video.pause();
    agendar(6000);
  }
}
video.addEventListener('ended', () => { if (fotos[atual] === video && !parado) avancar(); });
// Clicar em um ponto escolhe o item e encerra a troca automática
pontos.forEach((p, i) => p.addEventListener('click', () => { parado = true; clearTimeout(relogio); mostrar(i); }));
painel.addEventListener('mouseenter', () => { sobre = true; });
painel.addEventListener('mouseleave', () => { sobre = false; });
// O vídeo só começa a baixar depois que a página terminou de abrir
addEventListener('load', () => { if (!navigator.connection?.saveData) video.preload = 'auto'; });
agendar(6000);

// Menu mobile
const menu = document.getElementById('menu');
const abrir = document.getElementById('abrir');
const fechar = document.getElementById('fechar');
function alternar(aberto) {
  menu.classList.toggle('hidden-menu', !aberto);
  document.body.style.overflow = aberto ? 'hidden' : '';
  (aberto ? fechar : abrir).focus({ preventScroll: true });
}
abrir.addEventListener('click', () => alternar(true));
fechar.addEventListener('click', () => alternar(false));
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => alternar(false)));
addEventListener('keydown', e => {
  if (e.key === 'Escape' && !menu.classList.contains('hidden-menu')) alternar(false);
});

// Entrada ao rolar
const obs = new IntersectionObserver(itens => itens.forEach(i => {
  if (i.isIntersecting) { i.target.classList.add('is-visible'); obs.unobserve(i.target); }
}), { threshold: 0.1 });
document.querySelectorAll('.scroll-reveal').forEach(el => obs.observe(el));

// Luz que acompanha o mouse nos cards
const bento = document.getElementById('bento');
bento.addEventListener('mousemove', e => {
  for (const c of bento.children) {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mouse-x', e.clientX - r.left + 'px');
    c.style.setProperty('--mouse-y', e.clientY - r.top + 'px');
  }
});

// Sintomas marcados viram mensagem no WhatsApp
document.getElementById('sintomas').addEventListener('submit', e => {
  e.preventDefault();
  const itens = new FormData(e.target).getAll('s');
  const texto = 'Olá! Gostaria de agendar um horário na Clínica PodoSaúde.' +
    (itens.length ? '\n\nO que estou sentindo:\n' + itens.map(i => '- ' + i).join('\n') : '');
  window.open('https://wa.me/5543999274561?text=' + encodeURIComponent(texto), '_blank', 'noopener');
});
