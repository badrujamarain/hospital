import React, { useState } from "react";
import api from "../api";
import { PatientForm, Table, useRequest } from "./Shared";
// Task 2.1: submit all patient fields to the add endpoint and show its response.
export default function AddPatient() {
  const [values, setValues] = useState({});
  const { message, data, run } = useRequest();
  return (
    <section>
      <h2>Add patient</h2>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          run(() => api.post("/patients/add", values));
        }}
      >
        <PatientForm values={values} setValues={setValues} />
        <button>Add patient</button>
      </form>
      <p role="status">{message}</p>
      <Table data={data} />
    </section>
  );
}
