const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const { parse } = require("csv-parse/sync");
const Patient = require("./PatientSchema");
const connectDB = require("./dbConnection");
// Import the supplied CSV into PatientData without overwriting existing PatientIDs.
async function run() {
  await connectDB();
  const rows = parse(
    fs.readFileSync(path.join(__dirname, "../UKHospitalData.csv")),
    { columns: true, skip_empty_lines: true, bom: true, trim: true }
  );
  for (const row of rows) {
    // Convert DD/MM/YYYY from the CSV into a format Mongoose can cast to Date.
    const [day, month, year] = row.AdmissionDate.split("/");
    row.AdmissionDate = `${year}-${month}-${day}`;
    const patient = new Patient(row);
    await patient.validate();
    const data = patient.toObject();
    delete data._id;
    // Upsert adds missing patients, while $setOnInsert leaves imported rows unchanged.
    await Patient.updateOne(
      { PatientID: row.PatientID },
      { $setOnInsert: data },
      { upsert: true }
    );
  }
  console.log(`Processed ${rows.length} CSV rows (existing IDs preserved)`);
}
run()
  .catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
