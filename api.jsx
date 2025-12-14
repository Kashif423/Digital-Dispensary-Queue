import axios from "axios";

const API_BASE = "http://localhost:8000";

export async function takeToken(patientName, cnic) {
  const res = await axios.post(`${API_BASE}/tokens`, {
    patient_name: patientName,
    cnic: cnic
  });
  return res.data;
}

export async function getQueueStatus(patientName = null, cnic = null) {
  const params = {};
  if (patientName && cnic) {
    params.patient_name = patientName;
    params.cnic = cnic;
  }
  const res = await axios.get(`${API_BASE}/queue/status`, { params });
  return res.data;
}

export async function getPatientToken(patientName, cnic) {
  const res = await axios.get(`${API_BASE}/tokens/patient/${patientName}/${cnic}`);
  return res.data;
}

export async function getWaitingTokens() {
  const res = await axios.get(`${API_BASE}/staff/waiting-tokens`);
  return res.data;
}

export async function callNext(counterId) {
  const res = await axios.post(`${API_BASE}/staff/call-next`, null, {
    params: { counter_id: counterId }
  });
  return res.data;
}

export async function serveToken(tokenId) {
  const res = await axios.post(`${API_BASE}/staff/serve/${tokenId}`);
  return res.data;
}

export async function skipToken(tokenId) {
  const res = await axios.post(`${API_BASE}/staff/skip/${tokenId}`);
  return res.data;
}

export async function createCounter(name) {
  const res = await axios.post(`${API_BASE}/counters`, { name });
  return res.data;
}

export async function listCounters() {
  const res = await axios.get(`${API_BASE}/counters`);
  return res.data;
}
