import { useState } from "react";
import { takeToken } from "../api";

export default function TakeTokenForm() {
  const [patientName, setPatientName] = useState("");
  const [cnic, setCnic] = useState("");
  const [lastToken, setLastToken] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleTake = async (e) => {
    e.preventDefault();
    setError("");
    
    if (!patientName.trim()) {
      setError("Please enter your name");
      return;
    }
    if (!cnic.trim()) {
      setError("Please enter your CNIC");
      return;
    }
    
    setLoading(true);
    try {
      const data = await takeToken(patientName.trim(), cnic.trim());
      setLastToken(data);
      
      // Save to localStorage so "My Token" can retrieve it
      localStorage.setItem("patient_name", data.patient_name);
      localStorage.setItem("patient_cnic", data.cnic);
      
      // Clear form
      setPatientName("");
      setCnic("");
    } catch (err) {
      setError("Failed to get token. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ border: "1px solid #ddd", padding: "1rem", borderRadius: "8px", marginBottom: "1rem" }}>
      <h2>🎫 Take Token</h2>
      <form onSubmit={handleTake}>
        <div style={{ marginBottom: "0.5rem" }}>
          <label>
            Patient Name: <br />
            <input
              type="text"
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              placeholder="Enter your name"
              style={{ padding: "0.5rem", width: "100%", maxWidth: "300px" }}
            />
          </label>
        </div>
        
        <div style={{ marginBottom: "1rem" }}>
          <label>
            CNIC (13 digits): <br />
            <input
              type="text"
              value={cnic}
              onChange={(e) => setCnic(e.target.value)}
              placeholder="e.g. 1234567890123"
              maxLength="13"
              style={{ padding: "0.5rem", width: "100%", maxWidth: "300px" }}
            />
          </label>
        </div>
        
        <button 
          type="submit" 
          disabled={loading}
          style={{
            padding: "0.5rem 1.5rem",
            background: "#007bff",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: loading ? "not-allowed" : "pointer"
          }}
        >
          {loading ? "Getting Token..." : "Get Token"}
        </button>
      </form>
      
      {error && <p style={{ color: "red", marginTop: "0.5rem" }}>{error}</p>}
      
      {lastToken && (
        <div style={{ marginTop: "1rem", padding: "1rem", background: "#d4edda", borderRadius: "4px" }}>
          <h3 style={{ margin: "0 0 0.5rem 0" }}>✅ Token Issued!</h3>
          <p style={{ margin: "0.25rem 0" }}><strong>Name:</strong> {lastToken.patient_name}</p>
          <p style={{ margin: "0.25rem 0" }}><strong>Token Number:</strong> #{lastToken.token_number}</p>
          <p style={{ margin: "0.25rem 0", fontSize: "0.9rem", color: "#555" }}>
            Please wait for your number to be called.
          </p>
        </div>
      )}
    </div>
  );
}
