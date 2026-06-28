module {
  public type UserId = Principal;
  public type Timestamp = Nat;
  public type OrderId = Nat;
  public type ShipmentId = Nat;
  public type Version = Text;

  public type InviteLinkEntry = {
    role : Role;
    createdAt : Timestamp;
    createdBy : Principal;
  };

  public type Role = {
    #sales;
    #production;
    #dispatch;
    #admin;
    #accountant;
  };

  public type DispatchStatus = {
    #ready;
    #packed;
    #dispatched;
    #delivered;
  };

  public type OrderStatus = {
    #pending;
    #inProduction;
    #completed;
    #shipped;
  };
};
