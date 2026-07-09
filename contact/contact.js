import { ensureSeedData, subscribeToCollection, getContactsFallback } from "/js/firebase-data.js";

const contactGrid = document.getElementById("contact-grid");

async function initContact() {
  await ensureSeedData();
  subscribeToCollection("peer_educators", (contacts) => {
    const items = contacts.length ? contacts : getContactsFallback();
    if (!contactGrid) return;

    contactGrid.innerHTML = items
      .map((person) => `
        <article class="card contact-card">
          <div class="contact-avatar">
            <img src="${person.avatar || "/logo-icon.png"}" alt="${person.name}" />
          </div>
          <h3>${person.name}</h3>
          <span class="badge badge--accent">${person.role}</span>
          <a class="contact-action" href="tel:${person.phone}">${person.phone}</a>
        </article>
      `)
      .join("");
  });
}

initContact().catch((error) => console.error(error));
