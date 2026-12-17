import "dotenv/config";

import app from "./src/app.js";
import connectToDb from "./src/config/db.js";

const PORT = Number(process.env.PORT) || 5000;

const startServer = async () => {
  try {
    await connectToDb();

    const server = app.listen(PORT, () => {
      console.log("🚀 CampusBot Server Started");
      console.log(`🌐 http://localhost:${PORT}`);
      console.log(`💚 http://localhost:${PORT}/api/health`);
      console.log(`⚙️ Environment: ${process.env.NODE_ENV || "development"}`);
    });

    server.on("error", (error) => {
      console.error("Server startup error:", error.message);
      process.exit(1);
    });
  } catch (error) {
    console.error("Database connection failed:", error.message);
    process.exit(1);
  }
};

startServer();
