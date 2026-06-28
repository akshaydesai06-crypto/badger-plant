import Map "mo:core/Map";
import List "mo:core/List";
import Time "mo:core/Time";

import Common "../types/common";
import Types "../types/warranty";
import Array "mo:core/Array";

module {

  // ── helpers ──────────────────────────────────────────────────────────────

  func now() : Nat { Time.now().toNat() };

  // ── warranty records ─────────────────────────────────────────────────────

  public func registerWarranty(
    warrantyRecords : Map.Map<Types.WarrantyId, Types.WarrantyRecord>,
    nextWarrantyId : { var value : Nat },
    serialId : Text,
    batteryModel : Text,
    purchaseDate : Nat,
    dealerName : Text,
    warrantyMonths : Nat,
    _caller : Common.UserId,
  ) : Types.WarrantyRecord {
    let id = nextWarrantyId.value;
    nextWarrantyId.value += 1;
    let record : Types.WarrantyRecord = {
      id;
      serialId;
      batteryModel;
      purchaseDate;
      dealerName;
      warrantyMonths;
      status = #active;
      registeredAt = now();
    };
    warrantyRecords.add(id, record);
    record;
  };

  public func getWarrantyBySerial(
    warrantyRecords : Map.Map<Types.WarrantyId, Types.WarrantyRecord>,
    serialId : Text,
  ) : ?Types.WarrantyRecord {
    let all = warrantyRecords.entries()
      .map(func(_, r) { r })
      .toArray();
    all.find<Types.WarrantyRecord>(func(r) { r.serialId == serialId });
  };

  public func getWarranty(
    warrantyRecords : Map.Map<Types.WarrantyId, Types.WarrantyRecord>,
    id : Types.WarrantyId,
  ) : ?Types.WarrantyRecord {
    warrantyRecords.get(id);
  };

  public func listWarranties(
    warrantyRecords : Map.Map<Types.WarrantyId, Types.WarrantyRecord>,
  ) : [Types.WarrantyRecord] {
    warrantyRecords.entries()
      .map<(Types.WarrantyId, Types.WarrantyRecord), Types.WarrantyRecord>(func(_, r) { r })
      .toArray();
  };

  public func updateWarrantyStatus(
    warrantyRecords : Map.Map<Types.WarrantyId, Types.WarrantyRecord>,
    id : Types.WarrantyId,
    status : Types.WarrantyStatus,
  ) : ?Types.WarrantyRecord {
    switch (warrantyRecords.get(id)) {
      case null { null };
      case (?r) {
        let updated = { r with status };
        warrantyRecords.add(id, updated);
        ?updated;
      };
    };
  };

  // ── claims ────────────────────────────────────────────────────────────────

  public func fileClaim(
    warrantyClaims : Map.Map<Nat, Types.WarrantyClaim>,
    nextClaimId : { var value : Nat },
    warrantyId : Types.WarrantyId,
    issueDescription : Text,
    _caller : Common.UserId,
  ) : Types.WarrantyClaim {
    let id = nextClaimId.value;
    nextClaimId.value += 1;
    let claim : Types.WarrantyClaim = {
      id;
      warrantyId;
      dateFiled = now();
      issueDescription;
      status = #open;
      resolutionNotes = null;
    };
    warrantyClaims.add(id, claim);
    claim;
  };

  public func updateClaim(
    warrantyClaims : Map.Map<Nat, Types.WarrantyClaim>,
    claimId : Nat,
    status : Types.ClaimStatus,
    resolutionNotes : ?Text,
  ) : ?Types.WarrantyClaim {
    switch (warrantyClaims.get(claimId)) {
      case null { null };
      case (?c) {
        let updated = { c with status; resolutionNotes };
        warrantyClaims.add(claimId, updated);
        ?updated;
      };
    };
  };

  public func listClaimsByWarranty(
    warrantyClaims : Map.Map<Nat, Types.WarrantyClaim>,
    warrantyId : Types.WarrantyId,
  ) : [Types.WarrantyClaim] {
    let all = warrantyClaims.entries()
      .map(func(_, c) { c })
      .toArray();
    all.filter<Types.WarrantyClaim>(func(c) { c.warrantyId == warrantyId });
  };

  public func listAllClaims(
    warrantyClaims : Map.Map<Nat, Types.WarrantyClaim>,
  ) : [Types.WarrantyClaim] {
    warrantyClaims.entries()
      .map<(Nat, Types.WarrantyClaim), Types.WarrantyClaim>(func(_, c) { c })
      .toArray();
  };
};
