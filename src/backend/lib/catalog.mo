import Map "mo:core/Map";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";

import Common "../types/common";
import Types "../types/catalog";
import UserTypes "../types/users";

module {
  // Helper: assert caller is admin or sales, trap otherwise
  func requireAdminOrSales(
    users : Map.Map<Principal, UserTypes.UserProfile>,
    caller : Principal,
  ) {
    switch (users.get(caller)) {
      case (?(profile)) {
        switch (profile.role) {
          case (#admin or #sales) {};
          case _ { Runtime.trap("Unauthorized: Admin or Sales role required") };
        };
      };
      case null { Runtime.trap("Unauthorized: user not registered") };
    };
  };

  // Helper: assert caller is admin only
  func requireAdmin(
    users : Map.Map<Principal, UserTypes.UserProfile>,
    caller : Principal,
  ) {
    switch (users.get(caller)) {
      case (?(profile)) {
        switch (profile.role) {
          case (#admin) {};
          case _ { Runtime.trap("Unauthorized: Admin role required") };
        };
      };
      case null { Runtime.trap("Unauthorized: user not registered") };
    };
  };

  public func listBatteryModels(
    batteryModels : Map.Map<Types.BatteryModelId, Types.BatteryModel>,
  ) : [Types.BatteryModel] {
    batteryModels.entries().map<
      (Types.BatteryModelId, Types.BatteryModel),
      Types.BatteryModel,
    >(func(_, m) { m }).toArray();
  };

  public func getBatteryModel(
    batteryModels : Map.Map<Types.BatteryModelId, Types.BatteryModel>,
    id : Types.BatteryModelId,
  ) : ?Types.BatteryModel {
    batteryModels.get(id);
  };

  public func createBatteryModel(
    batteryModels : Map.Map<Types.BatteryModelId, Types.BatteryModel>,
    nextBatteryModelId : { var value : Nat },
    users : Map.Map<Principal, UserTypes.UserProfile>,
    caller : Principal,
    req : Types.CreateBatteryModelRequest,
  ) : Types.BatteryModel {
    requireAdminOrSales(users, caller);
    let now = Time.now().toNat();
    let id = nextBatteryModelId.value;
    nextBatteryModelId.value += 1;
    let model : Types.BatteryModel = {
      id;
      name = req.name;
      basePrice = req.basePrice;
      gstRate = req.gstRate;
      createdAt = now;
      updatedAt = now;
    };
    batteryModels.add(id, model);
    model;
  };

  public func updateBatteryModel(
    batteryModels : Map.Map<Types.BatteryModelId, Types.BatteryModel>,
    users : Map.Map<Principal, UserTypes.UserProfile>,
    caller : Principal,
    id : Types.BatteryModelId,
    name : ?Text,
    basePrice : ?Float,
    gstRate : ?Float,
  ) : ?Types.BatteryModel {
    requireAdminOrSales(users, caller);
    switch (batteryModels.get(id)) {
      case (?existing) {
        let updated : Types.BatteryModel = {
          existing with
          name = switch (name) { case (?n) n; case null existing.name };
          basePrice = switch (basePrice) { case (?p) p; case null existing.basePrice };
          gstRate = switch (gstRate) { case (?g) g; case null existing.gstRate };
          updatedAt = Time.now().toNat();
        };
        batteryModels.add(id, updated);
        ?updated;
      };
      case null { null };
    };
  };

  public func deleteBatteryModel(
    batteryModels : Map.Map<Types.BatteryModelId, Types.BatteryModel>,
    users : Map.Map<Principal, UserTypes.UserProfile>,
    caller : Principal,
    id : Types.BatteryModelId,
  ) : Bool {
    requireAdmin(users, caller);
    switch (batteryModels.get(id)) {
      case (?_) {
        batteryModels.remove(id);
        true;
      };
      case null { false };
    };
  };
};
