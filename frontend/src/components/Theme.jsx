import { useAuth } from "../context/AuthContext";
import Dropdown from "./ui/Dropdown";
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
  const { changeTheme, changingTheme } = useAuth();
  const mode = useSyncExternalStore(subscribe, read);
  const choices = [
    ["light", Sun],
    ["dark", Moon],
    ["system", Monitor],
  ].map(([name, Icon]) => (
    <button
      aria-pressed={name === mode}
      key={name}
      disabled={changingTheme}
      onClick={() => changeTheme(name)}
    >
      {inline && <span aria-hidden="true" className={"miniScreen " + name}>
        <i /><i /><i /><i />
      </span>}
      {createElement(Icon)}
      {name}
      {name === mode && <Check />}
    </button>
  ));
  return inline ? (
    <div className="choices themePreviews">{choices}</div>
  ) : (
    <Dropdown
      label={"Theme, " + mode}
      panel="choices"
      trigger={mode === "dark" ? <Moon /> : mode === "system" ? <Monitor /> : <Sun />}
    >
      {choices}
    </Dropdown>
  );
}
