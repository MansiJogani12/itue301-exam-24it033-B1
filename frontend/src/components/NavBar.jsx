
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

export default function NavBar() {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();
  const homePath =
    role === "admin"
      ? "/admin"
      : role === "doctor"
        ? "/doctor"
        : role === "patient"
          ? "/book"
          : "/";

  return (
    <nav className="navbar">
      <Link to={homePath}><strong>MediSlot</strong></Link>
      {user && (
        <div>
          {role === "patient" && (
            <>
              <Link to="/book">Book</Link>
              <Link to="/my-appointments">My Appointments</Link>
            </>
          )}
          {role === "doctor" && <Link to="/doctor">Doctor Panel</Link>}
          {role === "admin" && <Link to="/admin">Admin Dashboard</Link>}
          <button onClick={() => { logout(); navigate("/"); }}>
            Logout
          </button>
        </div>
      )}
    </nav>
  );
}
