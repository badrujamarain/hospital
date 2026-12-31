import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, HashRouter } from "react-router-dom";
import App from "./App";
import "./App.css";
// GitHub Pages uses hash routes so reloading a task page does not request a missing server path.
const Router = import.meta.env.VITE_PAGES_STATIC === "true" ? HashRouter : BrowserRouter;
createRoot(document.getElementById("root")).render(
  <Router>
    <App />
  </Router>
);
