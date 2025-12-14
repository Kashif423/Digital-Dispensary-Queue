import { useState } from "react";
import TakeTokenForm from "./components/TakeTokenForm";
import QueueStatus from "./components/QueueStatus";
import MyToken from "./components/MyToken";
import StaffPanel from "./components/StaffPanel";

export default function App() {
  const [view, setView] = useState("patient");

  return (
    <div style={{ 
      padding: "2rem", 
      fontFamily: "Arial, sans-serif",
      maxWidth: "1200px",
      margin: "0 auto"
    }}>
      <div style={{ 
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        padding: "2rem",
        borderRadius: "8px",
        color: "white",
        marginBottom: "2rem"
      }}>
        <h1 style={{ margin: "0 0 0.5rem 0" }}>🏥 Digital Queue Management System</h1>
        <p style={{ margin: 0, opacity: 0.9 }}>Dispensary Token Management</p>
      </div>

      <div style={{ 
        marginBottom: "2rem", 
        display: "flex", 
        gap: "1rem",
        borderBottom: "2px solid #ddd",
        paddingBottom: "1rem"
      }}>
        <button 
          onClick={() => setView("patient")}
          style={{
            padding: "0.75rem 1.5rem",
            background: view === "patient" ? "#007bff" : "#f8f9fa",
            color: view === "patient" ? "white" : "#333",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
            fontWeight: "bold",
            fontSize: "1rem"
          }}
        >
          👤 Patient View
        </button>
        <button 
          onClick={() => setView("staff")}
          style={{
            padding: "0.75rem 1.5rem",
            background: view === "staff" ? "#dc3545" : "#f8f9fa",
            color: view === "staff" ? "white" : "#333",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
            fontWeight: "bold",
            fontSize: "1rem"
          }}
        >
          👨‍⚕️ Staff Panel
        </button>
      </div>

      {view === "patient" && (
        <div>
          <QueueStatus />
          <TakeTokenForm />
          <MyToken />
        </div>
      )}

      {view === "staff" && (
        <div>
          <StaffPanel />
        </div>
      )}
    </div>
  );
}