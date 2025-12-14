import { useEffect, useState } from "react";
import { getQueueStatus } from "../api";

export default function QueueStatus() {
  const [status, setStatus] = useState(null);

  const loadStatus = async () => {
    // Get patient info from localStorage if available
    const patientName = localStorage.getItem("patient_name");
    const patientCnic = localStorage.getItem("patient_cnic");
    
    const data = await getQueueStatus(patientName, patientCnic);
    setStatus(data);
  };

  useEffect(() => {
    loadStatus();
    const id = setInterval(loadStatus, 3000); // Update every 3 seconds
    return () => clearInterval(id);
  }, []);

  return (
    <div style={{ 
      border: "2px solid #007bff", 
      padding: "1rem", 
      borderRadius: "8px", 
      marginBottom: "1rem",
      background: "#f8f9fa"
    }}>
      <h2>📊 Queue Status</h2>
      {status && (
        <div>
          <div style={{ marginBottom: "1rem" }}>
            <h3 style={{ margin: "0.5rem 0", color: "#007bff" }}>Now Serving:</h3>
            {status.current_number ? (
              <div style={{ fontSize: "2rem", fontWeight: "bold" }}>
                Token #{status.current_number}
                {status.current_patient && (
                  <div style={{ fontSize: "1rem", color: "#555" }}>
                    Patient: {status.current_patient}
                  </div>
                )}
              </div>
            ) : (
              <p style={{ fontSize: "1.2rem", color: "#888" }}>No token being served</p>
            )}
          </div>
          
          <div style={{ borderTop: "1px solid #ddd", paddingTop: "1rem" }}>
            <p style={{ margin: "0.25rem 0" }}>
              <strong>People Waiting:</strong> {status.waiting_count}
            </p>
            {status.your_position && (
              <p style={{ margin: "0.25rem 0", color: "#28a745", fontWeight: "bold" }}>
                Your Position in Queue: #{status.your_position}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
