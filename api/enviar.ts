// Função da Vercel. A lógica está em src/lib/envio.ts. As chaves ficam no painel da hospedagem, nunca aqui.
import { receber } from '../src/lib/envio.ts';

export const POST = (req: Request) =>
  receber(req, {
    ambiente: { RESEND_API_KEY: process.env.RESEND_API_KEY, EMAIL_REMETENTE: process.env.EMAIL_REMETENTE },
  });
