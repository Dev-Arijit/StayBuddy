import { Link } from "react-router-dom";
export default function NotFound() {
  return (
    <div className="empty page">
      <strong className="big">404</strong>
      <h1>Page not found</h1>
      <p>This link may be outdated.</p>
      <Link className="btn" to="/">
        Back to home
      </Link>
    </div>
  );
}
