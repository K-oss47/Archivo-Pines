import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  TreePine,
  NotebookPen,
  LogIn,
  UserPlus,
  Eye,
  Plus,
  Layers3,
  Orbit,
  Star,
  Shuffle,
  MessageCircle,
  ArrowUpRight,
  SlidersHorizontal,
  X,
  LogOut,
  Send,
  TriangleAlert,
  Search,
  Check,
  ArrowLeft,
} from "lucide-react";
import { enter, leave, watch, session, append, demo, removePost } from "./data";
import "./style.css";
import Entrance, {
  initialScene,
  rememberEntry,
  reduceMotion,
} from "./Entrance";
const cats = ["Todos", "Conspiraciones", "Celebridades", "Coincidencias"],
  icons = [Layers3, Orbit, Star, Shuffle];
const seeds = [
  {
    id: "ovni",
    title: "¿Qué sobrevoló el bosque anoche?",
    cat: cats[1],
    author: "DipperPines",
    body: "Tres luces verdes, un zumbido extraño y la radio de la Cabaña dejó de funcionar. Dibujé lo que vi entre los pinos. ¿Alguien más miró al cielo?",
    img: "ovni",
    ts: 1795996800000,
  },
  {
    id: "relojes",
    title: "Dos relojes, una misma hora",
    cat: cats[3],
    author: "MabelPines",
    body: "Encontré estos relojes en casas distintas. Los dos se detuvieron a las 3:17 y tienen las mismas iniciales grabadas. ¿Casualidad?",
    img: "relojes",
    ts: 1795910400000,
  },
  {
    id: "robbie",
    title: "El mensaje oculto en la canción de Robbie",
    cat: cats[2],
    author: "WendyC",
    body: "Anoche escuchamos el ensayo de Robbie. Al reproducir la grabación al revés, juraría que alguien susurra el nombre de la Cabaña.",
    img: "robbie",
    ts: 1795824000000,
  },
];
const pic = (name) => "/assets/" + name + ".webp";
function Brand() {
  return (
    <div className="brand">
      <span className="brandicon">
        <TreePine size={29} strokeWidth={2.6} />
      </span>
      <strong>ARCHIVO PINES</strong>
    </div>
  );
}
function Modal({ children, close }) {
  const ref = useRef();
  useEffect(() => {
    const d = ref.current,
      prev = document.activeElement;
    d.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
      prev?.focus?.();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="modal">
        <button aria-label="Cerrar" className="close" onClick={close}>
          <X />
        </button>
        {children}
      </div>
    </dialog>
  );
}
function App() {
  const [scene, setScene] = useState(initialScene);
  const transfer = useRef(null),
    wallFocus = useRef(false);
  function finish(photo) {
    transfer.current =
      photo?.querySelector?.("img")?.getBoundingClientRect() || null;
    wallFocus.current = true;
    C("Todos");
    rememberEntry();
    setScene("wall");
  }
  React.useLayoutEffect(() => {
    if (scene !== "wall" || !wallFocus.current) return;
    wallFocus.current = false;
    const start = transfer.current;
    const target = document.getElementById(
      start ? "expediente-bosque" : "muro",
    );
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({
      block: start ? "center" : "start",
      behavior: "instant",
    });
    const end = target
      ?.querySelector(".paperphoto img")
      ?.getBoundingClientRect();
    if (start && end && !reduceMotion() && Element.prototype.animate) {
      const img = new Image();
      img.src = pic("ovni");
      img.className = "entry-flight";
      img.alt = "";
      Object.assign(img.style, {
        left: start.x + "px",
        top: start.y + "px",
        width: start.width + "px",
        height: start.height + "px",
      });
      document.body.append(img);
      const a = img.animate(
        [
          {},
          {
            left: end.x + "px",
            top: end.y + "px",
            width: end.width + "px",
            height: end.height + "px",
          },
        ],
        { duration: 700, easing: "ease-in-out", fill: "forwards" },
      );
      a.onfinish = () => img.remove();
      a.oncancel = () => img.remove();
    }
    transfer.current = null;
  }, [scene]);

  const [user, U] = useState(null),
    [posts, P] = useState([]),
    [cat, C] = useState("Todos"),
    [reverse, R] = useState(false),
    [modal, M] = useState(""),
    [active, A] = useState(null),
    [comments, K] = useState([]),
    [draft, D] = useState(""),
    [next, N] = useState(""),
    [error, E] = useState(""),
    [busy, B] = useState(false),
    [pulse, Q] = useState(false),
    [notice, T] = useState("");
  const timer = useRef();
  useEffect(() => session(U), []);
  useEffect(
    () =>
      watch("posts", P, () =>
        T("No se pudo cargar el muro. Comprueba la conexión con Firebase."),
      ),
    [],
  );
  useEffect(() => {
    K([]);
    D("");
    if (active)
      return watch("posts/" + active.id + "/comments", K, () =>
        E("No se pudieron cargar los comentarios."),
      );
  }, [active]);
  useEffect(() => () => clearTimeout(timer.current), []);
  const open = (m) => {
    M(m);
    E("");
  };
  const close = () => {
    if (!busy) {
      open("");
      N("");
    }
  };
  const gated = (m) => {
    N(m);
    open(user ? m : "login");
  };
  function requestRemoval(post) {
    A(post);
    open("delete");
  }
  async function confirmRemoval() {
    if (busy) return;
    B(true);
    E("");
    try {
      await removePost(active);
      A(null);
      open("");
      T("Tu publicación se eliminó del muro.");
    } catch (err) {
      E(
        err.code
          ? "No se pudo eliminar. Revisa la conexión y los permisos de la cuenta."
          : err.message,
      );
    } finally {
      B(false);
    }
  }
  async function submit(e) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget));
    B(true);
    E("");
    try {
      if (modal === "login" || modal === "signup") {
        await enter(f, modal === "signup");
        open("welcome");
      } else if (modal === "new") {
        if (!f.title.trim() || !f.body.trim())
          throw Error("Escribe el título y el hallazgo.");
        await append(
          "posts",
          { title: f.title.trim(), body: f.body.trim(), cat: f.cat },
          user,
        );
        C("Todos");
        R(false);
        open("");
        T("Tu expediente ya está en el muro.");
        document.getElementById("muro").scrollIntoView();
      } else if (modal === "thread") {
        if (!draft.trim()) throw Error("Escribe un comentario.");
        const saved = await append(
          "posts/" + active.id + "/comments",
          { body: draft.trim() },
          user,
        );
        D("");
        Q(saved.id);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => Q(false), 3200);
      }
    } catch (err) {
      E(
        err.code?.startsWith("auth/")
          ? {
              "auth/email-already-in-use": "Ese usuario ya está registrado.",
              "auth/weak-password": "Usa una clave de al menos 6 caracteres.",
              "auth/network-request-failed":
                "No se pudo conectar con Firebase.",
            }[err.code] ||
              "No se pudo iniciar sesión. Revisa los datos y la configuración de acceso."
          : err.code
            ? "No se pudo guardar. Comprueba la conexión y los permisos de Firebase."
            : err.message,
      );
    } finally {
      B(false);
    }
  }
  const all = [...posts, ...seeds].sort(
      (a, b) => (reverse ? 1 : -1) * (a.ts - b.ts),
    ),
    filtered = all.filter((p) => cat === "Todos" || cat === p.cat);
  const thread = (p) => {
    A(p);
    Q(false);
    open("thread");
  };
  if (scene === "outside")
    return <Entrance brand={<Brand />} finish={finish} />;
  return (
    <>
      <header>
        <div className="bar">
          <a href="#" aria-label="Archivo Pines, inicio">
            <Brand />
          </a>
          <nav>
            <button
              className="reenter"
              onClick={() => {
                setScene("outside");
                window.scrollTo({ top: 0, behavior: "instant" });
              }}
            >
              Volver a la Cabaña
            </button>
            <a href="#muro" className="navwall">
              <NotebookPen size={16} /> Muro
            </a>
            <span className="sep" />
            {user ? (
              <>
                <span>@{user.username}</span>
                <button
                  className="outline"
                  onClick={() => {
                    leave();
                    open("");
                  }}
                >
                  <LogOut size={15} /> Salir
                </button>
              </>
            ) : (
              <>
                <button
                  className="plain"
                  onClick={() => {
                    N("");
                    open("login");
                  }}
                >
                  <LogIn size={16} /> Iniciar sesión
                </button>
                <button
                  className="outline"
                  onClick={() => {
                    N("");
                    open("signup");
                  }}
                >
                  <UserPlus size={16} /> Crear cuenta
                </button>
              </>
            )}
          </nav>
        </div>
      </header>
      <main>
        <section className="hero">
          <div className="hero-inner">
            <span className="kicker">
              <i /> GRAVITY FALLS, OREGÓN
            </span>
            <h1>
              Muro de
              <br />
              <em>misterios</em>
            </h1>
            <p>
              Conspiraciones, coincidencias y secretos que nadie
              <br className="br" /> más se atreve a investigar.
            </p>
            <button className="gold" onClick={() => gated("new")}>
              <Plus size={18} /> Publicar hallazgo
            </button>
          </div>
          <div className="twins-cover">
            <img
              className="mabel-cover"
              src={pic("mabel")}
              alt="Mabel Pines con su suéter rosa"
            />
            <img
              className="dipper-cover"
              src={pic("dipper")}
              alt="Dipper Pines con su gorra de pino"
            />
          </div>
          <div className="fig">MABEL Y DIPPER · LA CABAÑA DEL MISTERIO</div>
        </section>
        <section className="cast-strip" aria-label="Personajes de la Cabaña">
          {[
            ["stan", "Tío Stan", "En el mostrador"],
            ["soos", "Soos", "Hora de la pizza"],
            ["wendy", "Wendy", "Con sus amigos"],
          ].map(([id, name, scene]) => (
            <figure key={id}>
              <img src={pic(id)} alt={name + " · " + scene} />
              <figcaption>
                <strong>{name}</strong>
                <span>{scene}</span>
              </figcaption>
            </figure>
          ))}
        </section>
        <div className="columns">
          <section id="muro" tabIndex="-1">
            <div className="sectionline">
              <h2>
                <Layers3 /> Expedientes recientes
              </h2>
              <button className="sort" onClick={() => R(!reverse)}>
                <SlidersHorizontal size={14} />
                {reverse ? "Más antiguos" : "Más recientes"}
              </button>
            </div>
            <div className="filters">
              {cats.map((c, i) => {
                const I = icons[i];
                return (
                  <button
                    key={c}
                    className={cat === c ? "selected" : ""}
                    onClick={() => C(c)}
                  >
                    <I size={14} />
                    {c}
                  </button>
                );
              })}
            </div>
            {notice && (
              <div role="status" className="notice">
                {notice}
                <button aria-label="Cerrar aviso" onClick={() => T("")}>
                  <X size={14} />
                </button>
              </div>
            )}
            <div className="feed">
              {filtered.map((p) => {
                const n = String(
                  [...seeds]
                    .reverse()
                    .concat([...posts].sort((a, b) => a.ts - b.ts))
                    .findIndex((x) => x.id === p.id) + 1,
                ).padStart(3, "0");
                const i = cats.indexOf(p.cat);
                const Icon = icons[i] || Eye;
                return (
                  <article
                    key={p.id}
                    id={p.id === "ovni" ? "expediente-bosque" : undefined}
                    tabIndex="-1"
                  >
                    <div className="cardtext">
                      <div className="metaline">
                        <span className={"tag t" + i}>
                          <Icon size={12} />
                          {p.cat}
                        </span>
                        <span>EXP. #{n}</span>
                      </div>
                      <button className="titlebtn" onClick={() => thread(p)}>
                        <h3>{p.title}</h3>
                      </button>
                      <p>{p.body}</p>
                      <div className="metadata">
                        <span className="avatar">
                          {p.author[0].toUpperCase()}
                        </span>
                        <b>{p.author}</b>
                        <span>·</span>
                        <time>
                          {new Intl.DateTimeFormat("es", {
                            day: "numeric",
                            month: "short",
                          }).format(p.ts)}
                        </time>
                        <button
                          aria-label={"Ver comentarios de " + p.title}
                          onClick={() => thread(p)}
                        >
                          <MessageCircle size={14} /> Comentar
                        </button>
                        {user && user.uid === p.uid && (
                          <button
                            className="delete-post"
                            onClick={() => requestRemoval(p)}
                          >
                            Eliminar
                          </button>
                        )}
                      </div>
                    </div>
                    {p.img && (
                      <button
                        className="paperphoto"
                        onClick={() => thread(p)}
                        aria-label={"Abrir " + p.title}
                      >
                        <img src={pic(p.img)} alt="Ilustración del hallazgo" />
                      </button>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
          <aside>
            <div className={"watcher " + (pulse ? "pulse" : "")}>
              <div className="watchtop">
                <Eye size={14} /> VIGILANCIA ACTIVA <i />
              </div>
              <img
                src={pic("bill")}
                alt="Bill Cipher flotando entre los pinos"
              />
              <div className="watchcopy">
                <h2>El ojo que todo lo ve</h2>
                <p>
                  Bill Cipher observa cada comentario.
                  <br />
                  Escribe bajo tu propio riesgo.
                </p>
              </div>
            </div>
            <div className="fieldnote">
              <span className="tape" />
              <NotebookPen size={18} /> NOTA DE CAMPO
              <p>“En Gravity Falls, siempre hay algo más que investigar.”</p>
              <span>— Dipper Pines · Diario de campo</span>
            </div>
          </aside>
        </div>
      </main>
      <footer>
        <Brand />
        <span>Proyecto de Programación Web · ITLA</span>
      </footer>
      {modal && (
        <Modal close={close}>
          {(modal === "login" || modal === "signup") && (
            <>
              <img
                className="modalart"
                src={pic(modal === "login" ? "stan" : "twins")}
                alt={
                  modal === "login"
                    ? "El tío Stan en la Cabaña"
                    : "Dipper y Mabel con el diario"
                }
              />
              <div className="inner">
                <span className="eyebrow">ARCHIVO PINES</span>
                <h2>{modal === "login" ? "Iniciar sesión" : "Crear cuenta"}</h2>
                <p>
                  {modal === "login"
                    ? "«¡Mi exesposa todavía me extraña, pero su puntería está mejorando!» — Tío Stan"
                    : "Abre tu ficha de investigador y comparte tus hallazgos."}
                </p>
                <form onSubmit={submit} key={modal}>
                  {modal === "signup" && (
                    <div className="row">
                      <label>
                        Nombre
                        <input
                          name="first"
                          autoComplete="given-name"
                          required
                          maxLength="80"
                        />
                      </label>
                      <label>
                        Apellido
                        <input
                          name="last"
                          autoComplete="family-name"
                          required
                          maxLength="80"
                        />
                      </label>
                    </div>
                  )}
                  <label>
                    Usuario
                    <input
                      autoComplete="username"
                      name="username"
                      required
                      pattern="[a-zA-Z0-9_]{3,24}"
                      title="3 a 24 letras, números o guiones bajos"
                    />
                  </label>
                  <label>
                    Clave
                    <input
                      type="password"
                      autoComplete={
                        modal === "login" ? "current-password" : "new-password"
                      }
                      name="password"
                      minLength={modal === "signup" ? 6 : 1}
                      required
                    />
                  </label>
                  {error && <p role="alert">{error}</p>}
                  <button className="gold" disabled={busy}>
                    {busy
                      ? "Conectando…"
                      : modal === "login"
                        ? "Entrar al archivo"
                        : "Crear mi cuenta"}
                    <ArrowUpRight size={16} />
                  </button>
                </form>
                <button
                  className="link"
                  onClick={() => open(modal === "login" ? "signup" : "login")}
                >
                  {modal === "login"
                    ? "¿Nuevo por aquí? Crear cuenta"
                    : "Ya tengo cuenta"}
                </button>
                {demo && (
                  <small>
                    Modo de práctica · Las cuentas y hallazgos se guardan en
                    este navegador.
                  </small>
                )}
              </div>
            </>
          )}
          {modal === "welcome" && (
            <>
              <div className="welcomeart">
                <img src={pic("soos")} alt="Soos con una porción de pizza" />
                <img src={pic("wendy")} alt="Wendy con sus amigos" />
              </div>
              <div className="inner">
                <h2>¡Bienvenido a la Cabaña!</h2>
                <p>
                  Soos te guardó una porción de pizza. Wendy y los demás ya
                  están revisando el último expediente.
                </p>
                <button
                  className="gold"
                  onClick={() => {
                    open(next);
                    N("");
                  }}
                >
                  {next === "new"
                    ? "Publicar mi hallazgo"
                    : next === "thread"
                      ? "Volver al expediente"
                      : "Entrar al muro"}{" "}
                  <ArrowUpRight size={16} />
                </button>
              </div>
            </>
          )}
          {modal === "delete" && active && (
            <section className="inner">
              <h2>¿Eliminar publicación?</h2>
              <p>
                «{active.title}» y sus comentarios dejarán de aparecer en el
                muro.
              </p>
              <div className="delete-actions">
                <button autoFocus disabled={busy} onClick={close}>
                  Cancelar
                </button>
                <button disabled={busy} onClick={confirmRemoval}>
                  {busy ? "Eliminando…" : "Sí, eliminar"}
                </button>
              </div>
              {error && <p role="alert">{error}</p>}
            </section>
          )}
          {modal === "new" && (
            <div className="inner">
              <span className="eyebrow">DIARIO DE CAMPO</span>
              <h2>Publicar hallazgo</h2>
              <form onSubmit={submit}>
                <label>
                  Título
                  <input name="title" required maxLength="110" />
                </label>
                <label>
                  Categoría
                  <select name="cat">
                    {cats.slice(1).map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </label>
                <label>
                  ¿Qué descubriste?
                  <textarea name="body" required maxLength="3000" rows="5" />
                </label>
                {error && <p role="alert">{error}</p>}
                <button disabled={busy} className="gold">
                  <Send size={16} />
                  {busy ? "Publicando…" : "Publicar hallazgo"}
                </button>
              </form>
            </div>
          )}
          {modal === "thread" && active && (
            <div className="inner">
              <span className="eyebrow">{active.cat}</span>
              <h2>{active.title}</h2>
              <p className="by">Por {active.author}</p>
              <p className="fulltext">{active.body}</p>
              {user && user.uid === active.uid && (
                <button
                  className="delete-post"
                  onClick={() => requestRemoval(active)}
                >
                  Eliminar publicación
                </button>
              )}
              <hr />
              <h3>Comentarios ({comments.length})</h3>
              {comments.length === 0 && (
                <p>Sé el primero en comentar este expediente.</p>
              )}
              {[...comments]
                .sort((a, b) => a.ts - b.ts)
                .map((c) => (
                  <div className="comment" key={c.id}>
                    <b>@{c.author}</b>
                    <p>{c.body}</p>
                    {pulse === c.id && (
                      <div className="eyealert" role="status">
                        <Eye /> Bill ha visto tu comentario
                      </div>
                    )}
                  </div>
                ))}
              {user ? (
                <form onSubmit={submit}>
                  <label>
                    Tu comentario
                    <textarea
                      value={draft}
                      onChange={(e) => D(e.target.value)}
                      required
                      maxLength="700"
                    />
                  </label>
                  <button className="gold" disabled={busy}>
                    <Send size={16} /> Comentar
                  </button>
                </form>
              ) : (
                <button className="gold" onClick={() => gated("thread")}>
                  <LogIn size={16} /> Inicia sesión para comentar
                </button>
              )}
              {error && <p role="alert">{error}</p>}
            </div>
          )}
        </Modal>
      )}
    </>
  );
}
createRoot(document.querySelector("#root")).render(<App />);
