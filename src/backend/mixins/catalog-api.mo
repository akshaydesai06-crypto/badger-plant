import Map "mo:core/Map";

import CatalogTypes "../types/catalog";
import UserTypes "../types/users";
import CatalogLib "../lib/catalog";

mixin (
  batteryModels : Map.Map<CatalogTypes.BatteryModelId, CatalogTypes.BatteryModel>,
  nextBatteryModelId : { var value : Nat },
  users : Map.Map<Principal, UserTypes.UserProfile>,
) {
  // Anyone can list
  public query func listBatteryModels() : async [CatalogTypes.BatteryModel] {
    CatalogLib.listBatteryModels(batteryModels);
  };

  // Anyone can get a single model
  public query func getBatteryModel(id : CatalogTypes.BatteryModelId) : async ?CatalogTypes.BatteryModel {
    CatalogLib.getBatteryModel(batteryModels, id);
  };

  // Sales or Admin required
  public shared ({ caller }) func createBatteryModel(
    req : CatalogTypes.CreateBatteryModelRequest,
  ) : async CatalogTypes.BatteryModel {
    CatalogLib.createBatteryModel(batteryModels, nextBatteryModelId, users, caller, req);
  };

  // Sales or Admin required
  public shared ({ caller }) func updateBatteryModel(
    id : CatalogTypes.BatteryModelId,
    name : ?Text,
    basePrice : ?Float,
    gstRate : ?Float,
  ) : async ?CatalogTypes.BatteryModel {
    CatalogLib.updateBatteryModel(batteryModels, users, caller, id, name, basePrice, gstRate);
  };

  // Admin only
  public shared ({ caller }) func deleteBatteryModel(
    id : CatalogTypes.BatteryModelId,
  ) : async Bool {
    CatalogLib.deleteBatteryModel(batteryModels, users, caller, id);
  };
};
