import { useState, useEffect, useRef } from "react";

import Login from "./Login";

import Register from "./Register";

const UNITS = {
  Length: [
    { label: "Millimeter", value: "MILLIMETER" },
    { label: "Centimeter", value: "CENTIMETER" },
    { label: "Meter", value: "METER" },
    { label: "Kilometer", value: "KILOMETER" }
  ],

  Weight: [
    { label: "Milligram", value: "MILLIGRAM" },
    { label: "Gram", value: "GRAM" },
    { label: "Kilogram", value: "KILOGRAM" },
    { label: "Pound", value: "POUND" }
  ],

  Temperature: [
    { label: "Celsius", value: "CELSIUS" },
    { label: "Fahrenheit", value: "FAHRENHEIT" },
    { label: "Kelvin", value: "KELVIN" }
  ],

  Volume: [
    { label: "Milliliter", value: "MILLILITER" },
    { label: "Liter", value: "LITER" },
    { label: "Cubic Meter", value: "CUBIC_METER" },
    { label: "Gallon", value: "GALLON" }
  ],
};

const ARITHMETIC_MAP = {
  add: "ADD",
  subtract: "SUBTRACT",
  multiply: "MULTIPLY",
  divide: "DIVIDE",
};

const TYPE_ICONS = {
  Length: "📐",
  Weight: "⚖️",
  Temperature: "🌡️",
  Volume: "🧪",
};

const ACTION_ICONS = {
  Conversion: "⇄",
  Comparison: "≷",
  Arithmetic: "±",
};

const API_BASE = "http://localhost:8080/api/quantity";

