
const mongoose = require("mongoose");

const doctorSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      index: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    specialization: {
      type: String,
      required: true
    },
    qualification: {
      type: String,
      required: true
    },
    experience: {
      type: Number,
      min: 0,
      default: 0
    },
    consultationFee: {
      type: Number,
      required: true,
      min: 0
    },
    availableSlots: {
      type: [String],
      default: ["09:00", "10:00", "11:00", "14:00", "15:00"]
    },
    isAvailable: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Doctor", doctorSchema);
