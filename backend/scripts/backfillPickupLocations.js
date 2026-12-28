import dotenv from "dotenv";
import mongoose from "mongoose";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import User from "../src/models/User.js";
import { connectDB } from "../src/config/db.js";
import {
  backfillPickupLocations,
  createMissingPickupLocationFilter
} from "../src/services/pickupLocationBackfill.service.js";

dotenv.config({
  path: resolve(dirname(fileURLToPath(import.meta.url)), "../.env")
});

const parseLimit = () => {
  const argument = process.argv.find((value) => value.startsWith("--limit="));
  if (!argument) {
    return undefined;
  }

  const limit = Number(argument.slice("--limit=".length));
  if (!Number.isInteger(limit) || limit < 1) {
    throw new Error("--limit must be a positive integer.");
  }
  return limit;
};

async function main() {
  const applyChanges = process.argv.includes("--apply");
  const limit = parseLimit();

  try {
    await connectDB();
    if (!applyChanges) {
      const count = await User.countDocuments(
        createMissingPickupLocationFilter()
      );
      console.log(
        `Dry run: ${count} user(s) need geocoding. Add --apply to update them.`
      );
      return;
    }

    const result = await backfillPickupLocations({ limit });
    for (const failure of result.failures) {
      console.error(`Failed to geocode user ${failure.userId}: ${failure.message}`);
    }
    console.log(
      `Backfill complete: ${result.updated} updated, ${result.skipped} skipped, ${result.failures.length} failed.`
    );
    if (result.failures.length > 0) {
      process.exitCode = 1;
    }
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((error) => {
  console.error(
    "Pickup location backfill failed:",
    error instanceof Error ? error.message : String(error)
  );
  process.exitCode = 1;
});
