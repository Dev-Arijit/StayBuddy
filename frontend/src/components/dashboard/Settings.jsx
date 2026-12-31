import { useState, createElement } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { UserRound, Settings as Gear, ShieldCheck, Bell, Palette } from "lucide-react";
import Theme from "../Theme";
import { Crumbs, Heading, Field, Button } from "../ui/Controls";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import API from "../../services/api";
import { errorText } from "../../services/data";
import { ProfileForm } from "./ProfilePage";

function Password() {
  const [error, fail] = useState("");
  const [busy, set] = useState(false), toast = useToast();
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    const form = e.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    if (fields.newPassword !== fields.confirm) return fail("The new passwords don’t match.");
    if (new TextEncoder().encode(fields.newPassword).length > 72) return fail("Choose a shorter password.");
    set(true);
    try {
      const { data } = await API.put("/auth/change-password", fields);
      localStorage.setItem("token", data.token);
      toast.success("Password changed");
      form.reset();
    } catch (err) { fail(errorText(err)); }
    finally { set(false); }
  }
  return <form className="stack passwordChange" onSubmit={submit} onChange={() => fail("")}>
    {[["currentPassword","Current password"],["newPassword","New password"],["confirm","Confirm new password"]]
      .map(([name,label], i) => <Field key={name} name={name} label={label} type="password" required
        autoComplete={i ? "new-password" : "current-password"} minLength={i ? 6 : undefined} disabled={busy} />)}
    {error && <p role="alert">{error}</p>}
    <Button busy={busy}>Update Password</Button>
  </form>;
}

function Notices() {
  const { user, updateUser } = useAuth();
  const toast = useToast();
  const [busy, set] = useState("");
  const categories = [
    ...(user.role === "owner" ? [
      ["requests","Booking requests","New requests and withdrawals for your listings."],
      ["cancellations","Cancellation requests","Changes to cancellation requests for confirmed stays."],
    ] : [
      ["confirmations","Booking confirmations","An owner accepts a booking."],
      ["rejections","Booking rejections","An owner declines a booking."],
      ["cancellations","Cancellation decisions","An owner approves or rejects your request."],
    ]),
    ["messages","New messages","Add an alert when someone sends you a message."],
  ];
  async function toggle(key, value) {
    if (busy) return;
    set(key);
    try {
      const { data } = await API.patch("/users/preferences", { [key]: value });
      updateUser({ notifications: data.data.notifications });
      toast.success("Notification preferences saved");
    } catch (err) { toast.error(errorText(err)); }
    finally { set(""); }
  }
  return <div className="noticeChoices">
    {categories.map(([key, label, detail]) => <label className="between" key={key}>
      <span>{label}<small>{busy === key ? "Saving…" : detail}</small></span>
      <input type="checkbox" role="switch" aria-label={label} disabled={!!busy}
        checked={user.notifications?.[key] !== false} onChange={e => toggle(key, e.target.checked)} />
    </label>)}
    <Link className="link" to={"/" + user.role + "/notifications"}>View All Notifications</Link>
  </div>;
}

const sections = [
  ["general", "General", Gear, "Account Information", "Update your basic account details."],
  ["security", "Security", ShieldCheck, "Password & Security", "Use at least six characters, up to 72 bytes. Changing your password signs out other sessions."],
  ["notifications", "Notifications", Bell, "In-app Notifications", "Choose future alerts. Existing alerts and unread message counts stay unchanged."],
  ["appearance", "Appearance", Palette, "Appearance", "Select a theme or follow your device settings."],
];

export default function Settings() {
  const [params] = useSearchParams();
  const [active,, icon, title, sub] = sections.find(([key]) => key === params.get("tab")) || sections[0];
  return <div className="accountPage stack">
    <div className="accountIntro">
      <Crumbs to="/" label="Home">Settings</Crumbs>
      <Heading title="Account Settings" sub="Customize your account, security and preferences." />
    </div>
    <nav className="settingsTabs" aria-label="Account settings">
      {sections.map(([key,label,Icon]) => <Link key={key} className={"btn" + (key === active ? "" : " outline")}
        to={"?tab=" + key} aria-current={active === key ? "page" : undefined}>
        {createElement(Icon)}{label}
      </Link>)}
    </nav>
    <section className="panel accountCard stack">
      <div className="row sectionLabel">{createElement(active === "general" ? UserRound : icon)}
        <div><h2>{title}</h2><p>{sub}</p></div>
      </div>
      {active === "general" && <ProfileForm general />}
      {active === "security" && <Password />}
      {active === "notifications" && <Notices />}
      {active === "appearance" && <Theme inline />}
    </section>
    {active === "security" && <Link to="/contact" className="link">Contact support about account deletion</Link>}
  </div>;
}
