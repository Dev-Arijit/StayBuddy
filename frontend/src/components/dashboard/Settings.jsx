import { useState } from "react";
import { Link } from "react-router-dom";
import Theme from "../Theme";
import { Field, Button } from "../ui/Controls";
import { useToast } from "../../context/ToastContext";
import API from "../../services/api";
import { errorText } from "../../services/data";
export default function Settings() {
  const [busy, set] = useState(false),
    toast = useToast();
  async function submit(e) {
    e.preventDefault();
    const { currentPassword, newPassword, confirm } = Object.fromEntries(new FormData(e.target));
    if (newPassword !== confirm) return toast.error("The new passwords don’t match.");
    set(true);
    try {
      const { data } = await API.put("/auth/change-password", { currentPassword, newPassword });
      localStorage.setItem("token", data.token);
      toast.success("Password changed");
      e.target.reset();
    } catch (e) {
      toast.error(errorText(e));
    } finally {
      set(false);
    }
  }
  return (
    <div className="stack narrow">
      <h1>Account settings</h1>
      <section className="panel pad stack">
        <h2>Appearance</h2>
        <Theme inline />
      </section>
      <form className="panel pad stack" onSubmit={submit}>
        <h2>Password & security</h2>
        <p>Use at least six characters. Changing your password signs out other sessions.</p>
        {[
          ["currentPassword", "Current password"],
          ["newPassword", "New password"],
          ["confirm", "Confirm new password"],
        ].map(([name, label], i) => (
          <Field
            key={name}
            type="password"
            autoComplete={i ? "new-password" : "current-password"}
            required
            minLength={i ? 6 : undefined}
            name={name}
            label={label}
          />
        ))}
        <Button busy={busy}>Update password</Button>
      </form>
      <Link to="/contact" className="link">
        Contact support about account deletion
      </Link>
    </div>
  );
}
