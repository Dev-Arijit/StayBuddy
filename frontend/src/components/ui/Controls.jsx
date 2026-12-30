import { createElement } from "react";
import { useId, useState } from "react";
import { Link } from "react-router-dom";
import {
  Eye,
  EyeOff,
  LoaderCircle,
  ChevronRight,
  ChevronLeft,
  House,
  CloudOff,
} from "lucide-react";
export function Button({ busy, disabled, children, className = "", ...props }) {
  return (
    <button className={"btn " + className} disabled={busy || disabled} {...props}>
      {busy && <LoaderCircle className="spin" />}
      {children}
    </button>
  );
}
export function Field({ label, type, children, ...props }) {
  const [visible, set] = useState(false),
    id = useId();
  if (children)
    return (
      <label className="field">
        {label}
        {children}
      </label>
    );
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <span className="control">
        <input id={id} type={visible ? "text" : type} {...props} />
        {type === "password" && (
          <button
            type="button"
            aria-label={visible ? "Hide password" : "Show password"}
            className="icon"
            onClick={() => set(!visible)}
          >
            {visible ? <EyeOff /> : <Eye />}
          </button>
        )}
      </span>
    </div>
  );
}
export function Status({ value }) {
  return (
    <span className={"status " + value.toLowerCase().replaceAll(" ", "-")}>
      {value === "pending" ? "Booking requested" : value}
    </span>
  );
}
export function Empty({ title, children, icon: Icon = House }) {
  return (
    <div className="panel empty">
      {createElement(Icon, { size: 34 })}
      <h3>{title}</h3>
      {children}
    </div>
  );
}
export function Result({ resource, children, recovery }) {
  if (resource.error)
    return (
      <Empty icon={CloudOff} title={resource.error}>
        <Button onClick={resource.retry}>Try again</Button>
        {recovery}
      </Empty>
    );
  if (resource.data === undefined)
    return <div className="skeleton" role="status" aria-label="Loading" />;
  return children(resource.data);
}
export function Tabs({ values, value, onChange }) {
  return (
    <div className="tabs">
      {values.map(([k, name]) => (
        <button key={k} aria-pressed={value === k} onClick={() => onChange(k)}>
          {name}
        </button>
      ))}
    </div>
  );
}
export function Crumbs({ to, label, children, state }) {
  return (
    <nav className="row crumbs">
      <Link to={to} state={state}>
        {label}
      </Link>
      <ChevronRight />
      {children}
    </nav>
  );
}
export function Pagination({ page, count, onChange }) {
  return (
    count > 1 && (
      <nav className="row pagination" aria-label="Pages">
        <Button
          className="outline"
          disabled={page === 1}
          onClick={() => onChange(page - 1)}
          aria-label="Previous page"
        >
          <ChevronLeft />
        </Button>
        {page} / {count}
        <Button
          className="outline"
          disabled={page >= count}
          onClick={() => onChange(page + 1)}
          aria-label="Next page"
        >
          <ChevronRight />
        </Button>
      </nav>
    )
  );
}
export function Heading({ title, sub, children }) {
  return (
    <div className="between wrap">
      <div>
        <h1>{title}</h1>
        {sub && <p>{sub}</p>}
      </div>
      {children}
    </div>
  );
}
export function Steps({ items, step }) {
  return (
    <ol className="steps">
      {items.map((name, i) => (
        <li
          key={name}
          className={i <= step ? "done" : ""}
          aria-current={i === step ? "step" : undefined}
        >
          <b>{i + 1}</b>
          {name}
        </li>
      ))}
    </ol>
  );
}
