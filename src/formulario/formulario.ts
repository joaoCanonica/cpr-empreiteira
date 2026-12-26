/**
 * Comportamento dos dois formulários. Sem este arquivo, o HTML ainda envia sozinho.
 * Regra principal: nada do que a pessoa digitou se perde. O rascunho fica na aba até o envio dar certo.
 */
import { mensagem, limpar, validar, type Dados, type Tipo } from '../lib/ficha.ts';

const form = document.querySelector<HTMLFormElement>('form[data-tipo]')!;
const tipo = form.dataset.tipo as Tipo;
const chave = `cpr-${tipo}`;
const perguntas = [...form.querySelectorAll<HTMLElement>('[data-pergunta]')];
const botao = form.querySelector<HTMLButtonElement>('[type=submit]')!;
const voltar = form.querySelector<HTMLButtonElement>('.voltar');
const conta = form.querySelector('.conta');
const falha = form.querySelector<HTMLElement>('.falha')!;
const sucesso = form.parentElement!.querySelector<HTMLElement>('.sucesso')!;
const rotulo = botao.dataset.rotulo ?? botao.textContent;
const celular = matchMedia('(max-width: 800px)');
let passo = 0;
let enviando = false;

const bruto = () => Object.fromEntries(new FormData(form)) as Dados;
const controles = (p: HTMLElement) => [...p.querySelectorAll<HTMLInputElement | HTMLSelectElement>('input, select')];
const emPassos = () => voltar !== null && celular.matches;

function guardar() {
  try {
    sessionStorage.setItem(chave, JSON.stringify(bruto()));
  } catch {
    // aba anônima ou armazenamento cheio: segue sem rascunho
  }
}
function recuperar() {
  try {
    const d = JSON.parse(sessionStorage.getItem(chave) ?? '{}') as Dados;
    for (const c of perguntas.flatMap(controles)) {
      const v = d[c.name];
      if (v === undefined) continue;
      if (c.type === 'radio') (c as HTMLInputElement).checked = c.value === v;
      else c.value = v;
    }
  } catch {
    // rascunho ilegível: começa vazio
  }
}

function marcar(p: HTMLElement, erro: string | undefined) {
  const alvo = p.querySelector<HTMLElement>('.erro')!;
  alvo.textContent = erro ?? '';
  alvo.hidden = !erro;
  for (const c of controles(p)) {
    if (erro) c.setAttribute('aria-invalid', 'true');
    else c.removeAttribute('aria-invalid');
  }
}
/** Leva ao campo que precisa de atenção dentro da pergunta. */
function focar(p: HTMLElement) {
  const cs = controles(p).filter((c) => c.offsetParent !== null && !c.disabled);
  const marcado = cs.find((c) => c.type === 'radio' && (c as HTMLInputElement).checked);
  const vazio = cs.find((c) => c.type !== 'radio' && !c.value);
  (marcado ? (vazio ?? marcado) : (vazio ?? cs[0]))?.focus();
}
function mostrar() {
  const passos = emPassos();
  perguntas.forEach((p, i) => (p.hidden = passos && i !== passo));
  const ultimo = !passos || passo === perguntas.length - 1;
  if (!enviando) botao.textContent = ultimo ? rotulo : 'Continuar';
  form.classList.toggle('passos', passos);
  form.classList.toggle('ultimo', ultimo);
  if (voltar) voltar.hidden = !passos || passo === 0;
  if (conta) conta.textContent = passos ? `Pergunta ${passo + 1} de ${perguntas.length}` : '';
}

function abrirReserva(d: Dados) {
  const m = mensagem(tipo, d);
  const link = falha.querySelector('a')!;
  link.href = `${falha.dataset.email}?subject=${encodeURIComponent(m.assunto)}&body=${encodeURIComponent(m.texto.replaceAll('\n', '\r\n'))}`;
  falha.querySelector('button')!.onclick = async (e) => {
    const b = e.currentTarget as HTMLButtonElement;
    try {
      await navigator.clipboard.writeText(m.texto);
      b.textContent = 'Copiado';
    } catch {
      b.textContent = 'Não deu para copiar';
    }
  };
  falha.hidden = false;
  falha.focus();
  location.href = link.href;
}

async function enviar(d: Dados) {
  enviando = true;
  falha.hidden = true;
  botao.setAttribute('aria-disabled', 'true');
  botao.textContent = 'Enviando';
  let resposta: { status: number; erros: Dados } = { status: 0, erros: {} };
  try {
    const r = await fetch(form.action, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(bruto()),
      signal: AbortSignal.timeout(12_000),
    });
    const corpo = (await r.json()) as { ok: boolean; erros: Dados };
    // Só vale como enviado se a função confirmar. Página de erro com status 200 não conta.
    resposta = { status: corpo.ok ? 200 : r.status, erros: corpo.erros ?? {} };
    if (!corpo.ok && r.ok) resposta.status = 0;
  } catch {
    // sem rede, demora ou resposta que não é da função
  }
  enviando = false;
  botao.removeAttribute('aria-disabled');
  mostrar();
  if (resposta.status === 200) {
    try {
      sessionStorage.removeItem(chave);
    } catch {
      // nada guardado
    }
    form.hidden = true;
    sucesso.hidden = false;
    sucesso.focus();
  } else if (resposta.status === 422) apontar(resposta.erros);
  else abrirReserva(d);
}

function apontar(erros: Dados) {
  for (const p of perguntas) marcar(p, erros[p.dataset.pergunta!]);
  const i = perguntas.findIndex((p) => erros[p.dataset.pergunta!]);
  if (i === -1) return;
  passo = i;
  mostrar();
  focar(perguntas[i]!);
}

form.noValidate = true;
recuperar();
mostrar();
celular.addEventListener('change', mostrar);
form.addEventListener('input', (e) => {
  guardar();
  const p = (e.target as HTMLElement).closest<HTMLElement>('[data-pergunta]');
  // Erro some quando o campo fica certo; não aparece enquanto a pessoa ainda digita.
  if (p && !p.querySelector<HTMLElement>('.erro')!.hidden)
    marcar(p, validar(tipo, limpar(tipo, bruto()))[p.dataset.pergunta!]);
});
voltar?.addEventListener('click', () => {
  passo--;
  mostrar();
  focar(perguntas[passo]!);
});
form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (enviando) return;
  const d = limpar(tipo, bruto());
  const erros = validar(tipo, d);
  if (emPassos() && passo < perguntas.length - 1) {
    const p = perguntas[passo]!;
    const erro = erros[p.dataset.pergunta!];
    marcar(p, erro);
    if (!erro) passo++;
    mostrar();
    focar(perguntas[passo]!);
  } else if (Object.keys(erros).length > 0) apontar(erros);
  else void enviar(d);
});
