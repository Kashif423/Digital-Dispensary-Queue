import { useEffect, useState } from "react";
import {
  callNext,
  serveToken,
  skipToken,
  createCounter,
  listCounters,
  getWaitingTokens
} from "../api";

export default function StaffPanel() {
  const [counters, setCounters] = useState([]);
  const [waitingTokens, setWaitingTokens] = useState([]);
  const [newCounterName, setNewCounterName] = useState("");
  const [lastAction, setLastAction] = useState("");
  const [currentToken, setCurrentToken] = useState(null);

  const loadCounters = async () => {
    const data = await listCounters();
    setCounters(data);
  };

  const loadWaitingTokens = async () => {
    try {
      const data = await getWaitingTokens();
      setWaitingTokens(data);
    } catch (e) {
      setWaitingTokens([]);
    }
  };

  useEffect(() => {
    loadCounters();
    loadWaitingTokens();
    
    const id = setInterval(loadWaitingTokens, 3000);
    return () => clearInterval(id);
  }, []);

  const handleCreateCounter = async () => {
    if (!newCounterName.trim()) return;
    await createCounter(newCounterName.trim());
    setNewCounterName("");
    loadCounters();
  };

  const handleCallNext = async (counterId) => {
    try {
      const data = await callNext(counterId);
      setCurrentToken({ 
        id: data.token_id, 
        number: data.number,
        patient_name: data.patient_name 
      });
      setLastAction(`Called token #${data.number} (${data.patient_name}) to counter ${counterId}`);
      loadWaitingTokens();
    } catch {
      setLastAction("No waiting tokens in queue");
      setCurrentToken(null);
    }
  };

  const handleServe = async () => {
    if (!currentToken) return;
    await serveToken(currentToken.id);
    setLastAction(`Served token #${currentToken.number} (${currentToken.patient_name})`);
    setCurrentToken(null);
    loadWaitingTokens();
  };

  const handleSkip = async () => {
    if (!currentToken) return;
    await skipToken(currentToken.id);
    setLastAction(`Skipped token #${currentToken.number} (${currentToken.patient_name})`);
    setCurrentToken(null);
    loadWaitingTokens();
  };

  return (
    <div style={{ 
      border: "2px solid #dc3545", 
      padding: "1rem", 
      borderRadius: "8px",
      background: "#fff3cd"
    }}>
      <h2>👨‍⚕️ Staff Panel</h2>
      <p style={{ color: "#856404", fontSize: "0.9rem" }}>
        ⚠️ Staff only - for managing queue and calling patients
      </p>

      <div style={{ marginBottom: "1.5rem", padding: "1rem", background: "white", borderRadius: "4px" }}>
        <h3>Counters</h3>
        <div style={{ marginBottom: "1rem" }}>
          <input
            value={newCounterName}
            onChange={(e) => setNewCounterName(e.target.value)}
            placeholder="Counter name (e.g. Counter 1)"
            style={{ padding: "0.5rem", marginRight: "0.5rem" }}
          />
          <button 
            onClick={handleCreateCounter}
            style={{ padding: "0.5rem 1rem", background: "#28a745", color: "white", border: "none", borderRadius: "4px" }}
          >
            Add Counter
          </button>
        </div>
        <div>
          {counters.map((c) => (
            <div key={c.id} style={{ 
              marginBottom: "0.5rem", 
              padding: "0.5rem", 
              background: "#f8f9fa",
              borderRadius: "4px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center"
            }}>
              <strong>{c.name}</strong>
              <button 
                onClick={() => handleCallNext(c.id)}
                style={{ 
                  padding: "0.5rem 1rem", 
                  background: "#007bff", 
                  color: "white", 
                  border: "none", 
                  borderRadius: "4px",
                  cursor: "pointer"
                }}
              >
                📢 Call Next
              </button>
            </div>
          ))}
        </div>
      </div>

      <div style={{ marginBottom: "1.5rem", padding: "1rem", background: "white", borderRadius: "4px" }}>
        <h3>Currently Serving</h3>
        {currentToken ? (
          <div style={{ background: "#d4edda", padding: "1rem", borderRadius: "4px" }}>
            <p style={{ margin: "0.25rem 0" }}><strong>Token:</strong> #{currentToken.number}</p>
            <p style={{ margin: "0.25rem 0" }}><strong>Patient:</strong> {currentToken.patient_name}</p>
            <div style={{ marginTop: "1rem" }}>
              <button 
                onClick={handleServe}
                style={{ 
                  padding: "0.5rem 1rem", 
                  background: "#28a745", 
                  color: "white", 
                  border: "none", 
                  borderRadius: "4px",
                  marginRight: "0.5rem",
                  cursor: "pointer"
                }}
              >
                ✅ Mark Served
              </button>
              <button 
                onClick={handleSkip}
                style={{ 
                  padding: "0.5rem 1rem", 
                  background: "#ffc107", 
                  color: "black", 
                  border: "none", 
                  borderRadius: "4px",
                  cursor: "pointer"
                }}
              >
                ⏭️ Skip
              </button>
            </div>
          </div>
        ) : (
          <p style={{ color: "#888" }}>No token currently being served</p>
        )}
      </div>

      <div style={{ marginBottom: "1rem", padding: "1rem", background: "white", borderRadius: "4px" }}>
        <h3>Waiting Queue ({waitingTokens.length})</h3>
        {waitingTokens.length > 0 ? (
          <div style={{ maxHeight: "200px", overflowY: "auto" }}>
            {waitingTokens.map((token) => (
              <div 
                key={token.id} 
                style={{ 
                  padding: "0.5rem", 
                  borderBottom: "1px solid #ddd",
                  display: "flex",
                  justifyContent: "space-between"
                }}
              >
                <span><strong>#{token.number}</strong> - {token.patient_name}</span>
                <span style={{ color: "#888", fontSize: "0.9rem" }}>{token.cnic}</span>
              </div>
            ))}
          </div>
        ) : (
          <p style={{ color: "#888" }}>No patients waiting</p>
        )}
      </div>

      {lastAction && (
        <div style={{ padding: "0.5rem", background: "#d1ecf1", borderRadius: "4px", fontSize: "0.9rem" }}>
          <strong>Last action:</strong> {lastAction}
        </div>
      )}
    </div>
  );
}
