# Formulários: como ligar o envio

Sem as chaves abaixo o site já funciona: a pessoa preenche, o envio falha e o e-mail dela abre com tudo escrito.

1. Crie a conta no Resend e verifique o domínio do site.
2. No painel da Vercel, em Environment Variables, crie `RESEND_API_KEY` e `EMAIL_REMETENTE` (modelo em `.env.example`).
3. Publique de novo e mande uma ficha de teste. Ela chega ao e-mail que está em `src/config/empresa.ts`.

**Limite de envio.** A função aceita 5 envios por IP a cada 10 minutos. A contagem é por instância da função, então segura
insistência comum, não ataque. Para um limite firme, crie no firewall da Vercel uma regra de rate limit para `/api/enviar`.

**Abrir /trabalhe.** Em `src/config/empresa.ts`, `recebeCurriculos: { v: true, s: 'confirmado' }`. A página, o menu e o texto
de privacidade aparecem juntos.

**Prazo de guarda.** Preencha `prazoDeGuarda` com o texto que completa "Guardamos os dados por ...". Exemplo: `12 meses`.
