import { ensureSeedData, subscribeToCollection } from "/js/firebase-data.js";

const statsContainer = document.getElementById("dashboard-stats");
const scheduleContainer = document.getElementById("dashboard-schedule");
const categoriesContainer = document.getElementById("categories-grid");

const PEER_MODULES = [
  { icon: "🧠", title: "Mental Wellness", description: "Counseling referrals, exam stress support, and wellness campaigns." },
  { icon: "📚", title: "Academic Success", description: "Peer tutoring networks, coordinated study groups, and learning resource management." },
  { icon: "❤️", title: "Sexual & Reproductive Health", description: "Awareness campaigns, safe practices, and campus health resources." },
  { icon: "🌱", title: "Personal Growth", description: "Leadership development workshops, core life skills, and early career guidance." },
  { icon: "🏠", title: "Campus Life", description: "First-year student adaptation support, hostel/residence guidance, and student activities." },
  { icon: "🚨", title: "Safety & Support", description: "Emergency professional referrals, conflict resolution, and reporting channels." },
  { icon: "💰", title: "Financial Wellness", description: "Basic student budgeting advice, allowance/stipend management, and funding directories." }
];

function renderCategories() {
  if (!categoriesContainer) return;

  categoriesContainer.innerHTML = PEER_MODULES
    .map((module) => `
      <article class="category-card">
        <span class="category-card__icon" aria-hidden="true">${module.icon}</span>
        <h3 class="category-card__title">${module.title}</h3>
        <p class="category-card__description">${module.description}</p>
      </article>
    `)
    .join("");
}

function renderStats(stats) {
  if (!statsContainer) return;

  if (!stats.length) {
    statsContainer.innerHTML = `
      <article class="card">
        <h3>Loading metrics</h3>
        <p class="stat-value">—</p>
        <p>Syncing live data from Firestore.</p>
      </article>
    `;
    return;
  }

  statsContainer.innerHTML = stats
    .map((stat) => `
      <article class="card">
        <h3>${stat.title}</h3>
        <p class="stat-value">${stat.value}</p>
        <p>${stat.description}</p>
      </article>
    `)
    .join("");
}

async function initDashboard() {
  await ensureSeedData();

  renderCategories();
  subscribeToCollection("dashboard_stats", renderStats);

  if (scheduleContainer) {
    scheduleContainer.innerHTML = `
      <article class="card">
        <h3>Live workspace notes</h3>
        <p>Your activity feed is now synced to Firestore.</p>
      </article>
    `;
  }
}

initDashboard().catch((error) => console.error(error));
