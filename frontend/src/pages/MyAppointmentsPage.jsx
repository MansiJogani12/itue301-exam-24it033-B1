
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import AppointmentCard from "../components/AppointmentCard";

const API = import.meta.env.VITE_API_URL;

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [status, setStatus] = useState("all");
  const [visit, setVisit] = useState("all");
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");
  const [cancellingId, setCancellingId] = useState("");
  const [loading, setLoading] = useState(true);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let active = true;

    fetch(`${API}/appointments/my`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(async (response) => {
        if (response.status === 401) {
          logout();
          navigate("/");
          return null;
        }

        const data = await response.json();
        if (!response.ok) throw new Error(data.message);
        return data;
      })
      .then((data) => {
        if (!active || data === null) return;
        if (!Array.isArray(data)) throw new Error("Invalid appointment response");
        setAppointments(data);
      })
      .catch(() => {
        if (active) {
          setError("Unable to load your appointments. Please try again.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token, logout, navigate, retryKey]);

  const retryLoad = () => {
    setError("");
    setLoading(true);
    setRetryKey((current) => current + 1);
  };

  const cancelAppointment = async (appointmentNo) => {
    const item = appointments.find(
      (a) => a.appointmentNo === appointmentNo
    );

    if (!item || !window.confirm(`Cancel appointment ${appointmentNo}?`)) return;

    setCancellingId(item._id);
    setActionError("");
    setNotice("");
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
      setNotice(`Appointment ${appointmentNo} cancelled.`);
    } catch (err) {
      setActionError(err.message || "Unable to cancel appointment.");
    } finally {
      setCancellingId("");
    }
  };

  const filtered = appointments.filter((a) =>
    (status === "all" || a.status === status) &&
    (visit === "all" || a.visitType === visit)
  );

  if (loading) return <p>Loading appointments...</p>;

  return (
    <main className="container appointments-page">
      <header className="page-heading">
        <div>
          <p className="eyebrow">YOUR MEDISLOT ACCOUNT</p>
          <h1>My appointments</h1>
          <p className="muted">Track your visits or cancel a booking before it begins.</p>
        </div>
        <span className="count-badge">
          {error ? "Unavailable" : `${filtered.length} shown`}
        </span>
      </header>

      <section className="filter-bar" aria-label="Filter appointments">
        <label>
          <span>Status</span>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="all">All statuses</option>
            <option value="booked">Booked</option>
            <option value="checked-in">Checked in</option>
            <option value="in-consultation">In consultation</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </label>

        <label>
          <span>Visit type</span>
          <select value={visit} onChange={(e) => setVisit(e.target.value)}>
            <option value="all">All visit types</option>
            <option value="in-person">In-person</option>
            <option value="video">Video</option>
          </select>
        </label>
      </section>

      {actionError && <p className="notice notice-error" role="alert">{actionError}</p>}
      {notice && <p className="notice notice-success" role="status">{notice}</p>}

      {error ? (
        <div className="empty-state error-state" role="alert">
          <h2>Appointments unavailable</h2>
          <p>{error}</p>
          <button className="button-small" onClick={retryLoad}>Try again</button>
        </div>
      ) : filtered.length > 0 ? (
        <div className="appointments">
          {filtered.map((a) => (
            <AppointmentCard
              key={a._id}
              appointmentNo={a.appointmentNo}
              doctorName={a.doctorId?.name}
              specialization={a.doctorId?.specialization}
              date={a.date}
              timeSlot={a.timeSlot}
              visitType={a.visitType}
              status={a.status}
              fee={a.fee}
              onCancel={cancelAppointment}
              isCancelling={cancellingId === a._id}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <h2>{appointments.length === 0 ? "No appointments yet" : "No matching appointments"}</h2>
          <p>
            {appointments.length === 0
              ? "Your booked visits will appear here."
              : "Try changing the status or visit type filters."}
          </p>
        </div>
      )}
    </main>
  );
}
