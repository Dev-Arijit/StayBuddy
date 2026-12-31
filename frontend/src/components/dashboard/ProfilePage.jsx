import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Camera, GraduationCap, MapPin, Pencil, UserRound, Building2, Trash2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { Crumbs, Heading, Button } from "../ui/Controls";
import Modal from "../ui/Modal";
import API from "../../services/api";
import { errorText } from "../../services/data";
import Avatar from "../Avatar";
import { Campus, Clipboard } from "./AccountArt";
import "./Account.css";

const genders = { female: "Female", male: "Male", other: "Another gender" };
function fields(student, full) {
  return [
    ["name", "Full name"], ["email", "Email address"], ["phone", "Phone number"],
    ...(full && student ? [["gender", "Gender"]] : []),
    student ? ["college", "College / University"] : ["businessName", "Business name"],
    ["location", "Location"], ...(full ? [["bio", "Bio"]] : []),
  ];
}

function PhotoDialog({ close }) {
  const { user, updateUser } = useAuth();
  const toast = useToast();
  const [file, choose] = useState(null);
  const [progress, setProgress] = useState(null);
  const [error, fail] = useState("");
  const busy = progress !== null;
  useEffect(() => () => { if (file) URL.revokeObjectURL(file.url); }, [file]);
  function select(event) {
    const image = event.target.files[0];
    if (!image) return;
    choose(null);
    if (!["image/png","image/jpeg","image/webp"].includes(image.type) || image.size > 5 * 1024 * 1024) {
      event.target.value = "";
      return fail("Choose a JPEG, PNG or WebP file up to 5 MB.");
    }
    fail("");
    choose({ image, url: URL.createObjectURL(image) });
  }
  async function save(remove) {
    if (busy || (remove && !window.confirm("Remove your profile photo?"))) return;
    setProgress(0);
    fail("");
    try {
      const body = new FormData();
      if (!remove) body.append("avatar", file.image);
      const { data } = remove ? await API.delete("/users/avatar") :
        await API.post("/users/avatar", body, {
          onUploadProgress: ({ progress }) => setProgress(Math.round((progress || 0) * 100)),
        });
      updateUser(data.data);
      close();
      toast.success(remove ? "Profile photo removed" : "Profile photo updated");
    } catch (err) {
      fail(errorText(err));
      setProgress(null);
    }
  }
  return <Modal title="Profile photo" onClose={() => !busy && close()}>
    <div className="photoPreview">
      {file ? <img src={file.url} alt="New profile preview" onError={() => {
        choose(null); fail("The selected image could not be opened.");
      }} /> : <Avatar person={user} />}
    </div>
    <label className="field">Choose a photo
      <input type="file" accept="image/png,image/jpeg,image/webp" disabled={busy} onChange={select}
        onClick={event => { if (!file) event.currentTarget.value = ""; }} />
      <small>JPEG, PNG or WebP · Up to 5 MB · Cropped to a square</small>
    </label>
    {busy && <div className="row" role="status"><progress max="100" value={progress} />Saving photo…</div>}
    {error && <p role="alert">{error}</p>}
    <div className="between wrap">
      {user.avatar && <button className="link danger" disabled={busy} onClick={() => save(true)}><Trash2 />Remove</button>}
      <button className="link" disabled={busy} onClick={close}>Cancel</button>
      <Button disabled={!file} busy={busy} onClick={() => save(false)}>Save photo</Button>
    </div>
  </Modal>;
}

