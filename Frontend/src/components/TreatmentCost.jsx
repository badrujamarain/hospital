import React, { useState } from "react";
import api from "../api";
import { Department, Table, useRequest } from "./Shared";
// Task 2.6: show all department patients when its average cost exceeds the threshold.
export default function TreatmentCost() {
  const [department, setDepartment] = useState("");
  const [minimum, setMinimum] = useState("");
  const { message, data, run } = useRequest();
  return (
    <section>
      <h2>Average treatment cost filter</h2>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          run(() =>
            api.get("/patients/cost", { params: { department, minimum } })
          );
        }}
      >
        <Department value={department} onChange={setDepartment} />
        <label>
          Minimum department average cost (£)
          <input
            required
            type="number"
            min="0"
            step="any"
            value={minimum}
            onChange={(e) => setMinimum(e.target.value)}
          />
        </label>
        <button>Show results</button>
      </form>
      <p role="status">{message}</p>
      <Table data={data} />
    </section>
  );
}
