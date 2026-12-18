const mongoose = require("mongoose");

const dailyCounterSchema = new mongoose.Schema({
  service: { type: mongoose.Schema.Types.ObjectId, ref: "Service", required: true },
  dateKey: { type: String, required: true },
  lastTokenNumber: { type: Number, default: 0 }
});
dailyCounterSchema.index({ service: 1, dateKey: 1 }, { unique: true });

module.exports = mongoose.model("DailyCounter", dailyCounterSchema);
