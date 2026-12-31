import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Sparkles, Send, RotateCcw, MessageCircle } from "lucide-react";
import Modal from "./ui/Modal";
import { Button } from "./ui/Controls";
import { Price, Preference } from "./RoomAvailability";
import { useData } from "../services/data";
import API from "../services/api";
export default function AIChatbot({ open, show }) {
  const [messages, set] = useState([]),
    [busy, loading] = useState(false);
  const log = useRef(null);
  const live = useData(
    open && messages.some((m) => m.properties?.length) ? "/properties?available=true" : null,
  );
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [messages, open, busy]);
  async function send(message) {
    if (!message || busy) return;
    loading(true);
    const next = [...messages, { role: "user", content: message }];
    set(next);
    try {
      const { data } = await API.post("/ai/chat", {
        message,
        history: next.map(({ role, content }) => ({ role, content })),
      });
      set([
        ...next,
        { role: "assistant", content: data.data.reply, properties: data.data.properties },
      ]);
    } catch {
      set([
        ...next,
        {
          role: "assistant",
          content: "The assistant is unavailable. Try again or browse properties using search.",
        },
      ]);
    } finally {
      loading(false);
    }
  }
  return (
    <>
      <button className="chat icon" aria-label="Open StayBuddy AI" onClick={() => show(true)}>
        <MessageCircle />
      </button>
      {open && (
        <Modal title="StayBuddy AI" onClose={() => show(false)}>
          <div className="stack log" role="log" ref={log}>
            <p>What kind of room are you looking for? Avoid sharing personal information.</p>
            {!messages.length &&
              ["Rooms under ₹5,000", "Rooms with WiFi and AC", "Show all available rooms"].map(
                (s) => (
                  <button className="link" key={s} onClick={() => send(s)}>
                    <Sparkles />
                    {s}
                  </button>
                ),
              )}
            {messages.map((m, i) => (
              <div key={i} className={m.role}>
                <p className="prose">{m.content.replaceAll("**", "")}</p>
                {m.properties
                  ?.map((item) => live.data?.find((p) => p._id === item._id))
                  .filter(Boolean)
                  .map((p) => (
                    <Link
                      className="link"
                      key={p._id}
                      to={"/property/" + p._id}
                      onClick={() => show(false)}
                    >
                      {p.title}
                      <Preference value={p.offer.room.preference} />
                      <Price mode={p.offer.mode} amount={p.offer.price} />
                    </Link>
                  ))}
              </div>
            ))}
          </div>
          <form
            className="row"
            onSubmit={(e) => {
              e.preventDefault();
              send(e.target.message.value.trim());
              e.target.reset();
            }}
          >
            <button
              className="icon"
              disabled={busy}
              type="button"
              aria-label="Reset conversation"
              onClick={() => set([])}
            >
              <RotateCcw />
            </button>
            <input
              name="message"
              aria-label="Ask StayBuddy"
              placeholder="Ask about rooms…"
              required
              disabled={busy}
            />
            <Button busy={busy} aria-label="Send">
              <Send />
            </Button>
          </form>
        </Modal>
      )}
    </>
  );
}
