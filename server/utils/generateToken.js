const DailyCounter = require("../models/DailyCounter");

async function nextTokenNumber(service, dateKey) {
  try {
    const counter = await DailyCounter.findOneAndUpdate(
      { service, dateKey },
      { $inc: { lastTokenNumber: 1 } },
      { returnDocument: "after", upsert: true, setDefaultsOnInsert: true }
    );
    return counter.lastTokenNumber;
  } catch (error) {
    // Concurrent first bookings can race on the unique index; retry as an increment.
    if (error.code !== 11000) throw error;
    const counter = await DailyCounter.findOneAndUpdate(
      { service, dateKey }, { $inc: { lastTokenNumber: 1 } }, { returnDocument: "after" }
    );
    return counter.lastTokenNumber;
  }
}

module.exports = nextTokenNumber;
