import "./styles/global.css";

import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";

import { initAnalytics } from "@/app/analytics";
import { App } from "@/app/App";

initAnalytics();

const container = document.getElementById("root");

if (!container) {
  throw new Error("Missing #root element in index.html");
}

const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

if (container.hasChildNodes()) {
  hydrateRoot(container, app);
} else {
  createRoot(container).render(app);
}
