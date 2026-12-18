const router = require("express").Router();
const Appointment = require("../models/Appointment");
const { protect, authorize } = require("../middleware/authMiddleware");
const asyncHandler = require("../utils/asyncHandler");
router.use(protect);

router.get("/today", authorize("staff", "admin"), asyncHandler(async (req, res) => {
  const dateKey = req.query.date || new Date().toISOString().slice(0, 10);
  const filter = { dateKey, status: { $in: ["waiting", "called", "completed", "skipped"] } };
  if (req.query.serviceId) filter.service = req.query.serviceId;
  const appointments = await Appointment.find(filter).populate("customer", "name email phone").populate("service", "name duration").sort({ tokenNumber: 1 });
  res.json({ dateKey, appointments, current: appointments.find((item) => item.status === "called") || null });
}));

router.get("/status/:id", asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id).populate("service", "name duration").populate("customer", "name");
  if (!appointment) return res.status(404).json({ message: "Appointment not found." });
  if (req.user.role === "customer" && String(appointment.customer._id) !== String(req.user._id)) return res.status(403).json({ message: "You can only track your own appointment." });
  const active = await Appointment.find({ service: appointment.service._id, dateKey: appointment.dateKey, status: { $in: ["waiting", "called"] } }).sort({ tokenNumber: 1 });
  const position = appointment.status === "waiting" ? active.filter((item) => item.tokenNumber <= appointment.tokenNumber).length : 0;
  const current = active.find((item) => item.status === "called") || null;
  res.json({ appointment, current, position, estimatedWait: appointment.status === "waiting" ? Math.max(0, position - (current ? 1 : 0)) * appointment.service.duration : 0 });
}));

router.post("/next", authorize("staff", "admin"), asyncHandler(async (req, res) => {
  const { serviceId } = req.body;
  if (!serviceId) return res.status(400).json({ message: "Select a service queue first." });
  const dateKey = new Date().toISOString().slice(0, 10);
  const serving = await Appointment.findOne({ service: serviceId, dateKey, status: "called" });
  if (serving) return res.status(409).json({ message: "Complete or skip the customer currently being served first." });
  const next = await Appointment.findOneAndUpdate(
    { service: serviceId, dateKey, status: "waiting" },
    { status: "called", calledAt: new Date() },
    { returnDocument: "after", sort: { tokenNumber: 1 } }
  ).populate("customer", "name email phone").populate("service", "name duration");
  if (!next) return res.status(404).json({ message: "There are no waiting customers in this queue." });
  res.json({ appointment: next, message: "Next customer called." });
}));

router.patch("/:id/complete", authorize("staff", "admin"), asyncHandler(async (req, res) => {
  const appointment = await Appointment.findOneAndUpdate({ _id: req.params.id, status: "called" }, { status: "completed", completedAt: new Date() }, { returnDocument: "after" }).populate("customer", "name").populate("service", "name");
  if (!appointment) return res.status(400).json({ message: "Only the currently called customer can be completed." });
  res.json({ appointment });
}));
router.patch("/:id/skip", authorize("staff", "admin"), asyncHandler(async (req, res) => {
  const appointment = await Appointment.findOneAndUpdate({ _id: req.params.id, status: "called" }, { status: "skipped", completedAt: new Date() }, { returnDocument: "after" }).populate("customer", "name").populate("service", "name");
  if (!appointment) return res.status(400).json({ message: "Only the currently called customer can be skipped." });
  res.json({ appointment });
}));
module.exports = router;
