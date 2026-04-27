"use client";

import { useMemo, useState } from "react";
import type React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type AssetKey =
  | "bonds"
  | "funds"
  | "stocks"
  | "ins"
  | "cash"
  | "oa"
  | "sa"
  | "med";

type TabKey =
  | "Overview"
  | "Milestones"
  | "Growth"
  | "Retirement"
  | "Salary"
  | "Settings";

type BadgeTone = "green" | "blue" | "amber" | "gray" | "red";

type Values = {
  startAge: number;
  retireAge: number;
  cpfAge: number;
  mortEndAge: number;
  frs: number;
  baseSal: number;
  salInc: number;
  promoYear: number;
  promoBump: number;
  retireExp: number;
  infl: number;
  cpfDrop1: number;
  cpfDrop2: number;
  bonds: number;
  funds: number;
  stocks: number;
  ins: number;
  cash: number;
  oa: number;
  sa: number;
  med: number;
  oac: number;
  sac: number;
  hse: number;
  rBonds: number;
  rFunds: number;
  rStocks: number;
  rIns: number;
  rOA: number;
  rSA: number;
  rMed: number;
  annualSave: number;
  sgStocksAmt: number;
  sgYield: number;
  stockAdd1: number;
  stockAdd1Yrs: number;
  stockAdd2: number;
  stockAdd2Yrs: number;
  insAdd: number;
  insAddYrs: number;
  cpfToFund: number;
  retirePortReturn: number;
  bonus: number;
};

type Snapshot = {
  yr: number;
  age: number;
  bonds: number;
  funds: number;
  stocks: number;
  ins: number;
  cash: number;
  oa: number;
  sa: number;
  med: number;
  sal: number;
  cw: number;
  nw: number;
};

type CashOnlySnapshot = {
  age: number;
  nw: number;
};

type RetirementRow = {
  age: number;
  pt: number;
  cm: number;
  sd: number;
  em: number;
  gm: number;
  ok: boolean;
};

type ComputeResult = {
  snaps: Snapshot[];
  sim: {
    rows: RetirementRow[];
    cm: number;
    sd: number;
    pa: number;
  };
  dep?: RetirementRow;
  cgap: number;
  totalYears: number;
};

type SectionField = {
  label: string;
  key: keyof Values;
  prefix?: string;
  suffix?: string;
  hint?: string;
};

type Section = {
  title: string;
  fields: SectionField[];
};

const ASSET_KEYS: AssetKey[] = [
  "bonds",
  "funds",
  "stocks",
  "ins",
  "cash",
  "oa",
  "sa",
  "med",
];

const ASSET_COLORS: Record<AssetKey, string> = {
  bonds: "#185FA5",
  funds: "#0F6E56",
  stocks: "#EF9F27",
  ins: "#D4537E",
  cash: "#888780",
  oa: "#378ADD",
  sa: "#639922",
  med: "#BA7517",
};

const ASSET_LABELS: Record<AssetKey, string> = {
  bonds: "Bonds",
  funds: "Funds",
  stocks: "Stocks",
  ins: "Insurance",
  cash: "Cash",
  oa: "CPF OA",
  sa: "CPF SA/RA",
  med: "Medisave",
};

const DEFAULT_VALUES: Values = {
  startAge: 40,
  retireAge: 65,
  cpfAge: 55,
  mortEndAge: 64,
  frs: 370000,
  baseSal: 5570,
  salInc: 150,
  promoYear: 2,
  promoBump: 720,
  retireExp: 4500,
  infl: 1,
  cpfDrop1: 70,
  cpfDrop2: 45,
  bonds: 20000,
  funds: 20000,
  stocks: 35000,
  ins: 8400,
  cash: 20000,
  oa: 30000,
  sa: 137000,
  med: 79000,
  oac: 1375,
  sac: 1047,
  hse: 1313,
  rBonds: 2,
  rFunds: 7,
  rStocks: 8,
  rIns: 5,
  rOA: 2.5,
  rSA: 4,
  rMed: 4,
  annualSave: 5000,
  sgStocksAmt: 150000,
  sgYield: 5,
  stockAdd1: 10000,
  stockAdd1Yrs: 5,
  stockAdd2: 5000,
  stockAdd2Yrs: 10,
  insAdd: 4200,
  insAddYrs: 13,
  cpfToFund: 10000,
  retirePortReturn: 5,
  bonus: 4,
};

const TABS: TabKey[] = [
  "Overview",
  "Milestones",
  "Growth",
  "Retirement",
  "Salary",
  "Settings",
];

