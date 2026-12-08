
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const Doctor = require("./models/Doctor");
const User = require("./models/User");

const seedDoctors = async () => {
  const doctorEmail =
    (process.env.DOCTOR_EMAIL || "aisha.patel@medislot.local").toLowerCase();
  const doctorPassword = process.env.DOCTOR_PASSWORD;

  try {
    if (!doctorPassword || doctorPassword.length < 6) {
      throw new Error(
        "Set DOCTOR_PASSWORD to a password with at least 6 characters"
      );
    }

    await mongoose.connect(process.env.MONGO_URI);

    const doctorRecords = [
      {
        name: "Dr. Aisha Patel",
        specialization: "Cardiologist",
        qualification: "MBBS, MD",
        experience: 10,
        consultationFee: 1000,
        availableSlots: ["09:00", "10:00", "11:00", "14:00"],
        isAvailable: true
      },
      {
        name: "Dr. Rahul Shah",
        specialization: "Dermatologist",
        qualification: "MBBS, MD",
        experience: 7,
        consultationFee: 800,
        availableSlots: ["09:00", "10:00", "12:00", "15:00"],
        isAvailable: true
      },
      {
        name: "Dr. Neha Mehta",
        specialization: "Neurologist",
        qualification: "MBBS, DM",
        experience: 12,
        consultationFee: 1200,
        availableSlots: ["10:00", "11:00", "14:00"],
        isAvailable: false
      }
    ];

    for (const doctorData of doctorRecords) {
      await Doctor.findOneAndUpdate(
        { name: doctorData.name },
        { $setOnInsert: doctorData },
        { upsert: true, new: true, runValidators: true }
      );
    }

    const doctor = await Doctor.findOne({ name: "Dr. Aisha Patel" });
    const existingUser = await User.findOne({ email: doctorEmail });

    if (existingUser && existingUser.role !== "doctor") {
      throw new Error(`${doctorEmail} is already registered as a non-doctor`);
    }

    if (
      doctor.userId &&
      (!existingUser || String(doctor.userId) !== String(existingUser._id))
    ) {
      throw new Error(
        "Dr. Aisha Patel is already linked to a different user account"
      );
    }

    let user = existingUser;

    if (!user) {
      user = await User.create({
        name: "Dr. Aisha Patel",
        email: doctorEmail,
        password: await bcrypt.hash(doctorPassword, 10),
        role: "doctor"
      });
    }

    if (!doctor.userId) {
      doctor.userId = user._id;
      await doctor.save();
    }

    console.log(`Doctor records preserved; account linked for ${doctorEmail}`);
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
};

seedDoctors();
