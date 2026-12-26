/** O 3D da abertura. Tudo procedural e instanciado. Só este arquivo importa o Three.js. */
import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  DirectionalLight,
  DynamicDrawUsage,
  HemisphereLight,
  InstancedMesh,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  NeutralToneMapping,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShadowMaterial,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
  type Material,
} from 'three';
import { CONSULTA_RETRATO, cl, mix, suave, tomada, trecho } from './camera.ts';
import { EMBASAMENTO, FOLHA, LAJE, nucleo, PAVIMENTOS as N, pilaresBase, pilaresDe, tamanhoLaje } from './modelo.ts';
import { plantaCanvas } from './planta.ts';

export interface Cena {
  /** Alvo de 0 a 1. A cena vai até lá e para de renderizar. */
  ir(p: number): void;
  destruir(): void;
}

interface Opcoes {
  palco: HTMLElement;
  /** A planta em SVG, mais nítida que a textura. Fica por cima até a câmera começar a inclinar. */
  planta: HTMLElement;
  /** Marca de nível que acompanha a laje que está subindo. */
  nivel: HTMLElement;
  inicio: number;
  aoPerder(): void;
}

/** Devolve a vez ao navegador entre as partes pesadas da montagem. */
const respirar = () => new Promise<void>((r) => setTimeout(r));

const LIVRE = 1 - LAJE;
const BARRAS = 4;
const MALHA_X = 34;
const MALHA_Z = 26;
const ESCORAS = [9, 7] as const;

const FRESCO = new Color('#7f8482');
const CURADO = new Color('#c4c6c1');

