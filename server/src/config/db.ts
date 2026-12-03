import mongoose from "mongoose";
import { User } from "../models";

export async function connectDatabase(uri: string) {
  mongoose.set("strictQuery", true);
  await mongoose.connect(uri);

  // An older version of this app created the employeeCode index without "sparse",
  // which stops a second employee without a code from being saved.
  // This makes the database index match the model again. It does not change any data.
  await User.syncIndexes();
}
