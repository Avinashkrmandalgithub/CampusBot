import "dotenv/config";

import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import Admin from "../src/models/Admin.model.js";

const changePassword = async () => {
  let input = "";

  for await (const chunk of process.stdin) {
    input += chunk;

    if (input.length > 10000) {
      throw new Error("Invalid input");
    }
  }

  const { email, currentPassword, newPassword, confirmPassword } =
    JSON.parse(input);

  if (
    typeof email !== "string" ||
    typeof currentPassword !== "string" ||
    typeof newPassword !== "string" ||
    typeof confirmPassword !== "string"
  ) {
    throw new Error("Invalid input");
  }

  if (newPassword !== confirmPassword) {
    throw new Error("Passwords do not match");
  }

  if (newPassword.length < 15) {
    throw new Error("Use at least 15 characters");
  }

  if (Buffer.byteLength(newPassword, "utf8") > 72) {
    throw new Error("Password exceeds bcrypt's 72-byte limit");
  }

  if (!process.env.MONGO_URI) {
    throw new Error("Database configuration missing");
  }

  await mongoose.connect(process.env.MONGO_URI, {
    serverSelectionTimeoutMS: 10000,
  });

  const admin = await Admin.findOne({
    email: email.trim().toLowerCase(),
    role: "admin",
  }).select("+password");

  if (!admin) {
    throw new Error("Admin account unavailable");
  }

  const valid = await bcrypt.compare(currentPassword, admin.password);

  if (!valid) {
    throw new Error("Current password is incorrect");
  }

  const samePassword = await bcrypt.compare(newPassword, admin.password);

  if (samePassword) {
    throw new Error("Choose a different password");
  }

  const hashedPassword = await bcrypt.hash(newPassword, 12);

  const result = await Admin.updateOne(
    {
      _id: admin._id,
      password: admin.password,
    },
    {
      $set: {
        password: hashedPassword,
        passwordChangedAt: new Date(),
      },
      $inc: {
        tokenVersion: 1,
      },
    },
    {
      runValidators: true,
    },
  );

  if (result.modifiedCount !== 1) {
    throw new Error("Password update failed");
  }

  console.log("Password changed successfully.");
  console.log("Previous versioned sessions invalidated.");
};

changePassword()
  .catch((error) => {
    console.error(
      "Password change failed:",
      error.name === "SyntaxError" ? "Invalid input" : error.message,
    );

    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
