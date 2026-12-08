
const express = require("express");
const NodeCache = require("node-cache");
const Doctor = require("../models/Doctor");
const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");

const router = express.Router();

const cache = new NodeCache({ stdTTL: 60 });

router.get("/", async (req, res, next) => {
  try {
    const cached = cache.get("doctors:all");

    if (cached) {
      res.set("X-Cache", "HIT");
      return res.json(cached);
    }

    const doctors = await Doctor.find({ isAvailable: true }).lean();

    cache.set("doctors:all", doctors);

    res.set("X-Cache", "MISS");
    res.json(doctors);
  } catch (error) {
    next(error);
  }
});

// Doctor details
router.get("/:id", async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    res.json(doctor);
  } catch (error) {
    next(error);
  }
});

// Update doctor
router.patch(
  "/:id",
  authGuard,
  authorize("doctor", "admin"),
  async (req, res, next) => {
    try {
      const allowed = [
        "availableSlots",
        "isAvailable",
        "consultationFee"
      ];

      const update = {};

      for (const key of allowed) {
        if (req.body[key] !== undefined) {
          update[key] = req.body[key];
        }
      }

      const filter = { _id: req.params.id };

      if (req.user.role === "doctor") {
        filter.userId = req.user.id;
      }

      const doctor = await Doctor.findOneAndUpdate(
        filter,
        update,
        { returnDocument: "after", runValidators: true }
      );

      if (!doctor) {
        return res.status(404).json({ message: "Doctor not found" });
      }

      cache.del("doctors:all");

      res.json({
        message: "Doctor updated",
        doctor
      });
    } catch (error) {
      next(error);
    }
  }
);

module.exports = router;
