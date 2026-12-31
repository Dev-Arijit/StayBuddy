import { createElement } from "react";
import { useId, useState } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  Eye,
  EyeOff,
  LoaderCircle,
  ChevronRight,
  ChevronLeft,
  House,
  CloudOff,
} from "lucide-react";
export function AddPropertyLink() {
  return (
    <Link className="btn addProperty" to="/owner/properties/add">
      <Plus aria-hidden="true" /> Add Property
    </Link>
  );
}

export function Button({ variant = "primary", busy, disabled, children, className = "", ...props }) {
  const style = { primary: "", secondary: "outline", destructive: "remove" }[variant];
  return (
    <button className={["btn", style, className].filter(Boolean).join(" ")}
      aria-busy={busy} disabled={busy || disabled} {...props}>
      {busy && <LoaderCircle className="spin" />}
      {children}
    </button>
  );
}
export function IconButton({ label, children, busy, disabled, className = "", ...props }) {
  return (
    <button type="button" className={"icon " + className} aria-label={label} title={label}
      aria-busy={busy} disabled={busy || disabled} {...props}>
      {busy ? <LoaderCircle className="spin" /> : children}
    </button>
  );
}

export function Select({ label, options = [], children, ...props }) {
  return (
    <Field label={label}>
      <select {...props}>
        {children}
        {options.map(([key, text]) => <option key={key} value={key}>{text}</option>)}
      </select>
    </Field>
  );
}

export function Choice({ type = "checkbox", children, className = "row check", ...props }) {
  return (
    <label className={className}>
      <input type={type} {...props} />
      {children}
    </label>
  );
}

export function Field({ label, type, children, error, ...props }) {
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
        <input id={id} aria-invalid={error ? true : undefined} aria-describedby={error ? id + "-error" : undefined} type={visible ? "text" : type} {...props} />
        {type === "password" && (
          <IconButton
            label={visible ? "Hide password" : "Show password"}
            onClick={() => set(!visible)}
          >
            {visible ? <EyeOff /> : <Eye />}
          </IconButton>
        )}
      </span>
      {error && <small id={id + "-error"} role="alert">{error}</small>}
    </div>
  );
}
export function Status({ value }) {
  return (
    <span className={"status " + value.toLowerCase().replaceAll(" ", "-")}>
      {value === "pending" ? "Pending approval" : value}
    </span>
  );
}
export function Empty({ title, children, icon: Icon = House, role = "status" }) {
  return (
    <div className="panel empty" role={role}>
      {createElement(Icon, { size: 34 })}
      <h3>{title}</h3>
      {children}
    </div>
  );
}
export function Skeleton({ label = "Loading" }) {
  return <div className="skeleton" role="status" aria-label={label} aria-busy="true" />;
}

export function Result({ resource, children, recovery }) {
  if (resource.error)
    return (
      <Empty role="alert" icon={CloudOff} title={resource.error}>
        <Button onClick={resource.retry}>Try again</Button>
        {recovery}
      </Empty>
    );
  if (resource.data === undefined)
    return <Skeleton />;
  return children(resource.data);
}
export function Tabs({ values, value, onChange, label = "Filter results", busy }) {
  return (
    <div className="tabs" role="group" aria-label={label} aria-busy={busy}>
      {values.map(([k, name]) => (
        <button type="button" disabled={busy} key={k} aria-pressed={value === k} onClick={() => onChange(k)}>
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
          variant="secondary"
          disabled={page === 1}
          onClick={() => onChange(page - 1)}
          aria-label="Previous page"
        >
          <ChevronLeft />
        </Button>
        {page} / {count}
        <Button
          variant="secondary"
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
export function SectionHeading({ title, children }) {
  return <Heading title={title} level="h2">{children}</Heading>;
}
export function Heading({ title, sub, children, level = "h1" }) {
  return (
    <div className="between wrap">
      <div>
        {createElement(level, null, title)}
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