async function callApi(
  action,
  selectedType,
  fromValue,
  fromUnit,
  toUnit,
  secondValue,
  operator
) {
  const endpointMap = {
    Conversion: "convert",
    Comparison: "compare",
    Arithmetic: "arithmetic",
  };

  const body = {
    unit1: fromUnit,
    value1: Number(fromValue),
    unit2: toUnit,
    operationType: action.toUpperCase(),
  };

  if (action !== "Conversion") {
    body.value2 = Number(secondValue);
  }

  if (action === "Arithmetic") {
    body.arithmeticType = ARITHMETIC_MAP[operator];
  }

  const token = localStorage.getItem("token");

  const res = await fetch(`${API_BASE}/${endpointMap[action]}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text);
  }

  return res.json();
}

async function fetchHistory() {
  const token = localStorage.getItem("token");

  const res = await fetch(
    "http://localhost:8080/api/quantity/history",
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!res.ok) {
    throw new Error("Failed to fetch history");
  }

  return res.json();
}

export default function QuantityMeasurement() {
  const [selectedType, setSelectedType] = useState(null);

  const [selectedAction, setSelectedAction] = useState(null);

  const [fromValue, setFromValue] = useState("");

  const [secondValue, setSecondValue] = useState("");

  const [fromUnit, setFromUnit] = useState("");

  const [toUnit, setToUnit] = useState("");

  const [operator, setOperator] = useState("add");

  const [result, setResult] = useState(null);

  const [resultUnit, setResultUnit] = useState("");

  const [history, setHistory] = useState([]);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const resultRef = useRef(null);

  const [isAuthenticated, setIsAuthenticated] =
    useState(
      !!localStorage.getItem("token")
    );

  const [showRegister, setShowRegister] =
    useState(false);

  useEffect(() => {
    if (selectedType) {
      const units = UNITS[selectedType];

      setFromUnit(units[0].value);

      setToUnit(units[1]?.value || units[0].value);

      setResult(null);

      setResultUnit("");

      setError("");
    }
  }, [selectedType]);

  useEffect(() => {
    setResult(null);

    setResultUnit("");

    setError("");
  }, [selectedAction]);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const data = await fetchHistory();

      const formatted = data.map((item) => {
        if (item.operationType === "CONVERSION") {
          return `${item.value1} ${item.unit1} → ${item.outputValue} ${item.unit2}`;
        }

        if (item.operationType === "COMPARISON") {
          return `${item.value1} ${item.unit1} vs ${item.value2} ${item.unit2} = ${item.outputValue}`;
        }

        return `${item.value1} ${item.unit1} ${item.arithmeticType} ${item.value2} ${item.unit2} = ${item.outputValue}`;
      });

      setHistory(formatted);
    } catch (error) {
      console.log(error);
    }
  };

  const handleConvert = async () => {
    if (!selectedType || !selectedAction || !fromValue) {
      setError("Please fill in all required fields.");
      return;
    }

    setLoading(true);

    setError("");

    try {
      const data = await callApi(
        selectedAction,
        selectedType,
        fromValue,
        fromUnit,
        toUnit,
        secondValue,
        operator
      );

      setResult(data.outputValue);

      setResultUnit(data.unit2);

      const entry = buildHistoryEntry(data);

      setHistory(prev => [entry, ...prev.slice(0, 9)]);

      setTimeout(() => {
        resultRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "nearest"
        });
      }, 100);

    } catch (e) {
      setError(e.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const buildHistoryEntry = (data) => {
    if (selectedAction === "Conversion")
      return `${fromValue} ${fromUnit} → ${data.outputValue ?? "?"} ${data.unit2 || toUnit}`;

    if (selectedAction === "Comparison")
      return `${fromValue} ${fromUnit} vs ${secondValue} ${toUnit} = ${data.outputValue}`;

    if (selectedAction === "Arithmetic") {
      const symbols = {
        add: "+",
    subtract: "-",
        multiply: "*",
        divide: "/",
      };

      return `${fromValue} ${fromUnit} ${symbols[operator]} ${secondValue} ${toUnit} = ${data.outputValue ?? "?"}`;
    }

    return JSON.stringify(data);
  };

  const units = selectedType ? UNITS[selectedType] : [];

  const isComparison = selectedAction === "Comparison";

  const isArithmetic = selectedAction === "Arithmetic";

  const showSecondInput =
    isComparison || isArithmetic;

  if (!isAuthenticated) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          background: "#F0F2F5",
          flexDirection: "column",
          gap: 20,
        }}
      >
        {showRegister ? (
          <Register />
        ) : (
          <Login
            setIsAuthenticated={
              setIsAuthenticated
            }
          />
        )}

        <button
          onClick={() =>
            setShowRegister(!showRegister)
          }
          style={{
            padding: "10px 18px",
            border: "none",
            borderRadius: 8,
            background: "#6366F1",
            color: "white",
            cursor: "pointer",
          }}
        >
          {showRegister
            ? "Already have an account?"
            : "Create Account"}
        </button>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <div style={styles.blob1} />

      <div style={styles.blob2} />

      <header style={styles.header}>
  <div style={styles.headerInner}>

    <div></div>

    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 16,
        justifySelf: "center",
      }}
    >
      

      <div>
        <h1 style={styles.headerTitle}>
          Quantity Measurement
        </h1>

        <p style={styles.headerSub}>
          Unit conversions, comparisons & arithmetic
        </p>
      </div>
    </div>

    <div style={{ justifySelf: "end" }}>
      <button
        onClick={() => {
          localStorage.removeItem("token");

          setIsAuthenticated(false);
        }}
        style={{
          padding: "8px 14px",
          border: "none",
          borderRadius: 8,
          background: "#EF4444",
          color: "white",
          cursor: "pointer",
          fontWeight: 600,
        }}
      >
        Logout
      </button>
    </div>

  </div>
</header>

      <main style={styles.container}>
        <SectionLabel text="CHOOSE TYPE" />

        <div style={styles.typeGrid}>
          {Object.keys(UNITS).map(type => (
            <button
              key={type}
              onClick={() => setSelectedType(type)}
              style={{
                ...styles.typeCard,
                ...(selectedType === type
                  ? styles.typeCardActive
                  : {}),
              }}
            >
              <span style={styles.typeIcon}>
                {TYPE_ICONS[type]}
              </span>

              <span style={styles.typeLabel}>
                {type}
              </span>
            </button>
          ))}
        </div>

        <SectionLabel text="CHOOSE ACTION" />

        <div style={styles.actionRow}>
          {[
            "Conversion",
            "Comparison",
            "Arithmetic"
          ].map(action => (
            <button
              key={action}
              onClick={() =>
                setSelectedAction(action)
              }
              style={{
                ...styles.actionBtn,
                ...(selectedAction === action
                  ? styles.actionBtnActive
                  : {}),
              }}
            >
              <span style={styles.actionIcon}>
                {ACTION_ICONS[action]}
              </span>

              {action}
            </button>
          ))}
        </div>

        {selectedType && selectedAction && (
          <>
            <SectionLabel
              text={selectedAction.toUpperCase()}
            />

            <div style={styles.inputRow}>
              <div style={styles.inputCard}>
                <label style={styles.inputLabel}>
                  FROM
                </label>

                <input
                  type="number"
                  value={fromValue}
                  onChange={e =>
                    setFromValue(e.target.value)
                  }
                  style={styles.bigInput}
                />

                <select
                  value={fromUnit}
                  onChange={e =>
                    setFromUnit(e.target.value)
                  }
                  style={styles.select}
                >
                  {units.map(u => (
                    <option
                      key={u.value}
                      value={u.value}
                    >
                      {u.label}
                    </option>
                  ))}
                </select>
              </div>

              <div style={styles.operatorBox}>
                {isArithmetic ? (
                  <select
                    value={operator}
                    onChange={e =>
                      setOperator(e.target.value)
                    }
                    style={styles.operatorSelect}
                  >
                    <option value="add">
                      + Add
                    </option>

                    <option value="subtract">
                      - Sub
                    </option>

                    <option value="multiply">
                      * Mul
                    </option>

                    <option value="divide">
                      ÷ Div
                    </option>
                  </select>
                ) : (
                  <div style={styles.arrowBadge}>
                    {isComparison ? "VS" : "→"}
                  </div>
                )}
              </div>

              <div style={styles.inputCard}>
                <label style={styles.inputLabel}>
                  {showSecondInput
                    ? "VALUE 2"
                    : "TO"}
                </label>

                <input
                  type="number"
                  value={
                    showSecondInput
                      ? secondValue
                      : ""
                  }
                  onChange={
                    showSecondInput
                      ? e =>
                          setSecondValue(
                            e.target.value
                          )
                      : undefined
                  }
                  readOnly={!showSecondInput}
                  style={styles.bigInput}
                />

                <select
                  value={toUnit}
                  onChange={e =>
                    setToUnit(e.target.value)
                  }
                  style={styles.select}
                >
                  {units.map(u => (
                    <option
                      key={u.value}
                      value={u.value}
                    >
                      {u.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {error && (
              <div style={styles.errorBox}>
                {error}
              </div>
            )}

            <button
              onClick={handleConvert}
              disabled={loading}
              style={styles.convertBtn}
            >
              {loading
                ? "Processing..."
                : `Run ${selectedAction}`}
            </button>
          </>
        )}

        <SectionLabel text="HISTORY" />

        <div>
          {history.length > 0 ? (
            <ul style={styles.historyList}>
              {history.map((item, index) => (
                <li
                  key={index}
                  style={styles.historyItem}
                >
                  <span
                    style={styles.historyDot}
                  ></span>

                  {item}
                </li>
              ))}
            </ul>
          ) : (
            <div style={styles.historyEmpty}>
              No history available
            </div>
          )}
        </div>

        <SectionLabel text="RESULT" />

        <div
          ref={resultRef}
          style={styles.resultPanel}
        >
          {result !== null ? (
            <>
              <span style={styles.resultValue}>
                {result}
              </span>

              <span style={styles.resultUnit}>
                {resultUnit}
              </span>
            </>
          ) : (
            <span style={styles.resultEmpty}>
              Run a calculation to see the
              result
            </span>
          )}
        </div>
      </main>
    </div>
  );
}

function SectionLabel({ text }) {
  return (
    <div style={styles.sectionLabel}>
      {text}
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#F0F2F5",
    fontFamily: "'Segoe UI', system-ui, sans-serif",
    position: "relative",
    overflow: "hidden",
  },

  blob1: {
    position: "fixed",
    top: -120,
    right: -120,
    width: 350,
    height: 350,
    borderRadius: "50%",
    background:
      "radial-gradient(circle, rgba(99,102,241,0.12), transparent 70%)",
    pointerEvents: "none",
  },

  blob2: {
    position: "fixed",
    bottom: -100,
    left: -80,
    width: 300,
    height: 300,
    borderRadius: "50%",
    background:
      "radial-gradient(circle, rgba(99,102,241,0.08), transparent 70%)",
    pointerEvents: "none",
  },

  header: {
    background: "#ffffff",
    borderBottom: "2px solid #E0E4ED",
    padding: "16px 0",
    position: "sticky",
    top: 0,
    zIndex: 100,
    boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
  },

  headerInner: {
  width: "80%",
  margin: "auto",
  display: "grid",
  gridTemplateColumns: "1fr auto 1fr",
  alignItems: "center",
},

  headerTitle: {
    margin: 0,
    fontSize: 22,
    fontWeight: 800,
    color: "#2C2C3E",
    letterSpacing: 0.5,
  },

  headerSub: {
    margin: 0,
    fontSize: 12,
    color: "#888EA8",
    letterSpacing: 1,
  },

  container: {
    width: "80%",
    margin: "auto",
    padding: "30px 0 60px",
  },

  sectionLabel: {
    marginTop: 28,
    marginBottom: 12,
    fontWeight: 700,
    color: "#888EA8",
    letterSpacing: 1.5,
    fontSize: 11,
    textTransform: "uppercase",
  },

  typeGrid: {
    display: "flex",
    gap: 14,
  },

  typeCard: {
    flex: 1,
    background: "white",
    border: "2px solid transparent",
    borderRadius: 14,
    padding: "20px 10px",
    cursor: "pointer",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 8,
    boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
    transition: "all 0.18s ease",
    fontSize: 14,
    fontWeight: 600,
    color: "#2C2C3E",
  },

  typeCardActive: {
    background: "#EEF2FF",
    border: "2px solid #6366F1",
    boxShadow:
      "0 4px 16px rgba(99,102,241,0.15)",
    transform: "translateY(-3px)",
  },

  typeIcon: {
    fontSize: 26,
  },

  typeLabel: {
    fontSize: 13,
    fontWeight: 700,
  },

  actionRow: {
    display: "flex",
    gap: 12,
  },

  actionBtn: {
    flex: 1,
    padding: "12px 8px",
    border: "2px solid #E0E4ED",
    borderRadius: 10,
    background: "white",
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
    color: "#2C2C3E",
    transition: "all 0.18s",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    boxShadow: "0 2px 6px rgba(0,0,0,0.04)",
  },

  actionBtnActive: {
    background: "#6366F1",
    borderColor: "#6366F1",
    color: "white",
    boxShadow:
      "0 4px 12px rgba(99,102,241,0.3)",
  },

  actionIcon: {
    fontSize: 18,
  },

  inputRow: {
    display: "flex",
    gap: 20,
    alignItems: "stretch",
  },

  inputCard: {
    flex: 1,
    background: "white",
    borderRadius: 14,
    padding: "24px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
    display: "flex",
    flexDirection: "column",
    gap: 12,
  },

  inputLabel: {
    fontWeight: 700,
    fontSize: 10,
    letterSpacing: 1.5,
    color: "#888EA8",
    textTransform: "uppercase",
  },

  bigInput: {
    width: "100%",
    fontSize: 36,
    fontWeight: 800,
    border: "none",
    outline: "none",
    color: "#1a1a2e",
    background: "transparent",
    boxSizing: "border-box",
    fontFamily: "'Segoe UI', sans-serif",
  },

  select: {
    width: "100%",
    padding: "10px 14px",
    fontSize: 14,
    borderRadius: 8,
    border: "1.5px solid #E0E4ED",
    color: "#2C2C3E",
    background: "#F8F9FB",
    fontFamily: "inherit",
    outline: "none",
    cursor: "pointer",
  },

  operatorBox: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    minWidth: 80,
  },

  operatorSelect: {
    padding: "10px 12px",
    fontSize: 15,
    borderRadius: 10,
    border: "2px solid #6366F1",
    color: "#6366F1",
    fontWeight: 700,
    background: "#EEF2FF",
    outline: "none",
    cursor: "pointer",
    fontFamily: "inherit",
    textAlign: "center",
  },

  arrowBadge: {
    width: 52,
    height: 52,
    borderRadius: "50%",
    background: "#EEF2FF",
    border: "2px solid #6366F1",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 18,
    fontWeight: 800,
    color: "#6366F1",
  },

  convertBtn: {
    marginTop: 20,
    width: "100%",
    padding: "16px",
    fontSize: 15,
    fontWeight: 700,
    border: "none",
    borderRadius: 12,
    background: "#6366F1",
    color: "white",
    cursor: "pointer",
    letterSpacing: 1,
    fontFamily: "inherit",
    boxShadow:
      "0 4px 14px rgba(99,102,241,0.35)",
  },

  errorBox: {
    marginTop: 12,
    padding: "12px 16px",
    borderRadius: 10,
    background: "#FFF0F0",
    border: "1.5px solid #FECACA",
    color: "#DC2626",
    fontSize: 13,
    fontWeight: 500,
  },

  resultPanel: {
    background: "white",
    borderRadius: 14,
    padding: "28px 30px",
    display: "flex",
    alignItems: "baseline",
    gap: 12,
    flexWrap: "wrap",
    boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
    minHeight: 80,
  },

  resultValue: {
    fontSize: 42,
    fontWeight: 800,
    color: "#6366F1",
  },

  resultUnit: {
    fontSize: 20,
    color: "#888EA8",
    fontWeight: 500,
  },

  resultEmpty: {
    fontSize: 16,
    color: "#C4C9D9",
    fontStyle: "italic",
  },

  historyList: {
    listStyle: "none",
    padding: 0,
    margin: "0 0 40px",
    display: "flex",
    flexDirection: "column",
    gap: 10,
  },

  historyItem: {
    background: "white",
    borderRadius: 10,
    padding: "14px 20px",
    color: "#2C2C3E",
    fontSize: 14,
    boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
    display: "flex",
    alignItems: "center",
    gap: 12,
  },

  historyDot: {
    width: 8,
    height: 8,
    borderRadius: "50%",
    background: "#6366F1",
    flexShrink: 0,
  },

  historyEmpty: {
    color: "#888EA8",
    fontStyle: "italic",
    fontSize: 14,
  },
};