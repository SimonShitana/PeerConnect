import { ensureSeedData, subscribeToCollection } from "/js/firebase-data.js";

const announcementsContainer = document.getElementById("announcements-list");

function renderAnnouncements(announcements) {
  if (!announcementsContainer) return;

  if (!announcements.length) {
    announcementsContainer.innerHTML = `
      <article class="card">
        <h3>No announcements</h3>
        <p>Pinned updates will appear here as they are added to Firestore.</p>
      </article>
    `;
    return;
  }

  announcementsContainer.innerHTML = announcements
    .map((item) => `
      <article class="card">
        <h3>${item.title}</h3>
        <p>${item.detail}</p>
      </article>
    `)
    .join("");
}

async function initAnnouncements() {
  await ensureSeedData();
  subscribeToCollection("announcements", renderAnnouncements);
}

initAnnouncements().catch((error) => console.error(error));
