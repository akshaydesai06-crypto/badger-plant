import Common "common";

module {
  public type Order = {
    id : Common.OrderId;
    batteryType : Text;
    quantity : Nat;
    deliveryDate : Common.Timestamp;
    status : Common.OrderStatus;
    customerName : Text;
    productionHours : ?Nat;
    productionNotes : ?Text;
    version : Text;
    changeLog : [OrderVersionEntry];
    createdBy : Common.UserId;
    createdAt : Common.Timestamp;
    updatedAt : Common.Timestamp;
    batteryModelId : Nat;
    unitPrice : Float;
    gstPercent : Float;
    totalAmount : Float;
    advancePayment : Float;
    balanceDue : Float;
    dispatchStatus : ?Common.DispatchStatus;
  };

  public type CreateOrderRequest = {
    batteryType : Text;
    quantity : Nat;
    deliveryDate : Common.Timestamp;
    customerName : Text;
    batteryModelId : Nat;
    unitPrice : Float;
    gstPercent : Float;
    advancePayment : Float;
  };

  public type UpdateOrderStatusRequest = {
    id : Common.OrderId;
    status : Common.OrderStatus;
  };

  public type EditOrderRequest = {
    id : Common.OrderId;
    batteryType : ?Text;
    quantity : ?Nat;
    deliveryDate : ?Common.Timestamp;
    customerName : ?Text;
  };

  public type ProductionCompleteRequest = {
    id : Common.OrderId;
    hours : Nat;
    notes : Text;
  };

  public type OrderVersionEntry = {
    version : Text;
    changedAt : Common.Timestamp;
    changedBy : Common.UserId;
    changes : Text;
  };

  public type ChatMessage = {
    id : Nat;
    orderId : Common.OrderId;
    content : Text;
    author : Common.UserId;
    createdAt : Common.Timestamp;
  };

  public type OrderWithShipment = {
    order : Order;
    shipment : ?Shipment;
  };

  public type Shipment = {
    id : Common.ShipmentId;
    orderId : Common.OrderId;
    carrier : Text;
    trackingNumber : Text;
    shippedDate : Common.Timestamp;
    dispatchedBy : Common.UserId;
    dispatchStatus : ?Common.DispatchStatus;
  };

  public type CreateShipmentRequest = {
    orderId : Common.OrderId;
    carrier : Text;
    trackingNumber : Text;
  };
};
