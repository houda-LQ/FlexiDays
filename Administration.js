// Administration.js
const API_URL = "http://localhost:3000";

// ─── Sélecteurs ─────────────────────────
const demandesContainer = document.getElementById("demandes-container");
const filtreStatut = document.getElementById("filtre-statut");
const searchNom = document.getElementById("search-nom");

// Stats
const statEnAttente = document.getElementById("stat-en-attente");
const statApprouvees = document.getElementById("stat-approuvees");
const statRefusees = document.getElementById("stat-refusees");
const statTotal = document.getElementById("stat-total");

// ─── Variables globales ─────────────────
let allDemandes = [];
let allUtilisateurs = [];

// ─── Normalisation des statuts ─────────
function normalizeStatus(status) {
  status = status.toLowerCase();
  if (status.includes("attente")) return "en attente";
  if (status.includes("approuv")) return "approuvé";
  if (status.includes("refus")) return "refusé";
  return status;
}

// ─── Charger toutes les données ─────────
async function loadData() {
  try {
    const [usersRes, requestsRes] = await Promise.all([
      axios.get(`${API_URL}/utilisateurs`),
      axios.get(`${API_URL}/requests`)
    ]);

    allUtilisateurs = usersRes.data;
    allDemandes = requestsRes.data;

    updateStats(allDemandes);          // Mettre à jour les stats
    renderFilteredDemandes();          // Affichage initial
  } catch (err) {
    console.error("Erreur lors du chargement :", err);
  }
}

// ─── Filtrer et afficher ────────────────
function renderFilteredDemandes() {
  const statut = filtreStatut.value.toLowerCase();
  const search = searchNom.value.trim().toLowerCase();

  const filtered = allDemandes.filter(d => {
    const user = allUtilisateurs.find(u => u.id === d.employeeId);
    const matchesStatut = statut ? normalizeStatus(d.status) === statut : true;
    const matchesNom = search ? user?.name.toLowerCase().includes(search) : true;
    return matchesStatut && matchesNom;
  });

  renderDemandes(filtered);
}

// ─── Mettre à jour les stats ───────────
function updateStats(demandes) {
  const countStatus = status => demandes.filter(d => normalizeStatus(d.status) === status).length;

  statEnAttente.textContent = countStatus("en attente");
  statApprouvees.textContent = countStatus("approuvé");
  statRefusees.textContent = countStatus("refusé");
  statTotal.textContent = demandes.length;
}

// ─── Affichage des cartes ───────────────
function renderDemandes(demandes) {
  demandesContainer.innerHTML = "";

  if (!demandes.length) {
    demandesContainer.innerHTML = `<p class="text-gray-500">Aucune demande trouvée.</p>`;
    return;
  }

  demandes.forEach(d => {
    const user = allUtilisateurs.find(u => u.id === d.employeeId);
    const nom = user?.name || "Employé inconnu";

    const card = document.createElement("div");
    card.className = "bg-white shadow rounded-lg p-4 border hover:shadow-md transition";
    card.innerHTML = `
      <p class="text-sm text-gray-500">${d.requestDate}</p>
      <h3 class="font-bold text-lg">${nom}</h3>
      <p><span class="font-medium">Type :</span> ${d.type}</p>
      <p><span class="font-medium">Du :</span> ${d.startDate} → <span class="font-medium">Au :</span> ${d.endDate}</p>
      <p><span class="font-medium">Raison :</span> ${d.reason}</p>
      <p class="mt-2">
        <span class="px-2 py-1 rounded text-white text-xs ${
          normalizeStatus(d.status) === "approuvé" ? "bg-green-500"
          : normalizeStatus(d.status) === "refusé" ? "bg-red-500"
          : "bg-yellow-500"
        }">${d.status}</span>
      </p>
    `;

    // ✅ Boutons pour toutes les demandes "En attente"
    if (normalizeStatus(d.status) === "en attente") {
      const btnContainer = document.createElement("div");
      btnContainer.className = "mt-4 flex gap-2";

      const createBtn = (text, classes, newStatus) => {
  const btn = document.createElement("button");
  btn.textContent = text;
  btn.className = `px-3 py-1 text-white rounded text-sm ${classes}`;
  btn.addEventListener("click", () => updateStatus(d.id, newStatus));
  return btn;
};

btnContainer.appendChild(createBtn("Approuver", "bg-green-500 hover:bg-green-600", "Approuvé"));
btnContainer.appendChild(createBtn("Refuser", "bg-red-500 hover:bg-red-600", "Refusé"));

      card.appendChild(btnContainer);
    }

    demandesContainer.appendChild(card);
  });
}

// ─── Mettre à jour le statut ───────────
async function updateStatus(id, newStatus) {
  try {
    await axios.patch(`${API_URL}/requests/${id}`, { status: newStatus });
    await loadData(); // Recharger toutes les données pour stats et cartes
  } catch (err) {
    console.error("Erreur lors de la mise à jour :", err);
  }
}

// ─── Événements ─────────────────────────
filtreStatut.addEventListener("change", renderFilteredDemandes);
searchNom.addEventListener("input", renderFilteredDemandes);

// ─── Initialisation ─────────────────────
loadData();
