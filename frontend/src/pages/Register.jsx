import { createElement } from "react";
import { Link, useParams, useLocation } from "react-router-dom";
import { GraduationCap, Building2, ChevronRight } from "lucide-react";
import Login, { AuthLayout } from "./Login";
export default function Register() {
  const { role } = useParams(),
    { state } = useLocation();
  return ["owner", "student"].includes(role) ? (
    <Login role={role} />
  ) : (
    <AuthLayout>
      <h1>Join StayBuddy</h1>
      <p>How will you use StayBuddy?</p>
      {[
        [GraduationCap, "student", "Student or renter", "Find and book a place to stay"],
        [Building2, "owner", "Property owner", "List properties and manage requests"],
      ].map(([Icon, key, title, text]) => (
        <Link key={key} className="panel pad between choice" state={state} to={"/signup/" + key}>
          {createElement(Icon)}
          <div>
            <h3>{title}</h3>
            <p>{text}</p>
          </div>
          <ChevronRight />
        </Link>
      ))}
      <Link className="link" state={state} to="/login">
        Already registered? Log in
      </Link>
    </AuthLayout>
  );
}
