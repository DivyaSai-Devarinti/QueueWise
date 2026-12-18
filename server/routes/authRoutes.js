const router = require("express").Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { protect } = require("../middleware/authMiddleware");
const asyncHandler = require("../utils/asyncHandler");

const publicUser = (user) => ({ id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role });
function tokenFor(user) {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

router.post("/register", asyncHandler(async (req, res) => {
  const { name, email, password, phone = "" } = req.body;
  if (!name?.trim() || !email?.trim() || !password) return res.status(400).json({ message: "Name, email and password are required." });
  if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ message: "Enter a valid email address." });
  if (password.length < 8) return res.status(400).json({ message: "Password must be at least 8 characters." });
  if (await User.exists({ email: email.toLowerCase().trim() })) return res.status(409).json({ message: "An account with this email already exists." });
  const user = await User.create({ name: name.trim(), email, phone, password: await bcrypt.hash(password, 12), role: "customer" });
  res.status(201).json({ token: tokenFor(user), user: publicUser(user) });
}));

router.post("/login", asyncHandler(async (req, res) => {
  const { email, password, role } = req.body;
  if (role !== undefined && !["customer", "staff", "admin"].includes(role)) return res.status(400).json({ message: "Choose a valid account type." });
  const user = await User.findOne({ email: String(email || "").toLowerCase().trim() }).select("+password");
  if (!user || !user.isActive || !(await bcrypt.compare(password || "", user.password))) return res.status(401).json({ message: "Email or password is incorrect." });
  if (role && user.role !== role) return res.status(403).json({ message: `This account is registered as ${user.role}. Choose ${user.role} and try again.` });
  res.json({ token: tokenFor(user), user: publicUser(user) });
}));

router.get("/me", protect, (req, res) => res.json({ user: publicUser(req.user) }));

router.patch("/me", protect, asyncHandler(async (req, res) => {
  const { name, email, phone, currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select("+password");

  if (name !== undefined) {
    if (!name.trim()) return res.status(400).json({ message: "Name cannot be empty." });
    user.name = name.trim();
  }
  if (email !== undefined) {
    const normalizedEmail = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) return res.status(400).json({ message: "Enter a valid email address." });
    if (await User.exists({ email: normalizedEmail, _id: { $ne: user._id } })) return res.status(409).json({ message: "An account with this email already exists." });
    user.email = normalizedEmail;
  }
  if (phone !== undefined) user.phone = phone.trim();
  if (newPassword !== undefined) {
    if (!currentPassword || !(await bcrypt.compare(currentPassword, user.password))) return res.status(400).json({ message: "Your current password is incorrect." });
    if (newPassword.length < 8) return res.status(400).json({ message: "New password must be at least 8 characters." });
    user.password = await bcrypt.hash(newPassword, 12);
  }
  await user.save();
  res.json({ user: publicUser(user) });
}));
module.exports = router;
