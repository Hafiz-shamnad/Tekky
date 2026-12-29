import prisma from "../config/db.js";
import bcrypt from "bcryptjs";
import { createAccessToken, createRefreshToken, hashToken } from "../utils/tokens.utils.js";

/**
 * POST /api/auth/login
 * Body: { identifier (email or username), password }
 * Returns: { accessToken, refreshToken }
 */
export const login = async (req, res) => {
  const { identifier, password } = req.body ?? {};

  if (typeof identifier !== "string" || typeof password !== "string" || !identifier) {
    return res.status(400).json({ message: "Email or username and password are required" });
  }

  // Find user by email OR username
  const user = await prisma.user.findFirst({
    where: {
      OR: [
        { email: identifier },
        { username: identifier }
      ]
    }
  });

  if (!user) {
    return res.status(400).json({ message: "Invalid credentials" });
  }

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) {
    return res.status(400).json({ message: "Invalid credentials" });
  }

  const accessToken = createAccessToken(user);
  const { rawToken } = await createRefreshToken(user.id, 30);

  return res.json({
    accessToken,
    refreshToken: rawToken,

    user: {
      id: user.id,
      name: user.name,
      username: user.username,
      email: user.email,
      avatarUrl: user.avatarUrl,
    },
  });
};


/**
 * POST /api/auth/refresh
 * Body: { refreshToken }
 * Returns: { accessToken, refreshToken } (rotated)
 */
export const refresh = async (req, res) => {
  const { refreshToken } = req.body ?? {};
  if (!refreshToken)
    return res.status(400).json({ message: "No refresh token provided" });

  const tokenHash = hashToken(refreshToken);

  const existing = await prisma.refreshToken.findFirst({
    where: { tokenHash },
  });

  if (!existing) return res.status(401).json({ message: "Invalid refresh token" });
  if (existing.revoked)
    return res.status(401).json({ message: "Refresh token revoked" });
  if (existing.expiresAt < new Date())
    return res.status(401).json({ message: "Refresh token expired" });

  // get user
  const user = await prisma.user.findUnique({
    where: { id: existing.userId },
  });

  if (!user) return res.status(401).json({ message: "Invalid refresh token" });

  // rotate token
  const { rawToken: newRawToken, dbToken } = await createRefreshToken(
    user.id,
    30
  );

  await prisma.refreshToken.update({
    where: { id: existing.id },
    data: { revoked: true, replacedById: dbToken.id },
  });

  const accessToken = createAccessToken(user);

  return res.json({
    accessToken,
    refreshToken: newRawToken,

    // The app needs the user id
    user: {
      id: user.id,
      name: user.name,
      username: user.username,
      email: user.email,
      avatarUrl: user.avatarUrl,
      xp: user.xp,
      level: user.level,
    },
  });
};

/**
 * POST /api/auth/logout
 * Body: { refreshToken } OR optionally read cookie
 * Revokes the provided refresh token
 */
export const logout = async (req, res) => {
  const { refreshToken } = req.body ?? {};
  if (!refreshToken) return res.status(400).json({ message: "No refresh token provided" });

  const tokenHash = hashToken(refreshToken);
  const existing = await prisma.refreshToken.findFirst({ where: { tokenHash } });

  if (existing) {
    await prisma.refreshToken.update({
      where: { id: existing.id },
      data: { revoked: true },
    });
  }

  return res.json({ message: "Logged out" });
};

export const register = async (req, res) => {
  const { name, username, email, password } = req.body ?? {};

  if (![name, username, email, password].every((v) => typeof v === "string" && v.trim()))
    return res.status(400).json({ message: "All fields are required" });

  // Check email exists
  const existing_email = await prisma.user.findUnique({ where: { email } });
  if (existing_email) {
    return res.status(400).json({ message: "Email already registered" });
  }

  const existing_username = await prisma.user.findUnique({ where: { username } });
  if (existing_username) {
    return res.status(400).json({ message: "Username already taken" });
  }

  const hashed = await bcrypt.hash(password, 12);

  const user = await prisma.user.create({
    data: { name, username, email, password: hashed, level: 1 },
  });

  const accessToken = createAccessToken(user);
  const { rawToken: refreshToken } = await createRefreshToken(user.id, 30);

  return res.status(201).json({
    message: "Account created successfully",
    user: {
      id: user.id,
      name: user.name,
      username: user.username,
      email: user.email,
    },
    accessToken,
    refreshToken,
  });
};

export const checkUsername = async (req, res) => {
  const { username } = req.query;

  if (!username || username.trim().length < 3) {
    return res.status(400).json({ available: false, message: "Invalid username" });
  }

  const existing = await prisma.user.findUnique({
    where: { username },
  });

  return res.json({ available: !existing });
};
