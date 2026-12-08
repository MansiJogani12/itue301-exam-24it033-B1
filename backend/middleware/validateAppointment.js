
const mongoose = require("mongoose");

const allowedTimeSlots = [
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30"
];

module.exports = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType } = req.body;

  if (!doctorId || !date || !timeSlot) {
    return res.status(400).json({
      success: false,
      message: "Doctor, date and time slot are required"
    });
  }

  if (!mongoose.isValidObjectId(doctorId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid doctorId"
    });
  }

  if (visitType !== undefined && !["in-person", "video"].includes(visitType)) {
    return res.status(400).json({
      success: false,
      message: "Invalid visit type"
    });
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return res.status(400).json({
      success: false,
      message: "Date must be in YYYY-MM-DD format"
    });
  }

  const parsedDate = new Date(`${date}T00:00:00.000Z`);

  if (
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== date
  ) {
    return res.status(400).json({ success: false, message: "Invalid date" });
  }

  if (!allowedTimeSlots.includes(timeSlot)) {
    return res.status(400).json({
      success: false,
      message: "Invalid time slot"
    });
  }

  if (parsedDate < new Date(new Date().toISOString().slice(0, 10))) {
    return res.status(400).json({
      success: false,
      message: "Please select a future date"
    });
  }

  next();
};
