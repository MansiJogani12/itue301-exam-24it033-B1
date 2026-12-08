
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function NavBar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <nav className="navbar">
      <Link to="/book"><strong>MediSlot</strong></Link>
      {user && (
        <div>
          <Link to="/book">Book</Link>{" "}
          <Link to="/my-appointments">My Appointments</Link>{" "}
          {user.role === "doctor" && <Link to="/doctor">Doctor Panel</Link>}{" "}
          <button onClick={() => { logout(); navigate("/"); }}>
            Logout
          </button>
        </div>
      )}
    </nav>
  );
}
