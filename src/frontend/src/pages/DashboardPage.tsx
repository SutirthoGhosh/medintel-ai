import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useNavigate } from "@tanstack/react-router";
import {
  Activity,
  AlertTriangle,
  BarChart2,
  Calendar,
  FileText,
  Plus,
  Trash2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { LabReport, ReportSummary } from "../backend";
import Layout from "../components/Layout";
import { useActor } from "../hooks/useActor";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

function riskColor(level: string) {
  if (level === "high") return "bg-red-100 text-red-700 border-red-200";
  if (level === "moderate")
    return "bg-amber-100 text-amber-700 border-amber-200";
  return "bg-green-100 text-green-700 border-green-200";
}

function formatDate(ts: bigint) {
  return new Date(Number(ts) / 1_000_000).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { actor, isFetching } = useActor();
  const isAuthenticated = !!identity && !identity.getPrincipal().isAnonymous();

  const [reports, setReports] = useState<LabReport[]>([]);
  const [summary, setSummary] = useState<ReportSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) void navigate({ to: "/auth" });
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (!actor || isFetching) return;
    void (async () => {
      setLoading(true);
      try {
        const [reps, sum] = await Promise.all([
          actor.getCallerReports(),
          actor.getMostRecentReportSummary(),
        ]);
        setReports(reps.sort((a, b) => Number(b.timestamp - a.timestamp)));
        setSummary(sum);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, [actor, isFetching]);

  const handleDelete = async (id: string) => {
    if (!actor) return;
    setDeleting(id);
    try {
      await actor.deleteReport(id);
      setReports((prev) => prev.filter((r) => r.id !== id));
      toast.success("Report deleted");
    } catch {
      toast.error("Failed to delete report");
    } finally {
      setDeleting(null);
    }
  };

  const latestReport = reports[0];

  return (
    <Layout title="Dashboard">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          {
            label: "Total Reports",
            value: loading ? "-" : String(reports.length),
            icon: FileText,
            color: "blue",
          },
          {
            label: "Abnormal Values",
            value: loading
              ? "-"
              : summary
                ? String(Number(summary.abnormalCount))
                : "0",
            icon: AlertTriangle,
            color: "red",
          },
          {
            label: "Risk Level",
            value: loading ? "-" : summary ? String(summary.riskLevel) : "N/A",
            icon: Activity,
            color: "emerald",
          },
          {
            label: "Last Upload",
            value: loading
              ? "-"
              : latestReport
                ? formatDate(latestReport.timestamp)
                : "Never",
            icon: Calendar,
            color: "violet",
          },
        ].map((stat) => (
          <Card key={stat.label} className="border-slate-200">
            <CardContent className="pt-5">
              <div className="flex items-center gap-3">
                <div
                  className={`w-9 h-9 rounded-lg bg-${stat.color}-50 flex items-center justify-center`}
                >
                  <stat.icon className={`w-5 h-5 text-${stat.color}-600`} />
                </div>
                <div>
                  <p className="text-xs text-slate-500">{stat.label}</p>
                  <p className="text-lg font-bold text-slate-900 capitalize">
                    {stat.value}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card className="border-slate-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold text-slate-900">
                Recent Lab Reports
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-14 w-full rounded-lg" />
                  ))}
                </div>
              ) : reports.length === 0 ? (
                <div className="text-center py-12">
                  <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <p className="text-slate-500 text-sm">
                    No reports yet. Upload your first lab report.
                  </p>
                  <Button
                    className="mt-4 bg-blue-600 hover:bg-blue-700 text-white"
                    onClick={() => void navigate({ to: "/upload" })}
                  >
                    <Plus className="w-4 h-4 mr-2" /> Upload Report
                  </Button>
                </div>
              ) : (
                <div className="space-y-2">
                  {reports.map((r) => (
                    <div
                      key={r.id}
                      className="flex items-center justify-between p-3 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <FileText className="w-4 h-4 text-slate-400 flex-shrink-0" />
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-800 truncate">
                            {r.filename}
                          </p>
                          <p className="text-xs text-slate-500">
                            {formatDate(r.timestamp)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <Badge
                          className={`text-xs capitalize border ${riskColor(r.riskLevel as string)}`}
                        >
                          {r.riskLevel as string}
                        </Badge>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-xs"
                          onClick={() =>
                            void navigate({
                              to: "/analysis/$reportId",
                              params: { reportId: r.id },
                            })
                          }
                        >
                          View
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-red-400 hover:text-red-600 hover:bg-red-50"
                          onClick={() => void handleDelete(r.id)}
                          disabled={deleting === r.id}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="border-slate-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold text-slate-900">
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                className="w-full bg-blue-600 hover:bg-blue-700 text-white justify-start"
                onClick={() => void navigate({ to: "/upload" })}
              >
                <Plus className="w-4 h-4 mr-2" /> Upload New Report
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start border-slate-200"
                onClick={() => void navigate({ to: "/trends" })}
              >
                <BarChart2 className="w-4 h-4 mr-2" /> View Trends
              </Button>
            </CardContent>
          </Card>

          {summary && (
            <Card
              className={`border ${riskColor(summary.riskLevel as string)}`}
            >
              <CardContent className="pt-5">
                <p className="text-xs font-medium uppercase tracking-wide mb-2 text-slate-600">
                  Health Risk Summary
                </p>
                <p className="text-2xl font-bold capitalize mb-1">
                  {summary.riskLevel as string} Risk
                </p>
                <p className="text-xs text-slate-600">
                  {Number(summary.abnormalCount)} abnormal,{" "}
                  {Number(summary.normalCount)} normal
                </p>
                <p className="text-xs mt-3 text-slate-400">
                  Informational only. Consult a healthcare professional.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </Layout>
  );
}
