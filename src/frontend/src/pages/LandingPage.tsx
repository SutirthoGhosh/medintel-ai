import { Button } from "@/components/ui/button";
import { useNavigate } from "@tanstack/react-router";
import {
  Activity,
  ArrowRight,
  BarChart2,
  Brain,
  Shield,
  TrendingUp,
  Upload,
} from "lucide-react";

const features = [
  {
    icon: Upload,
    title: "Report Upload",
    description:
      "Upload PDF or image lab reports. Supports JPG, PNG, and PDF formats up to 10MB.",
  },
  {
    icon: Brain,
    title: "AI Extraction",
    description:
      "Automatically extract 10+ medical parameters using intelligent parsing.",
  },
  {
    icon: Activity,
    title: "Abnormality Detection",
    description:
      "Compare values against reference ranges. Flags High, Normal, and Low instantly.",
  },
  {
    icon: TrendingUp,
    title: "Trend Analysis",
    description:
      "Track your health metrics over time with interactive charts and progress indicators.",
  },
];

const steps = [
  {
    num: "01",
    title: "Upload Your Report",
    desc: "Drag and drop your lab report or browse to select it.",
  },
  {
    num: "02",
    title: "AI Analysis",
    desc: "Our engine extracts parameters and compares them to standard ranges.",
  },
  {
    num: "03",
    title: "Track Your Health",
    desc: "View trends over time with easy-to-understand AI explanations.",
  },
];

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white">
      <nav className="flex items-center justify-between px-6 py-4 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-slate-900">MedIntel AI</span>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            onClick={() => void navigate({ to: "/auth" })}
          >
            Sign In
          </Button>
          <Button
            className="bg-blue-600 hover:bg-blue-700 text-white"
            onClick={() => void navigate({ to: "/auth" })}
          >
            Get Started
          </Button>
        </div>
      </nav>

      <section className="relative bg-gradient-to-br from-[#0f172a] via-[#1e3a5f] to-[#1d4ed8] text-white py-24 px-6 overflow-hidden">
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 bg-white/10 rounded-full px-4 py-2 text-sm mb-6 backdrop-blur-sm">
            <Shield className="w-4 h-4" />
            <span>Secure &middot; Private &middot; AI-Powered</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-bold mb-4 leading-tight">
            MedIntel AI
          </h1>
          <p className="text-xl text-blue-100 mb-3 font-medium">
            Lab Report Intelligence System
          </p>
          <p className="text-blue-200 max-w-2xl mx-auto mb-10 text-lg">
            Upload your medical lab reports and get instant AI-powered analysis
            - abnormality detection, plain-language explanations, and trend
            tracking over time.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button
              size="lg"
              onClick={() => void navigate({ to: "/auth" })}
              className="bg-white text-blue-700 hover:bg-blue-50 font-semibold px-8"
            >
              Get Started Free <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
            <a
              href="#features"
              className="text-white/80 hover:text-white text-sm underline underline-offset-4"
            >
              Learn more about features
            </a>
          </div>
        </div>
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
      </section>

      <section id="features" className="py-20 px-6 bg-slate-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900 mb-3">
              Powerful Health Intelligence
            </h2>
            <p className="text-slate-600 max-w-xl mx-auto">
              Everything you need to understand your lab results in one place.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f) => (
              <div
                key={f.title}
                className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition-shadow"
              >
                <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center mb-4">
                  <f.icon className="w-5 h-5 text-blue-600" />
                </div>
                <h3 className="font-semibold text-slate-900 mb-2">{f.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">
                  {f.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900 mb-3">
              How It Works
            </h2>
            <p className="text-slate-600">
              Three simple steps to understand your health.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((s) => (
              <div key={s.num} className="text-center">
                <div className="w-12 h-12 rounded-full bg-blue-600 text-white text-sm font-bold flex items-center justify-center mx-auto mb-4">
                  {s.num}
                </div>
                <h3 className="font-semibold text-slate-900 mb-2">{s.title}</h3>
                <p className="text-slate-500 text-sm">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 px-6 bg-gradient-to-r from-blue-600 to-blue-800 text-white">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">
            Ready to understand your health?
          </h2>
          <p className="text-blue-100 mb-8">
            Start analyzing your lab reports in minutes.
          </p>
          <Button
            size="lg"
            onClick={() => void navigate({ to: "/auth" })}
            className="bg-white text-blue-700 hover:bg-blue-50 font-semibold px-8"
          >
            Get Started Free <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </section>

      <footer className="bg-slate-900 text-slate-400 py-8 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="w-4 h-4 text-blue-400" />
            <span className="text-white font-semibold text-sm">
              MedIntel AI
            </span>
          </div>
          <p className="text-xs max-w-2xl">
            <strong className="text-yellow-400">Medical Disclaimer:</strong>{" "}
            This tool does not provide medical diagnosis. All results are for
            informational purposes only. Please consult a qualified healthcare
            professional for medical advice.
          </p>
          <p className="text-xs mt-3">
            2025 MedIntel AI. Built on the Internet Computer.
          </p>
        </div>
      </footer>
    </div>
  );
}
