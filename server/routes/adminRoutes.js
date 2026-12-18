const router = require("express").Router();
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Service = require("../models/Service");
const Appointment = require("../models/Appointment");
const { protect, authorize } = require("../middleware/authMiddleware");
const asyncHandler = require("../utils/asyncHandler");
router.use(protect, authorize("admin"));

router.get("/dashboard", asyncHandler(async (req, res) => {
  const today = new Date().toISOString().slice(0, 10);
  const todayDate = new Date(`${today}T00:00:00.000Z`);
  const weekStartDate = new Date(todayDate);
  const weekday = (weekStartDate.getUTCDay() + 6) % 7;
  weekStartDate.setUTCDate(weekStartDate.getUTCDate() - weekday);
  const weekStart = weekStartDate.toISOString().slice(0, 10);
  const [total, todayTotal, waiting, completed, recentAppointments, services, users, weeklyAppointments] = await Promise.all([
    Appointment.countDocuments(), Appointment.countDocuments({ dateKey: today }),
    Appointment.countDocuments({ dateKey: today, status: "waiting" }), Appointment.countDocuments({ dateKey: today, status: "completed" }),
    Appointment.find({ dateKey: today }).populate("customer", "name").populate("service", "name").sort({ tokenNumber: 1 }).limit(8),
    Service.countDocuments({ isActive: true }), User.countDocuments({ role: "customer", isActive: true }),
    Appointment.aggregate([
      { $match: { dateKey: { $gte: weekStart, $lte: today } } },
      { $group: { _id: "$dateKey", appointments: { $sum: 1 }, completed: { $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] } } } },
      { $sort: { _id: 1 } }
    ])
  ]);
  res.json({ stats: { total, today: todayTotal, waiting, completed, services, customers: users }, weeklyAppointments, recentAppointments });
}));
router.get("/users", asyncHandler(async (req, res) => {
  const filter = req.query.role ? { role: req.query.role } : {};
  const users = await User.find(filter).sort({ createdAt: -1 });
  res.json({ users });
}));
router.post("/staff", asyncHandler(async (req, res) => {
  const { name, email, password, phone = "" } = req.body;
  if (!name?.trim() || !/^\S+@\S+\.\S+$/.test(email || "") || !password || password.length < 8) return res.status(400).json({ message: "Name, valid email and a password of at least 8 characters are required." });
  if (await User.exists({ email: email.toLowerCase().trim() })) return res.status(409).json({ message: "An account with this email already exists." });
  const user = await User.create({ name: name.trim(), email: email.toLowerCase().trim(), phone, password: await bcrypt.hash(password, 12), role: "staff" });
  res.status(201).json({ user: { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role } });
}));
router.patch("/users/:id/status", asyncHandler(async (req, res) => {
  const user = await User.findOneAndUpdate({ _id: req.params.id, role: { $ne: "admin" } }, { isActive: Boolean(req.body.isActive) }, { returnDocument: "after" });
  if (!user) return res.status(404).json({ message: "User not found or cannot be modified." });
  res.json({ user: { id: user._id, name: user.name, email: user.email, role: user.role, isActive: user.isActive } });
}));
module.exports = router;
