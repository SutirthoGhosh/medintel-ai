export interface Explanation {
  explanation: string;
  causes: string[];
  suggestions: string[];
}

const DB: Record<string, Record<"low" | "high", Explanation>> = {
  Hemoglobin: {
    low: {
      explanation:
        "Your hemoglobin is below normal, which may indicate anemia. Your blood may carry less oxygen.",
      causes: [
        "Iron deficiency",
        "Vitamin B12 or folate deficiency",
        "Chronic disease",
        "Blood loss",
      ],
      suggestions: [
        "Eat iron-rich foods (spinach, red meat, lentils)",
        "Get a vitamin B12 check",
        "Follow up with your doctor",
      ],
    },
    high: {
      explanation:
        "Elevated hemoglobin can thicken the blood and may increase clotting risk.",
      causes: [
        "Dehydration",
        "High altitude",
        "Smoking",
        "Rarely a bone marrow condition",
      ],
      suggestions: [
        "Increase fluid intake",
        "Avoid smoking",
        "Consult your doctor",
      ],
    },
  },
  WBC: {
    low: {
      explanation:
        "A low white blood cell count means your immune defenses may be weakened.",
      causes: [
        "Viral infections",
        "Bone marrow disorders",
        "Certain medications",
        "Autoimmune conditions",
      ],
      suggestions: [
        "Avoid contact with sick individuals",
        "Get regular follow-up bloodwork",
        "Report to your doctor before surgery",
      ],
    },
    high: {
      explanation:
        "High WBC often signals your body is fighting an infection or inflammation.",
      causes: [
        "Bacterial or viral infections",
        "Stress or intense exercise",
        "Allergies",
        "Rarely, leukemia",
      ],
      suggestions: [
        "Rest and stay hydrated",
        "Monitor for fever",
        "See your doctor if it persists",
      ],
    },
  },
  RBC: {
    low: {
      explanation:
        "A low red blood cell count may mean your body is not getting enough oxygen, causing fatigue.",
      causes: [
        "Iron or B12 deficiency",
        "Chronic bleeding",
        "Bone marrow disease",
        "Nutritional deficiency",
      ],
      suggestions: [
        "Eat a balanced diet rich in iron",
        "Get a full iron panel test",
        "Consult your doctor",
      ],
    },
    high: {
      explanation:
        "Too many red blood cells can thicken the blood, increasing cardiovascular risk.",
      causes: [
        "Dehydration",
        "Smoking",
        "High altitude",
        "Polycythemia vera (rare)",
      ],
      suggestions: [
        "Drink more water",
        "Stop smoking",
        "See your doctor for evaluation",
      ],
    },
  },
  Platelets: {
    low: {
      explanation:
        "Low platelets mean your blood may not clot properly, increasing bleeding risk.",
      causes: [
        "Viral infections",
        "Immune disorders",
        "Certain medications",
        "Liver disease",
      ],
      suggestions: [
        "Avoid aspirin/NSAIDs without advice",
        "Caution with cuts",
        "Report unusual bruising to your doctor",
      ],
    },
    high: {
      explanation:
        "High platelet count can increase clotting risk and may indicate inflammation.",
      causes: [
        "Infection or inflammation",
        "Iron deficiency anemia",
        "Surgery",
        "Rarely, bone marrow disorder",
      ],
      suggestions: [
        "Stay well hydrated",
        "Follow up with your doctor",
        "Maintain an active lifestyle",
      ],
    },
  },
  "Total Cholesterol": {
    low: {
      explanation:
        "Very low cholesterol is unusual and may be associated with certain health conditions.",
      causes: [
        "Malnutrition",
        "Hyperthyroidism",
        "Liver disease",
        "Genetic conditions",
      ],
      suggestions: [
        "Ensure adequate caloric and fat intake",
        "Consult your doctor",
        "Check thyroid function",
      ],
    },
    high: {
      explanation:
        "High total cholesterol increases risk of heart disease and stroke by narrowing arteries.",
      causes: [
        "High saturated fat diet",
        "Physical inactivity",
        "Obesity",
        "Genetic predisposition",
      ],
      suggestions: [
        "Reduce saturated and trans fats",
        "Exercise 30 min/day",
        "Eat more fiber (oats, legumes)",
        "Discuss medication with your doctor if needed",
      ],
    },
  },
  LDL: {
    low: {
      explanation:
        "Very low LDL is uncommon and generally favorable for heart health.",
      causes: ["Statin medications", "Low-fat diet", "Genetic factors"],
      suggestions: [
        "Maintain healthy habits",
        "Discuss with your doctor if on medication",
      ],
    },
    high: {
      explanation:
        "High LDL contributes to artery plaque buildup, increasing heart disease risk.",
      causes: [
        "Diet high in saturated fats",
        "Sedentary lifestyle",
        "Diabetes",
        "Family history",
      ],
      suggestions: [
        "Limit red meat and full-fat dairy",
        "Exercise regularly",
        "Consider omega-3 fatty acids",
        "Discuss statin therapy with your doctor",
      ],
    },
  },
  HDL: {
    low: {
      explanation:
        "Low HDL is a risk factor for heart disease as HDL helps remove bad cholesterol.",
      causes: [
        "Physical inactivity",
        "Smoking",
        "Obesity",
        "High carbohydrate diet",
      ],
      suggestions: [
        "Exercise regularly (aerobic activity)",
        "Quit smoking",
        "Lose excess weight",
        "Choose healthy fats (olive oil, nuts)",
      ],
    },
    high: {
      explanation: "High HDL is generally protective against heart disease.",
      causes: ["Regular exercise", "Healthy diet", "Genetic factors"],
      suggestions: [
        "Maintain your current healthy habits",
        "Continue regular checkups",
      ],
    },
  },
  Triglycerides: {
    low: {
      explanation:
        "Very low triglycerides may indicate malnutrition or malabsorption.",
      causes: ["Malnutrition", "Low-fat diet", "Hyperthyroidism"],
      suggestions: ["Ensure adequate caloric intake", "Consult your doctor"],
    },
    high: {
      explanation:
        "High triglycerides can harden arteries and increase risk of pancreatitis.",
      causes: [
        "Excess sugar and refined carbs",
        "Alcohol consumption",
        "Obesity",
        "Diabetes or thyroid disease",
      ],
      suggestions: [
        "Reduce sugary foods and alcohol",
        "Increase omega-3s (fish, flaxseed)",
        "Exercise regularly",
        "Consult your doctor",
      ],
    },
  },
  "Fasting Blood Sugar": {
    low: {
      explanation:
        "Low blood sugar (hypoglycemia) can cause fatigue, dizziness, and confusion.",
      causes: [
        "Skipping meals",
        "Excessive insulin",
        "Alcohol consumption",
        "Strenuous exercise",
      ],
      suggestions: [
        "Eat regular balanced meals",
        "Carry fast-acting sugar",
        "Monitor if on diabetes medication",
      ],
    },
    high: {
      explanation:
        "High fasting blood sugar may indicate prediabetes or diabetes.",
      causes: [
        "Insulin resistance",
        "Type 2 diabetes",
        "Stress",
        "Certain medications",
      ],
      suggestions: [
        "Reduce refined carbs and sugar",
        "Exercise regularly",
        "Maintain healthy weight",
        "See your doctor for a diabetes screening",
      ],
    },
  },
  TSH: {
    low: {
      explanation:
        "Low TSH may indicate an overactive thyroid (hyperthyroidism), which speeds up body processes.",
      causes: [
        "Hyperthyroidism",
        "Graves' disease",
        "Excessive thyroid medication",
        "Thyroid nodules",
      ],
      suggestions: [
        "Consult an endocrinologist",
        "Get a full thyroid panel (T3, T4)",
        "Monitor for rapid heartbeat or weight loss",
      ],
    },
    high: {
      explanation:
        "High TSH suggests an underactive thyroid (hypothyroidism), slowing metabolism.",
      causes: [
        "Hashimoto's thyroiditis",
        "Iodine deficiency",
        "Thyroid surgery",
        "Pituitary gland problems",
      ],
      suggestions: [
        "Consult your doctor for thyroid hormone therapy",
        "Ensure adequate iodine intake",
        "Monitor for fatigue, weight gain, cold intolerance",
      ],
    },
  },
};

export function getExplanation(
  name: string,
  status: "low" | "high",
): Explanation {
  return (
    DB[name]?.[status] ?? {
      explanation: "This value is outside the normal reference range.",
      causes: ["Various medical conditions", "Lifestyle factors"],
      suggestions: ["Consult your healthcare provider"],
    }
  );
}
