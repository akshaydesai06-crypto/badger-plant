import Map "mo:core/Map";
import List "mo:core/List";
import Time "mo:core/Time";
import Int "mo:core/Int";

import Types "../types/inventory";
import Array "mo:core/Array";

module {

  // ── Suppliers ──────────────────────────────────────────────────────────────

  public func createSupplier(
    suppliers : Map.Map<Types.SupplierId, Types.Supplier>,
    nextSupplierId : { var value : Nat },
    name : Text,
    contact : Text,
    leadTimeDays : Nat,
    _caller : Principal,
  ) : Types.Supplier {
    let id = nextSupplierId.value;
    nextSupplierId.value += 1;
    let supplier : Types.Supplier = { id; name; contact; leadTimeDays };
    suppliers.add(id, supplier);
    supplier;
  };

  public func listSuppliers(suppliers : Map.Map<Types.SupplierId, Types.Supplier>) : [Types.Supplier] {
    suppliers.entries().map<(Types.SupplierId, Types.Supplier), Types.Supplier>(func(_, s) { s }).toArray();
  };

  // ── Inventory Batches ──────────────────────────────────────────────────────

  public func createInventoryBatch(
    inventoryBatches : Map.Map<Nat, Types.InventoryBatch>,
    nextInventoryId : { var value : Nat },
    itemType : Types.InventoryItemType,
    batchNumber : Text,
    quantity : Nat,
    reorderLevel : Nat,
    supplierName : Text,
    unitCost : Float,
    purchaseDate : Nat,
    _caller : Principal,
  ) : Types.InventoryBatch {
    let id = nextInventoryId.value;
    nextInventoryId.value += 1;
    let batch : Types.InventoryBatch = {
      id;
      itemType;
      batchNumber;
      quantity;
      reorderLevel;
      supplierName;
      unitCost;
      purchaseDate;
    };
    inventoryBatches.add(id, batch);
    batch;
  };

  public func listInventoryBatches(inventoryBatches : Map.Map<Nat, Types.InventoryBatch>) : [Types.InventoryBatch] {
    inventoryBatches.entries().map<(Nat, Types.InventoryBatch), Types.InventoryBatch>(func(_, b) { b }).toArray();
  };

  public func getLowStockBatches(inventoryBatches : Map.Map<Nat, Types.InventoryBatch>) : [Types.InventoryBatch] {
    let all = inventoryBatches.entries().map(func(_, b) { b }).toArray();
    all.filter<Types.InventoryBatch>(func(b) { b.quantity <= b.reorderLevel });
  };

  // ── Inventory Adjustments ──────────────────────────────────────────────────

  public func adjustInventory(
    inventoryBatches : Map.Map<Nat, Types.InventoryBatch>,
    inventoryTransactions : Map.Map<Nat, Types.InventoryTransaction>,
    nextTransactionId : { var value : Nat },
    batchId : Nat,
    delta : Int,
    reason : Text,
    caller : Principal,
  ) : ?Types.InventoryBatch {
    switch (inventoryBatches.get(batchId)) {
      case null { null };
      case (?batch) {
        let newQty : Int = batch.quantity + delta;
        let updatedQty : Nat = if (newQty > 0) { Int.abs(newQty) } else { 0 };
        let updated : Types.InventoryBatch = { batch with quantity = updatedQty };
        inventoryBatches.add(batchId, updated);

        let txId = nextTransactionId.value;
        nextTransactionId.value += 1;
        let tx : Types.InventoryTransaction = {
          id = txId;
          batchId;
          delta;
          reason;
          performedAt = Time.now().toNat();
          performedBy = caller;
        };
        inventoryTransactions.add(txId, tx);
        ?updated;
      };
    };
  };

  public func getInventoryTransactions(
    inventoryTransactions : Map.Map<Nat, Types.InventoryTransaction>,
    batchId : Nat,
  ) : [Types.InventoryTransaction] {
    let all = inventoryTransactions.entries().map(func(_, t) { t }).toArray();
    all.filter<Types.InventoryTransaction>(func(t) { t.batchId == batchId });
  };
};
