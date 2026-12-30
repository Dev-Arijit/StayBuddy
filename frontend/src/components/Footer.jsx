import { Link } from "react-router-dom";
import Brand from "./Brand";
export default function Footer() {
  return (
    <footer>
      <div className="containerX">
        <div className="foot">
          <div>
            <Brand />
            <p>Student housing near campus.</p>
          </div>
          <div>
            <b>Explore</b>
            <Link to="/listings">Find a stay</Link>
            <Link to="/owners">For owners</Link>
            <Link to="/how-it-works">How it works</Link>
          </div>
          <div>
            <b>StayBuddy</b>
            <Link to="/about">About us</Link>
            <Link to="/contact">Contact us</Link>
            <Link to="/help">Help & support</Link>
            <Link to="/faq">FAQs</Link>
          </div>
          <div>
            <b>Legal</b>
            <Link to="/privacy">Privacy policy</Link>
            <Link to="/terms">Terms & conditions</Link>
          </div>
        </div>
        <small>© {new Date().getFullYear()} StayBuddy</small>
      </div>
    </footer>
  );
}
