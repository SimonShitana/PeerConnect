import { ensureSeedData, subscribeToCollection } from "/js/firebase-data.js";

const eventsContainer = document.getElementById("events-list");

function renderEvents(events) {
  if (!eventsContainer) return;

  if (!events.length) {
    eventsContainer.innerHTML = `
      <article class="card">
        <h3>No events scheduled</h3>
        <p>Calendar announcements will appear here once added to Firestore.</p>
      </article>
    `;
    return;
  }

  eventsContainer.innerHTML = events
    .map((eventItem) => `
      <article class="card">
        <h3>${eventItem.title}</h3>
        <p><strong>${eventItem.date}</strong></p>
        <p>${eventItem.detail}</p>
      </article>
    `)
    .join("");
}

async function initEvents() {
  await ensureSeedData();
  subscribeToCollection("events", renderEvents);
}

initEvents().catch((error) => console.error(error));
