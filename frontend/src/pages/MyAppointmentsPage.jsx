
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AppointmentCard from "../components/AppointmentCard";

const API = import.meta.env.VITE_API_URL;

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [status, setStatus] = useState("all");
  const [visit, setVisit] = useState("all");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadAppointments = async () => {
    try {
      const response = await fetch(`${API}/appointments/my`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.status === 401) {
        logout();
        navigate("/");
        return;
      }

      const data = await response.json();

      if (!response.ok) throw new Error(data.message);

      setAppointments(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAppointments();
  }, []);

  const cancelAppointment = async (appointmentNo) => {
    const item = appointments.find(
      (a) => a.appointmentNo === appointmentNo
    );

    if (!item) return;

    try {
      const response = await fetch(
        `${API}/appointments/${item._id}/cancel`,
        {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      const data = await response.json();

      if (!response.ok) throw new Error(data.message);

      setAppointments((old) =>
        old.map((a) => a._id === item._id ? data.appointment : a)
      );
    } catch (err) {
      setError(err.message);
    }
  };

  const filtered = appointments.filter((a) =>
    (status === "all" || a.status === status) &&
    (visit === "all" || a.visitType === visit)
  );

  if (loading) return <p>Loading appointments...</p>;

  return (
    <div className="container">
      <h1>My Appointments</h1>

      <label>Status Filter</label>
      <select value={status} onChange={(e) => setStatus(e.target.value)}>
        <option value="all">All Statuses</option>
        <option value="booked">Booked</option>
        <option value="checked-in">Checked In</option>
        <option value="in-consultation">In Consultation</option>
        <option value="completed">Completed</option>
        <option value="cancelled">Cancelled</option>
      </select>

      <label>Visit Type Filter</label>
      <select value={visit} onChange={(e) => setVisit(e.target.value)}>
        <option value="all">All Types</option>
        <option value="in-person">In Person</option>
        <option value="video">Video</option>
      </select>

      {error && <p className="error">{error}</p>}

      <div className="appointments">
        {filtered.map((a) => (
          <AppointmentCard
            key={a._id}
            appointment={a}
            onCancel={cancelAppointment}
          />
        ))}
        {filtered.length === 0 && <p>No appointments found.</p>}
      </div>
    </div>
  );
}
