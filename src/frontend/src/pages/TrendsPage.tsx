import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useNavigate } from "@tanstack/react-router";
import { AlertCircle, ArrowDown, ArrowUp, Minus } from "lucide-react";
import { useEffect, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { TrendDataPoint } from "../backend";
import Layout from "../components/Layout";
import { useActor } from "../hooks/useActor";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

const DEFAULT_PARAMS = [
  "Hemoglobin",
  "WBC",
  "RBC",
  "Platelets",
  "Total Cholesterol",
  "LDL",
  "HDL",
  "Triglycerides",
  "Fasting Blood Sugar",
  "TSH",
];

function fmtTs(ts: bigint) {
  return new Date(Number(ts) / 1_000_000).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export default function TrendsPage() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { actor, isFetching } = useActor();
  const isAuthenticated = !!identity && !identity.getPrincipal().isAnonymous();

  const [paramNames, setParamNames] = useState<string[]>(DEFAULT_PARAMS);
  const [selected, setSelected] = useState("Hemoglobin");
  const [trendData, setTrendData] = useState<TrendDataPoint[]>([]);
  const [loadingNames, setLoadingNames] = useState(true);
  const [loadingTrend, setLoadingTrend] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) void navigate({ to: "/auth" });
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (!actor || isFetching) return;
    void (async () => {
      setLoadingNames(true);
      try {
        const names = await actor.getAllParameterNames();
        if (names.length > 0) {
          setParamNames(names);
          setSelected(names[0]);
        }
      } finally {
        setLoadingNames(false);
      }
    })();
  }, [actor, isFetching]);

  useEffect(() => {
    if (!actor || isFetching || !selected) return;
    void (async () => {
      setLoadingTrend(true);
      try {
        const data = await actor.getParameterTrend(selected);
        setTrendData(data.sort((a, b) => Number(a.timestamp - b.timestamp)));
      } finally {
        setLoadingTrend(false);
      }
    })();
  }, [actor, isFetching, selected]);

  const chartData = trendData.map((d) => ({
    date: fmtTs(d.timestamp),
    value: d.value,
  }));
  const vals = trendData.map((d) => d.value);
  const latest = vals[vals.length - 1];
  const prev = vals[vals.length - 2];
  const pctChange =
    prev != null && prev !== 0
      ? (((latest - prev) / prev) * 100).toFixed(1)
      : null;
  const min = vals.length ? Math.min(...vals).toFixed(2) : "-";
  const max = vals.length ? Math.max(...vals).toFixed(2) : "-";
  const avg = vals.length
    ? (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2)
    : "-";
  const pctNum = pctChange ? Number.parseFloat(pctChange) : 0;

  return (
    <Layout title="Health Trends">
      <div className="max-w-4xl mx-auto space-y-5">
        <Card className="border-slate-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">
              Select Parameter
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loadingNames ? (
              <Skeleton className="h-10 w-64" />
            ) : (
              <select
                value={selected}
                onChange={(e) => setSelected(e.target.value)}
                className="border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-blue-400 w-full max-w-xs"
              >
                {paramNames.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            )}
          </CardContent>
        </Card>

        <Card className="border-slate-200">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold">
                {selected} Over Time
              </CardTitle>
              {pctChange !== null && (
                <div
                  className={`flex items-center gap-1 text-sm font-semibold ${
                    pctNum > 0
                      ? "text-red-600"
                      : pctNum < 0
                        ? "text-green-600"
                        : "text-slate-500"
                  }`}
                >
                  {pctNum > 0 ? (
                    <ArrowUp className="w-4 h-4" />
                  ) : pctNum < 0 ? (
                    <ArrowDown className="w-4 h-4" />
                  ) : (
                    <Minus className="w-4 h-4" />
                  )}
                  {Math.abs(pctNum)}% vs previous
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {loadingTrend ? (
              <Skeleton className="h-64 w-full" />
            ) : trendData.length === 0 ? (
              <div className="h-64 flex items-center justify-center">
                <p className="text-slate-400 text-sm">
                  No data yet. Upload lab reports to see trends.
                </p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <LineChart
                  data={chartData}
                  margin={{ top: 5, right: 10, left: 0, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 11, fill: "#94a3b8" }}
                  />
                  <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "8px",
                      border: "1px solid #e2e8f0",
                      fontSize: "12px",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    dot={{ r: 4, fill: "#3b82f6" }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {vals.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "Latest", value: latest?.toFixed(2) ?? "-" },
              { label: "Average", value: avg },
              { label: "Min", value: min },
              { label: "Max", value: max },
            ].map((s) => (
              <Card key={s.label} className="border-slate-200">
                <CardContent className="pt-4">
                  <p className="text-xs text-slate-500">{s.label}</p>
                  <p className="text-xl font-bold text-slate-900">{s.value}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-yellow-800">
            <strong>Medical Disclaimer:</strong> This tool does not provide
            medical diagnosis. Trend data is for informational purposes only.
            Please consult a qualified healthcare professional.
          </p>
        </div>
      </div>
    </Layout>
  );
}
