import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  setDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";
import { auth, db } from "./firebase-init.js";

// Seed content. These arrays are only used to populate Firestore on first run.
// Live views read directly from the database via subscribeToCollection and never
// fall back to static mock arrays.
const peerEducators = [
  { id: "james-ph-mwandingi", name: "James PH Mwandingi", role: "CHAIRPERSON", phone: "0812187988", avatar: "/logo-icon.png" },
  { id: "zowen-dm-mikitayo", name: "Zowen DM Mikitayo", role: "VICE CHAIRPERSON", phone: "0817579721", avatar: "/logo-icon.png" },
  { id: "diina-t-daniel", name: "Diina T Daniel", role: "SPOKESPERSON", phone: "0814446311", avatar: "/logo-icon.png" },
  { id: "luna-ek-andenge", name: "Luna EK Andenge", role: "SPOKESPERSON", phone: "0816826969", avatar: "/logo-icon.png" },
  { id: "selma-shailemo", name: "Selma Shailemo", role: "TREASURER", phone: "0818114690", avatar: "/logo-icon.png" },
  { id: "alexander-absalom", name: "Alexander Absalom", role: "SECRETARY", phone: "0816971491", avatar: "/logo-icon.png" },
  { id: "valery-nakare", name: "Valery Nakare", role: "DEPUTY SECRETARY", phone: "0813987832", avatar: "/logo-icon.png" },
  { id: "emilly-ndapuka", name: "Emilly Ndapuka", role: "HEAD OF MEDIA", phone: "0814830494", avatar: "/logo-icon.png" },
  { id: "teodor-uunona", name: "Teodor Uunona", role: "SRC OF GENDER & COM. DEV.", phone: "0817558990", avatar: "/logo-icon.png" },
  { id: "ottilie-simson", name: "Ottilie Simson", role: "PEER EDUCATOR", phone: "0816020010", avatar: "/logo-icon.png" },
  { id: "klaudia-kambowe", name: "Klaudia Kambowe", role: "PEER EDUCATOR", phone: "0818688841", avatar: "/logo-icon.png" },
  { id: "sesilia-estevanhu", name: "Sesilia Estevanhu", role: "PEER EDUCATOR", phone: "0813002409", avatar: "/logo-icon.png" },
  { id: "luis-tjiteke", name: "Luis Tjiteke", role: "PEER EDUCATOR", phone: "0817988596", avatar: "/logo-icon.png" }
];

const dashboardStats = [
  { id: "active-users", title: "Active users", value: "48", description: "Students and staff online now." },
  { id: "upcoming-events", title: "Upcoming events", value: "3", description: "Programmed this week." },
  { id: "open-consultations", title: "Open consultations", value: "12", description: "Follow-ups pending review." }
];

const consultations = [
  { id: "aisha", student: "Aisha", topic: "Study planning", status: "Pending", note: "Follow up on rescheduled session." },
  { id: "daniel", student: "Daniel", topic: "Wellness check", status: "Approved", note: "Assigned to peer mentor." },
  { id: "kofi", student: "Kofi", topic: "Academic pressure", status: "Completed", note: "Session recorded successfully." }
];

const events = [
  { id: "mental-health-campaign", title: "Mental Health Awareness Campaign", date: "12 Jul", detail: "Campus-wide awareness campaign promoting peer wellness and support channels." },
  { id: "peer-support-drop-in", title: "Peer Support Drop-in Session", date: "21 Jul", detail: "Open office hours for students to connect with peer educators." },
  { id: "wellness-workshop", title: "Campus wellness workshop", date: "14 Jul", detail: "Workshop registration open." },
  { id: "study-skills-seminar", title: "Study skills seminar", date: "18 Jul", detail: "Peer educator lead session." }
];

const announcements = [
  { id: "housing", title: "Housing committee reminder", detail: "Submit residence requests before the weekend deadline." },
  { id: "matron", title: "Matron schedule update", detail: "New on-call rotation begins next Monday." },
  { id: "coordinator", title: "Lead coordinator announcement", detail: "Quarterly peer educator briefing scheduled for Friday." }
];

async function seedCollection(collectionName, documents) {
  const collectionRef = collection(db, collectionName);
  const snapshot = await getDocs(collectionRef);
  if (!snapshot.empty) {
    return;
  }

  await Promise.all(documents.map((item) => setDoc(doc(collectionRef, item.id), { ...item, createdAt: serverTimestamp() })));
}

export async function ensureSeedData() {
  try {
    await Promise.all([
      seedCollection("peer_educators", peerEducators),
      seedCollection("dashboard_stats", dashboardStats),
      seedCollection("consultations", consultations),
      seedCollection("events", events),
      seedCollection("announcements", announcements)
    ]);
  } catch (error) {
    console.warn("Firestore seed skipped:", error);
  }
}

export async function ensureUserProfile(userName = "Student", details = {}) {
  const user = auth.currentUser;
  if (!user) {
    return null;
  }

  const profileRef = doc(db, "users", user.uid);
  const profileSnap = await getDoc(profileRef);

  if (!profileSnap.exists()) {
    await setDoc(profileRef, {
      fullName: user.displayName || userName,
      studentNumber: details.studentNumber || `STU-${user.uid.slice(0, 6).toUpperCase()}`,
      course: details.course || "Undeclared",
      yearOfStudy: details.yearOfStudy || "—",
      email: user.email || "jedscampuspeereducators@gmail.com",
      photoURL: user.photoURL || "/assets/profiles/avatar.png",
      preferences: {
        notifications: true
      },
      createdAt: serverTimestamp()
    });
  }

  return profileRef;
}

export async function getUserProfile() {
  const user = auth.currentUser;
  if (!user) {
    return null;
  }

  const profileRef = doc(db, "users", user.uid);
  const profileSnap = await getDoc(profileRef);
  return profileSnap.exists() ? profileSnap.data() : null;
}

export function subscribeToCollection(collectionName, callback) {
  const collectionRef = collection(db, collectionName);
  return onSnapshot(collectionRef, (snapshot) => {
    const items = snapshot.docs.map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }));
    callback(items);
  }, () => {
    callback([]);
  });
}

export function getContactsFallback() {
  return peerEducators;
}
