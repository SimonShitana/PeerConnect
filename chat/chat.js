import {
  collection,
  addDoc,
  query,
  where,
  serverTimestamp,
  onSnapshot
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";
import { auth, db } from "/js/firebase-init.js";
import { getUserProfile } from "/js/firebase-data.js";

const CHANNELS = [
  { id: "mental-health", label: "#mental-health" },
  { id: "academic-tips", label: "#academic-tips" },
  { id: "campus-life", label: "#campus-life" }
];

const shellEl = document.querySelector(".chat-shell");
const channelsEl = document.getElementById("chat-channels");
const searchEl = document.getElementById("chat-search");
const logEl = document.getElementById("chat-log");
const formEl = document.getElementById("chat-form");
const inputEl = document.getElementById("chat-input");
const titleEl = document.getElementById("chat-active-title");
const statusEl = document.getElementById("chat-status");
const backEl = document.getElementById("chat-back");

let currentChannel = "mental-health";
let unsubscribe = null;

function escapeHtml(value) {
  const div = document.createElement("div");
  div.textContent = value == null ? "" : String(value);
  return div.innerHTML;
}

function formatTime(timestamp) {
  const date = timestamp ? timestamp.toDate() : new Date();
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function renderMessage(message) {
  const isMine = Boolean(auth.currentUser && message.uid && auth.currentUser.uid === message.uid);
  return `
    <div class="chat-message ${isMine ? "chat-message--mine" : ""}">
      <span class="chat-message__avatar" aria-hidden="true">
        <img src="/logo-icon.png" alt="" />
      </span>
      <div class="chat-message__bubble">
        <div class="chat-message__meta">
          <span class="chat-message__sender">${escapeHtml(message.sender || "Anonymous")}</span>
          <span class="chat-message__time">${formatTime(message.createdAt)}</span>
        </div>
        <p class="chat-message__body">${escapeHtml(message.text)}</p>
      </div>
    </div>
  `;
}

function sortByCreatedAt(docs) {
  return [...docs].sort((a, b) => {
    const aTime = a.data().createdAt?.toDate?.()?.getTime() ?? 0;
    const bTime = b.data().createdAt?.toDate?.()?.getTime() ?? 0;
    return aTime - bTime;
  });
}

function subscribeToChannel(channel) {
  if (unsubscribe) {
    unsubscribe();
  }

  const messagesQuery = query(collection(db, "chat_messages"), where("channel", "==", channel));

  unsubscribe = onSnapshot(
    messagesQuery,
    (snapshot) => {
      if (!logEl) {
        return;
      }

      if (snapshot.empty) {
        logEl.innerHTML = `<p class="chat-empty">No messages yet in #${channel}. Start the conversation.</p>`;
        return;
      }

      logEl.innerHTML = sortByCreatedAt(snapshot.docs)
        .map((docSnap) => renderMessage({ id: docSnap.id, ...docSnap.data() }))
        .join("");
      logEl.scrollTop = logEl.scrollHeight;
    },
    (error) => {
      console.error(error);
      if (logEl) {
        logEl.innerHTML = `<p class="chat-empty">Unable to load messages right now. Check your connection and try again.</p>`;
      }
      if (statusEl) {
        statusEl.textContent = "offline";
      }
    }
  );
}

function setChannel(channel) {
  currentChannel = channel;
  channelsEl.querySelectorAll(".chat-channel").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.channel === channel);
  });
  if (titleEl) {
    titleEl.textContent = `#${channel}`;
  }
  if (statusEl) {
    statusEl.textContent = "live";
  }
  if (shellEl && window.matchMedia("(max-width: 760px)").matches) {
    shellEl.classList.add("show-chat");
  }
  subscribeToChannel(channel);
}

channelsEl.addEventListener("click", (event) => {
  const button = event.target.closest(".chat-channel");
  if (!button) {
    return;
  }
  setChannel(button.dataset.channel);
});

if (searchEl) {
  searchEl.addEventListener("input", () => {
    const term = searchEl.value.trim().toLowerCase();
    channelsEl.querySelectorAll(".chat-channel").forEach((button) => {
      const label = button.dataset.channel.toLowerCase();
      button.style.display = label.includes(term) ? "" : "none";
    });
  });
}

if (backEl && shellEl) {
  backEl.addEventListener("click", () => {
    shellEl.classList.remove("show-chat");
  });
}

formEl.addEventListener("submit", async (event) => {
  event.preventDefault();
  const text = inputEl.value.trim();
  if (!text || !auth.currentUser) {
    return;
  }

  try {
    const profile = await getUserProfile();
    const sender = profile?.fullName || auth.currentUser.displayName || "Student";
    await addDoc(collection(db, "chat_messages"), {
      channel: currentChannel,
      uid: auth.currentUser.uid,
      sender,
      text,
      createdAt: serverTimestamp()
    });
    inputEl.value = "";
  } catch (error) {
    console.error(error);
    if (statusEl) {
      statusEl.textContent = "send failed";
    }
  }
});

setChannel(currentChannel);
