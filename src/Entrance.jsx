import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ArrowRight,
  DoorOpen,
  MapPin,
  NotebookPen,
  Eye,
  TreePine,
} from "lucide-react";
import "./entrance.css";
const dialogos = [
  [
    "Dipper",
    "Anoche, a las 3:17, tres personas vieron una luz sobre el bosque. Ninguna estaba en el mismo lugar.",
  ],
  [
    "Mabel",
    "Y estos dos relojes se pararon a las 3:17. Yo vine a investigar el chisme de un cantante y ahora hasta mi reloj es sospechoso.",
  ],
  [
    "Dipper",
    "Espera… ¿tú también viste algo raro? Ponlo en el muro. A lo mejor tienes la pieza que nos falta.",
  ],
  ["Mabel", "Dipper… dime que tú dibujaste ese ojo."],
];
const sessionKey = "archivo-pines-intro-v1";
export function initialScene() {
  try {
    return sessionStorage.getItem(sessionKey) === "1" ||
      location.hash === "#muro"
      ? "wall"
      : "outside";
  } catch {
    return "outside";
  }
}
export function rememberEntry() {
  try {
    sessionStorage.setItem(sessionKey, "1");
  } catch {}
}
export const reduceMotion = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;
const asset = (name) => "/assets/" + name + ".webp";
export default function Entrance({ finish, brand }) {
  const [scene, setScene] = useState("outside"),
    [line, setLine] = useState(0);
  const next = useRef(null),
    photo = useRef(null);
  const outside = scene !== "inside";
  useEffect(() => {
    if (scene !== "opening") return;
    const timer = setTimeout(
      () => setScene("inside"),
      reduceMotion() ? 10 : 960,
    );
    return () => clearTimeout(timer);
  }, [scene]);
  useLayoutEffect(() => {
    if (scene === "inside") next.current?.focus({ preventScroll: true });
  }, [scene, line]);
  const enter = () => {
    if (scene === "outside") setScene("opening");
  };
  return (
    <div className="entry">
      <header>
        <div className="bar">
          {brand}
          <button className="shortcut" onClick={() => finish()}>
            Saltar al muro <ArrowRight size={16} />
          </button>
        </div>
      </header>
      <main className="entry-main">
        <div className="entry-heading">
          <div className="place">
            <MapPin size={14} /> GRAVITY FALLS, OREGÓN
          </div>
          <h1>{outside ? "La Cabaña del Misterio" : "Dentro de la Cabaña"}</h1>
          <p>
            {outside
              ? "Entra y descubre el muro de teorías, coincidencias y misterios de Gravity Falls."
              : "Dipper y Mabel han encontrado una conexión entre dos pistas."}
          </p>
        </div>
        <div className="scene-frame">
          {outside ? (
            <div
              className={"panorama " + (scene === "opening" ? "opening" : "")}
            >
              <img
                className="pan-bg"
                src={asset("shack")}
                alt="La Cabaña del Misterio, su letrero y el porche entre los pinos"
              />
              <div className="door-space">
                <button
                  aria-label="Entrar a la Cabaña"
                  className="shack-door"
                  onClick={enter}
                  aria-disabled={scene === "opening"}
                >
                  <span className="leaf">
                    <i />
                  </span>
                  <span className="entrar">
                    <DoorOpen size={17} /> Entrar a la Cabaña{" "}
                    <ArrowRight size={15} />
                  </span>
                </button>
              </div>
              <div className="lightwash" />
            </div>
          ) : (
            <div className={"panorama inside l" + line}>
              <img
                className="pan-bg"
                src={asset("shop")}
                alt="El mostrador y los estantes de madera en el interior de la Cabaña"
              />
              <div className="pinboard">
                <div className="redstring" />
                <div className="scrap">3:17</div>
                <button
                  ref={photo}
                  aria-label="Examinar el muro"
                  className="pinned"
                  disabled={line !== 3}
                  onClick={() => finish(photo.current)}
                >
                  <img src={asset("ovni")} alt="La luz sobre el bosque" />
                  {line === 3 && <span>Examinar el muro →</span>}
                </button>
                {line === 3 && (
                  <span className="yellow-eye">
                    <Eye />
                  </span>
                )}
              </div>
              <div className="actor dip">
                <img src={asset("dipper")} alt="Dipper con su gorra del pino" />
                <div className="journal" aria-label="Diario 3 abierto">
                  <i>3</i>
                  <b>✧</b>
                </div>
              </div>
              <div className="actor mab">
                <img src={asset("mabel")} alt="Mabel con su suéter rosa" />
                <span className="wool" />
                {line === 1 && <span className="clippings">3:17</span>}
              </div>
              <div className="counter" />
            </div>
          )}
          <div className="scene-caption">
            {outside ? (
              <>
                <div className="caption-symbol">
                  <NotebookPen />
                </div>
                <div>
                  <small>DIARIO DE CAMPO · EXP. 0317</small>
                  <h2>Una luz sobre el bosque</h2>
                  <p>Tres testigos. Dos relojes detenidos. Una misma hora.</p>
                </div>
                <div className="stamp">
                  <TreePine size={24} />
                  <span>
                    ARCHIVO
                    <br />
                    PINES
                  </span>
                </div>
              </>
            ) : (
              <>
                <div className="speech" aria-live="polite">
                  <small>
                    {dialogos[line][0]} · {line + 1} / 4
                  </small>
                  <p>{dialogos[line][1]}</p>
                </div>
                {line < 3 ? (
                  <button
                    className="gold"
                    ref={next}
                    onClick={() => setLine((v) => Math.min(v + 1, 3))}
                  >
                    Continuar <ArrowRight size={15} />
                  </button>
                ) : (
                  <button
                    className="gold"
                    ref={next}
                    onClick={() => finish(photo.current)}
                  >
                    Examinar el muro <ArrowRight size={15} />
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
