import { useState, useEffect } from "react";
import { getPatientToken } from "../api";

export default function MyToken() {
  const [token, setToken] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const loadToken = async () => {
    setError("");
    setLoading(true);
    
    const patientName = localStorage.getItem("patient_name");
    const patientCnic = localStorage.getItem("patient_cnic");
    
    if (!patientName || !patientCnic) {
      setError("No token found. Please take a token first.");
      setLoading(false);
      return;
    }
    
    try {
      const data = await getPatientToken(patientName, patientCnic);
      setToken(data);
    } catch (e) {
      setError("No token found for your details. Please take a new token.");
    } finally {
      setLoading(false);
    }
  };

  // Auto-load on mount and refresh every 5 seconds
  useEffect(() => {
    loadToken();
    const id = setInterval(loadToken, 5000);
    return () => clearInterval(id);
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case "WAITING": return "#ffc107";
      case "CALLED": return "#28a745";
      case "SERVED": return "#6c757d";
      case "SKIPPED": return "#dc3545";
      default: return "#6c757d";
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case "WAITING": return "⏳ Waiting in Queue";
      case "CALLED": return "📢 CALLED - Please proceed to counter";
      case "SERVED": return "✅ Served";
      case "SKIPPED": return "❌ Skipped";
      default: return status;
    }
  };

  return (
    <div style={{ 
      border: "1px solid #ddd", 
      padding: "1rem", 
      borderRadius: "8px", 
      marginBottom: "1rem" 
    }}>
      <h2>🔍 My Token</h2>
      
      {loading && <p>Loading...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}
      
      {token && (
        <div style={{ 
          padding: "1rem", 
          background: "#f8f9fa", 
          borderRadius: "4px",
          border: `2px solid ${getStatusColor(token.status)}`
        }}>
          <div style={{ marginBottom: "0.5rem" }}>
            <strong>Name:</strong> {token.patient_name}
          </div>
          <div style={{ marginBottom: "0.5rem" }}>
            <strong>CNIC:</strong> {token.cnic}
          </div>
          <div style={{ 
            fontSize: "1.5rem", 
            fontWeight: "bold", 
            margin: "1rem 0",
            color: "#007bff"
          }}>
            Token #{token.number}
          </div>
          <div style={{ 
            padding: "0.5rem", 
            background: getStatusColor(token.status), 
            color: "white",
            borderRadius: "4px",
            fontWeight: "bold",
            textAlign: "center"
          }}>
            {getStatusText(token.status)}
          </div>
          {token.counter_id && (
            <div style={{ marginTop: "0.5rem", textAlign: "center" }}>
              <strong>Counter:</strong> {token.counter_id}
            </div>
          )}
        </div>
      )}
    </div>
  );
}