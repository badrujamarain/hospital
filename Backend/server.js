const express = require("express");
const cors = require("cors");
const Patient = require("./PatientSchema");
const connectDB = require("./dbConnection");
const app = express();
const frontendOrigins = (process.env.FRONTEND_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim());
app.use(cors({ origin: frontendOrigins }));
app.use(express.json());
// Send rejected async route handlers to the common JSON error handler.
const wrap = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res)).catch(next);

// Vercel imports the app, so its first API request opens the database connection.
app.use(["/patients", "/departments"], (req, res, next) => {
  connectDB().then(() => next(), next);
});

// Validate required text and numeric query parameters before database access.
function required(value, name) {
  if (typeof value !== "string" || !value.trim())
    throw Object.assign(new Error(name + " is required"), { status: 400 });
  return value.trim();
}
function number(value) {
  if (
    value === undefined ||
    value === "" ||
    !Number.isFinite(Number(value)) ||
    Number(value) < 0
  )
    throw Object.assign(new Error("Enter a valid non-negative threshold"), {
      status: 400,
    });
  return Number(value);
}
// 1.5 Add patient
app.post(
  "/patients/add",
  wrap(async (req, res) => {
    const patient = await Patient.create(req.body);
    res.status(201).json(patient);
  })
);
// 1.6 Update by PatientID (POST as required)
app.post(
  "/patients/update",
  wrap(async (req, res) => {
    const id = required(req.body.PatientID, "PatientID");
    const data = {};
    // Copy only schema fields and keep PatientID unchanged.
    for (const key of Object.keys(Patient.schema.paths)) {
      if (!["_id", "PatientID"].includes(key) && Object.hasOwn(req.body, key))
        data[key] = req.body[key];
    }
    if (!Object.keys(data).length)
      return res.status(400).json({ error: "No update fields" });
    const patient = await Patient.findOneAndUpdate(
      { PatientID: id },
      { $set: data },
      { new: true, runValidators: true }
    );
    if (!patient) return res.status(404).json({ error: "Patient not found" });
    res.json(patient);
  })
);
// 1.7 Delete one matching patient (frontend task 2.4 specifies a record)
app.post(
  "/patients/delete",
  wrap(async (req, res) => {
    const City = required(req.body.City, "City");
    const Status = required(req.body.Status, "Status");
    // The sort makes the chosen record predictable when several patients match.
    const patient = await Patient.findOneAndDelete(
      { City, Status },
      { sort: { PatientID: 1 } }
    );
    if (!patient) return res.status(404).json({ error: "No matching patient" });
    res.json({ message: "Deleted one patient", PatientID: patient.PatientID });
  })
);
// 1.8 Department totals
app.get(
  "/departments/summary",
  wrap(async (req, res) => {
    const Department = required(req.query.department, "Department");
    res.json(
      await Patient.aggregate([
        { $match: { Department } },
        {
          $group: {
            _id: "$Department",
            TotalTreatmentCost: { $sum: "$TreatmentCost" },
            AverageLengthOfStay: { $avg: "$LengthOfStay" },
          },
        },
      ])
    );
  })
);
// 1.9 First 10 matching records
app.get(
  "/patients/stay",
  wrap(async (req, res) => {
    const Department = required(req.query.department, "Department");
    res.json(
      await Patient.find({
        Department,
        LengthOfStay: { $gt: number(req.query.minimum) },
      })
        .sort({ PatientID: 1 })
        .limit(10)
        .select("-_id")
    );
  })
);
// 1.10 Return all records if department average exceeds threshold
app.get(
  "/patients/cost",
  wrap(async (req, res) => {
    const Department = required(req.query.department, "Department");
    const minimum = number(req.query.minimum);
    // First test the department average, then return every patient in that department.
    const result = await Patient.aggregate([
      { $match: { Department } },
      { $group: { _id: "$Department", average: { $avg: "$TreatmentCost" } } },
      { $match: { average: { $gt: minimum } } },
    ]);
    res.json(
      result.length
        ? await Patient.find({ Department })
            .sort({ PatientID: 1 })
            .select("-_id")
        : []
    );
  })
);
// 1.11 Statistics for every department
app.get(
  "/departments/statistics",
  wrap(async (req, res) => {
    res.json(
      await Patient.aggregate([
        {
          $group: {
            _id: "$Department",
            NumberOfPatients: { $sum: 1 },
            AverageLengthOfStay: { $avg: "$LengthOfStay" },
            TotalTreatmentCost: { $sum: "$TreatmentCost" },
          },
        },
        { $sort: { _id: 1 } },
      ])
    );
  })
);
app.get(
  "/departments",
  wrap(async (req, res) =>
    res.json((await Patient.distinct("Department")).sort())
  )
);
// Used by the update form to load the current values before saving changes.
app.get(
  "/patients/:id",
  wrap(async (req, res) => {
    const patient = await Patient.findOne({ PatientID: req.params.id }).select(
      "-_id"
    );
    if (!patient) return res.status(404).json({ error: "Patient not found" });
    res.json(patient);
  })
);
app.use((err, req, res, next) => {
  // Map validation, duplicate ID, and unexpected failures to suitable HTTP codes.
  const status =
    err.status ||
    (err.code === 11000
      ? 409
      : ["ValidationError", "CastError"].includes(err.name)
      ? 400
      : 500);
  res.status(status).json({
    error:
      status === 500
        ? "Server error"
        : err.code === 11000
        ? "PatientID already exists"
        : err.message,
  });
});
if (require.main === module && !process.env.VERCEL) {
  connectDB()
    .then(() =>
      app.listen(process.env.PORT || 5000, () => console.log("API running"))
    )
    .catch((e) => {
      console.error(e.message);
      process.exitCode = 1;
    });
}

module.exports = app;
