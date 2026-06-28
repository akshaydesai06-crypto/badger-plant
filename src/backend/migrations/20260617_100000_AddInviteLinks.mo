import Map "mo:core/Map";
import List "mo:core/List";

module {
  // ── Identity pass-through: OldActor = NewActor = AddOrderFields.NewActor ──
  // FullNewModules.mo is the actual migration; this file is a no-op placeholder.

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
  };

  type Shipment = {
    id : Nat;
    orderId : Nat;
    carrier : Text;
    trackingNumber : Text;
    shippedDate : Nat;
    dispatchedBy : Principal;
  };

  type UserProfile = {
    principal : Principal;
    role : { #sales; #production; #dispatch };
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

  type OldActor = {
    orders : Map.Map<Nat, Order>;
    shipments : Map.Map<Nat, Shipment>;
    nextOrderId : { var value : Nat };
    nextShipmentId : { var value : Nat };
    users : Map.Map<Principal, UserProfile>;
    chatMessages : List.List<ChatMessage>;
    nextChatId : { var value : Nat };
  };

  type NewActor = OldActor;

  public func migration(old : OldActor) : NewActor {
    old;
  };
};