export function ProfileForm({ general = false, setup = false }) {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate(), toast = useToast();
  const [changes, setChanges] = useState({});
  const [error, fail] = useState("");
  const [busy, setBusy] = useState(false);
  const path = "/" + user.role + "/profile";
  const dirty = Object.keys(changes).length > 0;
  useEffect(() => {
    if (!dirty) return;
    function warn(event) {
      event.preventDefault();
      event.returnValue = "";
    }
    function leave(event) {
      const link = event.target.closest("a[href]");
      if (link && !link.hash && !window.confirm("Discard unsaved profile changes?")) {
        event.preventDefault();
        event.stopPropagation();
      }
    }
    window.addEventListener("beforeunload", warn);
    document.addEventListener("click", leave, true);
    return () => {
      window.removeEventListener("beforeunload", warn);
      document.removeEventListener("click", leave, true);
    };
  }, [dirty]);
  function change({ target: { name, value } }) {
    fail("");
    const next = { ...changes, [name]: value };
    if (value === (user[name] || "")) delete next[name];
    setChanges(next);
  }
  async function save(e) {
    e.preventDefault();
    if (busy || !dirty) return;
    if (changes.name !== undefined && !changes.name.trim()) return fail("Enter your full name.");
    if (changes.phone && (!/^[+0-9 ()-]+$/.test(changes.phone) || changes.phone.replace(/\D/g, "").length < 7))
      return fail("Include at least seven digits in your phone number.");
    setBusy(true);
    try {
      const { data } = await API.put("/users/profile", changes);
      updateUser(Object.fromEntries(Object.keys(changes).map(key => [key, data.data[key]])));
      setChanges({});
      toast.success("Profile updated");
      if (!general) navigate(setup ? "/" + user.role : path);
    } catch (err) {
      fail(errorText(err));
      toast.error("Profile could not be saved");
    } finally { setBusy(false); }
  }
  return <form className={general ? "accountForm" : "accountForm editAccount"} onSubmit={save}>
    <div className="stack">
      {fields(user.role === "student", !general).map(([key, label]) => {
        const props = { name: key, autoComplete: ({ name: "name", phone: "tel", email: "email", businessName: "organization" })[key], value: changes[key] ?? user[key] ?? "", onChange: change, disabled: busy };
        return <label key={key} className={key}><span>{label}{key === "email" && <small> (read-only)</small>}</span>
          {key === "gender" ? <select {...props}>
            <option value="">Prefer not to say</option>
            {Object.entries(genders).map(([value, text]) => <option key={value} value={value}>{text}</option>)}
          </select> : key === "bio" ? <textarea {...props} rows={3} maxLength={500} /> :
            <input {...props} type={key === "phone" ? "tel" : "text"} readOnly={key === "email"}
              maxLength={key === "phone" ? 20 : 150} required={key === "name"} />}
        </label>;
      })}
      {error && <p role="alert">{error}</p>}
      <div className="between wrap">
        {general && dirty && <button type="button" className="link phoneCancel" disabled={busy} onClick={() => {
          setChanges({});
          fail("");
        }}>Cancel</button>}
        <Link className="link" to={setup ? "/" + user.role : path}>{general ? "View My Profile" : setup ? "Skip for now" : "Cancel"}</Link>
        <Button busy={busy} disabled={!dirty}>Save Changes</Button>
      </div>
    </div>
    {general && <Clipboard />}
  </form>;
}

export default function ProfilePage() {
  const { user } = useAuth(), { mode } = useParams();
  const [open, show] = useState(false);
  const student = user.role === "student", edit = ["edit","setup"].includes(mode);
  const institution = student ? user.college : user.businessName;
  const Institution = student ? GraduationCap : Building2;
  return <div className="accountPage stack">
    <div className="accountIntro">
      <Crumbs to="/" label="Home">My Profile</Crumbs>
      <Heading title={edit ? mode === "setup" ? "Complete Your Profile" : "Edit Profile" : "My Profile"}
        sub={"Manage your personal information and " + (student ? "student" : "property owner") + " details."} />
      <Campus />
    </div>
    <section className="panel accountCard profileSummary">
      <div className="portrait"><Avatar person={user} />
        <button className="icon" aria-label="Update profile photo" onClick={() => show(true)}><Camera /></button>
      </div>
      <div className="profileIdentity">
        <div className="row wrap"><h2>{user.name}</h2><span className="status">{student ? "Student" : "Property Owner"}</span></div>
        {institution && <div className="row"><Institution />{institution}</div>}
        {user.location && <div className="row"><MapPin />{user.location}</div>}
        {!institution && !user.location && <p>{user.email}</p>}
      </div>
      {!edit && <Link className="btn outline" to={"/" + user.role + "/profile/edit"}><Pencil />Edit Profile</Link>}
      {open && <PhotoDialog close={() => show(false)} />}
    </section>
    <section className="panel accountCard stack">
      <h2 className="row"><UserRound />Personal Information</h2>
      {edit ? <ProfileForm setup={mode === "setup"} /> :
        <dl className="personalInfo">
          {fields(student, true).map(([key, label]) => {
            const value = key === "gender" ? genders[user.gender] : user[key];
            return <div key={key} className={key}><dt>{label}</dt>
              <dd>{value || <small>Not added</small>}</dd></div>;
          })}
        </dl>}
    </section>
  </div>;
}
