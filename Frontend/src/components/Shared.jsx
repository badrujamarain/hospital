import React, { useState, useEffect } from "react";
import api from "../api";
// Match the twelve fields and status values required by the supplied dataset.
export const fields = [
  "PatientID",
  "PatientName",
  "Age",
  "Gender",
  "City",
  "Department",
  "AdmissionDate",
  "Diagnosis",
  "DoctorAssigned",
  "Status",
  "LengthOfStay",
  "TreatmentCost",
];
const fieldLabels = {
  PatientName: "Patient Name",
  AdmissionDate: "Admission Date",
  DoctorAssigned: "Doctor Assigned",
  LengthOfStay: "Length of Stay (Days)",
  TreatmentCost: "Treatment Cost",
};
export const statuses = ["Admitted", "Discharged", "Under Treatment"];
// Share request status and returned data across all forms and report pages.
export function useRequest() {
  const [message, setMessage] = useState("");
  const [data, setData] = useState([]);
  async function run(fn) {
    setMessage("");
    setData([]);
    try {
      const response = await fn();
      setData(Array.isArray(response.data) ? response.data : [response.data]);
      setMessage(
        Array.isArray(response.data) && !response.data.length
          ? "No matching records"
          : "Request successful"
      );
      return response.data;
    } catch (e) {
      setMessage(e.response?.data?.error || e.message);
      return null;
    }
  }
  return { message, data, run };
}
export function Department({ value, onChange }) {
  const [options, setOptions] = useState([]);
  const [error, setError] = useState("");
  // Populate the selector from departments present in MongoDB.
  useEffect(() => {
    api
      .get("/departments")
      .then((r) => setOptions(r.data))
      .catch((e) => setError(e.message));
  }, []);
  return (
    <label>
      Department
      <select required value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Select department</option>
        {options.map((d) => (
          <option key={d}>{d}</option>
        ))}
      </select>
      {error && <small>{error}</small>}
    </label>
  );
}
export function Table({ data, columnLabels }) {
  if (!data.length) return null;
  // Patient rows hide MongoDB's internal ID; aggregation rows use _id as Department.
  const columns = Object.keys(data[0]).filter(
    (k) => k !== "_id" || !data[0].PatientID
  );
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {columns.map((k) => (
              <th key={k}>
                {columnLabels?.[k] ?? (k === "_id" ? "Department" : k)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={i}>
              {columns.map((k) => (
                <td key={k}>
                  {k === "AdmissionDate"
                    ? String(row[k]).slice(0, 10)
                    : typeof row[k] === "number"
                    ? Number(row[k].toFixed(2))
                    : String(row[k] ?? "")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export function PatientForm({ values, setValues, update = false }) {
  // Generate the add/update controls from the shared dataset field list.
  return (
    <div className="form-grid">
      {fields.map((key) => {
        const change = (value) =>
          setValues((old) => ({ ...old, [key]: value }));
        if (key === "Department")
          return (
            <Department key={key} value={values[key] || ""} onChange={change} />
          );
        const options =
          key === "Gender"
            ? ["Male", "Female"]
            : key === "Status"
            ? statuses
            : null;
        const numeric = ["Age", "LengthOfStay", "TreatmentCost"].includes(key);
        return (
          <label key={key}>
            {fieldLabels[key] ?? key}
            {options ? (
              <select
                required
                value={values[key] || ""}
                onChange={(e) => change(e.target.value)}
              >
                <option value="">Select</option>
                {options.map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            ) : (
              <input
                required
                readOnly={update && key === "PatientID"}
                type={
                  numeric ? "number" : key === "AdmissionDate" ? "date" : "text"
                }
                min={key === "TreatmentCost" ? 1 : numeric ? 0 : undefined}
                max={key === "Age" ? 130 : undefined}
                step={key === "TreatmentCost" ? "0.01" : undefined}
                value={values[key] ?? ""}
                onChange={(e) => change(e.target.value)}
              />
            )}
          </label>
        );
      })}
    </div>
  );
}
