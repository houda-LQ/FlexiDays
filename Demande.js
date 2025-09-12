const apiUrl = "http://localhost:3000";

// Récupérer les éléments
const form = document.querySelector("form");
const mesConges = document.getElementById("mes-conges");
const template = document.getElementById("conge-template");

// ID de l'utilisateur courant (ici Houda)
const currentUserId = "1";

// Fonction pour afficher une demande
function afficherDemande(demande) {
  const clone = template.content.cloneNode(true);
  clone.querySelector("[data-type]").textContent = demande.type;
  clone.querySelector("[data-dates]").textContent = `${demande.startDate} → ${demande.endDate}`;
  const statusEl = clone.querySelector("[data-status]");
  statusEl.textContent = demande.status || "En attente";

  // Couleur du badge selon le status
  if (demande.status === "Approuvé") statusEl.className += " bg-green-200 text-green-800";
  else if (demande.status === "Refusé") statusEl.className += " bg-red-200 text-red-800";
  else statusEl.className += " bg-yellow-200 text-yellow-800";

  mesConges.appendChild(clone);
}

// Charger les demandes existantes pour l'utilisateur
function chargerDemandes() {
  axios.get(`${apiUrl}/requests?employeeId=${currentUserId}`)
    .then(res => {
      mesConges.innerHTML = ""; // vider avant d'ajouter
      res.data.forEach(demande => afficherDemande(demande));
    })
    .catch(err => console.error(err));
}

// Soumission du formulaire
form.addEventListener("submit", (e) => {
  e.preventDefault();

  const nouvelleDemande = {
    employeeId: currentUserId,
    type: form.type.value,
    startDate: form.start.value,
    endDate: form.end.value,
    reason: form.justify.value,
    status: "En attente",
    requestDate: new Date().toISOString().split("T")[0] // date du jour
  };

  axios.post(`${apiUrl}/requests`, nouvelleDemande)
    .then(res => {
      afficherDemande(res.data); // afficher directement la nouvelle demande
      form.reset(); // réinitialiser le formulaire
      alert("Demande envoyée avec succès !");
    })
    .catch(err => {
      console.error(err);
      alert("Erreur lors de l'envoi de la demande.");
    });
});

// Initialisation
chargerDemandes();