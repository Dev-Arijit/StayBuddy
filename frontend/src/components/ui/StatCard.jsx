import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
export default function Stats({ items }) {
  return (
    <div className="metrics panel">
      {items.map(([label, value, to]) => (
        <Link key={label} className="stack" to={to}>
          <div className="between">
            {label}
            <ArrowUpRight />
          </div>
          <strong>{value}</strong>
        </Link>
      ))}
    </div>
  );
}