const SECTIONS: Section[] = [
  {
    title: "Personal & Career",
    fields: [
      { label: "Current age", key: "startAge" },
      { label: "Retirement age", key: "retireAge" },
      { label: "CPF withdrawal age", key: "cpfAge" },
      { label: "Mortgage end age", key: "mortEndAge" },
      { label: "Base monthly salary", key: "baseSal", prefix: "$" },
      { label: "Annual salary increment", key: "salInc", prefix: "$" },
      { label: "Promotion at year", key: "promoYear", hint: "from now" },
      { label: "Promotion salary bump", key: "promoBump", prefix: "$" },
      { label: "Bonus multiplier", key: "bonus", suffix: "x" },
    ],
  },
  {
    title: "Starting Balances",
    fields: [
      { label: "Bonds", key: "bonds", prefix: "$" },
      { label: "Funds (Endowus)", key: "funds", prefix: "$" },
      { label: "Stocks", key: "stocks", prefix: "$" },
      { label: "Insurance", key: "ins", prefix: "$" },
      { label: "Cash", key: "cash", prefix: "$" },
      { label: "CPF OA", key: "oa", prefix: "$" },
      { label: "CPF SA", key: "sa", prefix: "$" },
      { label: "Medisave", key: "med", prefix: "$" },
    ],
  },
  {
    title: "Contributions",
    fields: [
      { label: "Annual cash savings", key: "annualSave", prefix: "$" },
      { label: "Stock add yr 1 to N", key: "stockAdd1", prefix: "$" },
      { label: "Stock add until year", key: "stockAdd1Yrs" },
      { label: "Stock add yr N+1 to M", key: "stockAdd2", prefix: "$" },
      { label: "Stock add until year", key: "stockAdd2Yrs" },
      { label: "Insurance annual top-up", key: "insAdd", prefix: "$" },
      { label: "Insurance top-up years", key: "insAddYrs" },
      { label: "CPF OA to funds yr 1", key: "cpfToFund", prefix: "$" },
      { label: "CPF OA monthly contrib", key: "oac", prefix: "$" },
      { label: "CPF SA monthly contrib", key: "sac", prefix: "$" },
      { label: "Housing CPF deduction/mo", key: "hse", prefix: "$" },
    ],
  },
  {
    title: "Return Rates",
    fields: [
      { label: "Bonds", key: "rBonds", suffix: "%" },
      { label: "Funds", key: "rFunds", suffix: "%" },
      { label: "Stocks", key: "rStocks", suffix: "%" },
      { label: "Insurance", key: "rIns", suffix: "%" },
      { label: "CPF OA", key: "rOA", suffix: "%" },
      { label: "CPF SA", key: "rSA", suffix: "%" },
      { label: "Medisave", key: "rMed", suffix: "%" },
      { label: "Portfolio in retirement", key: "retirePortReturn", suffix: "%" },
    ],
  },
  {
    title: "CPF & Retirement",
    fields: [
      { label: "Full Retirement Sum", key: "frs", prefix: "$" },
      { label: "SG stocks at 55", key: "sgStocksAmt", prefix: "$" },
      { label: "SG dividend yield", key: "sgYield", suffix: "%" },
      { label: "Monthly retirement expenses", key: "retireExp", prefix: "$" },
      { label: "Pre-retirement inflation", key: "infl", suffix: "%" },
      { label: "CPF rate age 56-60", key: "cpfDrop1", suffix: "%", hint: "% of base" },
      { label: "CPF rate age 61-65", key: "cpfDrop2", suffix: "%", hint: "% of base" },
    ],
  },
];

function formatMoney(value: number): string {
  return `$${Math.round(value).toLocaleString()}`;
}

