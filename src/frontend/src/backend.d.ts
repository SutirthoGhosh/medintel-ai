import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface ReportSummary {
    abnormalCount: bigint;
    normalCount: bigint;
    riskLevel: RiskLevel;
}
export interface TrendDataPoint {
    status: ParameterStatus;
    value: number;
    timestamp: Time;
    reportId: string;
}
export type Time = bigint;
export interface LabParameter {
    status: ParameterStatus;
    value: number;
    name: string;
    unit: string;
    referenceRange: string;
}
export interface LabReport {
    id: string;
    owner: Principal;
    parameters: Array<LabParameter>;
    extractedText: string;
    filename: string;
    notes: string;
    timestamp: Time;
    riskLevel: RiskLevel;
}
export interface UserProfile {
    displayName: string;
    email: string;
}
export enum ParameterStatus {
    low = "low",
    normal = "normal",
    high = "high"
}
export enum RiskLevel {
    low = "low",
    high = "high",
    moderate = "moderate"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createLabReport(report: LabReport): Promise<void>;
    deleteReport(id: string): Promise<void>;
    getAllParameterNames(): Promise<Array<string>>;
    getCallerReports(): Promise<Array<LabReport>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getMostRecentReportSummary(): Promise<ReportSummary | null>;
    getParameterTrend(parameterName: string): Promise<Array<TrendDataPoint>>;
    getReportById(id: string): Promise<LabReport>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
}
