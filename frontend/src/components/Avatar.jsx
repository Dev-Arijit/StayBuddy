import { useState } from "react";
import API from "../services/api";

export default function Avatar({ person }) {
  const [failed, setFailed] = useState("");
  const src = person?.avatar || "";
  const initials = (person?.name || "?").trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("");
  return <span className="avatar" aria-hidden="true">
    {src && src !== failed
      ? <img src={src.startsWith("/users/avatars/") ? API.defaults.baseURL + src : src}
          alt="" onError={() => setFailed(src)} />
      : initials}
  </span>;
}
