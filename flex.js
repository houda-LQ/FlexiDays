// Notifications
const container = document.getElementById("notifications-container");
const template = document.getElementById("notification-template");

axios.get("http://localhost:3000/notifications")
  .then(res => {
    const notifs = res.data;
    if (!notifs.length) return container.textContent = "Aucune notification";

    let i = 0;

    function show() {
      container.innerHTML = "";
      const clone = template.cloneNode(true);
      clone.id = ""; // éviter les doublons d'id
      clone.classList.remove("hidden");
      clone.querySelector(".title").textContent = notifs[i].date;
      clone.querySelector(".description").textContent = notifs[i].message;
      container.appendChild(clone);
      i = (i + 1) % notifs.length;
    }

    show();
    setInterval(show, 3000); // change toutes les 3 secondes
  })
  .catch(() => container.textContent = "Impossible de charger les notifications");



//Dashboard


// Sélecteurs pour les compteurs
const enAttente = document.getElementById("en-attente");
const approuvees = document.getElementById("approuvees");
const refusees = document.getElementById("refusees");

const userId = "1"; 

// Fonction pour mettre à jour uniquement la carte des demandes 
async function updateDemandes() {
  try {
    // Récupération des demandes de l'utilisateur connecté
    const reqRes = await fetch(`http://localhost:3000/requests?userId=${userId}`);
    const requests = await reqRes.json();

    // Mise à jour des compteurs
    enAttente.textContent = requests.filter(r => r.status === "En attente").length;
    approuvees.textContent = requests.filter(r => r.status === "Approuvé").length;
    refusees.textContent = requests.filter(r => r.status === "Refusé").length;

  } catch (error) {
    console.log("Erreur updateDemandes :", error);
  }
}

// Charger les compteurs au démarrage
updateDemandes();

// Si tu veux que ça se mette à jour après ajout d'une demande :
async function addRequest(newRequest) {
  try {
    await axios.post("http://localhost:3000/requests", newRequest);
    // Après ajout, mise à jour automatiquement
    updateDemandes();
  } catch (error) {
    console.log("Erreur ajout demande :", error);
  }
}
const congesPayes = document.getElementById("congesPayes");
const rtt = document.getElementById("RTT");
const maladie = document.getElementById("maladie");

async function getAllUsers() {
  try {
    const response = await fetch("http://localhost:3000/utilisateurs");
    const data = await response.json();
    const user = data.find(u => u.id === userId);

    congesPayes.textContent = user.soldeConge.payes + " jours";
    rtt.textContent = user.soldeConge.RTT + " jours";
    maladie.textContent = user.soldeConge.maladie + " jours";
  } catch (error) {
    console.log("Erreur récupération utilisateurs :", error);
  }
}

getAllUsers();










