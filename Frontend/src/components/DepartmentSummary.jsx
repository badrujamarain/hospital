import React, { useState } from "react";
import api from "../api";
import { Department, Table, useRequest } from "./Shared";
// Task 2.3: show total cost and average stay for the selected department.
export default function DepartmentSummary() {
  const [department, setDepartment] = useState("");
  const { message, data, run } = useRequest();
  return (
    <section>
      <h2>Department cost and stay</h2>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          run(() =>
            api.get("/departments/summary", { params: { department } })
          );
        }}
      >
        <Department value={department} onChange={setDepartment} />
        <button>Show results</button>
      </form>
      <p role="status">{message}</p>
      <Table data={data} />
    </section>
  );
}
