const router = require("express").Router();
const Service = require("../models/Service");
const { protect, authorize } = require("../middleware/authMiddleware");
const asyncHandler = require("../utils/asyncHandler");

router.get("/", protect, asyncHandler(async (req, res) => {
  const filter = req.user?.role === "admin" ? {} : { isActive: true };
  res.json({ services: await Service.find(filter).sort({ name: 1 }) });
}));
router.post("/", protect, authorize("admin"), asyncHandler(async (req, res) => {
  const { name, description, duration } = req.body;
  if (!name?.trim() || !Number.isFinite(Number(duration))) return res.status(400).json({ message: "Service name and duration are required." });
  res.status(201).json({ service: await Service.create({ name, description, duration: Number(duration) }) });
}));
router.put("/:id", protect, authorize("admin"), asyncHandler(async (req, res) => {
  const service = await Service.findByIdAndUpdate(req.params.id, req.body, { returnDocument: "after", runValidators: true });
  if (!service) return res.status(404).json({ message: "Service not found." });
  res.json({ service });
}));
router.delete("/:id", protect, authorize("admin"), asyncHandler(async (req, res) => {
  const service = await Service.findByIdAndUpdate(req.params.id, { isActive: false }, { returnDocument: "after" });
  if (!service) return res.status(404).json({ message: "Service not found." });
  res.json({ message: "Service deactivated.", service });
}));
module.exports = router;
