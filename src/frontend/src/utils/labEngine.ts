import type { LabParameter } from "../backend";

export const REFERENCE_RANGES = {
  Hemoglobin: { min: 13.5, max: 17.5, unit: "g/dL", range: "13.5-17.5 g/dL" },
  WBC: { min: 4.5, max: 11.0, unit: "x10³/µL", range: "4.5-11.0 x10³/µL" },
  RBC: { min: 4.5, max: 5.5, unit: "x10⁶/µL", range: "4.5-5.5 x10⁶/µL" },
  Platelets: { min: 150, max: 400, unit: "x10³/µL", range: "150-400 x10³/µL" },
  "Total Cholesterol": { min: 0, max: 200, unit: "mg/dL", range: "<200 mg/dL" },
  LDL: { min: 0, max: 100, unit: "mg/dL", range: "<100 mg/dL" },
  HDL: { min: 40, max: 999, unit: "mg/dL", range: ">40 mg/dL" },
  Triglycerides: { min: 0, max: 150, unit: "mg/dL", range: "<150 mg/dL" },
  "Fasting Blood Sugar": {
    min: 70,
    max: 100,
    unit: "mg/dL",
    range: "70-100 mg/dL",
  },
  TSH: { min: 0.4, max: 4.0, unit: "mIU/L", range: "0.4-4.0 mIU/L" },
};

type ParamName = keyof typeof REFERENCE_RANGES;

function rnd(min: number, max: number): number {
  return +(min + Math.random() * (max - min)).toFixed(2);
}

function abnormalValue(name: ParamName): {
  value: number;
  status: "low" | "high";
} {
  const ref = REFERENCE_RANGES[name];
  if (Math.random() < 0.5 && ref.min > 0) {
    return {
      value: +(ref.min * (0.6 + Math.random() * 0.25)).toFixed(2),
      status: "low",
    };
  }
  const cap = ref.max === 999 ? 100 : ref.max;
  return {
    value: +(cap * (1.15 + Math.random() * 0.3)).toFixed(2),
    status: "high",
  };
}

export function generateDemoParameters(): LabParameter[] {
  const names = Object.keys(REFERENCE_RANGES) as ParamName[];
  const count = 2 + Math.floor(Math.random() * 2);
  const shuffled = [...names].sort(() => Math.random() - 0.5);
  const abnormal = new Set(shuffled.slice(0, count));

  return names.map((name) => {
    const ref = REFERENCE_RANGES[name];
    if (abnormal.has(name)) {
      const { value, status } = abnormalValue(name);
      return {
        name,
        value,
        unit: ref.unit,
        referenceRange: ref.range,
        status,
      } as unknown as LabParameter;
    }
    const lo = ref.min === 0 ? ref.max * 0.5 : ref.min;
    const hi = ref.max === 999 ? 60 : ref.max;
    return {
      name,
      value: rnd(lo, hi),
      unit: ref.unit,
      referenceRange: ref.range,
      status: "normal",
    } as unknown as LabParameter;
  });
}

export function computeRiskLevel(parameters: LabParameter[]): string {
  const n = parameters.filter((p) => (p.status as string) !== "normal").length;
  if (n === 0) return "low";
  if (n <= 2) return "moderate";
  return "high";
}
