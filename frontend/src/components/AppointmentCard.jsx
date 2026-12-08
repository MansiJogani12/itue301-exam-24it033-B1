
export default function AppointmentCard({
  appointment,
  onCancel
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
      <h3>{appointment.doctorId?.name}</h3>
      <p>{appointment.doctorId?.specialization}</p>
      <p>Appointment: {appointment.appointmentNo}</p>
      <p>
        Date: {new Date(appointment.date).toLocaleDateString("en-GB")}
      </p>
      <p>Time: {appointment.timeSlot}</p>
      <p>Visit: {appointment.visitType}</p>
      {appointment.visitType === "video" && (
        <span className="video-tag">VIDEO</span>
      )}
      <p>Fee: ₹{appointment.fee}</p>
      <span className={`status ${colors[appointment.status]}`}>
        {appointment.status}
      </span>
      {appointment.status === "booked" && (
        <button onClick={() => onCancel(appointment.appointmentNo)}>
          Cancel
        </button>
      )}
    </div>
  );
}
