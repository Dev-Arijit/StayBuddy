import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { Field, Button } from "../ui/Controls";
import API from "../../services/api";
import { errorText } from "../../services/data";
export default function ProfilePage() {
  const { user, updateUser } = useAuth(),
    { mode } = useParams(),
    toast = useToast(),
    navigate = useNavigate();
  const [busy, set] = useState(false);
  const path = "/" + user.role + "/profile",
    setup = mode === "setup";
  const fields = [
    ["name", "Full name"],
    ["email", "Email", "email"],
    ["phone", "Phone", "tel"],
    ...(user.role === "student" ? [["college", "College"]] : []),
  ];
  async function save(e) {
    e.preventDefault();
    set(true);
    try {
      const { data } = await API.put("/users/profile", Object.fromEntries(new FormData(e.target)));
      updateUser(data.data);
      toast.success("Profile updated");
      navigate(setup ? "/" + user.role : path);
    } catch (e) {
      toast.error(errorText(e));
    } finally {
      set(false);
    }
  }
  return (
    <div className="stack narrow">
      <h1>{setup ? "Account created" : mode ? "Edit profile" : "My profile"}</h1>
      {setup && <p>Complete your profile or continue to your dashboard.</p>}
      <div className="panel pad stack">
        <div className="row">
          <b className="avatar">{user.name[0]}</b>
          <h3>{user.name}</h3> · {user.role}
        </div>
        {mode ? (
          <form className="stack" onSubmit={save}>
            {fields.map(([k, label, type]) => (
              <Field
                key={k}
                label={label}
                name={k}
                type={type}
                pattern={k === "name" ? ".*\\S.*" : undefined}
                required={["name", "email"].includes(k)}
                maxLength={k === "phone" ? 20 : 150}
                title={k === "phone" ? "Enter a phone number including the area code" : undefined}
                defaultValue={user[k]}
              />
            ))}
            {user.role === "student" && (
              <Field label="Gender for accommodation eligibility">
                <select name="gender" defaultValue={user.gender || ""}>
                  <option value="">Prefer not to say</option>
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                  <option value="other">Another gender</option>
                </select>
              </Field>
            )}
            <Field label="Bio">
              <textarea name="bio" maxLength={500} defaultValue={user.bio} />
            </Field>
            <div className="between">
              <Link to={setup ? "/" + user.role : path}>{setup ? "Skip for now" : "Cancel"}</Link>
              <Button busy={busy}>Save changes</Button>
            </div>
          </form>
        ) : (
          <>
            {[
              ...fields,
              ...(user.role === "student" ? [["gender", "Gender"]] : []),
              ["bio", "Bio"],
            ].map(([k, label]) => (
              <div key={k}>
                <small>{label}</small>
                <p>{user[k] || "—"}</p>
              </div>
            ))}
            <Link className="btn" to={path + "/edit"}>
              Edit profile
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
