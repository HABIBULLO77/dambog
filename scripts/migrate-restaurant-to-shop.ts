/**
 * One-time data migration: memberType "RESTAURANT" -> "SHOP".
 *
 * The code now uses MemberType.SHOP, but members saved before this change
 * still have "RESTAURANT" in MongoDB. Without this migration the shop owner
 * cannot log in to the admin panel.
 *
 * Run once after pulling this change:
 *   npm run migrate:shop
 *
 * Safe to run more than once: the second run updates 0 documents.
 */
import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";

async function migrate() {
  const url = process.env.MONGO_URL;
  if (!url) throw new Error("MONGO_URL is not set in .env");

  await mongoose.connect(url);
  const members = mongoose.connection.collection("members");

  const result = await members.updateMany(
    { memberType: "RESTAURANT" },
    { $set: { memberType: "SHOP" } }
  );
  console.log(`Updated ${result.modifiedCount} member(s) from RESTAURANT to SHOP`);
}

migrate()
  .catch((err) => {
    console.error("Migration failed:", err);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
