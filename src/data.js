import { initializeApp } from "firebase/app";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";
import {
  getFirestore,
  doc,
  collection,
  setDoc,
  deleteDoc,
  addDoc,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
const app = window.firebaseConfig && initializeApp(window.firebaseConfig);
const auth = app && getAuth(app),
  db = app && getFirestore(app);
export const demo = !app;
const read = (k, f) =>
  JSON.parse(localStorage.getItem("pines." + k) || JSON.stringify(f));
const save = (k, v) => {
  localStorage.setItem("pines." + k, JSON.stringify(v));
  window.dispatchEvent(new Event("pines"));
};
const encode = (bytes) =>
  Array.from(new Uint8Array(bytes), (n) =>
    n.toString(16).padStart(2, "0"),
  ).join("");
async function digest(pw, salt) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(pw),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  return encode(
    await crypto.subtle.deriveBits(
      {
        name: "PBKDF2",
        salt: new TextEncoder().encode(salt),
        iterations: 210000,
        hash: "SHA-256",
      },
      key,
      256,
    ),
  );
}
export async function enter({ username, password, first, last }, register) {
  const handle = username.trim().toLowerCase();
  if (!/^[a-z0-9_]{3,24}$/.test(handle))
    throw Error("Usa de 3 a 24 letras, números o guiones bajos en tu usuario.");
  if (register && (!first.trim() || !last.trim()))
    throw Error("Completa tu nombre y apellido.");
  if (app) {
    const email = handle + "@usuarios.archivopines.invalid";
    if (register) {
      const { user } = await createUserWithEmailAndPassword(
        auth,
        email,
        password,
      );
      await setDoc(doc(db, "profiles", user.uid), {
        username: handle,
        first: first.trim(),
        last: last.trim(),
      });
    } else await signInWithEmailAndPassword(auth, email, password);
  } else {
    const accounts = read("accounts", {});
    const existing = Object.hasOwn(accounts, handle) ? accounts[handle] : null;
    if (register) {
      if (existing) throw Error("Ese usuario ya está registrado.");
      const salt = crypto.randomUUID();
      accounts[handle] = {
        first,
        last,
        salt,
        hash: await digest(password, salt),
      };
      save("accounts", accounts);
    } else if (
      !existing ||
      existing.hash !== (await digest(password, existing.salt))
    )
      throw Error("Revisa tu usuario y tu clave.");
    sessionStorage.setItem("pines.session", handle);
    window.dispatchEvent(new Event("pines"));
  }
}
export const leave = () =>
  app
    ? signOut(auth)
    : (sessionStorage.removeItem("pines.session"),
      window.dispatchEvent(new Event("pines")));
export function session(fn) {
  if (app)
    return onAuthStateChanged(auth, (u) =>
      fn(u ? { uid: u.uid, username: u.email.split("@")[0] } : null),
    );
  const cb = () => {
    const u = sessionStorage.getItem("pines.session");
    fn(u ? { uid: u, username: u } : null);
  };
  cb();
  window.addEventListener("pines", cb);
  return () => window.removeEventListener("pines", cb);
}
export function watch(path, fn, fail) {
  if (app)
    return onSnapshot(
      collection(db, path),
      (s) =>
        fn(
          s.docs.map((d) => ({
            ...d.data(),
            id: d.id,
            ts: d.data().created?.toMillis() || Date.now(),
          })),
        ),
      fail,
    );
  const cb = () => fn(read(path, []));
  cb();
  window.addEventListener("pines", cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener("pines", cb);
    window.removeEventListener("storage", cb);
  };
}
export async function append(path, data, user) {
  if (!user) throw Error("Inicia sesión para continuar.");
  const record = { ...data, uid: user.uid, author: user.username };
  if (app)
    return addDoc(collection(db, path), {
      ...record,
      created: serverTimestamp(),
    });
  const id = crypto.randomUUID();
  save(path, [...read(path, []), { ...record, id, ts: Date.now() }]);
  return { id };
}

export async function removePost(post) {
  const uid = app
    ? auth.currentUser?.uid
    : sessionStorage.getItem("pines.session");
  if (!uid || uid !== post.uid)
    throw Error("Solo puedes eliminar tus publicaciones.");
  if (app) {
    await deleteDoc(doc(db, "posts", post.id));
    return;
  }
  const posts = read("posts", []);
  const stored = posts.find((item) => item.id === post.id);
  if (stored && stored.uid !== uid)
    throw Error("Esta publicación pertenece a otra cuenta.");
  save(
    "posts",
    posts.filter((item) => item.id !== post.id),
  );
  localStorage.removeItem("pines.posts/" + post.id + "/comments");
}
