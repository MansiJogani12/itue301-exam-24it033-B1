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

export default function AdminPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const request = async (path) => {
      const response = await fetch(`${API}/admin/${path}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.status === 401) {
        logout();
        navigate("/");
        return null;
      }

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to load admin data");
      return data;
    };

    Promise.all([request("appointments"), request("patients")])
      .then(([appointmentData, patientData]) => {
        if (!active || appointmentData === null || patientData === null) return;
        if (!Array.isArray(appointmentData) || !Array.isArray(patientData)) {
          throw new Error("Invalid admin response");
        }
        setAppointments(appointmentData);
        setPatients(patientData);
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || "Unable to load admin data");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  const count = (status) =>
    appointments.filter((appointment) => appointment.status === status).length;
  const completedFees = appointments
    .filter((appointment) => appointment.status === "completed")
    .reduce((sum, appointment) => sum + appointment.fee, 0);

  return (
    <main className="container dashboard-container">
      <header className="dashboard-header">
        <div>
          <p className="eyebrow">MEDISLOT · ADMIN CONSOLE</p>
          <h1>Clinic overview</h1>
          <p className="muted">Monitor appointments and registered patients.</p>
        </div>
      </header>

      {error && <p className="notice notice-error" role="alert">{error}</p>}

      <section className="analytics-grid" aria-label="Clinic analytics">
        <article className="analytics-card">
          <span>Total appointments</span>
          <strong>{loading ? "—" : appointments.length}</strong>
        </article>
        <article className="analytics-card">
          <span>Booked</span>
          <strong>{loading ? "—" : count("booked")}</strong>
        </article>
        <article className="analytics-card">
          <span>Completed</span>
          <strong>{loading ? "—" : count("completed")}</strong>
        </article>
        <article className="analytics-card">
          <span>Cancelled</span>
          <strong>{loading ? "—" : count("cancelled")}</strong>
        </article>
        <article className="analytics-card analytics-card-revenue">
          <span>Completed visit fees</span>
          <strong>{loading ? "—" : formatMoney(completedFees)}</strong>
        </article>
      </section>

      {loading ? (
        <p className="empty-state">Loading admin data…</p>
      ) : error ? null : (
        <>
          <section className="dashboard-section">
            <div className="section-heading">
              <div>
                <h2>All appointments</h2>
                <p className="muted">Clinic-wide appointment activity.</p>
              </div>
              <span className="count-badge">{appointments.length} total</span>
            </div>
            {appointments.length === 0 ? (
              <p className="empty-state">No appointments to show yet.</p>
            ) : (
              <div className="appointments-table-wrap">
                <table className="appointments-table admin-table">
                  <thead>
                    <tr>
                      <th>Appointment</th>
                      <th>Patient</th>
                      <th>Doctor</th>
                      <th>Date &amp; time</th>
                      <th>Visit type</th>
                      <th>Fee</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {appointments.map((appointment) => (
                      <tr key={appointment._id}>
                        <td className="appointment-number">{appointment.appointmentNo}</td>
                        <td>{appointment.patientId?.name || "Patient"}</td>
                        <td>
                          <span>{appointment.doctorId?.name || "Doctor"}</span>
                          <span className="table-subtext">
                            {appointment.doctorId?.specialization}
                          </span>
                        </td>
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
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="dashboard-section admin-patients-section">
            <div className="section-heading">
              <div>
                <h2>Patients</h2>
                <p className="muted">Patient account directory. Passwords are never returned.</p>
              </div>
              <span className="count-badge">{patients.length} patients</span>
            </div>
            {patients.length === 0 ? (
              <p className="empty-state">No patient accounts to show yet.</p>
            ) : (
              <div className="appointments-table-wrap">
                <table className="appointments-table admin-table patients-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {patients.map((patient) => (
                      <tr key={patient._id}>
                        <td>{patient.name}</td>
                        <td>{patient.email}</td>
                        <td>{patient.phone || "—"}</td>
                        <td>{formatDate(patient.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </main>
  );
}
