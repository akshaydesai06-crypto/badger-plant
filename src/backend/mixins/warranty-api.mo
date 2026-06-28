import Map "mo:core/Map";
import Runtime "mo:core/Runtime";

import Common "../types/common";
import UserTypes "../types/users";
import Types "../types/warranty";
import UsersLib "../lib/users";
import WarrantyLib "../lib/warranty";

mixin (
  warrantyRecords : Map.Map<Types.WarrantyId, Types.WarrantyRecord>,
  nextWarrantyId : { var value : Nat },
  warrantyClaims : Map.Map<Nat, Types.WarrantyClaim>,
  nextClaimId : { var value : Nat },
  users : Map.Map<Principal, UserTypes.UserProfile>,
) {

  // ── helper: require authenticated user ───────────────────────────────────

  func requireUser(caller : Principal) : UserTypes.UserProfile {
    switch (UsersLib.getUser(users, caller)) {
      case (?u) { u };
      case null { Runtime.trap("User not registered") };
    };
  };

  // ── warranty records ─────────────────────────────────────────────────────

  public shared ({ caller }) func registerWarranty(
    serialId : Text,
    batteryModel : Text,
    purchaseDate : Nat,
    dealerName : Text,
    warrantyMonths : Nat,
  ) : async Types.WarrantyRecord {
    ignore requireUser(caller);
    WarrantyLib.registerWarranty(
      warrantyRecords,
      nextWarrantyId,
      serialId,
      batteryModel,
      purchaseDate,
      dealerName,
      warrantyMonths,
      caller,
    );
  };

  public query func getWarrantyBySerial(serialId : Text) : async ?Types.WarrantyRecord {
    WarrantyLib.getWarrantyBySerial(warrantyRecords, serialId);
  };

  public query func getWarranty(id : Types.WarrantyId) : async ?Types.WarrantyRecord {
    WarrantyLib.getWarranty(warrantyRecords, id);
  };

  public query ({ caller }) func listWarranties() : async [Types.WarrantyRecord] {
    let user = requireUser(caller);
    switch (user.role) {
      case (#admin or #accountant or #sales or #dispatch) {
        WarrantyLib.listWarranties(warrantyRecords);
      };
      case _ { Runtime.trap("Access denied") };
    };
  };

  public shared ({ caller }) func updateWarrantyStatus(
    id : Types.WarrantyId,
    status : Types.WarrantyStatus,
  ) : async ?Types.WarrantyRecord {
    let user = requireUser(caller);
    switch (user.role) {
      case (#admin) { WarrantyLib.updateWarrantyStatus(warrantyRecords, id, status) };
      case _ { Runtime.trap("Only Admin can update warranty status") };
    };
  };

  // ── claims ────────────────────────────────────────────────────────────────

  public shared ({ caller }) func fileClaim(
    warrantyId : Types.WarrantyId,
    issueDescription : Text,
  ) : async Types.WarrantyClaim {
    ignore requireUser(caller);
    WarrantyLib.fileClaim(warrantyClaims, nextClaimId, warrantyId, issueDescription, caller);
  };

  public shared ({ caller }) func updateClaim(
    claimId : Nat,
    status : Types.ClaimStatus,
    resolutionNotes : ?Text,
  ) : async ?Types.WarrantyClaim {
    let user = requireUser(caller);
    switch (user.role) {
      case (#admin or #production) {
        WarrantyLib.updateClaim(warrantyClaims, claimId, status, resolutionNotes);
      };
      case _ { Runtime.trap("Only Admin or Production can update claims") };
    };
  };

  public query func listClaimsByWarranty(warrantyId : Types.WarrantyId) : async [Types.WarrantyClaim] {
    WarrantyLib.listClaimsByWarranty(warrantyClaims, warrantyId);
  };

  public query ({ caller }) func listAllClaims() : async [Types.WarrantyClaim] {
    let user = requireUser(caller);
    switch (user.role) {
      case (#admin or #accountant) { WarrantyLib.listAllClaims(warrantyClaims) };
      case _ { Runtime.trap("Only Admin or Accountant can list all claims") };
    };
  };
};
