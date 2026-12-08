
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

const API = import.meta.env.VITE_API_URL;

export default function DoctorPanel() {
  const { token } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    // Doctor panel loads when the lazy route is opened.
    fetch(`${API}/appointments/doctor`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setAppointments(data);
        else setMessage(data.message || "Doctor panel data unavailable");
      })
      .catch(() => setMessage("Unable to load doctor panel"));
  }, [token]);

  return (
    <div className="container">
      <h1>Doctor Panel</h1>
      <p>{message}</p>
      {appointments.map((a) => (
        <div className="appointment-card" key={a._id}>
          <p>{a.appointmentNo}</p>
          <p>{a.status}</p>
        </div>
      ))}
      <p>Doctor panel is loaded lazily.</p>
    </div>
  );
}
