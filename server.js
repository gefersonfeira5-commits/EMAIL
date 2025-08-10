const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const Database = require('better-sqlite3');
const { nanoid } = require('nanoid');
const path = require('path');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// DB (file: db.sqlite)
const db = new Database(path.join(__dirname, 'db.sqlite'));
db.pragma('journal_mode = WAL');

// Schemas
db.prepare(`CREATE TABLE IF NOT EXISTS mailboxes (
  id TEXT PRIMARY KEY,
  localpart TEXT,
  domain TEXT,
  created_at INTEGER
)`).run();

db.prepare(`CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY,
  mailbox_id TEXT,
  from_addr TEXT,
  subject TEXT,
  body TEXT,
  received_at INTEGER,
  FOREIGN KEY(mailbox_id) REFERENCES mailboxes(id)
)`).run();

// Config: domínio do e-mail (mude conforme desejar)
const DEFAULT_DOMAIN = 'firemail.local'; // para produção substitua por seu domínio, ex: 'seudominio.com'

// Helpers
function makeLocalpart() {
  return nanoid(8);
}

// Endpoints:

// criar email: retorna {email, mailbox_id}
app.post('/api/create', (req, res) => {
  const local = req.body.local || makeLocalpart();
  const domain = req.body.domain || DEFAULT_DOMAIN;
  const id = nanoid();
  const now = Date.now();
  db.prepare('INSERT INTO mailboxes (id, localpart, domain, created_at) VALUES (?,?,?,?)')
    .run(id, local, domain, now);
  res.json({ mailbox_id: id, email: `${local}@${domain}` });
});

// listar mensagens da mailbox
app.get('/api/inbox/:mailboxId', (req, res) => {
  const mailboxId = req.params.mailboxId;
  const rows = db.prepare('SELECT id, from_addr, subject, received_at FROM messages WHERE mailbox_id = ? ORDER BY received_at DESC').all(mailboxId);
  res.json(rows);
});

// obter mensagem completa
app.get('/api/message/:messageId', (req, res) => {
  const msg = db.prepare('SELECT * FROM messages WHERE id = ?').get(req.params.messageId);
  if (!msg) return res.status(404).json({ error: 'Not found' });
  res.json(msg);
});

// endpoint para "receber" mensagem (simula ou para integração via webhook)
// body: { to_mailbox_id, from_addr, subject, body }
app.post('/api/receive', (req, res) => {
  const { to_mailbox_id, from_addr, subject, body } = req.body;
  const mailbox = db.prepare('SELECT * FROM mailboxes WHERE id = ?').get(to_mailbox_id);
  if (!mailbox) return res.status(400).json({ error: 'MailBox not found' });
  const id = nanoid();
  const now = Date.now();
  db.prepare('INSERT INTO messages (id, mailbox_id, from_addr, subject, body, received_at) VALUES (?,?,?,?,?,?)')
    .run(id, to_mailbox_id, from_addr || 'unknown@local', subject || '(sem assunto)', body || '', now);
  res.json({ ok: true, id });
});

// opcional: listar caixas criadas (útil para debug)
app.get('/api/mailboxes', (req, res) => {
  const rows = db.prepare('SELECT id, localpart, domain, created_at FROM mailboxes ORDER BY created_at DESC LIMIT 100').all();
  res.json(rows);
});

// serve client (opcional)
app.use(express.static(path.join(__dirname, '../client')));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server rodando em http://localhost:${PORT}`));
