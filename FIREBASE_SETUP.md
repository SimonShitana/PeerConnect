# PeerConnect — Firebase Local Development Setup

This guide resolves the local-development OAuth error:

```
iframe.js:311 Info: The current domain is not authorized for OAuth operations.
```

Firebase blocks `signInWithPopup` (Google/Facebook) unless the origin serving
the app is listed under **Authorized domains**. `localhost` and `127.0.0.1` are
**not** authorized by default.

## 1. Add `localhost` and `127.0.0.1` to Authorized domains

1. Open the [Firebase Console](https://console.firebase.google.com/).
2. Select the **PeerConnect** project (`peerconnect-a06f4`).
3. In the left menu go to **Authentication → Settings** (the *Settings* tab).
4. Scroll to the **Authorized domains** section.
5. Click **Add domain** and enter exactly:
   - `localhost`
   - `127.0.0.1`
6. Click **Add** for each. They should now appear in the list (in addition to
   the default `peerconnect-a06f4.firebaseapp.com`).
7. Wait a few seconds for propagation, then hard-refresh the app
   (`Ctrl/Cmd + Shift + R`).

> Tip: To test over the LAN, also add the machine's LAN IP
> (e.g. `192.168.x.x`) using the same steps.

## 2. Confirm the client `authDomain` mapping

The client config in `js/firebase-init.js` already maps `authDomain` to the
correct project credential, so `signInWithPopup` resolves to the right
authority during local testing:

```js
const firebaseConfig = {
  apiKey: "AIzaSyBN4cfbqmFnemrF4j4ICzeM3Rlt9TorXEY",
  authDomain: "peerconnect-a06f4.firebaseapp.com", // <-- used for OAuth
  projectId: "peerconnect-a06f4",
  storageBucket: "peerconnect-a06f4.firebasestorage.app",
  messagingSenderId: "259442977638",
  appId: "1:259442977638:web:db2a479e49929d7e47f6a7",
  measurementId: "G-GK41G62ETT"
};
```

Keep `authDomain` pointing at `<projectId>.firebaseapp.com`. Do **not** set it
to `localhost` — Firebase derives the OAuth authority from this value, not from
the page URL.

## 3. Serve over `localhost` (not `file://`)

ES modules + Firebase require an HTTP origin. From the project root run any
static server, for example:

```bash
npx serve .          # then open http://localhost:3000
# or
python3 -m http.server 8000   # then open http://127.0.0.1:8000
```

Open the printed `localhost` / `127.0.0.1` URL, then use **Sign in with Google**
/ **Facebook** — the popup will now complete instead of throwing the
"domain is not authorized" error.

## 4. Deploy the security rules

After editing `firestore.rules`, deploy them with the Firebase CLI:

```bash
firebase deploy --only firestore:rules
```

Or paste the contents of `firestore.rules` into
**Firebase Console → Firestore Database → Rules → Publish**.
