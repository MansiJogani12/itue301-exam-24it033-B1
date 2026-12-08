
export default function AppointmentCard({
  appointmentNo,
  doctorName,
  specialization,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
  isCancelling = false
}) {
  const colors = {
    booked: "blue",
    "checked-in": "orange",
    "in-consultation": "purple",
    completed: "green",
    cancelled: "red"
  };

  return (
    <div className="appointment-card">
      <div className="appointment-card-heading">
        <div>
          <p className="eyebrow">APPOINTMENT</p>
          <h3>{doctorName}</h3>
          <p className="muted">{specialization}</p>
        </div>
        <span className={`status ${colors[status] || ""}`}>{status}</span>
      </div>
      <p>Appointment: {appointmentNo}</p>
      <p>Date: {new Date(date).toLocaleDateString("en-GB")}</p>
      <p>Time: {timeSlot}</p>
      <p>Visit type: {visitType === "video" ? "Video" : "In-person"}</p>
      {visitType === "video" && (
        <span className="video-tag">VIDEO</span>
      )}
      <p>Fee: ₹{fee}</p>
      {status === "booked" && (
        <button
          className="button-danger button-small"
          onClick={() => onCancel(appointmentNo)}
          disabled={isCancelling}
          aria-label={`Cancel appointment ${appointmentNo}`}
        >
          {isCancelling ? "Cancelling…" : "Cancel appointment"}
        </button>
      )}
    </div>
  );
}
