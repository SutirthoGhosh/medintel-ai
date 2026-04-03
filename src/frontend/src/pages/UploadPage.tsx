import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useNavigate } from "@tanstack/react-router";
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Loader2,
  Upload,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import type { LabReport } from "../backend";
import Layout from "../components/Layout";
import { useActor } from "../hooks/useActor";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { computeRiskLevel, generateDemoParameters } from "../utils/labEngine";

type Stage =
  | "idle"
  | "uploading"
  | "extracting"
  | "analyzing"
  | "done"
  | "error";

const STAGES: Record<Stage, { label: string; progress: number }> = {
  idle: { label: "", progress: 0 },
  uploading: { label: "Uploading file...", progress: 25 },
  extracting: { label: "Extracting text (OCR simulation)...", progress: 50 },
  analyzing: { label: "Analyzing parameters...", progress: 80 },
  done: { label: "Analysis complete!", progress: 100 },
  error: { label: "An error occurred", progress: 0 },
};

export default function UploadPage() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { actor, isFetching } = useActor();
  const isAuthenticated = !!identity && !identity.getPrincipal().isAnonymous();

  const [file, setFile] = useState<File | null>(null);
  const [stage, setStage] = useState<Stage>("idle");
  const [dragOver, setDragOver] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) void navigate({ to: "/auth" });
  }, [isAuthenticated, navigate]);

  const handleFileSelect = useCallback((selected: File) => {
    if (selected.size > 10 * 1024 * 1024) {
      toast.error("File size exceeds 10MB limit");
      return;
    }
    const allowed = ["application/pdf", "image/jpeg", "image/jpg", "image/png"];
    if (!allowed.includes(selected.type)) {
      toast.error("Only PDF, JPG, and PNG files are supported");
      return;
    }
    setFile(selected);
    setStage("idle");
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const dropped = e.dataTransfer.files[0];
      if (dropped) handleFileSelect(dropped);
    },
    [handleFileSelect],
  );

  const handleAnalyze = async () => {
    if (!file || !actor || isFetching) return;
    try {
      setStage("uploading");
      await new Promise((r) => setTimeout(r, 800));
      setStage("extracting");
      await new Promise((r) => setTimeout(r, 1000));
      setStage("analyzing");
      const parameters = generateDemoParameters();
      const riskLevel = computeRiskLevel(parameters);
      const reportId = crypto.randomUUID();
      const principal = identity!.getPrincipal();
      const report = {
        id: reportId,
        owner: principal,
        filename: file.name,
        extractedText: `[Demo OCR extraction for: ${file.name}]`,
        parameters,
        riskLevel,
        notes: "",
        timestamp: BigInt(Date.now()) * BigInt(1_000_000),
      } as unknown as LabReport;
      await actor.createLabReport(report);
      setStage("done");
      await new Promise((r) => setTimeout(r, 800));
      void navigate({ to: "/analysis/$reportId", params: { reportId } });
    } catch (e) {
      console.error(e);
      setStage("error");
      toast.error("Failed to analyze report. Please try again.");
    }
  };

  const isProcessing = ["uploading", "extracting", "analyzing"].includes(stage);

  return (
    <Layout title="Upload Lab Report">
      <div className="max-w-2xl mx-auto">
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-blue-900">
              Demo Mode - Simulated OCR
            </p>
            <p className="text-xs text-blue-700 mt-0.5">
              This demo simulates OCR text extraction and generates realistic
              lab parameters for illustration. In a production deployment, real
              OCR processing would be performed.
            </p>
          </div>
        </div>

        <Card className="border-slate-200">
          <CardHeader>
            <CardTitle className="text-base font-semibold">
              Select Lab Report File
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <label
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors block ${
                dragOver
                  ? "border-blue-400 bg-blue-50"
                  : "border-slate-300 hover:border-blue-300 hover:bg-slate-50"
              }`}
            >
              <Upload className="w-10 h-10 text-slate-400 mx-auto mb-3" />
              <p className="text-sm font-medium text-slate-700">
                Drag & drop your lab report here
              </p>
              <p className="text-xs text-slate-500 mt-1">or click to browse</p>
              <p className="text-xs text-slate-400 mt-3">
                PDF, JPG, PNG &middot; Max 10MB
              </p>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.[0]) handleFileSelect(e.target.files[0]);
                }}
              />
            </label>

            {file && (
              <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg border border-slate-200">
                <FileText className="w-5 h-5 text-blue-500 flex-shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-800 truncate">
                    {file.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {(file.size / 1024).toFixed(1)} KB
                  </p>
                </div>
                {stage === "done" && (
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                )}
              </div>
            )}

            {isProcessing && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-600">
                  <span>{STAGES[stage].label}</span>
                  <span>{STAGES[stage].progress}%</span>
                </div>
                <Progress value={STAGES[stage].progress} className="h-2" />
              </div>
            )}

            {stage === "done" && (
              <div className="flex items-center gap-2 text-green-600 text-sm">
                <CheckCircle2 className="w-4 h-4" /> Analysis complete!
                Redirecting...
              </div>
            )}

            <Button
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold"
              disabled={!file || isProcessing || isFetching || stage === "done"}
              onClick={() => void handleAnalyze()}
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  {STAGES[stage].label}
                </>
              ) : (
                "Analyze Report"
              )}
            </Button>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
