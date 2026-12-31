import React, { useState } from "react";
import api from "../api";
import { statuses, Table, useRequest } from "./Shared";
// Task 2.4: confirm before deleting the first record matching City and Status.
export default function DeletePatient() {
  const [City, setCity] = useState("");
  const [Status, setStatus] = useState("");
  const { message, data, run } = useRequest();
  return (
    <section>
      <h2>Delete patient</h2>
      <p>Deletes one matching record, ordered by PatientID.</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (window.confirm("Delete the first matching patient?"))
            run(() => api.post("/patients/delete", { City, Status }));
        }}
      >
        <label>
          City
          <input
            required
            value={City}
            onChange={(e) => setCity(e.target.value)}
          />
        </label>
        <label>
          Status
          <select
            required
            value={Status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">Select status</option>
            {statuses.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <button>Delete patient</button>
      </form>
      <p role="status">{message}</p>
      <Table data={data} />
    </section>
  );
}
