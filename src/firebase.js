// Firebase: lazy-loaded anonymous-auth + Firestore for cross-device sync, leaderboard,
// and admin panel. Never blocks initial page load; fails soft offline.

const firebaseConfig = {
  apiKey: "AIzaSyD6f2fSJU3wl2bt60xAGmS2yXJp_T92yR8",
  authDomain: "exampreper-9a7fe.firebaseapp.com",
  projectId: "exampreper-9a7fe",
  storageBucket: "exampreper-9a7fe.firebasestorage.app",
  messagingSenderId: "462432416082",
  appId: "1:462432416082:web:6120e4af7400ab91048a8b",
};

export const ADMIN_EMAIL = "dyrokg@gmail.com";

let initPromise = null;

async function ensureFirebase() {
  if (initPromise) return initPromise;
  initPromise = (async () => {
    try {
      const [appMod, authMod, fsMod] = await Promise.all([
        import("firebase/app"),
        import("firebase/auth"),
        import("firebase/firestore/lite"),
      ]);
      const app = appMod.initializeApp(firebaseConfig);
      const db = fsMod.getFirestore(app);
      const authReady = authMod.signInAnonymously(authMod.getAuth(app)).catch(() => {});
      return { db, authReady, fsMod };
    } catch {
      return null;
    }
  })();
  return initPromise;
}

export function initFirebase() {
  // Intentionally lazy: SDK chunks only download on first cloud sync / leaderboard call.
}

// Firestore doc id from an email (lowercased; '/' is the only forbidden char in ids).
export function emailKey(email) {
  return String(email || "").trim().toLowerCase().replace(/\//g, "_");
}

export async function cloudSave(key, payload) {
  if (!key) return false;
  const ctx = await ensureFirebase();
  if (!ctx) return false;
  try {
    await ctx.authReady;
    await ctx.fsMod.setDoc(ctx.fsMod.doc(ctx.db, "players", key), payload, { merge: true });
    return true;
  } catch {
    return false;
  }
}

export async function cloudLoad(key) {
  if (!key) return null;
  const ctx = await ensureFirebase();
  if (!ctx) return null;
  try {
    await ctx.authReady;
    const s = await ctx.fsMod.getDoc(ctx.fsMod.doc(ctx.db, "players", key));
    return s.exists() ? s.data() : null;
  } catch {
    return null;
  }
}

export async function cloudLeaderboard(n = 100) {
  const ctx = await ensureFirebase();
  if (!ctx) return [];
  try {
    await ctx.authReady;
    const { getDocs, query, collection, orderBy, limit } = ctx.fsMod;
    const snap = await getDocs(query(collection(ctx.db, "players"), orderBy("xp", "desc"), limit(n)));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch {
    return [];
  }
}

export async function cloudAllPlayers() {
  const ctx = await ensureFirebase();
  if (!ctx) return [];
  try {
    await ctx.authReady;
    const { getDocs, collection } = ctx.fsMod;
    const snap = await getDocs(collection(ctx.db, "players"));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch {
    return [];
  }
}
