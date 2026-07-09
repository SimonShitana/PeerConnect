import {
  onAuthStateChanged,
  signOut,
  updatePassword,
  updateProfile as updateAuthProfile
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-auth.js";
import { ref, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-storage.js";
import { doc, setDoc } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";
import { auth, db, storage } from "./firebase-init.js";
import { ensureUserProfile, getUserProfile, ensureSeedData } from "./firebase-data.js";

const SUPPORT_EMAIL = "jedscampuspeereducators@gmail.com";

const NAV_ITEMS = [
  { key: "dashboard", label: "Dashboard", href: "/dashboard/" },
  { key: "events", label: "Events", href: "/events/" },
  { key: "consultations", label: "Consultations", href: "/consultations/" },
  { key: "resources", label: "Resources", href: "/resources/" },
  { key: "reports", label: "Reports", href: "/reports/" },
  { key: "contact", label: "Contact", href: "/contact/" },
  { key: "chat", label: "Chat", href: "/chat/" }
];

function buildHeaderMarkup() {
  const links = NAV_ITEMS
    .map((item) => `<a class="nav-link" data-nav="${item.key}" href="${item.href}">${item.label}</a>`)
    .join("");

  return `
    <header class="top-nav">
      <div class="top-nav__brand">
        <img class="brand-logo" src="/logo-icon.png" alt="PeerConnect" />
      </div>

      <button class="nav-toggle" type="button" aria-label="Toggle navigation" aria-expanded="false" aria-controls="primary-nav">
        <span class="nav-toggle__bar"></span>
        <span class="nav-toggle__bar"></span>
        <span class="nav-toggle__bar"></span>
      </button>

      <nav class="top-nav__links" id="primary-nav" aria-label="Primary navigation">
        ${links}
      </nav>

      <div class="top-nav__actions">
        <div class="header-profile">
          <button class="header-profile__trigger" type="button" aria-haspopup="dialog" aria-expanded="false" aria-label="Open account menu">
            <span class="header-profile__avatar">
              <img src="/assets/profiles/avatar.png" alt="User avatar" />
            </span>
          </button>
          <div class="header-profile__menu" role="dialog" aria-label="Student account details">
            <button class="header-profile__close" type="button" aria-label="Close account panel">&times;</button>
            <div class="header-profile__grid">
              <div class="header-profile__identity-col">
                <span class="header-profile__avatar header-profile__avatar--lg">
                  <img src="/assets/profiles/avatar.png" alt="User avatar" />
                </span>
                <div class="header-profile__overview">
                  <span class="header-profile__overview-title">Student Account</span>
                  <p class="header-profile__overview-copy">Manage your details, photo, password, and preferences.</p>
                </div>
              </div>

              <div class="header-profile__details-col">
                <div class="header-profile__details">
                  <label class="header-profile__field">
                    <span>Full name</span>
                    <input class="profile-input profile-input--name" type="text" />
                  </label>
                  <p class="header-profile__student">Student ID: <span class="profile-student">N/A</span></p>
                  <label class="header-profile__field">
                    <span>Course / Major</span>
                    <input class="profile-input profile-input--course" type="text" />
                  </label>
                  <label class="header-profile__field">
                    <span>Year of study</span>
                    <input class="profile-input profile-input--year" type="text" />
                  </label>
                  <p class="header-profile__email">Support: ${SUPPORT_EMAIL}</p>
                </div>

                <div class="header-profile__settings">
                  <label class="header-profile__setting-row">
                    <span>Profile photo</span>
                    <span class="header-profile__upload">
                      Upload
                      <input type="file" accept="image/*" class="profile-image-input" />
                    </span>
                  </label>

                  <button class="header-profile__action profile-password-toggle" type="button">Change password</button>
                  <form class="header-profile__password-form" hidden>
                    <input type="password" class="password-input" placeholder="New password" minlength="6" />
                    <button type="button" class="password-submit">Save password</button>
                  </form>

                  <label class="header-profile__setting-row">
                    <span>Notifications</span>
                    <input class="preference-notify" type="checkbox" checked />
                  </label>

                  <label class="header-profile__setting-row">
                    <span>Dark mode</span>
                    <span class="theme-toggle">
                      <input class="preference-dark" type="checkbox" />
                      <span class="theme-toggle__track" aria-hidden="true"><span class="theme-toggle__thumb"></span></span>
                    </span>
                  </label>

                  <button class="header-profile__action about-toggle" type="button">About</button>
                </div>

                <div class="header-profile__actions">
                  <button class="header-profile__action profile-save" type="button">Save changes</button>
                </div>

                <a class="header-profile__signout" href="#" data-signout>Sign out</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  `;
}

function markActiveNav() {
  const path = window.location.pathname.replace(/\\/g, "/");
  document.querySelectorAll(".top-nav__links .nav-link").forEach((link) => {
    const key = link.dataset.nav;
    const isActive = new RegExp(`/${key}(/|$)`).test(path);
    link.classList.toggle("is-active", isActive);
  });
}

function createAboutModal() {
  const modal = document.createElement("div");
  modal.className = "modal";
  modal.hidden = true;
  modal.innerHTML = `
    <div class="modal__backdrop"></div>
    <div class="modal__content" role="dialog" aria-modal="true" aria-labelledby="about-modal-title">
      <button class="modal__close" type="button">Close</button>
      <h3 id="about-modal-title">About PeerConnect</h3>
      <p>Version 1.0.0</p>
      <p>PeerConnect is a calm, student-centered digital support workspace for campus peer educators.</p>
      <p>Built with Firebase Auth, Firestore, and Storage by the PeerConnect product team.</p>
      <p>Support: ${SUPPORT_EMAIL}</p>
    </div>
  `;
  document.body.appendChild(modal);
  modal.querySelector(".modal__backdrop").addEventListener("click", () => {
    modal.hidden = true;
  });
  modal.querySelector(".modal__close").addEventListener("click", () => {
    modal.hidden = true;
  });
  return modal;
}

function mountHeader() {
  const placeholder = document.getElementById("app-header");
  if (!placeholder) {
    return;
  }

  placeholder.innerHTML = buildHeaderMarkup();
  markActiveNav();

  const profileTrigger = placeholder.querySelector(".header-profile__trigger");
  const profileMenu = placeholder.querySelector(".header-profile__menu");
  const profileAvatar = placeholder.querySelectorAll(".header-profile__avatar img");
  const profileAvatarLarge = placeholder.querySelector(".header-profile__avatar--lg img");
  const profileNameInput = placeholder.querySelector(".profile-input--name");
  const profileCourseInput = placeholder.querySelector(".profile-input--course");
  const profileYearInput = placeholder.querySelector(".profile-input--year");
  const profileStudentEl = placeholder.querySelector(".profile-student");
  const saveButton = placeholder.querySelector(".profile-save");
  const passwordToggle = placeholder.querySelector(".profile-password-toggle");
  const passwordForm = placeholder.querySelector(".header-profile__password-form");
  const passwordInput = placeholder.querySelector(".password-input");
  const passwordSubmit = placeholder.querySelector(".password-submit");
  const notifyToggle = placeholder.querySelector(".preference-notify");
  const darkToggle = placeholder.querySelector(".preference-dark");
  const aboutToggle = placeholder.querySelector(".about-toggle");
  const closeButton = placeholder.querySelector(".header-profile__close");
  const uploadInput = placeholder.querySelector(".profile-image-input");
  const signOutLink = placeholder.querySelector("[data-signout]");
  const navToggle = placeholder.querySelector(".nav-toggle");
  const navLinks = placeholder.querySelector(".top-nav__links");
  const aboutModal = createAboutModal();

  let currentProfile = null;
  let profileDraft = null;
  let pendingImageFile = null;
  let previewImageURL = null;

  const profileBackdrop = document.createElement("div");
  profileBackdrop.className = "header-profile__backdrop";
  document.body.appendChild(profileBackdrop);
  profileBackdrop.addEventListener("click", () => setMenuState(false));

  // Teleport the menu to <body> so it escapes the .top-nav backdrop-filter
  // containing block and centers against the real viewport.
  document.body.appendChild(profileMenu);

  const brandEl = placeholder.querySelector(".top-nav__brand");
  if (brandEl) {
    brandEl.addEventListener("click", () => window.location.reload());
  }

  function applyTheme(isDark) {
    document.body.classList.toggle("dark", Boolean(isDark));
  }

  const savedTheme = window.localStorage.getItem("peerconnect-theme");
  const prefersDark = Boolean(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
  const initialDark = savedTheme ? savedTheme === "dark" : prefersDark;
  applyTheme(initialDark);
  if (darkToggle) {
    darkToggle.checked = initialDark;
  }

  function loadDraft(profile) {
    currentProfile = profile || {};
    profileDraft = {
      fullName: currentProfile.fullName || auth.currentUser?.displayName || "Student",
      studentNumber: currentProfile.studentNumber || "N/A",
      course: currentProfile.course || "",
      yearOfStudy: currentProfile.yearOfStudy || "",
      photoURL: currentProfile.photoURL || "/assets/profiles/avatar.png",
      preferences: {
        notifications: Boolean(currentProfile.preferences?.notifications),
        dark: Boolean(currentProfile.preferences?.dark)
      }
    };
    pendingImageFile = null;
    if (previewImageURL) {
      URL.revokeObjectURL(previewImageURL);
      previewImageURL = null;
    }
    if (profileNameInput) profileNameInput.value = profileDraft.fullName;
    if (profileCourseInput) profileCourseInput.value = profileDraft.course;
    if (profileYearInput) profileYearInput.value = profileDraft.yearOfStudy;
    if (profileStudentEl) profileStudentEl.textContent = profileDraft.studentNumber;
    if (profileAvatarLarge) {
      profileAvatarLarge.src = profileDraft.photoURL;
      profileAvatarLarge.alt = profileDraft.fullName;
    }
    if (notifyToggle) notifyToggle.checked = profileDraft.preferences.notifications;
    if (darkToggle) darkToggle.checked = profileDraft.preferences.dark;
  }

  function setMenuState(isOpen) {
    if (!profileTrigger || !profileMenu) {
      return;
    }
    profileTrigger.setAttribute("aria-expanded", String(isOpen));
    profileMenu.classList.toggle("show", isOpen);
    if (profileBackdrop) {
      profileBackdrop.classList.toggle("show", isOpen);
    }
    if (isOpen) {
      // Load a fresh isolated draft from Firestore when the modal opens so
      // background state is never touched until the user clicks "Save".
      getUserProfile().then(loadDraft).catch(() => loadDraft(null));
    }
  }

  function setNavState(isOpen) {
    if (!navLinks || !navToggle) {
      return;
    }
    navLinks.classList.toggle("is-open", isOpen);
    navToggle.setAttribute("aria-expanded", String(isOpen));
  }

  if (profileTrigger) {
    profileTrigger.addEventListener("click", (event) => {
      event.stopPropagation();
      const isOpen = profileTrigger.getAttribute("aria-expanded") === "true";
      setMenuState(!isOpen);
    });
  }

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", (event) => {
      event.stopPropagation();
      setNavState(!navLinks.classList.contains("is-open"));
    });
    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setNavState(false));
    });
  }

  document.addEventListener("click", (event) => {
    const profileWidget = placeholder.querySelector(".header-profile");
    if (profileWidget && profileWidget.contains(event.target)) {
      return;
    }
    if (profileMenu && profileMenu.contains(event.target)) {
      return;
    }
    setMenuState(false);
    if (navLinks && navToggle && !navLinks.contains(event.target) && !navToggle.contains(event.target)) {
      setNavState(false);
    }
  });

  if (passwordToggle) {
    passwordToggle.addEventListener("click", () => {
      if (passwordForm) {
        passwordForm.hidden = !passwordForm.hidden;
      }
    });
  }

  if (passwordSubmit && passwordInput) {
    passwordSubmit.addEventListener("click", async () => {
      const nextPassword = passwordInput.value.trim();
      if (!nextPassword || nextPassword.length < 6) {
        passwordInput.focus();
        return;
      }
      try {
        if (auth.currentUser) {
          await updatePassword(auth.currentUser, nextPassword);
          passwordInput.value = "";
          if (passwordForm) {
            passwordForm.hidden = true;
          }
        }
      } catch (error) {
        console.error(error);
      }
    });
  }

  if (notifyToggle) {
    notifyToggle.addEventListener("change", () => {
      if (profileDraft) {
        profileDraft.preferences.notifications = notifyToggle.checked;
      }
    });
  }

  if (darkToggle) {
    darkToggle.addEventListener("change", () => {
      if (profileDraft) {
        profileDraft.preferences.dark = darkToggle.checked;
      }
    });
  }

  [profileNameInput, profileCourseInput, profileYearInput].forEach((inputEl) => {
    if (!inputEl) {
      return;
    }
    inputEl.addEventListener("input", () => {
      if (!profileDraft) {
        return;
      }
      profileDraft.fullName = profileNameInput.value;
      profileDraft.course = profileCourseInput.value;
      profileDraft.yearOfStudy = profileYearInput.value;
    });
  });

  if (uploadInput) {
    uploadInput.addEventListener("change", (event) => {
      const file = event.target.files?.[0];
      if (!file) {
        return;
      }
      // Isolate the selection inside the modal: only preview locally, do not
      // upload to Storage or touch the background until the user saves.
      pendingImageFile = file;
      if (previewImageURL) {
        URL.revokeObjectURL(previewImageURL);
      }
      previewImageURL = URL.createObjectURL(file);
      if (profileAvatarLarge) {
        profileAvatarLarge.src = previewImageURL;
      }
    });
  }

  if (saveButton) {
    saveButton.addEventListener("click", async () => {
      const user = auth.currentUser;
      if (!user || !profileDraft) {
        return;
      }
      try {
        saveButton.disabled = true;
        let photoURL = profileDraft.photoURL;
        if (pendingImageFile) {
          const imageRef = ref(storage, `profile_images/${user.uid}`);
          const snapshot = await uploadBytes(imageRef, pendingImageFile);
          photoURL = await getDownloadURL(snapshot.ref);
        }
        await updateAuthProfile(user, { displayName: profileDraft.fullName, photoURL });
        await setDoc(
          doc(db, "users", user.uid),
          {
            fullName: profileDraft.fullName,
            studentNumber: profileDraft.studentNumber,
            course: profileDraft.course,
            yearOfStudy: profileDraft.yearOfStudy,
            photoURL,
            preferences: profileDraft.preferences
          },
          { merge: true }
        );
        profileDraft.photoURL = photoURL;
        pendingImageFile = null;
        if (previewImageURL) {
          URL.revokeObjectURL(previewImageURL);
          previewImageURL = null;
        }
        // Commit to the background only after a successful save.
        applyTheme(Boolean(profileDraft.preferences.dark));
        window.localStorage.setItem("peerconnect-theme", profileDraft.preferences.dark ? "dark" : "light");
        profileAvatar.forEach((img) => {
          img.src = photoURL;
        });
        setMenuState(false);
      } catch (error) {
        console.error(error);
      } finally {
        saveButton.disabled = false;
      }
    });
  }
  if (aboutToggle) {
    aboutToggle.addEventListener("click", () => {
      aboutModal.hidden = false;
    });
  }

  if (closeButton) {
    closeButton.addEventListener("click", () => setMenuState(false));
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      setMenuState(false);
    }
  });

  if (signOutLink) {
    signOutLink.addEventListener("click", async (event) => {
      event.preventDefault();
      try {
        await signOut(auth);
        window.localStorage.removeItem("peerconnect-auth");
        window.location.href = "/index.html";
      } catch (error) {
        console.error(error);
      }
    });
  }

  onAuthStateChanged(auth, async (user) => {
    if (!user) {
      return;
    }

    window.localStorage.setItem("peerconnect-auth", "true");
    await ensureUserProfile(user.displayName || "Student");
    await ensureSeedData();
    const profile = await getUserProfile();

    if (profileAvatar) {
      profileAvatar.forEach((img) => {
        img.src = profile?.photoURL || "/assets/profiles/avatar.png";
        img.alt = profile?.fullName || user.displayName || "Student avatar";
      });
    }

    // Only sync the toggles to the saved profile when the modal is closed, so
    // unsaved in-modal edits are never overwritten.
    if (!profileMenu.classList.contains("show")) {
      if (notifyToggle) {
        notifyToggle.checked = Boolean(profile?.preferences?.notifications);
      }
      if (darkToggle) {
        darkToggle.checked = Boolean(profile?.preferences?.dark);
      }
    }
  });
}

mountHeader();
