import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Types "../types/serials";
import UserTypes "../types/users";
import SerialsLib "../lib/serials";

mixin (
  batteryUnits : Map.Map<Types.SerialId, Types.BatteryUnit>,
  users : Map.Map<Principal, UserTypes.UserProfile>,
) {

  /// Create a new battery unit (Production or Admin only).
  public shared ({ caller }) func createBatteryUnit(
    serialId : Text,
    orderId : Nat,
    batteryModel : Text,
  ) : async ?Types.BatteryUnit {
    requireProductionOrAdmin(caller, users);
    SerialsLib.createBatteryUnit(batteryUnits, serialId, orderId, batteryModel, caller);
  };

  /// Mark a production stage as complete (Production or Admin only).
  public shared ({ caller }) func markStageComplete(
    serialId : Text,
    stage : Types.StageKey,
    notes : ?Text,
  ) : async ?Types.BatteryUnit {
    requireProductionOrAdmin(caller, users);
    SerialsLib.markStageComplete(batteryUnits, serialId, stage, notes, caller);
  };

  /// Retrieve a battery unit by serial ID (all roles).
  public query func getBatteryUnit(serialId : Text) : async ?Types.BatteryUnit {
    SerialsLib.getBatteryUnit(batteryUnits, serialId);
  };

  /// List all battery units for an order (all roles).
  public query func listBatteryUnitsByOrder(orderId : Nat) : async [Types.BatteryUnit] {
    SerialsLib.listBatteryUnitsByOrder(batteryUnits, orderId);
  };

  /// Return the stage log for a battery unit (all roles).
  public query func getStageLog(serialId : Text) : async [Types.StageEntry] {
    SerialsLib.getStageLog(batteryUnits, serialId);
  };

  // ---------------------------------------------------------------------------
  // Private helpers
  // ---------------------------------------------------------------------------

  private func requireProductionOrAdmin(
    caller : Principal,
    users : Map.Map<Principal, UserTypes.UserProfile>,
  ) {
    switch (users.get(caller)) {
      case (?(user)) {
        switch (user.role) {
          case (#production or #admin) {};
          case (_) Runtime.trap("Unauthorized: Production or Admin role required");
        };
      };
      case null Runtime.trap("Unauthorized: user not registered");
    };
  };
};
