import React from "react";
import { createRoot } from "react-dom/client";
import { loadResume } from "./loadResume";
import { Rirekisho } from "./Rirekisho";
import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Rirekisho resume={loadResume()} />
  </React.StrictMode>,
);
