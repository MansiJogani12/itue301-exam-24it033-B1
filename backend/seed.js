
require("dotenv").config();

const mongoose = require("mongoose");
const Doctor = require("./models/Doctor");

const seedDoctors = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    await Doctor.deleteMany({});

    await Doctor.insertMany([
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
    ]);

    console.log("Three doctors seeded successfully");
  } catch (error) {
    console.error(error);
  } finally {
    await mongoose.disconnect();
  }
};

seedDoctors();
