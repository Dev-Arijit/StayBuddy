import { createElement } from "react";
import { useSyncExternalStore } from "react";
import { Sun, Moon, Monitor, Check } from "lucide-react";
const read = () => localStorage.getItem("stay-theme") || "system";
const event = "stay-theme-change";
function subscribe(update) {
  const refresh = () => {
    document.documentElement.dataset.theme = read();
    update();
  };
  window.addEventListener("storage", refresh);
  window.addEventListener(event, refresh);
  return () => {
    window.removeEventListener("storage", refresh);
    window.removeEventListener(event, refresh);
  };
}
export default function Theme({ inline }) {
  const mode = useSyncExternalStore(subscribe, read);
  const choices = [
    ["light", Sun],
    ["dark", Moon],
    ["system", Monitor],
  ].map(([name, Icon]) => (
    <button
      aria-pressed={name === mode}
      key={name}
      onClick={() => {
        localStorage.setItem("stay-theme", name);
        window.dispatchEvent(new Event(event));
      }}
    >
      {createElement(Icon)}
      {name}
      {name === mode && <Check />}
    </button>
  ));
  return inline ? (
    <div className="choices row wrap">{choices}</div>
  ) : (
    <details className="drop">
      <summary className="icon" aria-label={"Theme, " + mode}>
        {mode === "dark" ? <Sun /> : <Moon />}
      </summary>
      <div className="choices pop">{choices}</div>
    </details>
  );
}
