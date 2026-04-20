const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { v4: uuidv4 } = require("uuid");
const supabase = require("../db");

// Validate JWT_SECRET exists at module load
if (!process.env.JWT_SECRET) {
  throw new Error(
    "FATAL: JWT_SECRET is not set in backend/.env. Server cannot start without it."
  );
}

const JWT_SECRET = process.env.JWT_SECRET;
const TOKEN_EXPIRY = "7d";

/**
 * Find a user by email.
 * @returns {object|null} user record or null
 */
async function findUserByEmail(email) {
  if (!supabase) throw new Error("Supabase not configured");

  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("email", email.toLowerCase())
    .maybeSingle();

  if (error) throw error;
  return data;
}

/**
 * Find a user by ID (excludes password).
 * @returns {object|null} user without password or null
 */
async function findUserById(id) {
  if (!supabase) throw new Error("Supabase not configured");

  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  const { password, ...userWithoutPassword } = data;
  return userWithoutPassword;
}

/**
 * Create a new user with hashed password.
 * @returns {object} the created user (without password)
 */
async function createUser({ name, email, password }) {
  if (!supabase) throw new Error("Supabase not configured");

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const newUser = {
    id: uuidv4(),
    name,
    email: email.toLowerCase(),
    password: hashedPassword,
    createdAt: new Date().toISOString(),
  };

  const { error } = await supabase.from("users").insert([newUser]);
  if (error) throw error;

  const { password: _, ...userWithoutPassword } = newUser;
  return userWithoutPassword;
}

/**
 * Compare a plaintext password with a hashed one.
 */
async function comparePassword(plaintext, hashed) {
  return bcrypt.compare(plaintext, hashed);
}

/**
 * Generate a signed JWT for a user ID.
 * @returns {Promise<string>} JWT token
 */
function generateToken(userId) {
  return new Promise((resolve, reject) => {
    const payload = { user: { id: userId } };
    jwt.sign(payload, JWT_SECRET, { expiresIn: TOKEN_EXPIRY }, (err, token) => {
      if (err) reject(err);
      else resolve(token);
    });
  });
}

module.exports = {
  findUserByEmail,
  findUserById,
  createUser,
  comparePassword,
  generateToken,
};
