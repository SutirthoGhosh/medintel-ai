import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useNavigate } from "@tanstack/react-router";
import { AlertCircle, ArrowLeft, ChevronDown, ChevronUp } from "lucide-react";
import { useEffect, useState } from "react";
import type { LabParameter, LabReport } from "../backend";
import Layout from "../components/Layout";
import { useActor } from "../hooks/useActor";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { getExplanation } from "../utils/aiExplanations";

function statusClass(s: string) {
  if (s === "high") return "bg-red-100 text-red-700 border-red-200";
  if (s === "low") return "bg-amber-100 text-amber-700 border-amber-200";
  return "bg-green-100 text-green-700 border-green-200";
}

function riskCardClass(l: string) {
  if (l === "high") return "bg-red-50 border-red-200";
  if (l === "moderate") return "bg-amber-50 border-amber-200";
  return "bg-green-50 border-green-200";
}

function riskTextClass(l: string) {
  if (l === "high") return "text-red-700";
  if (l === "moderate") return "text-amber-700";
  return "text-green-700";
}

function ParameterCard({ param }: { param: LabParameter }) {
  const [open, setOpen] = useState(false);
  const isAbnormal = (param.status as string) !== "normal";
  const expl = isAbnormal
    ? getExplanation(param.name, param.status as "low" | "high")
    : null;

  return (
    <div
      className={`rounded-xl border p-4 ${isAbnormal ? "border-red-200 bg-red-50/30" : "border-slate-200 bg-white"}`}
    >
      <div className="flex items-start justify-between mb-2">
        <div>
          <p className="font-semibold text-slate-900 text-sm">{param.name}</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">
            {param.value}{" "}
            <span className="text-sm font-normal text-slate-500">
              {param.unit}
            </span>
          </p>
        </div>
        <Badge
          className={`text-xs capitalize border ${statusClass(param.status as string)}`}
        >
          {param.status as string}
        </Badge>
      </div>
      <p className="text-xs text-slate-500 mb-3">
        Reference: {param.referenceRange}
      </p>
      {isAbnormal && expl && (
        <>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 font-medium"
          >
            {open ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
            {open ? "Hide" : "View"} AI Explanation
          </button>
          {open && (
            <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-100 text-xs space-y-2">
              <p className="text-slate-700">{expl.explanation}</p>
              <div>
                <p className="font-semibold text-slate-800 mb-1">
                  Possible causes:
                </p>
                <ul className="list-disc list-inside text-slate-600 space-y-0.5">
                  {expl.causes.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="font-semibold text-slate-800 mb-1">
                  Lifestyle suggestions:
                </p>
                <ul className="list-disc list-inside text-slate-600 space-y-0.5">
                  {expl.suggestions.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function AnalysisPage() {
  const { reportId } = useParams();
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { actor, isFetching } = useActor();
  const isAuthenticated = !!identity && !identity.getPrincipal().isAnonymous();

  const [report, setReport] = useState<LabReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) void navigate({ to: "/auth" });
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (!actor || isFetching || !reportId) return;
    void (async () => {
      setLoading(true);
      try {
        const r = await actor.getReportById(reportId);
        setReport(r);
      } catch (e) {
        console.error(e);
        setError("Failed to load report.");
      } finally {
        setLoading(false);
      }
    })();
  }, [actor, isFetching, reportId]);

  const abnormal =
    report?.parameters.filter((p) => (p.status as string) !== "normal") ?? [];
  const normal =
    report?.parameters.filter((p) => (p.status as string) === "normal") ?? [];

  return (
    <Layout title="Lab Report Analysis">
      <div className="max-w-4xl mx-auto space-y-5">
        <Button
          variant="ghost"
          className="text-slate-600 -ml-2"
          onClick={() => void navigate({ to: "/dashboard" })}
        >
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to Dashboard
        </Button>

        {loading ? (
          <div className="space-y-4">
            <Skeleton className="h-24 w-full rounded-xl" />
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Skeleton key={i} className="h-36 rounded-xl" />
              ))}
            </div>
          </div>
        ) : error ? (
          <div className="text-center py-16">
            <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-3" />
            <p className="text-slate-600">{error}</p>
          </div>
        ) : report ? (
          <>
            <Card
              className={`border ${riskCardClass(report.riskLevel as string)}`}
            >
              <CardContent className="pt-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-slate-500 mb-1">
                      Overall Risk Assessment
                    </p>
                    <p
                      className={`text-3xl font-bold capitalize ${riskTextClass(report.riskLevel as string)}`}
                    >
                      {report.riskLevel as string} Risk
                    </p>
                    <p className="text-sm text-slate-600 mt-1">
                      {abnormal.length} abnormal &middot; {normal.length} within
                      normal range
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500">{report.filename}</p>
                    <p className="text-xs text-slate-400">
                      {new Date(
                        Number(report.timestamp) / 1_000_000,
                      ).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {abnormal.length > 0 && (
              <div>
                <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wider mb-3">
                  Abnormal Values ({abnormal.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {abnormal.map((p) => (
                    <ParameterCard key={p.name} param={p} />
                  ))}
                </div>
              </div>
            )}

            {normal.length > 0 && (
              <div>
                <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wider mb-3">
                  Normal Values ({normal.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {normal.map((p) => (
                    <ParameterCard key={p.name} param={p} />
                  ))}
                </div>
              </div>
            )}

            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-yellow-800">
                <strong>Medical Disclaimer:</strong> This tool does not provide
                medical diagnosis. All results and explanations are for
                informational purposes only. Please consult a qualified
                healthcare professional.
              </p>
            </div>
          </>
        ) : null}
      </div>
    </Layout>
  );
}

function useParams() {
  const search = window.location.pathname;
  const parts = search.split("/");
  const reportId = parts[parts.length - 1];
  return { reportId };
}
