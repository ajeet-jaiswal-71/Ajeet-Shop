const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const env = require("../config/env");
const User = require("../models/User");
const ApiError = require("../utils/ApiError");
const email = require("./emailService");

const signToken = (user) =>
  jwt.sign({ sub: String(user._id) }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });

const sha256 = (v) => crypto.createHash("sha256").update(v).digest("hex");

async function register({ name, email: mail, phone, password }) {
  if (await User.exists({ email: mail }))
    throw new ApiError(409, "An account with this email already exists");
  const passwordHash = await bcrypt.hash(password, env.bcryptRounds);
  const user = await User.create({
    name,
    email: mail,
    phone,
    passwordHash,
    role: "customer",
  });
  email.notifyNewCustomer(user); // fire-and-forget; never blocks registration
  return { user, token: signToken(user) };
}

async function login(mail, password, { adminOnly = false } = {}) {
  const user = await User.findOne({ email: mail }).select("+passwordHash");
  const valid = user && (await bcrypt.compare(password, user.passwordHash));
  const roleOk =
    user && (adminOnly ? user.role === "admin" : user.role === "customer");
  if (!valid || !roleOk) throw new ApiError(401, "Invalid email or password");
  return { user, token: signToken(user) };
}

/** Creates a single-use reset token. Only its SHA-256 hash is stored. Returns the raw token. */
async function issueResetToken(user) {
  const token = crypto.randomBytes(32).toString("hex");
  user.resetPasswordHash = sha256(token);
  user.resetPasswordExpires = new Date(
    Date.now() + env.resetTokenMinutes * 60 * 1000,
  );
  await user.save();
  return token;
}

/** Always resolves the same way so the endpoint cannot be used to discover which emails are registered. */
async function forgotPassword(mail) {
  const user = await User.findOne({ email: mail });
  if (!user) return;
  const token = await issueResetToken(user);
  const link = `${env.clientUrls[0].replace(/\/$/, "")}/shop/reset-password?token=${token}`;
  const sent = await email.sendPasswordReset({ user, link });
  if (!sent && !env.isProd && !env.isTest)
    console.log(`[auth] Email not configured. Password reset link for ${mail}: ${link}`);
}

async function resetPassword(token, password) {
  const user = await User.findOne({
    resetPasswordHash: sha256(token),
    resetPasswordExpires: { $gt: new Date() },
  }).select("+resetPasswordHash +resetPasswordExpires +passwordHash");
  if (!user) throw new ApiError(400, "This reset link is invalid or has expired");
  user.passwordHash = await bcrypt.hash(password, env.bcryptRounds);
  user.resetPasswordHash = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();
  email.send({
    to: user.email,
    subject: "Your password was changed",
    text: `Hello ${user.name},\n\nYour password for ${env.business.name} was just changed. If this was not you, please contact us immediately on ${env.business.phones[0]}.\n\n- ${env.business.name}`,
  });
}

module.exports = { register, login, signToken, forgotPassword, resetPassword, issueResetToken };