export async function criarCena({ palco, planta, nivel, inicio, aoPerder }: Opcoes): Promise<Cena> {
  const css = getComputedStyle(palco);
  const cor = (nome: string) => css.getPropertyValue(`--${nome}`).trim();
  const tela = document.createElement('canvas');
  tela.setAttribute('aria-hidden', 'true');

  const R = new WebGLRenderer({ canvas: tela, antialias: true });
  R.shadowMap.enabled = true;
  R.shadowMap.type = PCFSoftShadowMap;
  R.toneMapping = NeutralToneMapping;

  await respirar();

  const S = new Scene();
  const CEU = new Color(cor('prancha'));
  const CEU_TARDE = new Color('#e9e5dc');
  const ceu = CEU.clone();
  S.background = ceu;
  const camera = new PerspectiveCamera();

  const ambiente = new HemisphereLight('#eef4f8', '#9da2a3', 2);
  const sol = new DirectionalLight('#fff6e8', 2.5);
  const SOL_COR = [new Color('#fff6e8'), new Color('#ffe3c4')] as const;
  const AMB_COR = [new Color('#eef4f8'), new Color('#dfe4ea')] as const;
  const SOL_POS = [new Vector3(-20, 38, 24), new Vector3(15, 18, 31)] as const;
  sol.castShadow = true;
  sol.shadow.mapSize.setScalar(Math.min(innerWidth, innerHeight) < 600 ? 1024 : 2048);
  sol.shadow.bias = -0.0006;
  sol.shadow.normalBias = 0.03;
  S.add(ambiente, sol, sol.target);

  // A folha e o fundo não recebem luz: saem na cor exata do CSS, e a troca com o SVG não aparece.
  const materiais: Material[] = [];
  const guardar = <T extends Material>(m: T): T => (materiais.push(m), m);
  const plano = (l: number, a: number, m: Material, x: number, y: number, z: number) => {
    const o = new Mesh(new PlaneGeometry(l, a), m);
    o.rotation.x = -Math.PI / 2;
    o.position.set(x, y, z);
    S.add(o);
    return o;
  };
  const desenho = new CanvasTexture(plantaCanvas(120, { grafite: cor('grafite'), papel: cor('papel') }));
  desenho.colorSpace = SRGBColorSpace;
  await respirar();
  desenho.anisotropy = Math.min(8, R.capabilities.getMaxAnisotropy());
  const folhaM = guardar(new MeshBasicMaterial({ map: desenho, toneMapped: false }));
  plano(FOLHA.largura, FOLHA.altura, folhaM, FOLHA.x + FOLHA.largura / 2, 0, FOLHA.z + FOLHA.altura / 2);

  const contatoTex = new CanvasTexture(manchaDeContato());
  const contatoM = guardar(new MeshBasicMaterial({ map: contatoTex, transparent: true, depthWrite: false, toneMapped: false }));
  plano(16, 16, contatoM, 0, 0.01, 0);

  const sombraM = guardar(new ShadowMaterial({ color: '#1d2a33', opacity: 0.26, depthWrite: false }));
  plano(240, 240, sombraM, 0, 0.02, 0).receiveShadow = true;

  const cubo = new BoxGeometry(1, 1, 1);
  const material = (c: string) =>
    guardar(new MeshLambertMaterial({ color: c, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }));
  const malhas: InstancedMesh[] = [];
  const instancias = (m: Material, n: number) => {
    const o = new InstancedMesh(cubo, m, n);
    o.castShadow = o.receiveShadow = true;
    o.frustumCulled = false;
    o.instanceMatrix.setUsage(DynamicDrawUsage);
    malhas.push(o);
    S.add(o);
    return o;
  };
  /** Caixa por centro e tamanho. Escreve direto na matriz: são cerca de mil por quadro. */
  const caixa = (o: InstancedMesh, i: number, x: number, y: number, z: number, l: number, a: number, p: number) => {
    const m = o.instanceMatrix.array;
    const k = i * 16;
    const some = !(l > 0 && a > 0 && p > 0);
    m[k] = some ? 0 : l;
    m[k + 5] = some ? 0 : a;
    m[k + 10] = some ? 0 : p;
    m[k + 12] = x;
    m[k + 13] = y;
    m[k + 14] = z;
    m[k + 15] = 1;
  };

  const maxP = pilaresBase.length;
  const pilarM = material('#b3b5b1');
  const lajes = instancias(material('#ffffff'), N);
  const pilares = instancias(pilarM, N * maxP);
  const paredes = instancias(pilarM, N * nucleo.length);
  const ferros = instancias(material(cor('aco')), maxP * BARRAS + MALHA_X + MALHA_Z);
  const madeira = instancias(material(cor('madeira')), 5);
  const escoras = instancias(material('#6e7678'), ESCORAS[0] * ESCORAS[1]);
  const corLaje = new Color();
  for (let i = 0; i < N; i++) lajes.setColorAt(i, CURADO);

  // Fio de desenho na borda das lajes: 12 arestas por laje.
  const cantos = [-0.5, 0.5].flatMap((x) => [-0.5, 0.5].flatMap((y) => [-0.5, 0.5].map((z) => [x, y, z] as const)));
  const arestas = cantos.flatMap((a, i) =>
    cantos.slice(i + 1).flatMap((b) => (a.filter((v, k) => v !== b[k]).length === 1 ? [a, b] : [])),
  );
  const fioG = new BufferGeometry();
  const fioP = new BufferAttribute(new Float32Array(N * arestas.length * 3), 3).setUsage(DynamicDrawUsage);
  fioG.setAttribute('position', fioP);
  const fio = new LineSegments(
    fioG,
    guardar(new LineBasicMaterial({ color: cor('grafite'), transparent: true, opacity: 0.5, toneMapped: false })),
  );
  fio.frustumCulled = false;
  S.add(fio);

  /** Monta a obra no instante p. Primeiro pavimento devagar, os outros aceleram. */
  function montar(p: number) {
    const F = p < 0.58 ? trecho(p, 0.13, 0.58) : 1 + suave(trecho(p, 0.6, 0.9)) * (N - 1);
    const pronto = F >= N;
    const b = Math.min(N - 1, Math.floor(F));
    const t = pronto ? 1 : F - b;
    const s1 = trecho(t, 0, 0.27);
    const s2 = trecho(t, 0.27, 0.53);
    const s3 = trecho(t, 0.53, 0.77);
    const s4 = trecho(t, 0.77, 1);

    for (let i = 0; i < N; i++) {
      const [w, h] = tamanhoLaje(i);
      const feito = i < b || pronto;
      const k = feito ? 1 : i === b ? suave(s3) : 0;
      const x = (-w / 2) * (1 - k);
      const y = i + 1 - LAJE / 2;
      caixa(lajes, i, x, y, 0, w * k, k && LAJE, h);
      // Concreto fresco é escuro. Clareia ao curar, nas lajes de baixo primeiro.
      lajes.setColorAt(i, corLaje.lerpColors(FRESCO, CURADO, suave(trecho(pronto ? N + 2 : F - i, 0.72, 1.9))));
      arestas.forEach(([ex, ey, ez], j) =>
        fioP.setXYZ(i * arestas.length + j, x + ex * w * k, k ? y + ey * LAJE : -50, ez * h),
      );

      const c = feito ? 1 : i === b ? suave(s2) : 0;
      const alto = LIVRE * c;
      const pontos = pilaresDe(i);
      for (let j = 0; j < maxP; j++) {
        const q = pontos[j];
        caixa(pilares, i * maxP + j, q?.[0] ?? 0, i + alto / 2, q?.[1] ?? 0, q ? 0.46 : 0, alto, 0.24);
      }
      nucleo.forEach(([nx, nz, nl, np], j) => caixa(paredes, i * nucleo.length + j, nx, i + alto / 2, nz, nl, alto, np));
    }

    const [w, h] = tamanhoLaje(b);
    const ativo = p > 0.13 && !pronto;

    // Ferros de espera: nascem em ordem de eixo. Nos andares de cima já saem da laje de baixo.
    const pontos = pilaresDe(b);
    const sobra = b > 0 ? 0.28 : 0;
    const topo = b === N - 1 ? LIVRE : 1.28;
    for (let j = 0; j < maxP; j++) {
      const q = pontos[j];
      const vez = suave(trecho(s1 * 1.9, (j / pontos.length) * 0.9, (j / pontos.length) * 0.9 + 1));
      const alto = ativo && q ? mix(sobra, topo, vez) : 0;
      for (let k = 0; k < BARRAS; k++) {
        const dx = k % 2 ? 0.17 : -0.17;
        const dz = k > 1 ? 0.07 : -0.07;
        caixa(ferros, j * BARRAS + k, (q?.[0] ?? 0) + dx, b + alto / 2, (q?.[1] ?? 0) + dz, 0.035, alto, 0.035);
      }
    }

    // Malha da laje: as barras entram uma a uma, primeiro numa direção, depois na outra.
    const visivel = ativo && s3 < 1;
    for (let j = 0; j < MALHA_X + MALHA_Z; j++) {
      const emX = j < MALHA_X;
      const n = emX ? MALHA_X : MALHA_Z;
      const i = emX ? j : j - MALHA_X;
      const ini = emX ? 0.4 : 0.62;
      const m = visivel ? suave(trecho(s2, ini + (i / n) * 0.18, ini + (i / n) * 0.18 + 0.2)) : 0;
      const lado = (i / (n - 1) - 0.5) * ((emX ? w : h) - 0.3);
      const y = b + 1 - LAJE * (emX ? 0.55 : 0.38);
      const k = maxP * BARRAS + j;
      if (emX) caixa(ferros, k, lado, y, (-(h - 0.2) / 2) * (1 - m), 0.03, 0.03, (h - 0.2) * m);
      else caixa(ferros, k, (-(w - 0.2) / 2) * (1 - m), y, lado, (w - 0.2) * m, 0.03, 0.03);
    }

    // Fôrma: sobe com as escoras. Na desforma as laterais abrem, o fundo desce e sai de lado.
    const sobe = ativo ? suave(trecho(s2, 0, 0.55)) : 0;
    const solta = suave(trecho(s4, 0, 0.35));
    const desce = suave(trecho(s4, 0.15, 0.75));
    const sai = suave(trecho(s4, 0.72, 1));
    const fundo = LIVRE - 0.05;
    const yFundo = b + mix(0.05, fundo, sobe * (1 - desce));
    caixa(madeira, 0, (-w / 2) * sai, yFundo, 0, sobe && w * (1 - sai), 0.08, h);
    const abre = 0.05 + solta * 0.5;
    const yLado = b + mix(0.17, 1 - LAJE / 2 + 0.03, sobe * (1 - suave(trecho(s4, 0.2, 0.8))));
    const ladoAlto = sobe * 0.32 * (1 - sai);
    caixa(madeira, 1, 0, yLado, h / 2 + abre, w + 0.2, ladoAlto, 0.08);
    caixa(madeira, 2, 0, yLado, -h / 2 - abre, w + 0.2, ladoAlto, 0.08);
    caixa(madeira, 3, w / 2 + abre, yLado, 0, 0.08, ladoAlto, h);
    caixa(madeira, 4, -w / 2 - abre, yLado, 0, 0.08, ladoAlto, h);
    const altoEscora = sobe * (1 - desce) * (fundo - 0.04);
    for (let j = 0; j < ESCORAS[0] * ESCORAS[1]; j++) {
      const x = ((j % ESCORAS[0]) / (ESCORAS[0] - 1) - 0.5) * (w - 0.7);
      const z = (Math.floor(j / ESCORAS[0]) / (ESCORAS[1] - 1) - 0.5) * (h - 0.7);
      caixa(escoras, j, x, b + altoEscora / 2, z, 0.06, altoEscora, 0.06);
    }

    for (const o of malhas) o.instanceMatrix.needsUpdate = true;
    lajes.instanceColor!.needsUpdate = true;
    fioP.needsUpdate = true;
    contatoM.opacity = b > 0 ? 1 : suave(s2);
    return { andar: b + 1, F };
  }

  /** Do meio-dia ao fim de tarde. */
  function iluminar(p: number, altura: number) {
    const f = suave(trecho(p, 0.68, 0.97));
    sol.color.lerpColors(...SOL_COR, f);
    ambiente.color.lerpColors(...AMB_COR, f);
    ambiente.intensity = mix(2, 2.2, f);
    sol.intensity = mix(2.5, 3.9, f);
    ceu.lerpColors(CEU, CEU_TARDE, f);
    folhaM.color.setRGB(1, mix(1, 0.97, f), mix(1, 0.91, f));
    sombraM.opacity = mix(0.26, 0.34, f);

    // A área da sombra acompanha a altura da obra: nítida no primeiro pavimento, inteira na torre.
    const meio = altura / 2;
    const raio = Math.hypot(7.4, meio + 0.5);
    sol.target.position.set(0, meio, 0);
    sol.position.lerpVectors(...SOL_POS, f).setLength(60);
    sol.position.y += meio;
    const s = sol.shadow.camera;
    s.left = s.bottom = -raio;
    s.right = s.top = raio;
    s.near = 60 - raio - 1;
    s.far = 60 + raio + 70;
    s.updateProjectionMatrix();
  }

  const retrato = matchMedia(CONSULTA_RETRATO);
  const canto = new Vector3();
  let W = 0;
  let H = 0;

  function filmar(p: number) {
    const k = tomada(p, W, H, retrato.matches);
    const [si, ci, sg, cg] = [Math.sin(k.inclinacao), Math.cos(k.inclinacao), Math.sin(k.giro), Math.cos(k.giro)];
    camera.fov = k.fov;
    camera.aspect = W / H;
    camera.near = k.distancia * 0.3;
    camera.far = k.distancia * 4;
    camera.position.set(k.distancia * si * sg, k.alvo + k.distancia * ci, k.distancia * si * cg);
    // "Para cima" calculado: sem isso a câmera gira de repente ao sair da vertical.
    camera.up.set(-ci * sg, si, -ci * cg);
    camera.lookAt(0, k.alvo, 0);
    camera.setViewOffset(W, H, (0.5 - k.cx) * W, (0.5 - k.cy) * H, W, H);
    camera.updateMatrixWorld();
  }

  /** Ponto mais à direita da laje de um pavimento, em fração da tela. */
  function pontaDireita(andar: number): [number, number] {
    const [w, h] = tamanhoLaje(andar - 1);
    let ponta: [number, number] = [0, 0];
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const) {
      canto.set((sx * w) / 2, andar, (sz * h) / 2).project(camera);
      if ((canto.x + 1) / 2 > ponta[0]) ponta = [(canto.x + 1) / 2, (1 - canto.y) / 2];
    }
    return ponta;
  }

  let andarNoTexto = 0;
  let larguraTexto = 0;
  function marcarNivel(p: number, andar: number) {
    const on = p > 0.6 && p < 0.9;
    nivel.classList.toggle('on', on);
    if (!on) return;
    if (andar !== andarNoTexto) {
      nivel.querySelector('b')!.textContent = String((andarNoTexto = andar));
      larguraTexto = nivel.offsetWidth - parseFloat(getComputedStyle(nivel).paddingLeft);
    }
    // Ponta direita da laje atual, na tela.
    const [x, y] = pontaDireita(andar);
    // Logo acima do embasamento, que é mais largo, o número se afasta para não pisar na laje de baixo.
    const [xBase, yBase] = pontaDireita(Math.min(andar, EMBASAMENTO));
    const afasta = Math.max(0, xBase - x) * (1 - trecho(yBase - y, 0.2, 0.4));
    // Nos primeiros andares a laje chega perto da borda: o recuo encolhe para o número caber na tela.
    const cabe = W - 16 - (x * W + 14) - larguraTexto;
    const recuo = Math.max(afasta * W + 4, Math.min(51, cabe));
    nivel.style.setProperty('--nr', `${recuo.toFixed(1)}px`);
    nivel.style.setProperty('--nx', `${(x * W).toFixed(1)}px`);
    nivel.style.setProperty('--ny', `${(y * H).toFixed(1)}px`);
  }

  function render(p: number) {
    const { andar, F } = montar(p);
    iluminar(p, Math.max(1.4, Math.min(N, F + 0.5)));
    filmar(p);
    marcarNivel(p, andar);
    R.render(S, camera);
    planta.style.opacity = String(1 - trecho(p, 0.04, 0.06));
  }

  // Renderiza só enquanto há caminho até o alvo.
  let alvo = inicio;
  let atual = inicio;
  let quadro = 0;
  let antes = 0;
  let forcar = false;
  const pedir = () => {
    if (!quadro) {
      antes = performance.now();
      quadro = requestAnimationFrame(passo);
    }
  };
  function passo(agora: number) {
    quadro = 0;
    const dt = cl((agora - antes) / 1000, 0.001, 0.05);
    antes = agora;
    if (atual === alvo && !forcar) return;
    forcar = false;
    atual += (alvo - atual) * (1 - Math.exp(-dt * 11));
    if (Math.abs(alvo - atual) < 0.0002) atual = alvo;
    render(atual);
    if (atual !== alvo) quadro = requestAnimationFrame(passo);
  }

  function medir() {
    if (palco.clientWidth === W && palco.clientHeight === H) return false;
    W = palco.clientWidth;
    H = palco.clientHeight;
    andarNoTexto = 0;
    R.setPixelRatio(Math.min(devicePixelRatio, Math.min(W, H) < 600 ? 1.5 : 2));
    R.setSize(W, H, false);
    return true;
  }
  const tamanho = new ResizeObserver(() => {
    if (medir()) {
      forcar = true;
      pedir();
    }
  });

  const perdeu = (e: Event) => {
    e.preventDefault();
    cena.destruir();
    aoPerder();
  };
  tela.addEventListener('webglcontextlost', perdeu);

  const cena: Cena = {
    ir(p) {
      alvo = p;
      if (p !== atual) pedir();
    },
    destruir() {
      cancelAnimationFrame(quadro);
      tamanho.disconnect();
      tela.removeEventListener('webglcontextlost', perdeu);
      for (const m of malhas) m.dispose();
      S.traverse((o) => {
        if (o instanceof Mesh || o instanceof LineSegments) o.geometry.dispose();
      });
      for (const m of materiais) m.dispose();
      desenho.dispose();
      contatoTex.dispose();
      sol.dispose();
      R.dispose();
      R.forceContextLoss();
      nivel.classList.remove('on');
      planta.style.opacity = '';
      tela.remove();
    },
  };

  medir();
  montar(atual);
  filmar(atual);
  R.initTexture(desenho);
  await respirar();
  await R.compileAsync(S, camera);
  render(atual);
  palco.append(tela);
  tamanho.observe(palco);
  return cena;
}

/** Sombra de contato: um retângulo desfocado do tamanho do embasamento. */
function manchaDeContato(): HTMLCanvasElement {
  const tela = document.createElement('canvas');
  tela.width = tela.height = 256;
  const g = tela.getContext('2d')!;
  const [w, h] = tamanhoLaje(EMBASAMENTO - 1).map((v) => (v - 0.6) * 16) as [number, number];
  // shadowBlur em vez de filter: o Safari não tem filter no canvas. O retângulo fica fora da tela.
  g.shadowColor = 'rgba(23,25,26,.42)';
  g.shadowBlur = 26;
  g.shadowOffsetX = 1000;
  g.fillRect(128 - w / 2 - 1000, 128 - h / 2, w, h);
  return tela;
}
