import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";

import Common "../types/common";
import UserTypes "../types/users";
import Types "../types/inventory";
import InventoryLib "../lib/inventory";
import Array "mo:core/Array";
import AlertTypes "../types/alerts";
import Time "mo:core/Time";
import Nat "mo:core/Nat";
import List "mo:core/List";
import Text "mo:core/Text";

mixin (
  inventoryBatches : Map.Map<Nat, Types.InventoryBatch>,
  inventoryTransactions : Map.Map<Nat, Types.InventoryTransaction>,
  nextInventoryId : { var value : Nat },
  nextTransactionId : { var value : Nat },
  suppliers : Map.Map<Types.SupplierId, Types.Supplier>,
  nextSupplierId : { var value : Nat },
  lowStockAlertPhone : { var value : Text },
  lowStockAlerts : List.List<AlertTypes.LowStockAlert>,
  users : Map.Map<Principal, UserTypes.UserProfile>,
) {

  func requireRole(caller : Principal, allowed : [Common.Role]) {
    switch (users.get(caller)) {
      case (?profile) {
        let ok = allowed.find<Common.Role>(func(r) { r == profile.role }) != null;
        if (not ok) { Runtime.trap("Unauthorized") };
      };
      case null { Runtime.trap("Unauthorized") };
    };
  };

  // ── Suppliers ──────────────────────────────────────────────────────────────

  public shared ({ caller }) func createSupplier(
    name : Text,
    contact : Text,
    leadTimeDays : Nat,
  ) : async Types.Supplier {
    requireRole(caller, [#admin]);
    InventoryLib.createSupplier(suppliers, nextSupplierId, name, contact, leadTimeDays, caller);
  };

  public query func listSuppliers() : async [Types.Supplier] {
    InventoryLib.listSuppliers(suppliers);
  };

  // ── Inventory Batches ──────────────────────────────────────────────────────

  public shared ({ caller }) func createInventoryBatch(
    itemType : Types.InventoryItemType,
    batchNumber : Text,
    quantity : Nat,
    reorderLevel : Nat,
    supplierName : Text,
    unitCost : Float,
    purchaseDate : Nat,
  ) : async Types.InventoryBatch {
    requireRole(caller, [#admin, #production]);
    InventoryLib.createInventoryBatch(
      inventoryBatches,
      nextInventoryId,
      itemType,
      batchNumber,
      quantity,
      reorderLevel,
      supplierName,
      unitCost,
      purchaseDate,
      caller,
    );
  };

  public query func listInventoryBatches() : async [Types.InventoryBatch] {
    InventoryLib.listInventoryBatches(inventoryBatches);
  };

  public query func getLowStockBatches() : async [Types.InventoryBatch] {
    InventoryLib.getLowStockBatches(inventoryBatches);
  };



  public shared ({ caller }) func setLowStockAlertPhone(phone : Text) : async () {
    requireRole(caller, [#admin]);
    lowStockAlertPhone.value := phone;
  };

  public query func getLowStockAlertPhone() : async Text {
    lowStockAlertPhone.value;
  };

  public query func getLowStockAlerts() : async [AlertTypes.LowStockAlert] {
    lowStockAlerts.toArray();
  };

  public query func searchInventoryBatches(
    searchTerm : Text,
    status : ?Text,
    startDate : ?Nat,
    endDate : ?Nat,
  ) : async [Types.InventoryBatch] {
    let q = searchTerm.toLower();
    let all = InventoryLib.listInventoryBatches(inventoryBatches);
    all.filter<Types.InventoryBatch>(
      func(b) {
        let matchesQuery = b.supplierName.toLower().contains(#text q) or b.batchNumber.toLower().contains(#text q);
        let matchesStatus = switch (status) {
          case (?s) {
            let statusText = switch (b.itemType) {
              case (#cells) "cells";
              case (#bms) "bms";
              case (#nickelStrips) "nickelStrips";
              case (#chargers) "chargers";
              case (#casings) "casings";
              case (#connectors) "connectors";
              case (#wireStock) "wireStock";
            };
            statusText == s;
          };
          case null { true };
        };
        let matchesDate = switch ((startDate, endDate)) {
          case ((?s, ?e)) { b.purchaseDate >= s and b.purchaseDate <= e };
          case ((?s, null)) { b.purchaseDate >= s };
          case ((null, ?e)) { b.purchaseDate <= e };
          case (null, null) { true };
        };
        matchesQuery and matchesStatus and matchesDate;
      }
    );
  };

  public shared ({ caller }) func adjustInventory(
    batchId : Nat,
    delta : Int,
    reason : Text,
  ) : async ?Types.InventoryBatch {
    requireRole(caller, [#admin, #production]);
    let result = InventoryLib.adjustInventory(
      inventoryBatches,
      inventoryTransactions,
      nextTransactionId,
      batchId,
      delta,
      reason,
      caller,
    );
    switch (result) {
      case (?batch) {
        if (batch.quantity <= batch.reorderLevel) {
          let alert : AlertTypes.LowStockAlert = {
            itemName = batch.batchNumber;
            currentQuantity = batch.quantity;
            threshold = batch.reorderLevel;
            alertTime = Time.now().toNat();
            message = "Low stock alert for " # batch.batchNumber # ": " # batch.quantity.toText() # " remaining (threshold: " # batch.reorderLevel.toText() # ")";
          };
          lowStockAlerts.add(alert);
        };
        ?batch;
      };
      case null { null };
    };
  };

  public query func getInventoryTransactions(batchId : Nat) : async [Types.InventoryTransaction] {
    InventoryLib.getInventoryTransactions(inventoryTransactions, batchId);
  };
};
