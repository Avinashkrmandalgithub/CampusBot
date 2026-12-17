import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import App from "./App";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <App />

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,

          style: {
            background: "#111827",
            color: "#f8fafc",
            border: "1px solid rgba(148,163,184,0.15)",
            borderRadius: "14px",
            padding: "14px 18px",
            fontSize: "14px",
            boxShadow: "0 12px 40px rgba(0,0,0,0.35)",
          },

          success: {
            iconTheme: {
              primary: "#34d399",
              secondary: "#111827",
            },
          },

          error: {
            iconTheme: {
              primary: "#f87171",
              secondary: "#111827",
            },
          },
        }}
      />
    </BrowserRouter>
  </StrictMode>,
);
