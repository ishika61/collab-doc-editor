import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import User from "../models/User.js";

dotenv.config();

const demoUsers = [
  {
    name: "Ishika",
    email: "ishika@example.com",
    password: "Password@123",
  },
  {
    name: "Demo User",
    email: "demo@example.com",
    password: "Password@123",
  },
];

const seedUsers = async () => {
  try {
    await connectDB();

    for (const demoUser of demoUsers) {
      const existingUser = await User.findOne({ email: demoUser.email });

      if (!existingUser) {
        await User.create(demoUser);
        console.log(`Created ${demoUser.email}`);
      }
    }

    console.log("Demo users are ready.");
  } catch (error) {
    console.error("Unable to seed demo users:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedUsers();
