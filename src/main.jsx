import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./style.css";
import "./winter.css";
import "./talqerin-design-system.css";
import "./talqerin-color-refresh.css";

// Set the seasonal theme before React paints to avoid a first-load colour flash.
document.documentElement.dataset.season = "winter";

const root = document.getElementById("root");

createRoot(root).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register(`${import.meta.env.BASE_URL}sw.js`, {
        scope: import.meta.env.BASE_URL
      })
      .catch((error) => {
        console.warn("TALQERIN offline support could not be enabled.", error);
      });
  }, { once: true });
}
