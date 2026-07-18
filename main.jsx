import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import SmartRelief from "./App.jsx";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <SmartRelief />
  </StrictMode>
);
