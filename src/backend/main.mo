import Set "mo:core/Set";
import Time "mo:core/Time";
import Text "mo:core/Text";
import Int "mo:core/Int";
import Nat "mo:core/Nat";
import Map "mo:core/Map";
import List "mo:core/List";
import Order "mo:core/Order";
import Array "mo:core/Array";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";

actor {
  // User management
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

  // Types
  type RiskLevel = {
    #low;
    #moderate;
    #high;
  };
  type ParameterStatus = {
    #low;
    #normal;
    #high;
  };

  type LabParameter = {
    name : Text;
    value : Float;
    unit : Text;
    status : ParameterStatus;
    referenceRange : Text;
  };

  type LabReport = {
    id : Text;
    owner : Principal;
    filename : Text;
    timestamp : Time.Time;
    extractedText : Text;
    parameters : [LabParameter];
    riskLevel : RiskLevel;
    notes : Text;
  };

  type TrendDataPoint = {
    reportId : Text;
    timestamp : Time.Time;
    value : Float;
    status : ParameterStatus;
  };

  type ReportSummary = {
    riskLevel : RiskLevel;
    abnormalCount : Nat;
    normalCount : Nat;
  };

  type UserProfile = {
    displayName : Text;
    email : Text;
  };

  module LabReport {
    public func compareByTimestamp(a : LabReport, b : LabReport) : Order.Order {
      Int.compare(b.timestamp, a.timestamp);
    };
  };

  // Storage
  let userProfiles = Map.empty<Principal, UserProfile>();
  let labReports = Map.empty<Text, LabReport>();

  // Profile functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Lab report functions
  public shared ({ caller }) func createLabReport(report : LabReport) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create reports");
    };

    if (caller != report.owner) {
      Runtime.trap("Unauthorized: Only the owner can create a report");
    };

    labReports.add(report.id, report);
  };

  public query ({ caller }) func getCallerReports() : async [LabReport] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get reports");
    };

    labReports.values().toArray().filter(
      func(report) {
        report.owner == caller;
      }
    ).sort(
      LabReport.compareByTimestamp
    );
  };

  public query ({ caller }) func getReportById(id : Text) : async LabReport {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view reports");
    };

    let report = switch (labReports.get(id)) {
      case (null) { Runtime.trap("Report not found") };
      case (?report) { report };
    };

    if (report.owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only the owner or admin can view this report");
    };

    report;
  };

  public shared ({ caller }) func deleteReport(id : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete reports");
    };

    let report = switch (labReports.get(id)) {
      case (null) { Runtime.trap("Report not found") };
      case (?report) { report };
    };

    if (report.owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only the owner or admin can delete this report");
    };

    labReports.remove(id);
  };

  // Trend data functions
  public query ({ caller }) func getParameterTrend(parameterName : Text) : async [TrendDataPoint] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get trend data");
    };

    let trendList = List.empty<TrendDataPoint>();

    for ((_, report) in labReports.entries()) {
      if (report.owner == caller) {
        for (param in report.parameters.values()) {
          if (param.name == parameterName) {
            trendList.add({
              reportId = report.id;
              timestamp = report.timestamp;
              value = param.value;
              status = param.status;
            });
          };
        };
      };
    };

    trendList.toArray();
  };

  // Report summary
  public query ({ caller }) func getMostRecentReportSummary() : async ?ReportSummary {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get report summary");
    };

    let userReports = labReports.values().toArray().filter(
      func(report) {
        report.owner == caller;
      }
    );

    if (userReports.size() == 0) {
      return null;
    };

    let sortedReports = userReports.sort(LabReport.compareByTimestamp);

    if (sortedReports.size() == 0) {
      return null;
    };

    let mostRecent = sortedReports[0];

    var abnormalCount = 0;
    var normalCount = 0;

    for (param in mostRecent.parameters.values()) {
      switch (param.status) {
        case (#normal) { normalCount += 1 };
        case (_) { abnormalCount += 1 };
      };
    };

    ?{
      riskLevel = mostRecent.riskLevel;
      abnormalCount;
      normalCount;
    };
  };

  // Listing parameter names
  public query ({ caller }) func getAllParameterNames() : async [Text] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get parameter names");
    };

    let names = Set.empty<Text>();

    for ((_, report) in labReports.entries()) {
      if (report.owner == caller) {
        for (param in report.parameters.values()) {
          names.add(param.name);
        };
      };
    };

    names.toArray();
  };
};
