import React, { useState, useMemo } from "react";

const LIMITS = {
  amount: { min: 10000, max: 10000000, step: 5000, label: "Loan Amount (₹)" },
  rate: { min: 0, max: 36, step: 0.1, label: "Interest Rate (% p.a.)" },
  tenureMonths: { min: 1, max: 360, step: 1, label: "Tenure (Months)" },
  tenureYears: { min: 1 / 12, max: 30, step: 1 / 12, label: "Tenure (Years)" },
};

const formatINR = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(value || 0));

export default function EmiCalculator() {
  const [amountInput, setAmountInput] = useState("500000");
  const [rateInput, setRateInput] = useState("10.5");
  const [tenureInput, setTenureInput] = useState("36");
  const [tenureUnit, setTenureUnit] = useState("months"); // "months" | "years"
  const [touched, setTouched] = useState({});

  const errors = useMemo(() => {
    const errs = {};
    const amount = Number(amountInput);
    const rate = Number(rateInput);
    const tenure = Number(tenureInput);
    const tLimit =
      tenureUnit === "years" ? LIMITS.tenureYears : LIMITS.tenureMonths;

    if (amountInput.trim() === "" || Number.isNaN(amount)) {
      errs.amount = "Enter a valid loan amount.";
    } else if (amount < LIMITS.amount.min || amount > LIMITS.amount.max) {
      errs.amount = `Amount must be between ${formatINR(LIMITS.amount.min)} and ${formatINR(LIMITS.amount.max)}.`;
    }

    if (rateInput.trim() === "" || Number.isNaN(rate)) {
      errs.rate = "Enter a valid annual interest rate.";
    } else if (rate < LIMITS.rate.min || rate > LIMITS.rate.max) {
      errs.rate = `Interest rate must be between ${LIMITS.rate.min}% and ${LIMITS.rate.max}%.`;
    }

    if (tenureInput.trim() === "" || Number.isNaN(tenure) || Math.abs((tenureUnit === "years" ? tenure * 12 : tenure) - Math.round(tenureUnit === "years" ? tenure * 12 : tenure)) > 1e-8) {
      errs.tenure = `Enter a tenure equivalent to whole months.`;
    } else if (tenure < tLimit.min || tenure > tLimit.max) {
      errs.tenure = `Tenure must be between ${tenureUnit === "years" ? "1/12" : tLimit.min} and ${tLimit.max} ${tenureUnit}.`;
    }

    return errs;
  }, [amountInput, rateInput, tenureInput, tenureUnit]);

  const isValid = Object.keys(errors).length === 0;

  const summary = useMemo(() => {
    if (!isValid) {
      return { emi: 0, totalInterest: 0, totalPayable: 0, principalRatio: 100 };
    }

    const principal = Number(amountInput);
    const annualRate = Number(rateInput);
    const months =
      tenureUnit === "years" ? Math.round(Number(tenureInput) * 12) : Number(tenureInput);
    const monthlyRate = annualRate / 12 / 100;

    let emi = 0;
    if (monthlyRate === 0) {
      emi = principal / months;
    } else {
      const factor = Math.pow(1 + monthlyRate, months);
      emi = (principal * monthlyRate * factor) / (factor - 1);
    }

    const totalPayable = emi * months;
    const totalInterest = Math.max(0, totalPayable - principal);
    const principalRatio =
      totalPayable > 0 ? Math.round((principal / totalPayable) * 100) : 100;

    return { emi, totalInterest, totalPayable, principalRatio };
  }, [amountInput, rateInput, tenureInput, tenureUnit, isValid]);

  const handleUnitSwitch = (nextUnit) => {
    if (nextUnit === tenureUnit) return;
    const current = Number(tenureInput);
    if (!Number.isNaN(current) && current > 0) {
      const converted =
        nextUnit === "years"
          ? current / 12
          : Math.round(current * 12);
      setTenureInput(String(converted));
    }
    setTenureUnit(nextUnit);
  };

  const handleReset = () => {
    setAmountInput("500000");
    setRateInput("10.5");
    setTenureInput("36");
    setTenureUnit("months");
    setTouched({});
  };

  const activeTenureLimit =
    tenureUnit === "years" ? LIMITS.tenureYears : LIMITS.tenureMonths;

  return (
    <section
      aria-labelledby="emi-calc-heading"
      style={styles.card}
    >
      <header style={styles.header}>
        <div>
          <h1 id="emi-calc-heading" style={styles.title}>
            Loan EMI Calculator
          </h1>
          <p style={styles.subtitle}>
            Estimate your monthly installment and total interest payable
          </p>
        </div>
        <button type="button" onClick={handleReset} style={styles.resetBtn}>
          Reset
        </button>
      </header>

      <div style={styles.grid}>
        {/* Inputs Column */}
        <div style={styles.inputsCol}>
          {/* Loan Amount */}
          <div style={styles.field}>
            <div style={styles.labelRow}>
              <label htmlFor="loan-amount" style={styles.label}>
                {LIMITS.amount.label}
              </label>
              <input
                id="loan-amount"
                type="number"
                inputMode="numeric"
                min={LIMITS.amount.min}
                max={LIMITS.amount.max}
                step={LIMITS.amount.step}
                value={amountInput}
                onBlur={() => setTouched((t) => ({ ...t, amount: true }))}
                onChange={(e) => setAmountInput(e.target.value)}
                aria-invalid={Boolean(errors.amount)}
                style={{
                  ...styles.numInput,
                  ...(errors.amount ? styles.inputError : {}),
                }}
              />
            </div>
            <input
              type="range"
              aria-label="Loan amount slider"
              min={LIMITS.amount.min}
              max={LIMITS.amount.max}
              step={LIMITS.amount.step}
              value={
                Number.isNaN(Number(amountInput))
                  ? LIMITS.amount.min
                  : Math.min(
                      LIMITS.amount.max,
                      Math.max(LIMITS.amount.min, Number(amountInput))
                    )
              }
              onChange={(e) => setAmountInput(e.target.value)}
              style={styles.slider}
            />
            <div style={styles.rangeHints}>
              <span>₹10K</span>
              <span>₹1 Cr</span>
            </div>
            {(touched.amount || errors.amount) && errors.amount && (
              <p role="alert" style={styles.errorText}>
                {errors.amount}
              </p>
            )}
          </div>

          {/* Interest Rate */}
          <div style={styles.field}>
            <div style={styles.labelRow}>
              <label htmlFor="interest-rate" style={styles.label}>
                {LIMITS.rate.label}
              </label>
              <input
                id="interest-rate"
                type="number"
                inputMode="decimal"
                min={LIMITS.rate.min}
                max={LIMITS.rate.max}
                step={LIMITS.rate.step}
                value={rateInput}
                onBlur={() => setTouched((t) => ({ ...t, rate: true }))}
                onChange={(e) => setRateInput(e.target.value)}
                aria-invalid={Boolean(errors.rate)}
                style={{
                  ...styles.numInput,
                  ...(errors.rate ? styles.inputError : {}),
                }}
              />
            </div>
            <input
              type="range"
              aria-label="Interest rate slider"
              min={LIMITS.rate.min}
              max={LIMITS.rate.max}
              step={LIMITS.rate.step}
              value={
                Number.isNaN(Number(rateInput))
                  ? LIMITS.rate.min
                  : Math.min(
                      LIMITS.rate.max,
                      Math.max(LIMITS.rate.min, Number(rateInput))
                    )
              }
              onChange={(e) => setRateInput(e.target.value)}
              style={styles.slider}
            />
            <div style={styles.rangeHints}>
              <span>0%</span>
              <span>36%</span>
            </div>
            {(touched.rate || errors.rate) && errors.rate && (
              <p role="alert" style={styles.errorText}>
                {errors.rate}
              </p>
            )}
          </div>

          {/* Tenure */}
          <div style={styles.field}>
            <div style={styles.labelRow}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <label htmlFor="loan-tenure" style={styles.label}>
                  Tenure
                </label>
                <div role="group" aria-label="Tenure unit" style={styles.toggle}>
                  {["months", "years"].map((unit) => (
                    <button
                      key={unit}
                      type="button"
                      onClick={() => handleUnitSwitch(unit)}
                      aria-pressed={tenureUnit === unit}
                      style={{
                        ...styles.toggleBtn,
                        ...(tenureUnit === unit ? styles.toggleBtnActive : {}),
                      }}
                    >
                      {unit === "months" ? "Mo" : "Yr"}
                    </button>
                  ))}
                </div>
              </div>
              <input
                id="loan-tenure"
                type="number"
                inputMode="numeric"
                min={activeTenureLimit.min}
                max={activeTenureLimit.max}
                step="any"
                value={tenureInput}
                onBlur={() => setTouched((t) => ({ ...t, tenure: true }))}
                onChange={(e) => setTenureInput(e.target.value)}
                aria-invalid={Boolean(errors.tenure)}
                style={{
                  ...styles.numInput,
                  ...(errors.tenure ? styles.inputError : {}),
                }}
              />
            </div>
            <input
              type="range"
              aria-label="Loan tenure slider"
              min={activeTenureLimit.min}
              max={activeTenureLimit.max}
              step={activeTenureLimit.step}
              value={
                Number.isNaN(Number(tenureInput))
                  ? activeTenureLimit.min
                  : Math.min(
                      activeTenureLimit.max,
                      Math.max(activeTenureLimit.min, Number(tenureInput))
                    )
              }
              onChange={(e) => setTenureInput(e.target.value)}
              style={styles.slider}
            />
            <div style={styles.rangeHints}>
              <span>
                {activeTenureLimit.min} {tenureUnit}
              </span>
              <span>
                {activeTenureLimit.max} {tenureUnit}
              </span>
            </div>
            {(touched.tenure || errors.tenure) && errors.tenure && (
              <p role="alert" style={styles.errorText}>
                {errors.tenure}
              </p>
            )}
          </div>
        </div>

        {/* Results Column */}
        <div style={styles.resultsCol} aria-live="polite">
          <div style={styles.emiHero}>
            <span style={styles.emiLabel}>Monthly EMI</span>
            <strong style={styles.emiValue}>
              {isValid ? formatINR(summary.emi) : "—"}
            </strong>
          </div>

          <div style={styles.breakdown}>
            <div style={styles.statRow}>
              <span style={styles.statLabel}>
                <span style={{ ...styles.dot, background: "#0f766e" }} />
                Principal Amount
              </span>
              <span style={styles.statVal}>
                {isValid ? formatINR(Number(amountInput)) : "—"}
              </span>
            </div>
            <div style={styles.statRow}>
              <span style={styles.statLabel}>
                <span style={{ ...styles.dot, background: "#f59e0b" }} />
                Total Interest
              </span>
              <span style={styles.statVal}>
                {isValid ? formatINR(summary.totalInterest) : "—"}
              </span>
            </div>
            <div style={{ ...styles.statRow, ...styles.totalRow }}>
              <span style={styles.statLabel}>Total Payable</span>
              <span style={styles.statVal}>
                {isValid ? formatINR(summary.totalPayable) : "—"}
              </span>
            </div>
          </div>

          {/* Visual Ratio Bar */}
          {isValid && <div>
            <div style={styles.barTrack}>
              <div
                style={{
                  ...styles.barFill,
                  width: `${summary.principalRatio}%`,
                }}
              />
            </div>
            <div style={styles.barLegend}>
              <span>Principal ({summary.principalRatio}%)</span>
              <span>Interest ({100 - summary.principalRatio}%)</span>
            </div>
          </div>}
        </div>
      </div>
    </section>
  );
}

