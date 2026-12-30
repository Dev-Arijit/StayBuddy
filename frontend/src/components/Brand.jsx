import { Link } from "react-router-dom";
export default function Brand() {
  return (
    <Link className="brand" to="/">
      <svg viewBox="0 0 36 36" aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 16 18 3l15 13M7 14v17h7V21h8v10h7V14" />
        <path d="m18 3 15 13" />
      </svg>
      Stay<span>Buddy</span>
    </Link>
  );
}
