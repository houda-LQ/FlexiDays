const API_BASE = "http://localhost:3000";
const api = axios.create({ baseURL: API_BASE });

const listeConges = document.getElementById("liste-conges");
const template = document.getElementById("conge-template");
const userId = "1";

let currentUser = null;
let requests = [];
const SOLDE_BASE = 100; // Solde initial

/* ----- Utilitaires ----- */
function calculerJours(startDate, endDate) {
  const diff = (new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24) + 1;
  return diff > 0 ? Math.round(diff) : 0;
}

function getStatusInfo(status) {
  status = (status || "").toLowerCase();
  if (status.includes("appr")) return { border: "border-green-500", text: "text-green-600", showActions: false };
  if (status.includes("attente")) return { border: "border-yellow-400", text: "text-yellow-600", showActions: true };
  if (status.includes("refus")) return { border: "border-red-500", text: "text-red-600", showActions: false };
  return { border: "", text: "", showActions: false };
}

/* ----- Dashboard ----- */
function updateDashboard() {
  if (!currentUser) return;

  let nbApprouves = 0, nbEnAttente = 0, nbRefuses = 0, joursApprouves = 0;

  requests.forEach(demande => {
    const jours = calculerJours(demande.startDate, demande.endDate);
    const status = (demande.status || "").toLowerCase();
    if (status.includes("appr")) { nbApprouves++; joursApprouves += jours; }
    else if (status.includes("attente")) nbEnAttente++;
    else if (status.includes("refus")) nbRefuses++;
  });

  document.getElementById("congesPayes").textContent = SOLDE_BASE - joursApprouves;
  document.getElementById("approuvees").textContent = nbApprouves;
  document.getElementById("en-attente").textContent = nbEnAttente;
  document.getElementById("refusees").textContent = nbRefuses;
}

/* ----- Rendu des cartes ----- */
function renderRequests() {
  listeConges.innerHTML = "";

  requests.forEach(req => {
    const card = template.content.cloneNode(true);
    const divCard = card.querySelector('div');

    divCard.querySelector('[data-titre]').textContent = `Demande de ${currentUser.name}`;
    divCard.querySelector('[data-periode]').textContent = `Du ${req.startDate} au ${req.endDate} • ${calculerJours(req.startDate, req.endDate)} jour(s)`;
    divCard.querySelector('[data-type]').textContent = `Type : ${req.type}`;
    divCard.querySelector('[data-statut]').textContent = req.status || "";

    // Gestion des styles et actions
    const statusInfo = getStatusInfo(req.status);
    divCard.className = `bg-white shadow rounded-lg p-4 border-l-4 ${statusInfo.border}`;
    divCard.querySelector('[data-statut]').className = `mt-2 font-medium ${statusInfo.text}`;

    const actionsDiv = divCard.querySelector('[data-actions]');
    actionsDiv.innerHTML = "";
    if (statusInfo.showActions) {
      createActionButton("Modifier", "bg-[#A3B9FF] text-[#30354C]", () => openEditForm(divCard, req), actionsDiv);
      createActionButton("Annuler", "bg-red-100 text-red-600", () => deleteRequest(req.id), actionsDiv);
    }

    listeConges.appendChild(card);
  });
}

/* ----- Actions ----- */
function createActionButton(label, classes, onClick, container) {
  const btn = document.createElement('button');
  btn.textContent = label;
  btn.className = `px-3 py-1 rounded-md text-sm hover:opacity-80 ${classes}`;
  btn.addEventListener('click', onClick);
  container.appendChild(btn);
}

function deleteRequest(id) {
  if (!confirm("Voulez-vous vraiment supprimer cette demande ?")) return;
  api.delete(`/requests/${id}`)
    .then(() => {
      requests = requests.filter(r => r.id !== id);
      renderRequests();
      updateDashboard();
    })
    .catch(err => console.error("Erreur suppression:", err));
}

/* ----- Formulaire inline ----- */
function openEditForm(divCard, req) {
  if (divCard.querySelector('form')) return;

  const form = document.createElement('form');
  form.className = "mt-2 flex flex-col gap-2 p-2 bg-gray-100 rounded";
  form.innerHTML = `
    <label>Type: <input type="text" name="type" value="${req.type}" class="border px-1"></label>
    <label>Début: <input type="date" name="startDate" value="${req.startDate}" class="border px-1"></label>
    <label>Fin: <input type="date" name="endDate" value="${req.endDate}" class="border px-1"></label>
    <label>Raison: <input type="text" name="reason" value="${req.reason || ""}" class="border px-1"></label>
    <div class="flex gap-2">
      <button type="submit" class="px-2 py-1 bg-green-500 text-white rounded">Enregistrer</button>
      <button type="button" class="px-2 py-1 bg-gray-300 text-black rounded">Annuler</button>
    </div>
  `;
  divCard.appendChild(form);

  form.querySelector('button[type="button"]').addEventListener('click', () => form.remove());
  form.addEventListener('submit', e => {
    e.preventDefault();
    const fd = new FormData(form);
    const updateData = {
      type: fd.get('type'),
      startDate: fd.get('startDate'),
      endDate: fd.get('endDate'),
      reason: fd.get('reason')
    };
    api.patch(`/requests/${req.id}`, updateData)
      .then(() => {
        requests = requests.map(r => r.id === req.id ? { ...r, ...updateData } : r);
        renderRequests();
        updateDashboard();
      })
      .catch(err => console.error('Erreur MAJ:', err));
  });
}

/* ----- Initialisation ----- */
function init() {
  Promise.all([
    api.get(`/utilisateurs/${userId}`),
    api.get(`/requests?employeeId=${userId}`)
  ])
  .then(([userRes, reqRes]) => {
    currentUser = userRes.data;
    requests = Array.isArray(reqRes.data) ? reqRes.data : [];
    renderRequests();
    updateDashboard();
  })
  .catch(err => console.error("Erreur init:", err));
}

document.addEventListener('DOMContentLoaded', init);
