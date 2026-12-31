import { useState } from "react";
import { Link, useLocation, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../services/api";
import { errorText } from "../services/data";
import { Button, Field } from "../components/ui/Controls";
export function AuthLayout({ children }) {
  return (
    <div className="auth">
      <div className="authImage" aria-hidden="true"><strong>A place to stay.<br />A place to belong.</strong></div>
      <section className="stack">{children}</section>
    </div>
  );
}
export default function Login({ role }) {
  const { login, user } = useAuth(),
    { state } = useLocation();
  const [busy, set] = useState(false),
    [error, fail] = useState("");
  const destination =
    state?.from || (role && busy ? "/" + role + "/profile/setup" : "/" + user?.role);
  if (user) return <Navigate to={destination} replace />;
  async function submit(e) {
    e.preventDefault();
    const { name, email, password, confirm, phone, college } = Object.fromEntries(
      new FormData(e.target),
    );
    if (role && password !== confirm) return fail("The passwords don’t match.");
    set(true);
    try {
      const { data } = await API.post(role ? "/auth/register" : "/auth/login", {
        name: name?.trim(),
        email: email.trim(),
        password,
        phone,
        college,
        role,
      });
      login(data.data.user, data.data.token);
    } catch (e) {
      fail(errorText(e));
      set(false);
    }
  }
  return (
    <AuthLayout>
      <h1>{role ? "Create " + role + " account" : "Welcome back"}</h1>
      <p>
        {role ? "Already registered? " : "New to StayBuddy? "}
        <Link className="link" to={role ? "/login" : "/signup"} state={state}>
          {role ? "Log in" : "Sign up"}
        </Link>
      </p>
      <form className="stack" onSubmit={submit} onChange={() => fail("")}>
        {role && (
          <Field label="Full name" name="name" pattern=".*\S.*" required autoComplete="name" />
        )}
        <Field label="Email address" type="email" name="email" required autoComplete="email" />
        {role && (
          <div className={role === "student" ? "split" : ""}>
            <Field label="Phone (optional)" name="phone" type="tel" autoComplete="tel" />
            {role === "student" && <Field label="College (optional)" name="college" />}
          </div>
        )}
        <Field
          label="Password"
          name="password"
          type="password"
          minLength={role ? 6 : undefined}
          placeholder={role ? "At least 6 characters" : ""}
          required
          autoComplete={role ? "new-password" : "current-password"}
        />
        {role ? (
          <Field
            label="Confirm password"
            name="confirm"
            type="password"
            required
            autoComplete="new-password"
          />
        ) : (
          <Link className="link" to="/forgot-password">
            Forgot password?
          </Link>
        )}
        {error && <p role="alert">{error}</p>}
        <Button busy={busy}>{role ? "Create account" : "Log in"}</Button>
        {role && (
          <Link className="link" to="/signup" state={state}>
            Change role
          </Link>
        )}
      </form>
    </AuthLayout>
  );
}
