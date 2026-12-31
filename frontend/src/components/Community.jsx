import Avatar from "./Avatar";
import { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Send, MessageSquare } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { useData, errorText, markNotification } from "../services/data";
import API from "../services/api";
import { Result, Button, Empty, Heading } from "./ui/Controls";
const timestamp = (at) => new Date(at).toLocaleString(undefined, {
  day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
});
const url = "/community/threads";

export function Contact({ property, booking }) {
  const { user } = useAuth(),
    go = useNavigate(),
    toast = useToast();
  async function start() {
    try {
      const { data } = await API.post(url, { property, booking });
      if (property) API.put("/properties/" + property + "/contact").catch(() => {});
      go("/" + user.role + "/messages/" + data.data._id);
    } catch (e) {
      toast.error(errorText(e));
    }
  }
  return user ? (
    <Button className="outline" onClick={start}>
      <MessageSquare />
      Message {user.role === "owner" ? "student" : "owner"}
    </Button>
  ) : null;
}
export function Inbox() {
  const { thread } = useParams(),
    threads = useData(url),
    { user } = useAuth();
  const [query, set] = useState("");
  const name = (t) => (user.role === "owner" ? t.student : t.owner)?.name || "Former user";
  return (
    <div className="stack">
      <h1>Messages</h1>
      <Result resource={threads}>
        {(items) => {
          const active = items.find((t) => t._id === thread);
          return items.length ? (
            <div className={"chatGrid panel" + (active ? " hasThread" : "")}>
              <div className="threadList stack">
                <input
                  type="search"
                  placeholder="Search conversations"
                  aria-label="Search conversations"
                  value={query}
                  onChange={(e) => set(e.target.value)}
                />
                {query &&
                  !items.some((t) =>
                    (name(t) + " " + t.property?.title).toLowerCase().includes(query.toLowerCase()),
                  ) && <p>No matches. Try a property or person’s name.</p>}
                {items
                  .filter((t) =>
                    (name(t) + " " + t.property?.title).toLowerCase().includes(query.toLowerCase()),
                  )
                  .map((t) => (
                    <Link
                      className="row threadRow"
                      key={t._id}
                      aria-current={thread === t._id ? "page" : undefined}
                      to={"/" + user.role + "/messages/" + t._id}
                    >
                      <Avatar person={user.role === "owner" ? t.student : t.owner} />
                      <div>
                        <div className="between">
                          <b>{name(t)}</b>
                          {t.unread > 0 && <span className="status confirmed">{t.unread} new</span>}
                        </div>
                        <p>{t.property?.title}</p>
                        {t.last && <><small>{t.last.text}</small><time dateTime={t.last.createdAt}>{timestamp(t.last.createdAt)}</time></>}
                      </div>
                    </Link>
                  ))}
              </div>
              {active ? (
                <Conversation key={thread} t={active} name={name(active)} user={user} />
              ) : (
                <Empty title={thread ? "Conversation unavailable" : "Select a conversation"} />
              )}
            </div>
          ) : (
            <Empty title="No conversations yet">
              <p>Start a conversation from a booking or a listing.</p>
            </Empty>
          );
        }}
      </Result>
    </div>
  );
}
function Conversation({ t, name, user }) {
  const { online } = useAuth();
  const path = url + "/" + t._id,
    resource = useData(path),
    toast = useToast();
  const [loadingHistory, load] = useState(false);
  const [startReached, reached] = useState(false);
  const [older, add] = useState([]),
    [busy, set] = useState(false),
    [text, change] = useState(""),
    key = useRef(null),
    log = useRef(null);
  const latest = resource.data?.at(-1)?._id;
  useEffect(() => {
    if (!latest || !log.current) return;
    log.current.scrollTop = log.current.scrollHeight;
    function read() {
      if (!document.hidden) API.put(path + "/read", { through: latest }).catch(() => {});
    }
    read();
    document.addEventListener("visibilitychange", read);
    return () => document.removeEventListener("visibilitychange", read);
  }, [latest, path]);
  async function submit(e) {
    e.preventDefault();
    if (busy || !text.trim()) return;
    set(true);
    key.current ??= crypto.randomUUID();
    try {
      await API.post(path, { text, key: key.current });
      change("");
      key.current = null;
      window.dispatchEvent(new CustomEvent("stay-update", { detail: "chat" }));
    } catch (e) {
      toast.error(errorText(e));
    } finally {
      set(false);
    }
  }
  async function more() {
    if (loadingHistory) return;
    load(true);
    try {
      const { data } = await API.get(path + "?before=" + (older[0] || resource.data[0])._id);
      add([...data.data, ...older]);
      reached(data.data.length < 40);
    } catch (e) {
      toast.error(errorText(e));
    } finally {
      load(false);
    }
  }
  return (
    <section className="conversation">
      <div className="row conversationHead">
        <Link className="icon chatBack" to={"/" + user.role + "/messages"} aria-label="All conversations"><ArrowLeft /></Link>
        <Avatar person={user.role === "owner" ? t.student : t.owner} />
        <div>
        <h2>{name}</h2>
        {t.property && (
          <Link className="link" to={"/property/" + t.property._id}>
            {t.property.title}
          </Link>
        )}
        </div>
        <small role="status">{online ? "Connected" : "Reconnecting…"}</small>
      </div>
      <Result resource={resource}>
        {(items) => (
          <div aria-label="Message history" ref={log} className="messages stack" role="log">
            {!items.length && <p>Start by asking about the room or move-in dates.</p>}
            {items.length === 40 && !startReached && (
              <button className="link" disabled={loadingHistory} onClick={more}>
                {loadingHistory ? "Loading history…" : "Earlier messages"}
              </button>
            )}
            {[...new Map([...older, ...items].map((m) => [m._id, m])).values()].map((m) => (
              <div className={m.sender === user._id ? "mine" : ""} key={m._id}>
                {m.text}
                <small>
                  {timestamp(m.createdAt)}{" "}
                  {m.sender === user._id && (m.seen ? "Read" : "Sent")}
                </small>
              </div>
            ))}
          </div>
        )}
      </Result>
      <form className="row" onSubmit={submit}>
        <input
          aria-label="Message"
          placeholder="Write a message"
          value={text}
          maxLength={2000}
          disabled={busy}
          onChange={(e) => {
            key.current = null;
            change(e.target.value);
          }}
        />
        <Button busy={busy} disabled={!text.trim()} aria-label="Send">
          <Send />
        </Button>
      </form>
    </section>
  );
}
export function Alerts({ compact }) {
  const { user } = useAuth(),
    threads = useData(compact ? url : null),
    resource = useData("/community/notifications"),
    toast = useToast();
  async function mark(id) {
    try {
      await markNotification(id);
    } catch (e) {
      toast.error(errorText(e));
    }
  }
  return (
    <Result resource={resource}>
      {({ list, unread }) => (
        <section className={compact ? "updates" : "stack"}>
          {compact && (
            <div>
              <Link className="link" to={"/" + user.role + "/messages"}>Recent messages</Link>
              <Result resource={threads}>
                {(items) => {
                  const messages = items.filter((t) => t.last).slice(0, 3);
                  return <div className="panel rows">
                    {!messages.length && <p>No messages yet</p>}
                    {messages.map((t) => (
                      <Link key={t._id} to={"/" + user.role + "/messages/" + t._id}>
                        <b>{t.property?.title || "Conversation"}</b>
                        <p>{t.last.text.slice(0, 80)}</p>
                      </Link>
                    ))}
                  </div>;
                }}
              </Result>
            </div>
          )}
          <div>
          {compact ? <Link className="link" to={"/" + user.role + "/notifications"}>Recent notifications</Link> :
          <Heading title="Notifications">
            {!!unread && (
              <button className="link" onClick={() => mark("all")}>
                Mark all as read
              </button>
            )}
          </Heading>}
          <div className="panel rows notifications">
            {!list.length && <p>No notifications yet</p>}
            {list.slice(0, compact ? 3 : undefined).map((n) => (
              <div className={"between wrap noticeRow" + (n.read ? "" : " unread")} key={n.id}>
                <Link to={"/" + user.role + n.path} onClick={() => !n.read && mark(n.id)}>
                  <b>{n.text}</b>
                  <p>
                    {n.category} · {timestamp(n.at)}
                  </p>
                </Link>
                {!n.read && (
                  <button className="link" onClick={() => mark(n.id)}>
                    Mark read
                  </button>
                )}
              </div>
            ))}
          </div>
          </div>
        </section>
      )}
    </Result>
  );
}
