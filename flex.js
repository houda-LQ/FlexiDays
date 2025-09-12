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





// Dashboard
const congesPayes = document.getElementById("congesPayes");
const rtt = document.getElementById("RTT");
const maladie = document.getElementById("maladie");

const enAttente = document.getElementById("en-attente");
const approuvees = document.getElementById("approuvees");
const refusees = document.getElementById("refusees");

const userId = "1"; // utilisateur connecté

// ----------- Fonction pour mettre à jour solde et demandes -------------
async function updateDashboard() {
    try {
        // Récupération des utilisateurs
        const usersRes = await fetch("http://localhost:3000/utilisateurs");
        const users = await usersRes.json();
        const user = users.find(u => u.id === userId);

        // Récupération des demandes
        const reqRes = await fetch(`http://localhost:3000/requests?userId=${userId}`);
        const requests = await reqRes.json();

        // Copie du solde initial
        let solde = { ...user.soldeConge };

        // Soustraction des jours approuvés
        requests.forEach(req => {
            if (req.status === "Approuvé") {
                switch(req.type) {
                    case "payes":
                        solde.payes -= req.jours;
                        break;
                    case "RTT":
                        solde.RTT -= req.jours;
                        break;
                    case "maladie":
                        solde.maladie -= req.jours;
                        break;
                }
            }
        });

        // Mise à jour du DOM pour le solde
        congesPayes.textContent = solde.payes + " jours";
        rtt.textContent = solde.RTT + " jours";
        maladie.textContent = solde.maladie + " jours";

        // Compteur demandes
        enAttente.textContent = requests.filter(r => r.status === "En attente").length;
        approuvees.textContent = requests.filter(r => r.status === "Approuvé").length;
        refusees.textContent = requests.filter(r => r.status === "Refusé").length;

    } catch (error) {
        console.log("Erreur updateDashboard :", error);
    }
}

// ----------- Lancer la fonction au chargement -------------
updateDashboard();

// ----------- Exemple : ajouter une demande et mettre à jour automatiquement -------------
async function addRequest(newRequest) {
    try {
        await axios.post("http://localhost:3000/requests", newRequest);
        // Après ajout, mise à jour dashboard automatiquement
        updateDashboard();
    } catch (error) {
        console.log("Erreur ajout demande :", error);
    }
}















