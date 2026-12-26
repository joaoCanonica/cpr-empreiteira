import { publico } from '../config/campo.ts';
import { empresa } from '../config/empresa.ts';
import { ISCA, limpar, mensagem, validar, type Dados, type Mensagem, type Tipo } from './ficha.ts';

/** Recebe os dois formulários. Fica fora de api/ para ser testado sem hospedagem. */
export interface Ambiente {
  RESEND_API_KEY?: string | undefined;
  EMAIL_REMETENTE?: string | undefined;
}
interface Opcoes {
  ambiente: Ambiente;
  buscar?: typeof fetch;
  agora?: number;
  trabalheAberto?: boolean;
}

const JANELA = 10 * 60_000;
const POR_JANELA = 5;
const CORPO_MAX = 10_000;
/** Vale por instância da função. Contra ataque de verdade, ver docs/FORMULARIOS.md. */
const envios = new Map<string, number[]>();

function passouDoLimite(ip: string, agora: number): boolean {
  if (envios.size > 5000) envios.clear();
  const recentes = (envios.get(ip) ?? []).filter((t) => agora - t < JANELA);
  if (recentes.length < POR_JANELA) recentes.push(agora);
  else return true;
  envios.set(ip, recentes);
  return false;
}

async function mandar(m: Mensagem, { RESEND_API_KEY, EMAIL_REMETENTE }: Ambiente, buscar: typeof fetch) {
  const r = await buscar('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${RESEND_API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      from: EMAIL_REMETENTE,
      to: [publico(empresa.email)],
      subject: m.assunto,
      text: m.texto,
      ...(m.responderPara && { reply_to: m.responderPara }),
    }),
    signal: AbortSignal.timeout(8000),
  });
  if (!r.ok) throw new Error(`serviço de e-mail respondeu ${r.status}`);
}

export async function receber(req: Request, o: Opcoes): Promise<Response> {
  const { ambiente, buscar = fetch, agora = Date.now() } = o;
  const trabalheAberto = o.trabalheAberto ?? publico(empresa.recebeCurriculos) === true;
  // Sem JS, o navegador manda o formulário comum e espera uma página de volta.
  const json = req.headers.get('content-type')?.includes('application/json') ?? false;
  const responder = (status: number, erros: Dados = {}) =>
    json
      ? Response.json({ ok: status === 200, erros }, { status, headers: { 'cache-control': 'no-store' } })
      : pagina(status, erros);

  const origem = req.headers.get('origin');
  const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host') ?? new URL(req.url).host;
  if (origem && (!URL.canParse(origem) || new URL(origem).host !== host)) return responder(403);

  let bruto: Record<string, unknown>;
  try {
    const corpo = await req.text();
    if (corpo.length > CORPO_MAX) return responder(413);
    const lido: unknown = json ? JSON.parse(corpo) : Object.fromEntries(new URLSearchParams(corpo));
    if (typeof lido !== 'object' || lido === null) return responder(400);
    bruto = lido as Record<string, unknown>;
  } catch {
    return responder(400);
  }

  const { tipo } = bruto;
  if (tipo !== 'obra' && !(tipo === 'trabalho' && trabalheAberto)) return responder(400);
  // O robô recebe "deu certo" e não tenta de outro jeito.
  if (bruto[ISCA]) return responder(200);

  const dados = limpar(tipo satisfies Tipo, bruto);
  const erros = validar(tipo, dados);
  if (Object.keys(erros).length > 0) return responder(422, erros);

  const ip = req.headers.get('x-real-ip') ?? req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'sem-ip';
  if (passouDoLimite(ip, agora)) return responder(429);

  if (!ambiente.RESEND_API_KEY || !ambiente.EMAIL_REMETENTE) {
    console.error('envio: faltam RESEND_API_KEY ou EMAIL_REMETENTE');
    return responder(503);
  }
  try {
    await mandar(mensagem(tipo, dados), ambiente, buscar);
  } catch (e) {
    // Sem dado pessoal no log.
    console.error('envio:', e instanceof Error ? e.message : 'falha');
    return responder(502);
  }
  return responder(200);
}

function pagina(status: number, erros: Dados): Response {
  const ok = status === 200;
  const titulo = ok ? 'Recebemos os seus dados.' : 'Não deu para enviar.';
  const lista = Object.values(erros)
    .map((e) => `<li>${e}</li>`)
    .join('');
  const corpo = ok
    ? '<p><a href="/">Voltar ao site</a></p>'
    : `${lista && `<ul>${lista}</ul>`}<p>Volte à página anterior: o que você escreveu continua lá. Se preferir, escreva para ${publico(empresa.email)}.</p>`;
  return new Response(
    `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>${titulo}</title><body style="max-width:36em;margin:15vh auto;padding:0 20px;font:18px/1.5 system-ui;background:#e4e6e4;color:#17191a"><h1>${titulo}</h1>${corpo}</body></html>`,
    { status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } },
  );
}
