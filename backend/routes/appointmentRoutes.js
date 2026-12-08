
const express = require("express");
const crypto = require("crypto");

const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");
const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");
const validateAppointment = require("../middleware/validateAppointment");
const appointmentEvents = require("../events/appointmentEvents");

const router = express.Router();

// Book appointment
router.post(
  "/",
  authGuard,
  authorize("patient"),
  validateAppointment,
  async (req, res, next) => {
    try {
      const {
        doctorId,
        date,
        timeSlot,
        visitType = "in-person"
      } = req.body;

      const doctor = await Doctor.findById(doctorId);

      if (!doctor || !doctor.isAvailable) {
        return res.status(400).json({
          message: "Doctor is unavailable"
        });
      }

      if (!doctor.availableSlots.includes(timeSlot)) {
        return res.status(400).json({
          message: "Doctor does not offer this time slot"
        });
      }

      const appointmentDate = new Date(`${date}T00:00:00.000Z`);

      const existing = await Appointment.findOne({
        doctorId,
        date: appointmentDate,
        timeSlot,
        status: { $ne: "cancelled" }
      });

      if (existing) {
        return res.status(409).json({
          message: "This doctor and time slot are already booked"
        });
      }

      const fee =
        visitType === "video"
          ? Math.round(doctor.consultationFee * 0.8)
          : doctor.consultationFee;

      const appointment = await Appointment.create({
        appointmentNo: "MED-" + crypto.randomUUID().slice(0, 8).toUpperCase(),
        patientId: req.user.id,
        doctorId,
        date: appointmentDate,
        timeSlot,
        visitType,
        fee
      });

      // Fire event without delaying API response.
      appointmentEvents.emit("appointment-booked", {
        appointmentNo: appointment.appointmentNo,
        doctorName: doctor.name,
        date: appointment.date,
        timeSlot: appointment.timeSlot
      });

      res.status(201).json({
        message: "Appointment booked successfully",
        appointment
      });
    } catch (error) {
      next(error);
    }
  }
);

// Patient's appointments
router.get(
  "/my",
  authGuard,
  authorize("patient"),
  async (req, res, next) => {
    try {
      const appointments = await Appointment.find({
        patientId: req.user.id
      })
        .populate("doctorId", "name specialization")
        .sort({ date: -1 });

      res.json(appointments);
    } catch (error) {
      next(error);
    }
  }
);

// Doctor's appointments
router.get(
  "/doctor",
  authGuard,
  authorize("doctor"),
  async (req, res, next) => {
    try {
      const doctor = await Doctor.findOne({ userId: req.user.id });

      if (!doctor) {
        return res.status(404).json({
          message: "Doctor profile not found"
        });
      }

      const appointments = await Appointment.find({
        doctorId: doctor._id
      })
        .populate("patientId", "name")
        .populate("doctorId", "name specialization")
        .sort({ date: 1, timeSlot: 1 });

      res.json(appointments);
    } catch (error) {
      next(error);
    }
  }
);

// Cancel appointment
router.patch(
  "/:id/cancel",
  authGuard,
  authorize("patient"),
  async (req, res, next) => {
    try {
      const appointment = await Appointment.findById(req.params.id);

      if (!appointment) {
        return res.status(404).json({
          message: "Appointment not found"
        });
      }

      if (String(appointment.patientId) !== req.user.id) {
        return res.status(403).json({
          message: "You cannot cancel another patient's appointment"
        });
      }

      if (appointment.status !== "booked") {
        return res.status(400).json({
          message: "Only booked appointments can be cancelled"
        });
      }

      const updatedAppointment = await Appointment.findByIdAndUpdate(
        appointment._id,
        { status: "cancelled" },
        { returnDocument: "after", runValidators: true }
      ).populate("doctorId", "name specialization");

      res.json({
        message: "Appointment cancelled",
        appointment: updatedAppointment
      });
    } catch (error) {
      next(error);
    }
  }
);

// Doctor updates appointment status
router.patch(
  "/:id/status",
  authGuard,
  authorize("doctor", "admin"),
  async (req, res, next) => {
    try {
      const { status } = req.body;

      const sequence = [
        "booked",
        "checked-in",
        "in-consultation",
        "completed"
      ];

      const appointment = await Appointment.findById(req.params.id);

      if (!appointment) {
        return res.status(404).json({
          message: "Appointment not found"
        });
      }

      const currentIndex = sequence.indexOf(appointment.status);
      const nextIndex = sequence.indexOf(status);

      if (nextIndex !== currentIndex + 1) {
        return res.status(400).json({
          message: "Invalid status transition"
        });
      }

      if (req.user.role === "doctor") {
        const doctor = await Doctor.findOne({ userId: req.user.id });

        if (
          !doctor ||
          String(appointment.doctorId) !== String(doctor._id)
        ) {
          return res.status(403).json({
            message: "You cannot update another doctor's appointment"
          });
        }
      }

      const updatedAppointment = await Appointment.findByIdAndUpdate(
        appointment._id,
        { status },
        { returnDocument: "after", runValidators: true }
      )
        .populate("patientId", "name")
        .populate("doctorId", "name specialization");

      res.json({
        message: "Appointment status updated",
        appointment: updatedAppointment
      });
    } catch (error) {
      next(error);
    }
  }
);

module.exports = router;
