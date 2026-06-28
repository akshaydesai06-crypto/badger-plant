import Map "mo:core/Map";
import List "mo:core/List";

module {
  type OldActor = {
    orders : Map.Map<Nat, OldOrder>;
    shipments : Map.Map<Nat, OldShipment>;
    nextOrderId : { var value : Nat };
    nextShipmentId : { var value : Nat };
    users : Map.Map<Principal, OldUserProfile>;
  };

  type OldOrder = {
    id : Nat;
    batteryType : Text;
    quantity : Nat;
    deliveryDate : Nat;
    status : { #pending; #inProduction; #completed; #shipped };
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
  };

  type NewActor = {
    orders : Map.Map<Nat, NewOrder>;
    shipments : Map.Map<Nat, NewShipment>;
    nextOrderId : { var value : Nat };
    nextShipmentId : { var value : Nat };
    users : Map.Map<Principal, NewUserProfile>;
    chatMessages : List.List<NewChatMessage>;
    nextChatId : { var value : Nat };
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
  };

  type NewOrderVersionEntry = {
    version : Text;
    changedAt : Nat;
    changedBy : Principal;
    changes : Text;
  };

  type NewShipment = {
    id : Nat;
    orderId : Nat;
    carrier : Text;
    trackingNumber : Text;
    shippedDate : Nat;
    dispatchedBy : Principal;
  };

  type NewUserProfile = {
    principal : Principal;
    role : { #sales; #production; #dispatch };
    updatedAt : Nat;
    displayName : Text;
  };

  type NewChatMessage = {
    id : Nat;
    orderId : Nat;
    content : Text;
    author : Principal;
    createdAt : Nat;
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
          customerName = "";
          productionHours = null;
          productionNotes = null;
          version = "1.0";
          changeLog = [];
          createdBy = o.createdBy;
          createdAt = o.createdAt;
          updatedAt = o.updatedAt;
        };
      }
    );
    let newUsers = old.users.map<Principal, OldUserProfile, NewUserProfile>(
      func(_, u) {
        {
          principal = u.principal;
          role = u.role;
          updatedAt = u.updatedAt;
          displayName = "";
        };
      }
    );
    {
      orders = newOrders;
      shipments = old.shipments;
      nextOrderId = old.nextOrderId;
      nextShipmentId = old.nextShipmentId;
      users = newUsers;
      chatMessages = List.empty<NewChatMessage>();
      nextChatId = { var value = 0 };
    };
  };
};
