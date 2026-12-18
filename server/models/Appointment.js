const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  service: { type: mongoose.Schema.Types.ObjectId, ref: "Service", required: true },
  appointmentDate: { type: Date, required: true },
  dateKey: { type: String, required: true },
  tokenNumber: { type: Number, required: true },
  status: { type: String, enum: ["waiting", "called", "completed", "skipped", "cancelled"], default: "waiting" },
  calledAt: Date,
  completedAt: Date,
  notes: { type: String, trim: true, maxlength: 500, default: "" }
}, { timestamps: true });

appointmentSchema.index({ service: 1, dateKey: 1, tokenNumber: 1 }, { unique: true });
appointmentSchema.index({ service: 1, dateKey: 1, status: 1, tokenNumber: 1 });
appointmentSchema.index(
  { service: 1, dateKey: 1 },
  { unique: true, partialFilterExpression: { status: "called" } }
);
module.exports = mongoose.model("Appointment", appointmentSchema);
