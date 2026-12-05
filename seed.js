import mongoose from "mongoose";
import bcrypt from "bcrypt";
import { create } from "./repositories/usersRepository.js";

const run = async () => {
  await mongoose.connect(
    process.env.MONGODB_URI ||
    "mongodb://dev:devpassword@mongo:27017/devdb?authSource=admin",
  );
  //limitation: only support one admin creation, and only admin

  const email = process.env.Admin_email.trim().toLowerCase();
  const passwordHash = await bcrypt.hash(process.env.Admin_password, 10);
  const new_credential = {
    email,
    passwordHash,
    role: "admin",
  };

  await create(new_credential);
  console.log(`Seeded 1 credentials and admins.`);
  await mongoose.disconnect();
};

run();
