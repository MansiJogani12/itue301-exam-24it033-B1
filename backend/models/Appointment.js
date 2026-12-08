
const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema(
  {
    appointmentNo: {
      type: String,
      unique: true,
      required: true
    },
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: true,
      index: true
    },
    date: {
      type: Date,
      required: true
    },
    timeSlot: {
      type: String,
      required: true
    },
    visitType: {
      type: String,
      enum: ["in-person", "video"],
      required: true
    },
    fee: {
      type: Number,
      required: true
    },
    status: {
      type: String,
      enum: [
        "booked",
        "checked-in",
        "in-consultation",
        "completed",
        "cancelled"
      ],
      default: "booked"
    }
  },
  { timestamps: true }
);

// Helps find appointments for a doctor on a particular date and slot.
appointmentSchema.index({
  doctorId: 1,
  date: 1,
  timeSlot: 1,
  status: 1
});

module.exports = mongoose.model("Appointment", appointmentSchema);
