import Map "mo:core/Map";

module {
  type OldActor = {};

  type Order = {
    id : Nat;
    batteryType : Text;
    quantity : Nat;
    deliveryDate : Nat;
    status : { #pending; #inProduction; #completed; #shipped };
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
  };

  type NewActor = {
    orders : Map.Map<Nat, Order>;
    shipments : Map.Map<Nat, Shipment>;
    nextOrderId : { var value : Nat };
    nextShipmentId : { var value : Nat };
    users : Map.Map<Principal, UserProfile>;
  };

  public func migration(old : OldActor) : NewActor {
    {
      orders = Map.empty<Nat, Order>();
      shipments = Map.empty<Nat, Shipment>();
      nextOrderId = { var value = 0 };
      nextShipmentId = { var value = 0 };
      users = Map.empty<Principal, UserProfile>();
    };
  };
};
