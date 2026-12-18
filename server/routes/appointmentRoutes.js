const router = require("express").Router();
const mongoose = require("mongoose");
const Appointment = require("../models/Appointment");
const Service = require("../models/Service");
const { protect, authorize } = require("../middleware/authMiddleware");
const asyncHandler = require("../utils/asyncHandler");
const nextTokenNumber = require("../utils/generateToken");

router.use(protect);
router.post("/", authorize("customer"), asyncHandler(async (req, res) => {
  const { serviceId, appointmentDate, notes = "" } = req.body;
  if (!mongoose.isValidObjectId(serviceId)) return res.status(400).json({ message: "Choose a valid service." });
  const date = new Date(`${appointmentDate}T00:00:00.000Z`);
  const dateKey = typeof appointmentDate === "string" ? appointmentDate : "";
  const today = new Date().toISOString().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey) || Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== dateKey || dateKey < today) return res.status(400).json({ message: "Choose today or a future appointment date." });
  const service = await Service.findOne({ _id: serviceId, isActive: true });
  if (!service) return res.status(404).json({ message: "This service is not currently available." });
  const tokenNumber = await nextTokenNumber(service._id, dateKey);
  const appointment = await Appointment.create({ customer: req.user._id, service: service._id, appointmentDate: date, dateKey, tokenNumber, notes });
  await appointment.populate([{ path: "service", select: "name duration" }, { path: "customer", select: "name email phone" }]);
  res.status(201).json({ appointment });
}));

router.get("/my", authorize("customer"), asyncHandler(async (req, res) => {
  const appointments = await Appointment.find({ customer: req.user._id }).populate("service", "name duration").sort({ appointmentDate: -1, tokenNumber: -1 });
  res.json({ appointments });
}));

router.get("/", authorize("staff", "admin"), asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.date) filter.dateKey = req.query.date;
  if (req.query.status && req.query.status !== "all") filter.status = req.query.status;
  if (req.query.serviceId) filter.service = req.query.serviceId;
  if (req.query.search) {
    const escapedSearch = req.query.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const matchingUsers = await require("../models/User").find({ name: new RegExp(escapedSearch, "i") }).distinct("_id");
    const searchNumber = Number(req.query.search.replace(/\D/g, ""));
    filter.$or = [{ customer: { $in: matchingUsers } }, ...(searchNumber ? [{ tokenNumber: searchNumber }] : [])];
  }
  const appointments = await Appointment.find(filter).populate("customer", "name email phone").populate("service", "name duration").sort({ dateKey: 1, tokenNumber: 1 });
  res.json({ appointments });
}));

router.get("/:id", asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id).populate("customer", "name email phone").populate("service", "name duration");
  if (!appointment) return res.status(404).json({ message: "Appointment not found." });
  if (req.user.role === "customer" && String(appointment.customer._id) !== String(req.user._id)) return res.status(403).json({ message: "You can only view your own appointments." });
  res.json({ appointment });
}));

router.patch("/:id/cancel", authorize("customer"), asyncHandler(async (req, res) => {
  const appointment = await Appointment.findOneAndUpdate(
    { _id: req.params.id, customer: req.user._id, status: "waiting" },
    { status: "cancelled" }, { returnDocument: "after" }
  ).populate("service", "name duration");
  if (!appointment) return res.status(400).json({ message: "Only your waiting appointments can be cancelled." });
  res.json({ appointment });
}));
module.exports = router;
