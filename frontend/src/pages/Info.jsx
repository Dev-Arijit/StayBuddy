import API from "../services/api";
import { Field, Button } from "../components/ui/Controls";
import { errorText } from "../services/data";
import { createElement, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight as Arrow, Search, CalendarCheck, KeyRound, Mail, Plus } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { ownerLink } from "../services/data";
const faq = [
  [
    "How do I request a room?",
    "Choose an available property and select Request to book. Sign in as a student, enter your dates and review the request. Check My bookings for the owner’s decision.",
  ],
  [
    "Can I contact the owner first?",
    "Yes. Sign in as a student and select Message owner on the listing. Ask about deposits, bills and viewing times before you commit.",
  ],
  [
    "How do I cancel a request?",
    "Open My bookings. Withdraw a pending booking directly or request cancellation of a confirmed stay. Your reservation remains active until the owner approves. If needed, contact support from your booking.",
  ],
  [
    "How do I list a property?",
    "Create an owner account and choose Add property in the dashboard. Add the location, room details, monthly rent and photos, then review and publish.",
  ],
  [
    "Can I stop receiving requests?",
    "Resolve open requests and stays first. In My properties, mark the property unavailable. It will disappear from search until you reopen it.",
  ],
];
export function Faq() {
  return (
    <section>
      <h2>Frequently asked questions</h2>
      {faq.map(([q, a]) => (
        <details className="faq" key={q}>
          <summary className="between">
            {q}
            <Plus />
          </summary>
          <p>{a}</p>
        </details>
      ))}
    </section>
  );
}
export function How() {
  return (
    <section>
      <h2>How StayBuddy works</h2>
      <div className="guideSteps">
        {[
          [
            Search,
            "Find a stay",
            "Search by area, then compare monthly rent, photos and amenities.",
          ],
          [
            CalendarCheck,
            "Request your dates",
            "Send the owner your move-in and move-out dates with a short message.",
          ],
          [
            KeyRound,
            "Plan your move",
            "Check My bookings for owner approval. Once confirmed, arrange your arrival with the owner.",
          ],
        ].map(([Icon, title, body]) => (
          <div className="stack" key={title}>
            {createElement(Icon, { className: "blue" })}
            <h3>{title}</h3>
            <p>{body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
export function Benefits() {
  const { user } = useAuth();
  return (
    <section className="split audiences">
      <div className="stack">
        <h2>For students</h2>
        <p>
          Keep your shortlist in one place. Save rooms, revisit listings and check each booking as
          your plans change.
        </p>
        <Link className="link" to="/listings">
          Find rooms <Arrow />
        </Link>
      </div>
      <div className="stack">
        <h2>For property owners</h2>
        <p>List your space, manage availability and respond to requests from your dashboard.</p>
        {user?.role === "student" ? (
          <p>Sign out to register a separate owner account.</p>
        ) : (
          <Link className="btn" to={ownerLink(user)}>
            List your property <Arrow />
          </Link>
        )}
      </div>
    </section>
  );
}

function ContactForm() {
  const [params] = useSearchParams();
  const ref = params.get("booking");
  const { user } = useAuth();
  const [busy, set] = useState(false),
    [error, fail] = useState(""),
    [ticket, done] = useState("");
  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    set(true);
    fail("");
    try {
      const { data } = await API.post("/community/support", Object.fromEntries(new FormData(form)));
      done(data.data.id);
    } catch (e) {
      fail(errorText(e));
    } finally {
      set(false);
    }
  }
  return ticket ? (
    <p role="status">
      Request received. Your reference is <b>{ticket}</b>.
    </p>
  ) : (
    <form onSubmit={submit} className="stack">
      <Field
        label="Your name"
        required
        name="name"
        defaultValue={user?.name}
        maxLength={100}
        autoComplete="name"
      />
      <Field
        label="Reply email"
        required
        type="email"
        name="email"
        defaultValue={user?.email}
        maxLength={254}
        autoComplete="email"
      />
      <Field label="How can we help?">
        <textarea
          defaultValue={/^[a-f0-9]{24}$/i.test(ref) ? "Booking " + ref + " — " : ""}
          name="message"
          minLength={10}
          maxLength={2000}
          required
          rows={5}
        />
      </Field>
      {error && <p role="alert">{error}</p>}
      <Button busy={busy}>Send request</Button>
    </form>
  );
}
const titles = {
  about: "About StayBuddy",
  owners: "List your property",
  contact: "Contact us",
  help: "Help & support",
  terms: "Terms & conditions",
  privacy: "Privacy policy",
  "forgot-password": "Forgot your password?",
  "reset-password": "Password recovery",
  faq: "Help with StayBuddy",
  "how-it-works": "From search to move-in",
};
export default function Info({ page }) {
  const { user } = useAuth();
  return (
    <div className="page narrow stack editorial">
      <nav className="row wrap" aria-label="Related pages">
        {["/", "/how-it-works", "/faq", "/help", "/contact"].map((path) => (
          <Link
            className="link"
            key={path}
            to={path}
            aria-current={path === "/" + page ? "page" : undefined}
          >
            {
              {
                "/": "Home",
                "/faq": "FAQ",
                "/help": "Help",
                "/contact": "Contact",
                "/how-it-works": "How it works",
              }[path]
            }
          </Link>
        ))}
      </nav>
      <div className="intro">
        <div>
          <h1>{titles[page]}</h1>
          {page === "owners" && <p>Show students your rooms, set monthly rates and review booking requests from your dashboard.</p>}
          {page === "help" && <p>Find booking answers below or <Link className="link" to="/contact">send a support request</Link>.</p>}
          {page === "how-it-works" && <p>Compare rooms, contact owners and track your booking in one place.</p>}
          {page === "about" && <p>StayBuddy connects students and renters with property owners. Compare rooms near college, ask about a stay and follow your request from the same account.</p>}
        </div>
        {["about","owners","how-it-works"].includes(page) && (
          <img alt="" src={page === "about" ? "/study.jpg" : page === "owners" ? "/campus.webp" : "/Room.webp"} />
        )}
      </div>
      {page === "how-it-works" && <How />}
      {["about", "owners", "how-it-works"].includes(page) && <Benefits />}
      {["faq", "help", "owners"].includes(page) && <Faq />}
      {page === "privacy" && (
        <article className="stack">
          <h2>Accounts and listings</h2>
          <p>
            StayBuddy stores your account and profile details, hashed password, saved properties,
            recent views, reviews, support requests, messages and booking activity. Listings,
            uploaded photos and owner names are public. Optional profile gender is checked for
            restricted rooms and is not shown to other users. Booking participants can see each
            other’s contact details.
          </p>
          <h2>Services and storage</h2>
          <p>
            Photos are hosted on Cloudinary. AI requests may send prompts, conversation history and
            listing details to Google Gemini. Avoid including sensitive information. This browser
            stores your session token and theme preference. Sign out on shared devices.
          </p>
        </article>
      )}
      {page === "terms" && (
        <article className="stack">
          <h2>Using StayBuddy</h2>
          <p>
            Provide accurate account and property information. Only list housing you are allowed to
            offer and upload photos you have permission to share. Respect other users’ privacy.
          </p>
          <h2>Booking requests</h2>
          <p>
            A request needs the owner’s approval. Check the property, rent, deposit and lease terms
            directly with the owner before making commitments. StayBuddy does not collect rent or
            process refunds.
          </p>
        </article>
      )}
      {page.endsWith("password") && (
        <>
          <p>
            Automatic reset links aren’t available. If you know your current password, change it in
            account settings. Otherwise contact support for help with access. Never email a
            password.
          </p>
          <Link className="link" to={user ? "/" + user.role + "/settings" : "/login"}>
            {user ? "Account settings" : "Back to login"}
          </Link>
        </>
      )}
      {page === "contact" ? (
        <div className="supportForm stack">
          <p>
            For account or booking questions, include the property name or request ID so support can
            identify the issue.
          </p>
          <ContactForm />
          <a className="link" href="mailto:support@staybuddy.com">
            <Mail />
            support@staybuddy.com
          </a>
          <Link className="link" to="/faq">
            Browse frequently asked questions
          </Link>
        </div>
      ) : (
        <Link className={page.endsWith("password") ? "btn" : "link"} to="/contact">
          Contact support <Arrow />
        </Link>
      )}
    </div>
  );
}
