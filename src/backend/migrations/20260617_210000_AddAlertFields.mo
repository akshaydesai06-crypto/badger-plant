import Map "mo:core/Map";
import List "mo:core/List";

module {
  // ── OldActor = NewActor from 20260617_200000_FullNewModules.mo ──

  type DispatchStatus = {
    #ready;
    #packed;
    #dispatched;
    #delivered;
  };

  type OrderVersionEntry = {
    version : Text;
    changedAt : Nat;
    changedBy : Principal;
    changes : Text;
  };

  type Order = {
    id : Nat;
    batteryType : Text;
    quantity : Nat;
    deliveryDate : Nat;
    status : { #pending; #inProduction; #completed; #shipped };
    customerName : Text;
    productionHours : ?Nat;
    productionNotes : ?Text;
    version : Text;
    changeLog : [OrderVersionEntry];
    createdBy : Principal;
    createdAt : Nat;
    updatedAt : Nat;
    batteryModelId : Nat;
    unitPrice : Float;
    gstPercent : Float;
    totalAmount : Float;
    advancePayment : Float;
    balanceDue : Float;
    dispatchStatus : ?DispatchStatus;
  };

  type Shipment = {
    id : Nat;
    orderId : Nat;
    carrier : Text;
    trackingNumber : Text;
    shippedDate : Nat;
    dispatchedBy : Principal;
    dispatchStatus : ?DispatchStatus;
  };

  type UserProfile = {
    principal : Principal;
    role : { #sales; #production; #dispatch; #admin; #accountant };
    updatedAt : Nat;
    displayName : Text;
  };

  type ChatMessage = {
    id : Nat;
    orderId : Nat;
    content : Text;
    author : Principal;
    createdAt : Nat;
  };

  type BatteryModel = {
    id : Nat;
    name : Text;
    basePrice : Float;
    gstRate : Float;
    createdAt : Nat;
    updatedAt : Nat;
  };

  type StageKey = {
    #cellIssue;
    #bmsFitting;
    #spotWelding;
    #assembly;
    #testing;
    #qcApproval;
    #packing;
  };

  type StageEntry = {
    stage : StageKey;
    completedAt : ?Nat;
    completedBy : ?Principal;
    notes : ?Text;
  };

  type BatteryUnit = {
    serialId : Text;
    orderId : Nat;
    batteryModel : Text;
    stages : [StageEntry];
    createdAt : Nat;
    createdBy : Principal;
  };

  type InventoryItemType = {
    #cells;
    #bms;
    #nickelStrips;
    #chargers;
    #casings;
    #connectors;
    #wireStock;
  };

  type Supplier = {
    id : Nat;
    name : Text;
    contact : Text;
    leadTimeDays : Nat;
  };

  type InventoryBatch = {
    id : Nat;
    itemType : InventoryItemType;
    batchNumber : Text;
    quantity : Nat;
    reorderLevel : Nat;
    supplierName : Text;
    unitCost : Float;
    purchaseDate : Nat;
  };

  type InventoryTransaction = {
    id : Nat;
    batchId : Nat;
    delta : Int;
    reason : Text;
    performedAt : Nat;
    performedBy : Principal;
  };

  type WarrantyStatus = {
    #active;
    #expired;
    #claimed;
    #resolved;
  };

  type ClaimStatus = {
    #open;
    #inProgress;
    #resolved;
    #rejected;
  };

  type WarrantyRecord = {
    id : Nat;
    serialId : Text;
    batteryModel : Text;
    purchaseDate : Nat;
    dealerName : Text;
    warrantyMonths : Nat;
    status : WarrantyStatus;
    registeredAt : Nat;
  };

  type WarrantyClaim = {
    id : Nat;
    warrantyId : Nat;
    dateFiled : Nat;
    issueDescription : Text;
    status : ClaimStatus;
    resolutionNotes : ?Text;
  };

  type InviteLinkEntry = {
    role : { #sales; #production; #dispatch; #admin; #accountant };
    createdAt : Nat;
    createdBy : Principal;
  };

  type LowStockAlert = {
    itemName : Text;
    currentQuantity : Nat;
    threshold : Nat;
    alertTime : Nat;
    message : Text;
  };

  type OldActor = {
    orders : Map.Map<Nat, Order>;
    shipments : Map.Map<Nat, Shipment>;
    nextOrderId : { var value : Nat };
    nextShipmentId : { var value : Nat };
    users : Map.Map<Principal, UserProfile>;
    chatMessages : List.List<ChatMessage>;
    nextChatId : { var value : Nat };
    nextBatteryModelId : { var value : Nat };
    batteryModels : Map.Map<Nat, BatteryModel>;
    batteryUnits : Map.Map<Text, BatteryUnit>;
    nextInventoryId : { var value : Nat };
    inventoryBatches : Map.Map<Nat, InventoryBatch>;
    nextTransactionId : { var value : Nat };
    inventoryTransactions : Map.Map<Nat, InventoryTransaction>;
    nextSupplierId : { var value : Nat };
    suppliers : Map.Map<Nat, Supplier>;
    nextWarrantyId : { var value : Nat };
    warrantyRecords : Map.Map<Nat, WarrantyRecord>;
    nextClaimId : { var value : Nat };
    warrantyClaims : Map.Map<Nat, WarrantyClaim>;
    inviteLinkRoles : Map.Map<Text, InviteLinkEntry>;
  };

  type NewActor = {
    orders : Map.Map<Nat, Order>;
    shipments : Map.Map<Nat, Shipment>;
    nextOrderId : { var value : Nat };
    nextShipmentId : { var value : Nat };
    users : Map.Map<Principal, UserProfile>;
    chatMessages : List.List<ChatMessage>;
    nextChatId : { var value : Nat };
    nextBatteryModelId : { var value : Nat };
    batteryModels : Map.Map<Nat, BatteryModel>;
    batteryUnits : Map.Map<Text, BatteryUnit>;
    nextInventoryId : { var value : Nat };
    inventoryBatches : Map.Map<Nat, InventoryBatch>;
    nextTransactionId : { var value : Nat };
    inventoryTransactions : Map.Map<Nat, InventoryTransaction>;
    nextSupplierId : { var value : Nat };
    suppliers : Map.Map<Nat, Supplier>;
    nextWarrantyId : { var value : Nat };
    warrantyRecords : Map.Map<Nat, WarrantyRecord>;
    nextClaimId : { var value : Nat };
    warrantyClaims : Map.Map<Nat, WarrantyClaim>;
    inviteLinkRoles : Map.Map<Text, InviteLinkEntry>;
    lowStockAlertPhone : { var value : Text };
    lowStockAlerts : List.List<LowStockAlert>;
  };

  public func migration(old : OldActor) : NewActor {
    {
      orders = old.orders;
      shipments = old.shipments;
      nextOrderId = old.nextOrderId;
      nextShipmentId = old.nextShipmentId;
      users = old.users;
      chatMessages = old.chatMessages;
      nextChatId = old.nextChatId;
      nextBatteryModelId = old.nextBatteryModelId;
      batteryModels = old.batteryModels;
      batteryUnits = old.batteryUnits;
      nextInventoryId = old.nextInventoryId;
      inventoryBatches = old.inventoryBatches;
      nextTransactionId = old.nextTransactionId;
      inventoryTransactions = old.inventoryTransactions;
      nextSupplierId = old.nextSupplierId;
      suppliers = old.suppliers;
      nextWarrantyId = old.nextWarrantyId;
      warrantyRecords = old.warrantyRecords;
      nextClaimId = old.nextClaimId;
      warrantyClaims = old.warrantyClaims;
      inviteLinkRoles = old.inviteLinkRoles;
      lowStockAlertPhone = { var value = "" };
      lowStockAlerts = List.empty<LowStockAlert>();
    };
  };
};
