require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const User = require("./models/User");

const seedAdmin = async () => {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME || "MediSlot Admin";

  try {
    if (!email || !password || password.length < 6) {
      throw new Error(
        "Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 6 characters)"
      );
    }

    await mongoose.connect(process.env.MONGO_URI);

    const existing = await User.findOne({ email });
    if (existing) {
      if (existing.role !== "admin") {
        throw new Error(`${email} is already registered as a non-admin`);
      }

      existing.password = await bcrypt.hash(password, 10);
      await existing.save();
      console.log(`Admin password updated for ${email}`);
      return;
    }

    await User.create({
      name,
      email,
      password: await bcrypt.hash(password, 10),
      role: "admin"
    });

    console.log(`Admin account created for ${email}`);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
};

seedAdmin();
