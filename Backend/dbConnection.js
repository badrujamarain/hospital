require("dotenv").config();
const mongoose = require("mongoose");
const Patient = require("./PatientSchema");
let connection;

async function openConnection() {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (process.env.VERCEL && !uri) {
    throw new Error("Set MONGO_URI to the hosted MongoDB connection string.");
  }

  await mongoose.connect(uri || "mongodb://127.0.0.1:27017/HospitalDB", {
    ...(process.env.MONGO_DB_NAME && { dbName: process.env.MONGO_DB_NAME }),
    ...(process.env.VERCEL && { serverSelectionTimeoutMS: 5000 }),
  });
  await Patient.init();
  console.log("MongoDB connected");
}

// Reuse the connection across requests handled by the same server instance.
function connectDB() {
  if (!connection) {
    connection = openConnection().catch((error) => {
      connection = undefined;
      throw error;
    });
  }
  return connection;
}

module.exports = connectDB;
