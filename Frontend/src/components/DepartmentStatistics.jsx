import React from "react";
import api from "../api";
import { Table, useRequest } from "./Shared";

const columnLabels = {
  NumberOfPatients: "Number Of Patients",
  AverageLengthOfStay: "Average Length Of Stay",
  TotalTreatmentCost: "Total Treatment Cost",
};

// Task 2.7: display per-department counts, average stays, and total costs.
export default function DepartmentStatistics() {
  const { message, data, run } = useRequest();
  return (
    <section className="department-statistics">
      <h2>Department statistics</h2>
      <button onClick={() => run(() => api.get("/departments/statistics"))}>
        Load statistics
      </button>
      <p role="status">{message}</p>
      <Table data={data} columnLabels={columnLabels} />
    </section>
  );
}
