import React, { useState } from "react";
import api from "../api";
import { PatientForm, Table, useRequest } from "./Shared";
// Task 2.2: load by PatientID, then submit the edited fields to the POST endpoint.
export default function UpdatePatient() {
  const [id, setId] = useState("");
  const [values, setValues] = useState(null);
  const { message, data, run } = useRequest();
  // Date inputs need YYYY-MM-DD rather than the API's full date string.
  async function load(e) {
    e.preventDefault();
    setValues(null);
    const patient = await run(() =>
      api.get("/patients/" + encodeURIComponent(id.trim()))
    );
    if (patient)
      setValues({
        ...patient,
        AdmissionDate: patient.AdmissionDate.slice(0, 10),
      });
  }
  return (
    <section>
      <h2>Update patient</h2>
      <form onSubmit={load}>
        <label>
          PatientID
          <input
            required
            value={id}
            onChange={(e) => {
              setId(e.target.value);
              setValues(null);
            }}
          />
        </label>
        <button>Find patient</button>
      </form>
      {values && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run(() => api.post("/patients/update", values));
          }}
        >
          <PatientForm values={values} setValues={setValues} update />
          <button>Save changes</button>
        </form>
      )}
      <p role="status">{message}</p>
      <Table data={data} />
    </section>
  );
}
