import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

const API = import.meta.env.VITE_API_URL;

const statusColors = {
  booked: "blue",
  "checked-in": "orange",
  "in-consultation": "purple",
  completed: "green",
  cancelled: "red"
};

const nextStatuses = {
  booked: { value: "checked-in", label: "Check in" },
  "checked-in": { value: "in-consultation", label: "Start consultation" },
  "in-consultation": { value: "completed", label: "Complete visit" }
};

const formatLabel = (value = "") =>
  value
    .replace(/-/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

const formatDate = (date) => new Date(date).toLocaleDateString("en-GB");
const formatMoney = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(amount);

export default function DoctorPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");

  useEffect(() => {
    let active = true;

    fetch(`${API}/appointments/doctor`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(async (response) => {
        if (response.status === 401) {
          logout();
          navigate("/");
          return null;
        }

        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Unable to load appointments");
        return data;
      })
      .then((data) => {
        if (!active || data === null) return;
        if (!Array.isArray(data)) throw new Error("Invalid appointment response");
        setAppointments(data);
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || "Unable to load appointments");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  const updateStatus = async (appointment) => {
    const next = nextStatuses[appointment.status];
    if (!next) return;

    setUpdatingId(appointment._id);
    setError("");
    setNotice("");

    try {
      const response = await fetch(
        `${API}/appointments/${appointment._id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ status: next.value })
        }
      );
      const data = await response.json();

      if (response.status === 401) {
        logout();
        navigate("/");
        return;
      }
      if (!response.ok) throw new Error(data.message || "Unable to update status");

      setAppointments((current) =>
        current.map((item) =>
          item._id === appointment._id ? data.appointment : item
        )
      );
      setNotice(`${appointment.appointmentNo} marked ${formatLabel(next.value)}.`);
    } catch (updateError) {
      setError(updateError.message || "Unable to update appointment status");
    } finally {
      setUpdatingId("");
    }
  };

  const total = appointments.length;
  const booked = appointments.filter((item) => item.status === "booked").length;
  const completed = appointments.filter((item) => item.status === "completed").length;
  const cancelled = appointments.filter((item) => item.status === "cancelled").length;
  const revenue = appointments
    .filter((item) => item.status === "completed")
    .reduce((sum, item) => sum + item.fee, 0);

  return (
    <main className="container dashboard-container">
      <header className="dashboard-header">
        <div>
          <p className="eyebrow">MEDISLOT · DOCTOR WORKSPACE</p>
          <h1>Doctor dashboard</h1>
          <p className="muted">Review appointments and move each visit through its next step.</p>
        </div>
      </header>

      {error && <p className="notice notice-error" role="alert">{error}</p>}
      {notice && <p className="notice notice-success" role="status">{notice}</p>}

      <section className="analytics-grid" aria-label="Appointment analytics">
        <article className="analytics-card">
          <span>Total appointments</span>
          <strong>{loading ? "—" : total}</strong>
        </article>
        <article className="analytics-card">
          <span>Awaiting visit</span>
          <strong>{loading ? "—" : booked}</strong>
        </article>
        <article className="analytics-card">
          <span>Completed</span>
          <strong>{loading ? "—" : completed}</strong>
        </article>
        <article className="analytics-card">
          <span>Cancelled</span>
          <strong>{loading ? "—" : cancelled}</strong>
        </article>
        <article className="analytics-card analytics-card-revenue">
          <span>Completed visit fees</span>
          <strong>{loading ? "—" : formatMoney(revenue)}</strong>
        </article>
      </section>

      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <h2>Appointments</h2>
            <p className="muted">Status changes are saved immediately.</p>
          </div>
          {!loading && <span className="count-badge">{total} total</span>}
        </div>

        {loading ? (
          <p className="empty-state">Loading your appointments…</p>
        ) : appointments.length === 0 ? (
          <p className="empty-state">No appointments to show yet.</p>
        ) : (
          <div className="appointments-table-wrap">
            <table className="appointments-table doctor-table">
              <thead>
                <tr>
                  <th>Appointment</th>
                  <th>Patient</th>
                  <th>Date &amp; time</th>
                  <th>Visit type</th>
                  <th>Fee</th>
                  <th>Status</th>
                  <th>Next action</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((appointment) => {
                  const next = nextStatuses[appointment.status];
                  return (
                    <tr key={appointment._id}>
                      <td className="appointment-number">{appointment.appointmentNo}</td>
                      <td>{appointment.patientId?.name || "Patient"}</td>
                      <td>
                        <span>{formatDate(appointment.date)}</span>
                        <span className="table-subtext">{appointment.timeSlot}</span>
                      </td>
                      <td>{formatLabel(appointment.visitType)}</td>
                      <td>{formatMoney(appointment.fee)}</td>
                      <td>
                        <span className={`status ${statusColors[appointment.status] || ""}`}>
                          {formatLabel(appointment.status)}
                        </span>
                      </td>
                      <td>
                        {next ? (
                          <button
                            className="button-small"
                            onClick={() => updateStatus(appointment)}
                            disabled={updatingId === appointment._id}
                          >
                            {updatingId === appointment._id ? "Saving…" : next.label}
                          </button>
                        ) : (
                          <span className="muted">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
