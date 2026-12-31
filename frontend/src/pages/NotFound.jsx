import { Link } from "react-router-dom";
export default function NotFound() {
  return (
    <div className="empty page lost">
      <strong className="big">404</strong>
      <h1>Page not found</h1>
      <p>The link may be outdated. Search for another stay or return home.</p>
      <Link className="link" to="/listings">Explore properties</Link>
      <Link className="btn" to="/">
        Back to home
      </Link>
    </div>
  );
}
