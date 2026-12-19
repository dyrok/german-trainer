import React from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";
import App from "./App.jsx";

const mlPrep = new URLSearchParams(window.location.search).get("study") === "ml";
const MlPrep = React.lazy(() => import("./components/practice/MlPrep.jsx"));

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    {mlPrep ? (
      <React.Suspense fallback={<p className="p-6">Loading ML Fundamentals…</p>}>
        <MlPrep />
      </React.Suspense>
    ) : (
      <App />
    )}
  </React.StrictMode>,
);

// Register the service worker so the app is installable + works offline.
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}
