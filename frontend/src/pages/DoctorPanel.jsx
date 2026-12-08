
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

const API = import.meta.env.VITE_API_URL;

const statusColors = {
  booked: "blue",
  "checked-in": "orange",
  "in-consultation": "purple",
  completed: "green",
  cancelled: "red"
};

const formatLabel = (value = "") =>
  value
    .replace(/-/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

export default function DoctorPanel() {
  const { token } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Doctor panel loads when the lazy route is opened.
    fetch(`${API}/appointments/doctor`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Unable to load appointments");
        return data;
      })
      .then((data) => {
        if (Array.isArray(data)) setAppointments(data);
        else setMessage("Doctor panel data unavailable");
      })
      .catch((error) => setMessage(error.message || "Unable to load doctor panel"))
      .finally(() => setLoading(false));
  }, [token]);

  return (
    <div className="container">
      <h1>Doctor Panel</h1>
      {message && <p className="error">{message}</p>}
      {loading ? (
        <p>Loading appointments...</p>
      ) : message ? null : appointments.length === 0 ? (
        <p>No appointments found.</p>
      ) : (
        <div className="appointments-table-wrap">
          <table className="appointments-table">
            <thead>
              <tr>
                <th>Appointment</th>
                <th>Visit type</th>
                <th>Fee</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((appointment) => (
                <tr key={appointment._id}>
                  <td>{appointment.appointmentNo}</td>
                  <td>{formatLabel(appointment.visitType)}</td>
                  <td>₹{appointment.fee}</td>
                  <td>
                    <span
                      className={`status ${statusColors[appointment.status] || ""}`}
                    >
                      {formatLabel(appointment.status)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
