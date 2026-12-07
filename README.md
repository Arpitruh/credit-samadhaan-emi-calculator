# Loan EMI Calculator (React)

A reusable React component for estimating monthly loan payments using reducing-balance amortization.

## Run locally

Requires Node.js 18+ (Node 22 recommended).

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. For production, run `npm run build` and `npm run preview`.

## Features

- Loan amount: ₹10,000–₹1 crore; annual interest: 0–36%; tenure: 1–360 months (or equivalent years).
- Synchronized inputs and sliders, inline validation, reset, and responsive layout.
- Monthly EMI, total interest, total payable, and principal/interest breakdown in INR.

## Formula

EMI = P × r × (1 + r)^n / ((1 + r)^n − 1), where P is principal, r is annual percentage rate divided by 1200, and n is tenure in months. At 0% interest, EMI = P / n. Total interest = EMI × n − P. Outputs are rounded to rupees for display only.

Example: ₹120,000 at 0% for 12 months gives ₹10,000 EMI and ₹0 interest. Estimates exclude fees.

## Reuse

Import the default export from `EmiCalculator.jsx` into any React application.
