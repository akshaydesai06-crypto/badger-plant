import Map "mo:core/Map";
import List "mo:core/List";

module {
  // ── OldActor = the deployed state (NewActor from 20250616_000000_AddOrderFields.mo) ──
  // With check-limit=1, the compat checker compares this OldActor directly against
  // the deployed .most file, then applies this single migration to reach main.mo's state.

  type OldOrderVersionEntry = {
    version : Text;
    changedAt : Nat;
    changedBy : Principal;
    changes : Text;
  };

  type OldOrder = {
    id : Nat;
    batteryType : Text;
    quantity : Nat;
    deliveryDate : Nat;
    status : { #pending; #inProduction; #completed; #shipped };
    customerName : Text;
    productionHours : ?Nat;
    productionNotes : ?Text;
    version : Text;
    changeLog : [OldOrderVersionEntry];
    createdBy : Principal;
    createdAt : Nat;
    updatedAt : Nat;
  };

  type OldShipment = {
    id : Nat;
    orderId : Nat;
    carrier : Text;
    trackingNumber : Text;
    shippedDate : Nat;
    dispatchedBy : Principal;
  };

  type OldUserProfile = {
    principal : Principal;
    role : { #sales; #production; #dispatch };
    updatedAt : Nat;
    displayName : Text;
  };

  type OldChatMessage = {
    id : Nat;
    orderId : Nat;
    content : Text;
    author : Principal;
    createdAt : Nat;
  };

  type OldActor = {
    orders : Map.Map<Nat, OldOrder>;
    shipments : Map.Map<Nat, OldShipment>;
    nextOrderId : { var value : Nat };
    nextShipmentId : { var value : Nat };
    users : Map.Map<Principal, OldUserProfile>;
    chatMessages : List.List<OldChatMessage>;
    nextChatId : { var value : Nat };
  };

  // ── New types ──

  type DispatchStatus = {
    #ready;
    #packed;
    #dispatched;
    #delivered;
  };

  type NewOrderVersionEntry = {
    version : Text;
    changedAt : Nat;
    changedBy : Principal;
    changes : Text;
  };

  type NewOrder = {
    id : Nat;
    batteryType : Text;
    quantity : Nat;
    deliveryDate : Nat;
    status : { #pending; #inProduction; #completed; #shipped };
    customerName : Text;
    productionHours : ?Nat;
    productionNotes : ?Text;
    version : Text;
    changeLog : [NewOrderVersionEntry];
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

  type NewShipment = {
    id : Nat;
    orderId : Nat;
    carrier : Text;
    trackingNumber : Text;
    shippedDate : Nat;
    dispatchedBy : Principal;
    dispatchStatus : ?DispatchStatus;
  };

  type NewUserProfile = {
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

  type NewActor = {
    orders : Map.Map<Nat, NewOrder>;
    shipments : Map.Map<Nat, NewShipment>;
    nextOrderId : { var value : Nat };
    nextShipmentId : { var value : Nat };
    users : Map.Map<Principal, NewUserProfile>;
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

  public func migration(old : OldActor) : NewActor {
    let newOrders = old.orders.map<Nat, OldOrder, NewOrder>(
      func(_, o) {
        {
          id = o.id;
          batteryType = o.batteryType;
          quantity = o.quantity;
          deliveryDate = o.deliveryDate;
          status = o.status;
          customerName = o.customerName;
          productionHours = o.productionHours;
          productionNotes = o.productionNotes;
          version = o.version;
          changeLog = o.changeLog;
          createdBy = o.createdBy;
          createdAt = o.createdAt;
          updatedAt = o.updatedAt;
          batteryModelId = 0;
          unitPrice = 0.0;
          gstPercent = 0.0;
          totalAmount = 0.0;
          advancePayment = 0.0;
          balanceDue = 0.0;
          dispatchStatus = null;
        };
      }
    );
    let newShipments = old.shipments.map<Nat, OldShipment, NewShipment>(
      func(_, s) {
        {
          id = s.id;
          orderId = s.orderId;
          carrier = s.carrier;
          trackingNumber = s.trackingNumber;
          shippedDate = s.shippedDate;
          dispatchedBy = s.dispatchedBy;
          dispatchStatus = null;
        };
      }
    );
    let newUsers = old.users.map<Principal, OldUserProfile, NewUserProfile>(
      func(_, u) {
        {
          principal = u.principal;
          role = u.role;
          updatedAt = u.updatedAt;
          displayName = u.displayName;
        };
      }
    );
    {
      orders = newOrders;
      shipments = newShipments;
      nextOrderId = old.nextOrderId;
      nextShipmentId = old.nextShipmentId;
      users = newUsers;
      chatMessages = old.chatMessages;
      nextChatId = old.nextChatId;
      nextBatteryModelId = { var value = 0 };
      batteryModels = Map.empty<Nat, BatteryModel>();
      batteryUnits = Map.empty<Text, BatteryUnit>();
      nextInventoryId = { var value = 0 };
      inventoryBatches = Map.empty<Nat, InventoryBatch>();
      nextTransactionId = { var value = 0 };
      inventoryTransactions = Map.empty<Nat, InventoryTransaction>();
      nextSupplierId = { var value = 0 };
      suppliers = Map.empty<Nat, Supplier>();
      nextWarrantyId = { var value = 0 };
      warrantyRecords = Map.empty<Nat, WarrantyRecord>();
      nextClaimId = { var value = 0 };
      warrantyClaims = Map.empty<Nat, WarrantyClaim>();
      inviteLinkRoles = Map.empty<Text, InviteLinkEntry>();
    };
  };
};
