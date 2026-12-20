const mongoose = require("mongoose");
const app = require("./app");
const seedMenu = require("./seed");

const PORT = process.env.PORT || 5002;
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/menu_db";

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is not set");
  process.exit(1);
}

// Keep trying until the database is up; pods often start before MongoDB does.
async function connectDB() {
  for (;;) {
    try {
      await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 5000 });
      console.log("MongoDB connected");
      return;
    } catch (error) {
      console.error("MongoDB not reachable, retrying in 3s:", error.message);
      await new Promise((resolve) => setTimeout(resolve, 3000));
    }
  }
}

const server = app.listen(PORT, () => console.log(`menu-service listening on ${PORT}`));
connectDB().then(seedMenu).catch((error) => {
  console.error("Startup failed:", error);
  process.exit(1);
});

// Kubernetes sends SIGTERM before it stops a pod: finish open requests, then exit.
process.on("SIGTERM", () => {
  server.close(async () => {
    await mongoose.disconnect();
    process.exit(0);
  });
});
