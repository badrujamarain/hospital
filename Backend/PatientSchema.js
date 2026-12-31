const mongoose = require("mongoose");
// One document represents one CSV patient row; validation also applies to API writes.
const patientSchema = new mongoose.Schema(
  {
    PatientID: { type: String, required: true, unique: true, trim: true },
    PatientName: { type: String, required: true, trim: true },
    Age: { type: Number, required: true, min: 0, max: 130 },
    Gender: { type: String, required: true, enum: ["Male", "Female"] },
    City: { type: String, required: true, trim: true },
    Department: { type: String, required: true, trim: true },
    AdmissionDate: { type: Date, required: true },
    Diagnosis: { type: String, required: true, trim: true },
    DoctorAssigned: { type: String, required: true, trim: true },
    Status: {
      type: String,
      required: true,
      enum: ["Admitted", "Discharged", "Under Treatment"],
    },
    LengthOfStay: { type: Number, required: true, min: 0 },
    TreatmentCost: { type: Number, required: true, min: 0 },
  },
  { collection: "PatientData", versionKey: false }
);
// Export the model so the import script and REST API use the same schema.
module.exports = mongoose.model("Patient", patientSchema);
