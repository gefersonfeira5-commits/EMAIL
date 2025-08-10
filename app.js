const API_BASE = (location.hostname === 'localhost') ? 'http://localhost:3000' : '';

const btnGen = document.getElementById('btnGen');
const btnCreateCustom = document.getElementById('btnCreateCustom');
const addressCard = document.getElementById('addressCard');
const emailText = document.getElementById('emailText');
const inboxList = document.getElementById('inboxList');
const btnCopy = document.getElementById('btnCopy');
const btnQR = document.getElementById('btnQR');
const qrModal = document.getElementById('qrModal');
const qrImage = document.getElementById('qrImage');
const closeQr = document.getElementById('closeQr');
const btnShare = document.getElementById('btnShare');

let activeMailboxId = null;
let pollInterval = null;

async function createEmail(customLocal) {
  const res = await fetch(`${API_BASE}/api/create`, {
    method: 'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify({ local: customLocal })
  });
  return res.json();
}

async function loadInbox() {
  if (!activeMailboxId) return;
  const res = await fetch(`${API_BASE}/api/inbox/${activeMailboxId}`);
  const json = await res.json();
  if (!Array.isArray(json) || json.length === 0) {
    inboxList.innerHTML = '<p>Nenhuma mensagem</p>';
    return;
  }
  inboxList.innerHTML = '';
  json.forEach(msg => {
    const div = document.createElement('div');
    div.className = 'inbox-item';
    div.innerHTML = `<strong>${msg.subject}</strong><small>from: ${msg.from_addr} — ${new Date(msg.received_at).toLocaleString()}</small>`;
    div.onclick = () => openMessage(msg.id);
    inboxList.appendChild(div);
  });
}

async function openMessage(id) {
  const res = await fetch(`${API_BASE}/api/message/${id}`);
  const j = await res.json();
  alert(`De: ${j.from_addr}\nAssunto: ${j.subject}\n\n${j.body}`);
}

// event handlers
btnGen.onclick = async () => {
  const r = await createEmail();
  activateMailbox(r.mailbox_id, r.email);
};

btnCreateCustom.onclick = async () => {
  const local = prompt('Escolha parte antes do @: (deixe vazio para aleatório)');
  const r = await createEmail(local || undefined);
  activateMailbox(r.mailbox_id, r.email);
};

function activateMailbox(id, email) {
  activeMailboxId = id;
  emailText.textContent = email;
  addressCard.hidden = false;
  startPolling();
}

btnCopy.onclick = () => {
  navigator.clipboard.writeText(emailText.textContent);
  alert('Copiado!');
};

btnQR.onclick = () => {
  const data = encodeURIComponent(emailText.textContent);
  // simples: usar Google Chart API para QR
  const src = `https://chart.googleapis.com/chart?cht=qr&chs=200x200&chl=${data}`;
  qrImage.innerHTML = `<img src="${src}" alt="QR" />`;
  qrModal.hidden = false;
};
closeQr.onclick = () => qrModal.hidden = true;

btnShare.onclick = async () => {
  if (navigator.share) {
    try {
      await navigator.share({ title: 'Meu e-mail temporário', text: emailText.textContent });
    } catch(e){}
  } else {
    alert('Compartilhamento não suportado neste navegador.');
  }
};

function startPolling() {
  if (pollInterval) clearInterval(pollInterval);
  loadInbox();
  pollInterval = setInterval(loadInbox, 3000); // atualizar a cada 3s
}

// init: se quiser auto-gerar ao abrir, descomente:
// btnGen.click();
