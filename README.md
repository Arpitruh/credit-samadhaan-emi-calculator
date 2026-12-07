# Loan EMI Calculator (React)

A reusable, accessible Loan EMI Calculator web component built with React.

## Features
- **Synced Inputs & Sliders:** Configure Loan Amount (`₹10,000` – `₹1,00,00,000`), Annual Interest Rate (`0.1%` – `36%`), and Tenure (`Months` or `Years` toggle).
- **Input Validation:** Guards against empty strings, non-numeric values, decimals in tenure, and out-of-range inputs with inline `role="alert"` feedback.
- **EMI & Interest Breakdown:** Computes Monthly EMI, Total Interest Payable, Total Amount Payable, and Principal-vs-Interest split using standard reducing-balance amortization:
  `EMI = [P × r × (1 + r)^n] / [(1 + r)^n − 1]`
- **Indian Currency Formatting:** Formats outputs using `Intl.NumberFormat('en-IN')`.

## Run Locally
```bash
npm install
npm run dev
