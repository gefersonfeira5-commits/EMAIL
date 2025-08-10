# FireMail Clone (zip)

Projeto mínimo funcional de gerador de e-mails temporários inspirado no firemail.com.br.

## Como rodar localmente

1. Entre na pasta do servidor:
   ```bash
   cd server
   npm install
   npm start
   ```
2. Abra no navegador:
   - Acesse `http://localhost:3000` para usar o frontend servido pelo Express, ou abra `client/index.html` diretamente (se abrir direto, troque `API_BASE` em `client/app.js` se necessário).

3. Teste recebendo uma mensagem via `curl`:
   ```bash
   curl -X POST http://localhost:3000/api/receive \
     -H "Content-Type: application/json" \
     -d '{"to_mailbox_id":"<ID_DA_MAILBOX>", "from_addr":"teste@example.com", "subject":"Olá", "body":"Mensagem de teste"}'
   ```

## Observações
- O projeto usa SQLite (`db.sqlite` será criado em `server/`).
- Para receber e-mails **do mundo real** é necessário apontar seu domínio (MX) para um serviço que encaminhe e-mails para o endpoint `/api/receive` (Mailgun, SendGrid, etc.). Posso ajudar a configurar isso.
