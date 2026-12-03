
import bcrypt from "bcryptjs";
import { User } from "../models";

export async function login(email: string, password: string) {
  // Find user by email
  const user = await User.findOne({
    email: email.toLowerCase()
  }).select("+passwordHash");

  // Check if user exists and is active
  if (!user || !user.get("active")) {
    throw new Error("Invalid email or password");
  }

  // Compare entered password with hashed password
  const isValid = await bcrypt.compare(
    password,
    user.get("passwordHash")
  );

  if (!isValid) {
    throw new Error("Invalid email or password");
  }

  // Return user details
  return {
    id: user.id,
    name: user.get("name"),
    email: user.get("email"),
    role: user.get("role"),
    department: user.get("department")
  };
}




export async function register(
  name: string,
  email: string,
  password: string
) {
  // Check if email already exists
  const existingUser = await User.findOne({
    email: email.toLowerCase()
  });

  if (existingUser) {
    throw new Error("Email already registered");
  }

  // Hash password
  const passwordHash = await bcrypt.hash(password, 12);

  // Create user
  const user = await User.create({
    name,
    email: email.toLowerCase(),
    passwordHash,
    role: "employee",
    active: true
  });

  return {
    id: user.id,
    name: user.get("name"),
    email: user.get("email"),
    role: user.get("role")
  };
}
