
import { useEffect, useState } from "react";
import { useAuth } from "../context/useAuth";

const API = import.meta.env.VITE_API_URL;

export default function BookAppointmentPage() {
  const { token } = useAuth();

  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState("");
  const [timeSlot, setTimeSlot] = useState("");
  const [visitType, setVisitType] = useState("in-person");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [minimumDate] = useState(
    () => new Date(Date.now() + 86400000).toISOString().slice(0, 10)
  );

  useEffect(() => {
    fetch(`${API}/doctors`)
      .then((res) => res.json())
      .then(setDoctors)
      .catch(() => setError("Unable to load doctors"));
  }, []);

  const doctor = doctors.find((d) => d._id === doctorId);

  const fee = doctor
    ? visitType === "video"
      ? Math.round(doctor.consultationFee * 0.8)
      : doctor.consultationFee
    : 0;

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      const response = await fetch(`${API}/appointments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ doctorId, date, timeSlot, visitType })
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message);

      setMessage(`Booked successfully! ${data.appointment.appointmentNo}`);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="container">
      <h1>Book Appointment</h1>
      <form onSubmit={submit}>
        <label>Select Doctor</label>
        <select
          value={doctorId}
          onChange={(e) => { setDoctorId(e.target.value); setTimeSlot(""); }}
          required
        >
          <option value="">Choose doctor</option>
          {doctors.map((d) => (
            <option key={d._id} value={d._id}>
              {d.name} - {d.specialization}
            </option>
          ))}
        </select>

        <label>Date</label>
        <input
          type="date"
          min={minimumDate}
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
        />

        <label>Time Slot</label>
        <select
          value={timeSlot}
          onChange={(e) => setTimeSlot(e.target.value)}
          required
        >
          <option value="">Choose time</option>
          {doctor?.availableSlots.map((slot) => (
            <option key={slot} value={slot}>{slot}</option>
          ))}
        </select>

        <label>Visit Type</label>
        <select
          value={visitType}
          onChange={(e) => setVisitType(e.target.value)}
        >
          <option value="in-person">In Person</option>
          <option value="video">Video Consultation</option>
        </select>

        <p>Payable fee: ₹{fee}</p>
        <button type="submit">Book Appointment</button>
      </form>

      {message && <p className="success">{message}</p>}
      {error && <p className="error">{error}</p>}
    </div>
  );
}
