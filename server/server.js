
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const connectDB = require("./config/db");
const User = require("./models/User");
const Service = require("./models/Service");
const Appointment = require("./models/Appointment");
const DailyCounter = require("./models/DailyCounter");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

dotenv.config();

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL ? process.env.CLIENT_URL.split(",") : true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Welcome to QueueWise API!"
    });
});

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/services", require("./routes/serviceRoutes"));
app.use("/api/appointments", require("./routes/appointmentRoutes"));
app.use("/api/queue", require("./routes/queueRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

async function start() {
    try {
        await connectDB();
        await Promise.all([User.init(), Service.init(), Appointment.init(), DailyCounter.init()]);
        await Service.bulkWrite([
            { updateOne: { filter: { name: "General consultation" }, update: { $setOnInsert: { name: "General consultation", description: "A focused one-on-one consultation.", duration: 15, isActive: true } }, upsert: true } },
            { updateOne: { filter: { name: "Dental consultation" }, update: { $setOnInsert: { name: "Dental consultation", description: "Professional dental care and advice.", duration: 20, isActive: true } }, upsert: true } },
            { updateOne: { filter: { name: "Health checkup" }, update: { $setOnInsert: { name: "Health checkup", description: "A complete routine health assessment.", duration: 30, isActive: true } }, upsert: true } }
        ]);
        if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD && !(await User.exists({ role: "admin" }))) {
            await User.create({
                name: process.env.ADMIN_NAME || "QueueWise Admin",
                email: process.env.ADMIN_EMAIL,
                password: await bcrypt.hash(process.env.ADMIN_PASSWORD, 12),
                role: "admin"
            });
            console.log("Initial admin account created from environment variables");
        }
        app.listen(PORT, () => console.log(`QueueWise API running on port ${PORT}`));
    } catch (error) {
        console.error("Unable to start QueueWise API:", error.message);
        process.exit(1);
    }
}

start();