function formatCompactMoney(value: number): string {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(2)}M`;
  if (value >= 1_000) return `$${Math.round(value / 1_000)}k`;
  return formatMoney(value);
}

function getSalary(values: Values, year: number): number {
  let salary = values.baseSal + values.salInc * year;
  if (year >= values.promoYear) {
    salary += values.promoBump;
  }
  return salary;
}

function getCpfRate(values: Values, age: number): number {
  if (age <= values.cpfAge) return 1;
  if (age <= values.cpfAge + 5) return values.cpfDrop1 / 100;
  return values.cpfDrop2 / 100;
}

function compute(values: Values): ComputeResult {
  const totalYears = values.retireAge - values.startAge;

  let bonds = values.bonds;
  let funds = values.funds;
  let stocks = values.stocks;
  let insurance = values.ins;
  let cash = values.cash;
  let oa = values.oa;
  let sa = values.sa;
  let med = values.med;

  const snaps: Snapshot[] = [
    {
      yr: 0,
      age: values.startAge,
      bonds,
      funds,
      stocks,
      ins: insurance,
      cash,
      oa,
      sa,
      med,
      sal: getSalary(values, 0),
      cw: 0,
      nw: bonds + funds + stocks + insurance + cash + oa + sa + med,
    },
  ];

  let cpfProcessed = false;

  for (let year = 1; year <= totalYears; year += 1) {
    const age = values.startAge + year;
    const salary = getSalary(values, year);
    const contributionRatio = (salary / values.baseSal) * getCpfRate(values, age);
    const stockAdd =
      year <= values.stockAdd1Yrs
        ? values.stockAdd1
        : year <= values.stockAdd2Yrs
          ? values.stockAdd2
          : 0;
    const cpfToFund = year === 1 ? values.cpfToFund : 0;

    bonds *= 1 + values.rBonds / 100;
    funds = funds * (1 + values.rFunds / 100) + cpfToFund;
    stocks = stocks * (1 + values.rStocks / 100) + stockAdd;
    insurance = insurance * (1 + values.rIns / 100) + (year <= values.insAddYrs ? values.insAdd : 0);
    cash += values.annualSave;
    sa = sa * (1 + values.rSA / 100) + values.sac * contributionRatio * 12;
    med *= 1 + values.rMed / 100;

    const annualHousing = age <= values.mortEndAge ? values.hse * 12 : 0;
    oa = oa * (1 + values.rOA / 100) + values.oac * contributionRatio * 12 - annualHousing - cpfToFund;

    let cpfWithdrawal = 0;

    if (age === values.cpfAge && !cpfProcessed) {
      if (sa >= values.frs) {
        cpfWithdrawal = oa + (sa - values.frs);
        sa = values.frs;
        oa = 0;
      } else {
        const needed = values.frs - sa;
        cpfWithdrawal = Math.max(0, oa - needed);
        sa = values.frs;
        oa = Math.max(0, oa - needed - cpfWithdrawal);
      }

      cash += cpfWithdrawal - values.sgStocksAmt;
      cpfProcessed = true;
    }

    const sgStocks = age >= values.cpfAge ? values.sgStocksAmt : 0;

    snaps.push({
      yr: year,
      age,
      bonds,
      funds,
      stocks,
      ins: insurance,
      cash,
      oa,
      sa,
      med,
      sal: salary,
      cw: cpfWithdrawal,
      nw: bonds + funds + stocks + insurance + cash + oa + sa + med + sgStocks,
    });
  }

  const finalSnap = snaps[totalYears];
  const cpfLifeMonthly = (finalSnap.sa * 0.065) / 12;
  const sgDividendMonthly = (values.sgStocksAmt * values.sgYield) / 100 / 12;

  let portfolio =
    finalSnap.bonds +
    finalSnap.funds +
    finalSnap.stocks +
    finalSnap.ins +
    finalSnap.cash;

  const rows: RetirementRow[] = [];

  for (let year = 0; year <= 30; year += 1) {
    const annualCpf = cpfLifeMonthly * 12;
    const annualDividends = sgDividendMonthly * 12;
    const totalIncome = annualCpf + annualDividends;
    const annualGap = Math.max(0, values.retireExp * 12 - totalIncome);
    const drawdown = Math.min(annualGap, portfolio);

    rows.push({
      age: values.retireAge + year,
      pt: Math.round(Math.max(0, portfolio)),
      cm: Math.round(cpfLifeMonthly),
      sd: Math.round(sgDividendMonthly),
      em: values.retireExp,
      gm: Math.round(annualGap / 12),
      ok: totalIncome >= values.retireExp * 12 || portfolio > 0,
    });

    portfolio = Math.max(0, (portfolio - drawdown) * (1 + values.retirePortReturn / 100));
  }

  const depletion = rows.find((row) => row.pt <= 0);
  const monthlyGap = values.retireExp - Math.round(cpfLifeMonthly) - Math.round(sgDividendMonthly);

  return {
    snaps,
    sim: {
      rows,
      cm: Math.round(cpfLifeMonthly),
      sd: Math.round(sgDividendMonthly),
      pa:
        finalSnap.bonds +
        finalSnap.funds +
        finalSnap.stocks +
        finalSnap.ins +
        finalSnap.cash,
    },
    dep: depletion,
    cgap: monthlyGap,
    totalYears,
  };
}

function computeCashOnly(values: Values): CashOnlySnapshot[] {
  const totalYears = values.retireAge - values.startAge;
  let cash = values.bonds + values.funds + values.stocks + values.ins + values.cash;
  let oa = values.oa;
  let sa = values.sa;
  let med = values.med;

  const snaps: CashOnlySnapshot[] = [{ age: values.startAge, nw: cash + oa + sa + med }];
  let cpfProcessed = false;

  for (let year = 1; year <= totalYears; year += 1) {
    const age = values.startAge + year;
    const ratio = (getSalary(values, year) / values.baseSal) * getCpfRate(values, age);

    cash += values.annualSave;
    sa = sa * (1 + values.rSA / 100) + values.sac * ratio * 12;
    med *= 1 + values.rMed / 100;

    const annualHousing = age <= values.mortEndAge ? values.hse * 12 : 0;
    oa = oa * (1 + values.rOA / 100) + values.oac * ratio * 12 - annualHousing;

    if (age === values.cpfAge && !cpfProcessed) {
      let cpfWithdrawal = 0;

      if (sa >= values.frs) {
        cpfWithdrawal = oa + (sa - values.frs);
        sa = values.frs;
        oa = 0;
      } else {
        const needed = values.frs - sa;
        cpfWithdrawal = Math.max(0, oa - needed);
        sa = values.frs;
        oa = Math.max(0, oa - needed - cpfWithdrawal);
      }

      cash += cpfWithdrawal;
      cpfProcessed = true;
    }

    snaps.push({ age, nw: cash + oa + sa + med });
  }

  return snaps;
}

function StatCard({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color?: string;
}) {
  return (
    <div style={styles.card}>
      <div style={styles.cardLabel}>{label}</div>
      <div style={{ ...styles.cardValue, color: color ?? "#1a1a1a" }}>{value}</div>
    </div>
  );
}

function Badge({ tone, children }: { tone: BadgeTone; children: React.ReactNode }) {
  const palette: Record<BadgeTone, { bg: string; color: string }> = {
    green: { bg: "#e6f5ec", color: "#1a7a4a" },
    blue: { bg: "#e8f0fb", color: "#1a5fa8" },
    amber: { bg: "#fef3e2", color: "#b8640a" },
    gray: { bg: "#f0f0f0", color: "#555" },
    red: { bg: "#fdecea", color: "#c0392b" },
  };

  return (
    <span
      style={{
        background: palette[tone].bg,
        color: palette[tone].color,
        borderRadius: 6,
        padding: "2px 8px",
        fontSize: 11,
        fontWeight: 600,
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </span>
  );
}

function DataTable({
  headers,
  rows,
}: {
  headers: string[];
  rows: Array<Array<React.ReactNode | { val: React.ReactNode; style?: React.CSSProperties }>>;
}) {
  return (
    <div style={styles.tableWrap}>
      <table style={styles.table}>
        <thead>
          <tr style={styles.tableHeadRow}>
            {headers.map((header, index) => (
              <th
                key={header}
                style={{
                  ...styles.tableHead,
                  textAlign: index === 0 ? "left" : "right",
                }}
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr
              key={rowIndex}
              style={{ background: rowIndex % 2 === 0 ? "#fff" : "#fafafa" }}
            >
              {row.map((cell, cellIndex) => {
                const content =
                  typeof cell === "object" && cell !== null && "val" in cell ? cell.val : cell;
                const extraStyle =
                  typeof cell === "object" && cell !== null && "style" in cell ? cell.style : undefined;

                return (
                  <td
                    key={cellIndex}
                    style={{
                      ...styles.tableCell,
                      textAlign: cellIndex === 0 ? "left" : "right",
                      ...extraStyle,
                    }}
                  >
                    {content}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function NumberField({
  label,
  field,
  values,
  setValues,
  prefix,
  suffix,
  hint,
}: {
  label: string;
  field: keyof Values;
  values: Values;
  setValues: React.Dispatch<React.SetStateAction<Values>>;
  prefix?: string;
  suffix?: string;
  hint?: string;
}) {
  return (
    <div style={{ marginBottom: 12 }}>
      <label style={styles.fieldLabel}>
        {label}
        {hint ? <span style={styles.fieldHint}>{hint}</span> : null}
      </label>
      <div style={styles.fieldRow}>
        {prefix ? <span style={styles.fieldAffix}>{prefix}</span> : null}
        <input
          type="number"
          value={values[field]}
          onChange={(event) => {
            const nextValue = Number.parseFloat(event.target.value);
            setValues((current) => ({
              ...current,
              [field]: Number.isFinite(nextValue) ? nextValue : 0,
            }));
          }}
          style={styles.input}
        />
        {suffix ? <span style={styles.fieldAffix}>{suffix}</span> : null}
      </div>
    </div>
  );
}

function AssetLegendItem({ asset }: { asset: AssetKey }) {
  return (
    <span style={styles.legendItem}>
      <span
        style={{
          ...styles.legendSwatch,
          background: ASSET_COLORS[asset],
        }}
      />
      {ASSET_LABELS[asset]}
    </span>
  );
}

export default function FinancialProjectionApp() {
  const [activeTab, setActiveTab] = useState<TabKey>("Overview");
  const [values, setValues] = useState<Values>({ ...DEFAULT_VALUES });
  const [activeSection, setActiveSection] = useState(0);
  const [cashOnly, setCashOnly] = useState(false);

  const { snaps, sim, dep, cgap, totalYears } = useMemo(() => compute(values), [values]);
  const cashOnlySnaps = useMemo(() => computeCashOnly(values), [values]);

  const cpfAge = values.cpfAge;
  const base = snaps[0];
  const at55 = snaps[cpfAge - values.startAge];
  const at65 = snaps[totalYears];

  const growthChartData = snaps.map((snap) => ({
    name: snap.age,
    ...ASSET_KEYS.reduce<Record<AssetKey, number>>((acc, key) => {
      acc[key] = Math.round(snap[key]);
      return acc;
    }, {} as Record<AssetKey, number>),
  }));

  const retirementChartData = sim.rows.map((row) => ({
    name: row.age,
    portfolio: row.pt,
    cpfLife: sim.cm * 12,
    expenses: values.retireExp * 12,
  }));

  return (
    <div style={styles.page}>
      <div style={styles.headerTitle}>Financial projections</div>
      <div style={styles.headerSubtitle}>
        Age {values.startAge} to {values.retireAge} · Dec 2026 baseline
      </div>

      <div style={styles.tabRow}>
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              ...styles.tabButton,
              ...(activeTab === tab ? styles.tabButtonActive : null),
            }}
          >
            {tab === "Settings" ? "⚙ Settings" : tab}
          </button>
        ))}
      </div>

      {activeTab !== "Settings" ? (
        <div style={styles.togglePanel}>
          <span style={styles.toggleLabel}>View:</span>
          <button
            onClick={() => setCashOnly(false)}
            style={{
              ...styles.toggleButton,
              ...(cashOnly ? null : styles.toggleButtonPrimary),
            }}
          >
            With investments
          </button>
          <button
            onClick={() => setCashOnly(true)}
            style={{
              ...styles.toggleButton,
              ...(cashOnly ? styles.toggleButtonWarning : null),
            }}
          >
            Cash + CPF only
          </button>
          {cashOnly ? (
            <span style={styles.cashOnlyNote}>
              No stocks, bonds or funds — cash savings and CPF only
            </span>
          ) : null}
        </div>
      ) : null}

      {activeTab === "Overview" && !cashOnly ? (
        <>
          <div style={styles.statsGrid}>
            <StatCard label="Net worth today" value={formatCompactMoney(base.nw)} />
            <StatCard label="Net worth at 55" value={formatCompactMoney(at55.nw)} color="#1a5fa8" />
            <StatCard label="Net worth at 65" value={formatCompactMoney(at65.nw)} color="#1a7a4a" />
            <StatCard label="CPF withdrawal at 55" value={formatCompactMoney(at55.cw)} color="#1a7a4a" />
            <StatCard label="SG stocks (age 55)" value={formatCompactMoney(values.sgStocksAmt)} />
            <StatCard
              label="SG dividend income"
              value={`~${formatMoney(Math.round((values.sgStocksAmt * values.sgYield) / 100 / 12))}/mo`}
              color="#1a7a4a"
            />
          </div>

          <div style={styles.sectionTitle}>Key milestones</div>
          <div style={styles.milestoneList}>
            {[
              {
                tone: "blue" as const,
                age: values.startAge + values.promoYear,
                text: `Promotion — salary rises to ${formatMoney(getSalary(values, values.promoYear))}/mo (+$${values.promoBump}). Annual increments of $${values.salInc} continue.`,
              },
              {
                tone: "amber" as const,
                age: cpfAge,
                text: `CPF FRS ($${Math.round(values.frs / 1000)}k) locked in RA. ${formatCompactMoney(at55.cw)} withdrawn — $${Math.round(values.sgStocksAmt / 1000)}k into SG dividend stocks.`,
              },
              {
                tone: "gray" as const,
                age: values.mortEndAge,
                text: "Mortgage fully paid. CPF OA housing deduction stops.",
              },
              {
                tone: "green" as const,
                age: values.retireAge,
                text: `Retirement. CPF Life on ${formatCompactMoney(at65.sa)} RA. Liquid portfolio ${formatCompactMoney(sim.pa)}.`,
              },
            ].map((item) => (
              <div key={item.age} style={styles.milestoneRow}>
                <Badge tone={item.tone}>Age {item.age}</Badge>
                <span style={styles.milestoneText}>{item.text}</span>
              </div>
            ))}
          </div>

          <DataTable
            headers={["Asset", "Today", "At 55", "At 65", "Rate"]}
            rows={[
              ...ASSET_KEYS.map((key) => [
                <span style={styles.assetName}>
                  <span style={{ ...styles.assetDot, background: ASSET_COLORS[key] }} />
                  {ASSET_LABELS[key]}
                </span>,
                formatMoney(base[key]),
                formatMoney(at55[key]),
                formatMoney(at65[key]),
                {
                  val: `${
                    key === "ins"
                      ? values.rIns
                      : key === "cash"
                        ? 0
                        : key === "oa"
                          ? values.rOA
                          : key === "sa"
                            ? values.rSA
                            : key === "med"
                              ? values.rMed
                              : key === "bonds"
                                ? values.rBonds
                                : key === "funds"
                                  ? values.rFunds
                                  : values.rStocks
                  }%`,
                  style: { color: "#888" },
                },
              ]),
              [
                { val: "Total", style: { fontWeight: 700 } },
                { val: formatCompactMoney(base.nw), style: { fontWeight: 700 } },
                { val: formatCompactMoney(at55.nw), style: { fontWeight: 700 } },
                { val: formatCompactMoney(at65.nw), style: { fontWeight: 700 } },
                "",
              ],
            ]}
          />
        </>
      ) : null}

      {activeTab === "Overview" && cashOnly ? (
        <>
          <div style={styles.sectionTitle}>Cash + CPF only — no investments</div>
          <div style={styles.comparisonGrid}>
            {[55, 60, 65].map((age) => {
              const cashOnlySnap = cashOnlySnaps.find((snap) => snap.age === age);
              const investedSnap = snaps[age - values.startAge];
              const diff = investedSnap.nw - (cashOnlySnap?.nw ?? 0);

              return (
                <div key={age} style={styles.compareCard}>
                  <div style={styles.compareLabel}>Age {age} — Cash only</div>
                  <div style={styles.compareValue}>
                    {cashOnlySnap ? formatCompactMoney(cashOnlySnap.nw) : "—"}
                  </div>
                  <div style={styles.compareSubtext}>
                    With investments: <strong style={{ color: "#1a7a4a" }}>{formatCompactMoney(investedSnap.nw)}</strong>
                  </div>
                  <div style={styles.compareDiff}>You'd miss out on: {formatCompactMoney(diff)}</div>
                </div>
              );
            })}
          </div>

          <DataTable
            headers={["Age", "Cash + CPF only", "With investments", "Difference"]}
            rows={cashOnlySnaps
              .filter((snap) => snap.age % 5 === 0)
              .map((snap) => {
                const investedSnap = snaps[snap.age - values.startAge];
                const diff = investedSnap.nw - snap.nw;

                return [
                  { val: snap.age, style: { fontWeight: 700 } },
                  formatCompactMoney(snap.nw),
                  { val: formatCompactMoney(investedSnap.nw), style: { color: "#1a7a4a", fontWeight: 600 } },
                  { val: `+${formatCompactMoney(diff)}`, style: { color: "#c0392b", fontWeight: 600 } },
                ];
              })}
          />

          <div style={styles.footnote}>
            Cash only: all investment balances kept as cash, $5k/yr savings, CPF contributions and compounding as normal.
          </div>
        </>
      ) : null}

      {activeTab === "Milestones" ? (
        <div style={styles.milestonesGrid}>
          {[10, 15, 20, 25].map((year) => {
            const snapshot = snaps[year];
            const cashOnlySnapshot = cashOnlySnaps[year];
            const growthPct = (((snapshot.nw - base.nw) / base.nw) * 100).toFixed(0);

            return (
              <div key={year} style={styles.milestoneCard}>
                <div style={styles.milestoneCardHeader}>
                  <span style={{ fontWeight: 700 }}>
                    Year {year} · Age {snapshot.age}
                  </span>
                  {snapshot.cw > 0 ? <Badge tone="green">CPF event</Badge> : null}
                </div>

                <div style={styles.milestoneCardValue}>
                  {cashOnly ? formatCompactMoney(cashOnlySnapshot.nw) : formatCompactMoney(snapshot.nw)}
                </div>

                {cashOnly ? (
                  <div style={{ fontSize: 12, color: "#1a7a4a", marginBottom: 4 }}>
                    With investments: {formatCompactMoney(snapshot.nw)}
                  </div>
                ) : null}

                <div style={styles.milestoneCardSubtext}>
                  +{growthPct}% growth · {formatMoney(snapshot.sal)}/mo salary
                </div>

                {!cashOnly && snapshot.cw > 0 ? (
                  <div style={{ fontSize: 12, color: "#1a7a4a", marginBottom: 8 }}>
                    CPF withdrawal: {formatMoney(snapshot.cw)}
                  </div>
                ) : null}

                {!cashOnly ? (
                  <div style={styles.milestoneBreakdown}>
                    {ASSET_KEYS.map((key) => (
                      <div key={key} style={styles.breakdownRow}>
                        <span style={styles.breakdownLabel}>
                          <span style={{ ...styles.breakdownDot, background: ASSET_COLORS[key] }} />
                          {ASSET_LABELS[key]}
                        </span>
                        <span>{formatMoney(snapshot[key])}</span>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      ) : null}

      {activeTab === "Growth" ? (
        <>
          <div style={styles.legendRow}>
            {ASSET_KEYS.map((key) => (
              <AssetLegendItem key={key} asset={key} />
            ))}
          </div>

          <div style={styles.ageSummaryGrid}>
            {[40, 45, 50, 55, 60, 65].map((age) => {
              const investedSnap = snaps[age - values.startAge];
              const cashOnlySnap = cashOnlySnaps.find((snap) => snap.age === age);

              return (
                <div key={age} style={styles.ageSummaryCard}>
                  <div style={styles.ageSummaryLabel}>Age {age}</div>
                  <div style={styles.ageSummaryValue}>
                    {cashOnly ? (cashOnlySnap ? formatCompactMoney(cashOnlySnap.nw) : "—") : formatCompactMoney(investedSnap.nw)}
                  </div>
                </div>
              );
            })}
          </div>

          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={growthChartData} margin={{ top: 4, right: 8, left: 8, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tickFormatter={formatCompactMoney} tick={{ fontSize: 11 }} width={55} />
              <Tooltip formatter={(value: number, name: string) => [formatCompactMoney(value), ASSET_LABELS[name as AssetKey] ?? name]} />
              {ASSET_KEYS.map((key) => (
                <Bar key={key} dataKey={key} stackId="a" fill={ASSET_COLORS[key]} name={ASSET_LABELS[key]} />
              ))}
            </BarChart>
          </ResponsiveContainer>

          <div style={styles.footnote}>Stacked bars show asset mix from age 40 to 65</div>
        </>
      ) : null}

      {activeTab === "Retirement" ? (
        <>
          <div style={styles.statsGrid}>
            <StatCard label="Monthly expenses at 65" value={`${formatMoney(values.retireExp)}/mo`} />
            <StatCard label="CPF Life payout" value={`~${formatMoney(sim.cm)}/mo`} color="#1a7a4a" />
            <StatCard label="SG dividend income" value={`~${formatMoney(sim.sd)}/mo`} color="#1a7a4a" />
            <StatCard
              label="Monthly gap to cover"
              value={cgap > 0 ? `${formatMoney(cgap)}/mo` : "Fully covered"}
              color={cgap > 0 ? "#b8640a" : "#1a7a4a"}
            />
            <StatCard label="Liquid portfolio at 65" value={formatCompactMoney(sim.pa)} />
            <StatCard
              label="Portfolio lasts to"
              value={dep ? `Age ${dep.age}` : "Age 95+"}
              color={dep ? "#b8640a" : "#1a7a4a"}
            />
          </div>

          <div style={styles.incomePanel}>
            <div style={styles.sectionTitle}>Monthly income breakdown at retirement</div>
            {[
              {
                label: "CPF Life payout",
                value: sim.cm,
                pct: Math.round((sim.cm / values.retireExp) * 100),
                color: "#639922",
              },
              {
                label: "SG dividend income",
                value: sim.sd,
                pct: Math.round((sim.sd / values.retireExp) * 100),
                color: "#185FA5",
              },
              {
                label: "Portfolio drawdown (4% rule)",
                value: Math.round((sim.pa * 0.04) / 12),
                pct: Math.round((((sim.pa * 0.04) / 12) / values.retireExp) * 100),
                color: "#EF9F27",
              },
            ].map((row) => (
              <div key={row.label} style={{ marginBottom: 12 }}>
                <div style={styles.incomeRowTop}>
                  <span style={{ color: "#555" }}>{row.label}</span>
                  <span style={{ fontWeight: 700 }}>
                    {formatMoney(row.value)}/mo <span style={{ fontWeight: 400, color: "#888" }}>({Math.min(100, row.pct)}%)</span>
                  </span>
                </div>
                <div style={styles.progressTrack}>
                  <div
                    style={{
                      ...styles.progressFill,
                      width: `${Math.min(100, row.pct)}%`,
                      background: row.color,
                    }}
                  />
                </div>
              </div>
            ))}
            <div style={styles.incomeTotalRow}>
              <span>Total needed</span>
              <span>{formatMoney(values.retireExp)}/mo</span>
            </div>
          </div>

          <div style={styles.sectionTitle}>Portfolio runway — age 65 to 95</div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={retirementChartData} margin={{ top: 4, right: 8, left: 8, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tickFormatter={formatCompactMoney} tick={{ fontSize: 11 }} width={55} />
              <Tooltip formatter={(value: number, name: string) => [formatCompactMoney(value), name]} />
              <Bar dataKey="portfolio" fill="#0F6E56" name="Portfolio" />
              <Line type="monotone" dataKey="cpfLife" stroke="#185FA5" strokeWidth={2} dot={false} name="CPF Life" />
              <Line
                type="monotone"
                dataKey="expenses"
                stroke="#E24B4A"
                strokeWidth={2}
                dot={false}
                strokeDasharray="5 3"
                name="Expenses"
              />
            </BarChart>
          </ResponsiveContainer>
          <div style={{ ...styles.footnote, marginBottom: 16 }}>
            {values.retirePortReturn}% portfolio return · expenses flat · CPF Life ~6.5% annuity
          </div>

          <DataTable
            headers={["Age", "Portfolio", "CPF Life/mo", "SG Div/mo", "Expenses/mo", "Gap/mo", "Status"]}
            rows={sim.rows
              .filter((_, index) => index % 5 === 0)
              .map((row) => [
                { val: row.age, style: { fontWeight: 700 } },
                formatCompactMoney(row.pt),
                { val: `~${formatMoney(row.cm)}`, style: { color: "#1a7a4a" } },
                { val: `~${formatMoney(row.sd)}`, style: { color: "#1a7a4a" } },
                { val: formatMoney(row.em), style: { color: "#666" } },
                {
                  val: row.gm > 0 ? formatMoney(row.gm) : "—",
                  style: { color: row.gm > 0 ? "#b8640a" : "#888" },
                },
                {
                  val: <Badge tone={row.ok ? "green" : "red"}>{row.ok ? "Covered" : "Shortfall"}</Badge>,
                },
              ])}
          />
        </>
      ) : null}

      {activeTab === "Salary" ? (
        <>
          <div style={styles.statsGrid}>
            <StatCard label="Salary today" value={`${formatMoney(getSalary(values, 0))}/mo`} />
            <StatCard label="After promotion" value={`${formatMoney(getSalary(values, values.promoYear))}/mo`} color="#1a7a4a" />
            <StatCard label="Salary at 55" value={`${formatMoney(getSalary(values, cpfAge - values.startAge))}/mo`} />
            <StatCard label="Salary at 65" value={`${formatMoney(getSalary(values, totalYears))}/mo`} />
          </div>

          <DataTable
            headers={["Year", "Age", "Monthly salary", "Annual incl. bonus", "Net worth"]}
            rows={snaps.map((snap) => [
              <span style={styles.yearCell}>
                {snap.yr}
                {snap.yr === values.promoYear ? <Badge tone="blue">promo</Badge> : null}
                {snap.age === cpfAge ? <Badge tone="amber">CPF 55</Badge> : null}
                {snap.age === values.mortEndAge ? <Badge tone="gray">mortgage</Badge> : null}
              </span>,
              { val: snap.age, style: { color: "#666" } },
              formatMoney(snap.sal),
              { val: formatMoney(snap.sal * 12 + snap.sal * values.bonus), style: { color: "#666" } },
              {
                val: formatCompactMoney(snap.nw),
                style: { fontWeight: snap.age % 5 === 0 ? 700 : 400 },
              },
            ])}
          />
        </>
      ) : null}

      {activeTab === "Settings" ? (
        <>
          <div style={styles.sectionTabs}>
            {SECTIONS.map((section, index) => (
              <button
                key={section.title}
                onClick={() => setActiveSection(index)}
                style={{
                  ...styles.sectionTabButton,
                  ...(activeSection === index ? styles.sectionTabButtonActive : null),
                }}
              >
                {section.title}
              </button>
            ))}
          </div>

          <div style={styles.settingsGrid}>
            {SECTIONS[activeSection].fields.map((field) => (
              <NumberField
                key={String(field.key)}
                label={field.label}
                field={field.key}
                values={values}
                setValues={setValues}
                prefix={field.prefix}
                suffix={field.suffix}
                hint={field.hint}
              />
            ))}
          </div>

          <button onClick={() => setValues({ ...DEFAULT_VALUES })} style={styles.resetButton}>
            Reset to defaults
          </button>
        </>
      ) : null}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    fontFamily: "sans-serif",
    color: "#1a1a1a",
    padding: "16px 0",
    maxWidth: 700,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: 700,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 12,
    color: "#666",
    marginBottom: 16,
  },
  tabRow: {
    display: "flex",
    gap: 6,
    flexWrap: "wrap",
    marginBottom: 12,
  },
  tabButton: {
    padding: "6px 14px",
    borderRadius: 7,
    border: "1px solid #ddd",
    background: "#fff",
    cursor: "pointer",
    fontSize: 13,
    fontWeight: 400,
  },
  tabButtonActive: {
    border: "1px solid #999",
    background: "#f0f0f0",
    fontWeight: 700,
  },
  togglePanel: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    marginBottom: 20,
    background: "#f7f7f5",
    borderRadius: 8,
    padding: "10px 14px",
    flexWrap: "wrap",
  },
  toggleLabel: {
    fontSize: 12,
    color: "#555",
    fontWeight: 600,
  },
  toggleButton: {
    padding: "5px 12px",
    borderRadius: 6,
    border: "1px solid #ddd",
    background: "#fff",
    cursor: "pointer",
    fontSize: 12,
    fontWeight: 500,
    color: "#333",
  },
  toggleButtonPrimary: {
    border: "1px solid #999",
    background: "#e8f0fb",
    color: "#1a5fa8",
    fontWeight: 700,
  },
  toggleButtonWarning: {
    border: "1px solid #999",
    background: "#fef3e2",
    color: "#b8640a",
    fontWeight: 700,
  },
  cashOnlyNote: {
    fontSize: 11,
    color: "#b8640a",
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(145px, 1fr))",
    gap: 10,
    marginBottom: 20,
  },
  card: {
    background: "#f7f7f5",
    borderRadius: 8,
    padding: "12px 14px",
  },
  cardLabel: {
    fontSize: 11,
    color: "#666",
    marginBottom: 4,
  },
  cardValue: {
    fontSize: 18,
    fontWeight: 700,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: 700,
    marginBottom: 10,
  },
  milestoneList: {
    marginBottom: 18,
    display: "flex",
    flexDirection: "column",
    gap: 8,
  },
  milestoneRow: {
    display: "flex",
    gap: 10,
    alignItems: "flex-start",
  },
  milestoneText: {
    fontSize: 13,
    color: "#555",
    paddingTop: 2,
  },
  assetName: {
    display: "flex",
    alignItems: "center",
    gap: 6,
  },
  assetDot: {
    width: 10,
    height: 10,
    borderRadius: 2,
    display: "inline-block",
  },
  tableWrap: {
    border: "1px solid #e5e5e5",
    borderRadius: 10,
    overflow: "hidden",
    marginBottom: 16,
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    fontSize: 13,
  },
  tableHeadRow: {
    background: "#f7f7f5",
  },
  tableHead: {
    padding: "9px 11px",
    fontWeight: 700,
    fontSize: 12,
    borderBottom: "1px solid #e5e5e5",
  },
  tableCell: {
    padding: "8px 11px",
    borderBottom: "1px solid #f0f0f0",
  },
  comparisonGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: 10,
    marginBottom: 20,
  },
  compareCard: {
    border: "1px solid #e5e5e5",
    borderRadius: 8,
    padding: "12px 14px",
  },
  compareLabel: {
    fontSize: 11,
    color: "#666",
    marginBottom: 4,
  },
  compareValue: {
    fontSize: 20,
    fontWeight: 700,
    marginBottom: 6,
  },
  compareSubtext: {
    fontSize: 12,
    color: "#555",
  },
  compareDiff: {
    fontSize: 12,
    color: "#c0392b",
    fontWeight: 700,
    marginTop: 2,
  },
  footnote: {
    fontSize: 11,
    color: "#888",
    marginTop: 6,
  },
  milestonesGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
    gap: 12,
  },
  milestoneCard: {
    border: "1px solid #e5e5e5",
    borderRadius: 12,
    padding: "14px 16px",
  },
  milestoneCardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
    gap: 8,
  },
  milestoneCardValue: {
    fontSize: 22,
    fontWeight: 700,
    marginBottom: 2,
  },
  milestoneCardSubtext: {
    fontSize: 12,
    color: "#666",
    marginBottom: 10,
  },
  milestoneBreakdown: {
    borderTop: "1px solid #f0f0f0",
    paddingTop: 10,
  },
  breakdownRow: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: 12,
    marginBottom: 4,
  },
  breakdownLabel: {
    display: "flex",
    alignItems: "center",
    gap: 5,
    color: "#666",
  },
  breakdownDot: {
    width: 8,
    height: 8,
    borderRadius: 2,
    display: "inline-block",
  },
  legendRow: {
    display: "flex",
    flexWrap: "wrap",
    gap: "6px 14px",
    marginBottom: 12,
  },
  legendItem: {
    display: "flex",
    alignItems: "center",
    gap: 5,
    fontSize: 12,
    color: "#555",
  },
  legendSwatch: {
    width: 10,
    height: 10,
    borderRadius: 2,
    display: "inline-block",
  },
  ageSummaryGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(90px, 1fr))",
    gap: 8,
    marginBottom: 16,
  },
  ageSummaryCard: {
    background: "#f7f7f5",
    borderRadius: 8,
    padding: 8,
    textAlign: "center",
  },
  ageSummaryLabel: {
    fontSize: 11,
    color: "#666",
  },
  ageSummaryValue: {
    fontSize: 14,
    fontWeight: 700,
  },
  incomePanel: {
    background: "#f7f7f5",
    borderRadius: 10,
    padding: "14px 16px",
    marginBottom: 20,
  },
  incomeRowTop: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: 13,
    marginBottom: 4,
  },
  progressTrack: {
    height: 7,
    borderRadius: 4,
    background: "#e8e8e8",
  },
  progressFill: {
    height: "100%",
    borderRadius: 4,
  },
  incomeTotalRow: {
    display: "flex",
    justifyContent: "space-between",
    borderTop: "1px solid #e5e5e5",
    paddingTop: 10,
    fontSize: 13,
    fontWeight: 700,
  },
  yearCell: {
    display: "flex",
    alignItems: "center",
    gap: 5,
  },
  sectionTabs: {
    display: "flex",
    gap: 6,
    flexWrap: "wrap",
    marginBottom: 20,
  },
  sectionTabButton: {
    padding: "5px 12px",
    borderRadius: 6,
    border: "1px solid #ddd",
    background: "#fff",
    cursor: "pointer",
    fontSize: 12,
    fontWeight: 500,
  },
  sectionTabButtonActive: {
    border: "1px solid #999",
    background: "#f0f0f0",
    fontWeight: 700,
  },
  settingsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "0 20px",
  },
  fieldLabel: {
    fontSize: 12,
    color: "#555",
    display: "block",
    marginBottom: 3,
  },
  fieldHint: {
    color: "#aaa",
    marginLeft: 4,
    fontSize: 11,
  },
  fieldRow: {
    display: "flex",
    alignItems: "center",
    gap: 4,
  },
  fieldAffix: {
    fontSize: 13,
    color: "#666",
  },
  input: {
    width: "100%",
    padding: "6px 8px",
    border: "1px solid #ddd",
    borderRadius: 6,
    fontSize: 13,
    outline: "none",
  },
  resetButton: {
    marginTop: 8,
    padding: "6px 14px",
    borderRadius: 6,
    border: "1px solid #ddd",
    background: "#fff",
    cursor: "pointer",
    fontSize: 12,
    color: "#c0392b",
  },
};
