import { ensureSeedData, subscribeToCollection } from "/js/firebase-data.js";

const consultationsContainer = document.getElementById("consultations-list");

function renderConsultations(consultations) {
  if (!consultationsContainer) return;

  if (!consultations.length) {
    consultationsContainer.innerHTML = `
      <article class="card">
        <h3>No consultations yet</h3>
        <p>Tracking rows will appear here as they are added to Firestore.</p>
      </article>
    `;
    return;
  }

  consultationsContainer.innerHTML = consultations
    .map((consultation) => `
      <article class="card">
        <h3>${consultation.student}</h3>
        <p><strong>${consultation.topic}</strong></p>
        <p>${consultation.note}</p>
        <p><span class="badge badge--pending">${consultation.status}</span></p>
      </article>
    `)
    .join("");
}

async function initConsultations() {
  await ensureSeedData();
  subscribeToCollection("consultations", renderConsultations);
}

initConsultations().catch((error) => console.error(error));
