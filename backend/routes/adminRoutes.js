const express = require("express");

const Appointment = require("../models/Appointment");
const User = require("../models/User");
const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");

const router = express.Router();

router.use(authGuard, authorize("admin"));

router.get("/appointments", async (req, res, next) => {
  try {
    const appointments = await Appointment.find({})
      .populate("patientId", "name")
      .populate("doctorId", "name specialization")
      .sort({ date: -1, createdAt: -1 });

    res.json(appointments);
  } catch (error) {
    next(error);
  }
});

router.get("/patients", async (req, res, next) => {
  try {
    const patients = await User.find({ role: "patient" })
      .select("name email phone createdAt")
      .sort({ createdAt: -1 });

    res.json(patients);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
