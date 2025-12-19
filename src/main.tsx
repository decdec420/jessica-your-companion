import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

// Get root element with proper error handling
const rootElement = document.getElementById("root");

if (!rootElement) {
  // Create a fallback error display
  const errorDiv = document.createElement("div");
  errorDiv.style.cssText = `
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 100vh;
    font-family: system-ui, sans-serif;
    text-align: center;
    padding: 20px;
    background: #f5f5f5;
  `;
  errorDiv.innerHTML = `
    <h1 style="color: #dc2626; margin-bottom: 10px;">Application Error</h1>
    <p style="color: #666;">Failed to initialize the application. Please refresh the page.</p>
    <button onclick="location.reload()" style="
      margin-top: 20px;
      padding: 10px 20px;
      background: #3b82f6;
      color: white;
      border: none;
      border-radius: 6px;
      cursor: pointer;
    ">Refresh Page</button>
  `;
  document.body.appendChild(errorDiv);
  throw new Error("Root element not found. Cannot mount React application.");
}

// Create root and render app
const root = createRoot(rootElement);

root.render(
  <StrictMode>
    <App />
  </StrictMode>
);
