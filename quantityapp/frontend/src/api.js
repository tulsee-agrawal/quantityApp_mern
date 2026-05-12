const BASE_URL = "http://localhost:8080/api/quantity";



export async function getUnitsByType(unitType) {
  const res = await fetch(`${BASE_URL}/units/${unitType}`);
  if (!res.ok) throw new Error("Failed to load units");
  return res.json();
}


export async function convertQuantity(payload) {
  const res = await fetch(`${BASE_URL}/convert`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error("Conversion failed");
  return res.json();
}

export async function compareQuantity(payload) {
  const res = await fetch(`${BASE_URL}/compare`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error("Comparison failed");
  return res.json();
}

export async function arithmeticQuantity(payload) {
  const res = await fetch(`${BASE_URL}/arithmetic`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error("Arithmetic failed");
  return res.json();
}

/* ───────── History ───────── */

export async function getHistory() {
  const res = await fetch(`${BASE_URL}/history`);
  if (!res.ok) throw new Error("Failed to load history");
  return res.json();
}
``