/**
 * Parte leve da abertura: texto de cada etapa conforme a rolagem, teclado, e a hora de trazer o 3D.
 * O modo (rolagem ou parado) já foi escolhido pelo script em linha de Abertura.astro, antes da pintura.
 */
import type { Cena } from './cena.ts';

const trilha = document.querySelector<HTMLElement>('#trilha')!;
const palco = trilha.querySelector<HTMLElement>('.palco')!;
const planta = palco.querySelector<HTMLElement>('.planta')!;
const nivel = trilha.querySelector<HTMLElement>('.nivel')!;
const passos = [...trilha.querySelectorAll<HTMLElement>('.passo')].map((el) => ({
  el,
  a: Number(el.dataset['a']),
  b: Number(el.dataset['b']),
}));
const reduzido = matchMedia('(prefers-reduced-motion: reduce)');
const rolando = () => trilha.dataset['modo'] === 'rolagem';

let cena: Cena | null = null;
let carregando = false;

const curso = () => trilha.offsetHeight - palco.offsetHeight;
const progresso = () =>
  rolando() ? Math.min(1, Math.max(0, -trilha.getBoundingClientRect().top / Math.max(1, curso()))) : 1;

function atualizar() {
  const p = progresso();
  if (rolando()) for (const { el, a, b } of passos) el.classList.toggle('on', p >= a && p < b);
  cena?.ir(p);
}

function parar() {
  delete trilha.dataset['modo'];
  atualizar();
}

async function trazer3d() {
  if (cena || carregando) return;
  carregando = true;
  try {
    // A textura da folha usa a Saira: sem esperar a fonte, a troca pelo 3D mudaria as letras.
    const [{ criarCena }] = await Promise.all([import('./cena.ts'), document.fonts.load('640 20px Saira')]);
    cena = await criarCena({
      palco,
      planta,
      nivel,
      inicio: progresso(),
      aoPerder() {
        cena = null;
        parar();
      },
    });
    atualizar();
  } catch {
    // Sem WebGL ou sem rede: fica a planta, com as etapas em lista.
    parar();
  } finally {
    carregando = false;
  }
}

/** O navegador pode ter a API e mesmo assim negar o contexto. Testa cedo, antes de a pessoa rolar. */
function temWebgl(): boolean {
  const gl = document.createElement('canvas').getContext('webgl2');
  gl?.getExtension('WEBGL_lose_context')?.loseContext();
  return gl !== null;
}

const SINAIS = ['scroll', 'wheel', 'touchmove', 'pointermove', 'keydown'] as const;

/**
 * Depois do load, só baixa o módulo. A cena (contexto WebGL e shaders, a parte cara) nasce no primeiro
 * sinal de que a pessoa vai rolar. Até 4% da rolagem quem aparece é a planta em SVG, então não há espera
 * visível. Toque simples fica de fora para não atrasar quem só quer apertar o botão.
 */
function preparar() {
  if (rolando() && !temWebgl()) return parar();
  if (!rolando() || progresso() > 0) return void trazer3d();
  import('./cena.ts').catch(() => undefined);
  const sinal = () => {
    for (const s of SINAIS) removeEventListener(s, sinal);
    void trazer3d();
  };
  for (const s of SINAIS) addEventListener(s, sinal, { passive: true });
}
const quandoLivre = () =>
  'requestIdleCallback' in window ? requestIdleCallback(preparar, { timeout: 1500 }) : setTimeout(preparar, 200);

addEventListener('scroll', atualizar, { passive: true });
addEventListener('resize', atualizar);
reduzido.addEventListener('change', () => {
  if (reduzido.matches) parar();
  else if (cena) {
    trilha.dataset['modo'] = 'rolagem';
    atualizar();
  }
});

// Quem chega por teclado num link de uma etapa escondida é levado até ela.
trilha.addEventListener('focusin', (e) => {
  const alvo = passos.find(({ el }) => el.contains(e.target as Node));
  if (!alvo || !rolando() || alvo.el.classList.contains('on')) return;
  const topo = trilha.getBoundingClientRect().top + scrollY;
  scrollTo({ top: topo + curso() * Math.min(1, alvo.a + 0.03), behavior: 'instant' });
});

// Libera a memória ao sair. Se a página voltar do cache do navegador, monta de novo.
addEventListener('pagehide', () => {
  cena?.destruir();
  cena = null;
});
addEventListener('pageshow', (e) => {
  if (e.persisted) quandoLivre();
});

atualizar();
if (document.readyState === 'complete') quandoLivre();
else addEventListener('load', quandoLivre, { once: true });