const styles = {
  card: {
    maxWidth: 780,
    margin: "32px auto",
    padding: "24px 28px",
    borderRadius: 16,
    background: "#ffffff",
    border: "1px solid #e2e8f0",
    boxShadow: "0 10px 25px -5px rgba(15, 23, 42, 0.06)",
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
    color: "#0f172a",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 16,
    marginBottom: 24,
  },
  title: { margin: 0, fontSize: 22, fontWeight: 700 },
  subtitle: { margin: "4px 0 0", fontSize: 14, color: "#64748b" },
  resetBtn: {
    padding: "6px 12px",
    borderRadius: 8,
    border: "1px solid #cbd5e1",
    background: "#f8fafc",
    color: "#334155",
    fontSize: 13,
    fontWeight: 500,
    cursor: "pointer",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))",
    gap: 28,
    alignItems: "stretch",
  },
  inputsCol: { display: "flex", flexDirection: "column", gap: 20 },
  field: { display: "flex", flexDirection: "column", gap: 6 },
  labelRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  label: { fontSize: 14, fontWeight: 600, color: "#1e293b" },
  numInput: {
    width: 130,
    minWidth: 0,
    maxWidth: "45%",
    padding: "7px 10px",
    borderRadius: 8,
    border: "1px solid #cbd5e1",
    fontSize: 14,
    fontWeight: 600,
    textAlign: "right",
    color: "#0f172a",
  },
  inputError: { borderColor: "#dc2626", background: "#fef2f2" },
  slider: { width: "100%", accentColor: "#0f766e", cursor: "pointer" },
  rangeHints: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: 11,
    color: "#94a3b8",
  },
  errorText: { margin: 0, fontSize: 12, color: "#dc2626", fontWeight: 500 },
  toggle: {
    display: "inline-flex",
    borderRadius: 6,
    border: "1px solid #cbd5e1",
    overflow: "hidden",
  },
  toggleBtn: {
    padding: "2px 8px",
    fontSize: 12,
    border: "none",
    background: "#f8fafc",
    color: "#475569",
    cursor: "pointer",
  },
  toggleBtnActive: {
    background: "#0f766e",
    color: "#ffffff",
    fontWeight: 600,
  },
  resultsCol: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    gap: 20,
    padding: 20,
    borderRadius: 12,
    background: "#f8fafc",
    border: "1px solid #e2e8f0",
  },
  emiHero: {
    padding: "16px",
    borderRadius: 10,
    background: "#0f766e",
    color: "#ffffff",
    display: "flex",
    flexDirection: "column",
    gap: 4,
  },
  emiLabel: { fontSize: 13, opacity: 0.9 },
  emiValue: { fontSize: 28, fontWeight: 700, letterSpacing: "-0.02em" },
  breakdown: { display: "flex", flexDirection: "column", gap: 12 },
  statRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    fontSize: 14,
  },
  totalRow: {
    paddingTop: 10,
    borderTop: "1px solid #cbd5e1",
    fontWeight: 700,
  },
  statLabel: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    color: "#334155",
  },
  statVal: { fontWeight: 600, color: "#0f172a" },
  dot: { width: 10, height: 10, borderRadius: "50%", display: "inline-block" },
  barTrack: {
    height: 10,
    borderRadius: 999,
    background: "#f59e0b",
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    background: "#0f766e",
    transition: "width 180ms ease",
  },
  barLegend: {
    display: "flex",
    justifyContent: "space-between",
    marginTop: 6,
    fontSize: 12,
    color: "#64748b",
  },
};
