module {
  public type InventoryItemType = {
    #cells;
    #bms;
    #nickelStrips;
    #chargers;
    #casings;
    #connectors;
    #wireStock;
  };

  public type SupplierId = Nat;

  public type Supplier = {
    id : SupplierId;
    name : Text;
    contact : Text;
    leadTimeDays : Nat;
  };

  public type InventoryBatch = {
    id : Nat;
    itemType : InventoryItemType;
    batchNumber : Text;
    quantity : Nat;
    reorderLevel : Nat;
    supplierName : Text;
    unitCost : Float;
    purchaseDate : Nat;
  };

  public type InventoryTransaction = {
    id : Nat;
    batchId : Nat;
    delta : Int;
    reason : Text;
    performedAt : Nat;
    performedBy : Principal;
  };
};
