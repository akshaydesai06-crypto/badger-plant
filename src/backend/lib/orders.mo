import Debug "mo:core/Debug";
import Map "mo:core/Map";
import List "mo:core/List";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";

import Common "../types/common";
import Types "../types/orders";
import Text "mo:core/Text";
import Nat "mo:core/Nat";

module {
  public func listOrders(orders : Map.Map<Common.OrderId, Types.Order>) : [Types.Order] {
    let all = orders.entries().map(func(_, o) { o }).toArray();
    all.sort(func(a, b) { Nat.compare(b.createdAt, a.createdAt) })
  };

  public func getOrder(
    orders : Map.Map<Common.OrderId, Types.Order>,
    shipments : Map.Map<Common.OrderId, Types.Shipment>,
    id : Common.OrderId,
  ) : ?Types.OrderWithShipment {
    switch (orders.get(id)) {
      case (?order) {
        let shipment = shipments.get(id);
        ?{ order; shipment };
      };
      case null { null };
    };
  };

  public func createOrder(
    orders : Map.Map<Common.OrderId, Types.Order>,
    nextOrderId : { var value : Nat },
    caller : Principal,
    req : Types.CreateOrderRequest,
  ) : Types.Order {
    let now = Time.now().toNat();
    let id = nextOrderId.value;
    nextOrderId.value := id + 1;
    let totalAmount = req.unitPrice * req.quantity.toFloat() * (1.0 + req.gstPercent / 100.0);
    let order : Types.Order = {
      id;
      batteryType = req.batteryType;
      quantity = req.quantity;
      deliveryDate = req.deliveryDate;
      status = #pending;
      customerName = req.customerName;
      productionHours = null;
      productionNotes = null;
      version = "1.0";
      changeLog = [];
      createdBy = caller;
      createdAt = now;
      updatedAt = now;
      batteryModelId = req.batteryModelId;
      unitPrice = req.unitPrice;
      gstPercent = req.gstPercent;
      totalAmount;
      advancePayment = req.advancePayment;
      balanceDue = totalAmount - req.advancePayment;
      dispatchStatus = null;
    };
    orders.add(id, order);
    order;
  };

  public func updateOrderStatus(
    orders : Map.Map<Common.OrderId, Types.Order>,
    id : Common.OrderId,
    newStatus : Common.OrderStatus,
  ) : Types.Order {
    switch (orders.get(id)) {
      case (?order) {
        let valid = switch (order.status, newStatus) {
          case (#pending, #inProduction) { true };
          case (#inProduction, #completed) { true };
          case _ { false };
        };
        if (not valid) {
          Runtime.trap("Invalid status transition");
        };
        let updated = { order with status = newStatus; updatedAt = Time.now().toNat() };
        orders.add(id, updated);
        updated;
      };
      case null { Runtime.trap("Order not found") };
    };
  };

  public func createShipment(
    orders : Map.Map<Common.OrderId, Types.Order>,
    shipments : Map.Map<Common.OrderId, Types.Shipment>,
    nextShipmentId : { var value : Nat },
    caller : Principal,
    req : Types.CreateShipmentRequest,
  ) : Types.Shipment {
    switch (orders.get(req.orderId)) {
      case (?order) {
        if (order.status != #completed) {
          Runtime.trap("Order must be completed before shipping");
        };
        let now = Time.now().toNat();
        let id = nextShipmentId.value;
        nextShipmentId.value := id + 1;
        let shipment : Types.Shipment = {
          id;
          orderId = req.orderId;
          carrier = req.carrier;
          trackingNumber = req.trackingNumber;
          shippedDate = now;
          dispatchedBy = caller;
          dispatchStatus = ? #dispatched;
        };
        shipments.add(req.orderId, shipment);
        let updatedOrder = { order with status = #shipped; updatedAt = now };
        orders.add(req.orderId, updatedOrder);
        shipment;
      };
      case null { Runtime.trap("Order not found") };
    };
  };

  public func updateOrder(
    orders : Map.Map<Common.OrderId, Types.Order>,
    id : Common.OrderId,
    caller : Principal,
    req : Types.EditOrderRequest,
  ) : Types.Order {
    switch (orders.get(id)) {
      case (?order) {
        if (order.status != #pending) {
          Runtime.trap("Only pending orders can be edited");
        };
        let now = Time.now().toNat();
        let parts = Array.filter([
          switch (req.batteryType) { case (?v) { "batteryType: " # order.batteryType # " -> " # v }; case null { "" } },
          switch (req.quantity) { case (?v) { "quantity: " # order.quantity.toText() # " -> " # v.toText() }; case null { "" } },
          switch (req.deliveryDate) { case (?_v) { "deliveryDate changed" }; case null { "" } },
          switch (req.customerName) { case (?v) { "customerName: " # order.customerName # " -> " # v }; case null { "" } },
        ], func(t) { t != "" });
        let changes = if (parts.size() == 0) { "No field changes" } else { parts.values().foldLeft("", func(acc : Text, t : Text) : Text { if (acc == "") { t } else { acc # ", " # t } }) };
        let versionParts = order.version.split(#text ".").toArray().filter<Text>(func(t : Text) { t != "" });
        let major = if (versionParts.size() >= 1) { Nat.fromText(versionParts[0]) } else { ?1 };
        let minor = if (versionParts.size() >= 2) { Nat.fromText(versionParts[1]) } else { ?0 };
        let newMinor = switch (minor) { case (?m) { m + 1 }; case null { 1 } };
        let newVersion = switch (major) { case (?ma) { ma.toText() # "." # newMinor.toText() }; case null { "1.1" } };
        let entry : Types.OrderVersionEntry = {
          version = newVersion;
          changedAt = now;
          changedBy = caller;
          changes;
        };
        let updated : Types.Order = {
          order with
          batteryType = switch (req.batteryType) { case (?v) { v }; case null { order.batteryType } };
          quantity = switch (req.quantity) { case (?v) { v }; case null { order.quantity } };
          deliveryDate = switch (req.deliveryDate) { case (?v) { v }; case null { order.deliveryDate } };
          customerName = switch (req.customerName) { case (?v) { v }; case null { order.customerName } };
          version = newVersion;
          changeLog = order.changeLog.concat([entry]);
          updatedAt = now;
        };
        orders.add(id, updated);
        updated;
      };
      case null { Runtime.trap("Order not found") };
    };
  };

  public func completeProduction(
    orders : Map.Map<Common.OrderId, Types.Order>,
    id : Common.OrderId,
    hours : Nat,
    notes : Text,
  ) : Types.Order {
    switch (orders.get(id)) {
      case (?order) {
        if (order.status != #inProduction) {
          Runtime.trap("Order must be in production to complete");
        };
        let now = Time.now().toNat();
        let updated = { order with status = #completed; productionHours = ?hours; productionNotes = ?notes; updatedAt = now };
        orders.add(id, updated);
        updated;
      };
      case null { Runtime.trap("Order not found") };
    };
  };

  public func getOrderChat(
    chatMessages : List.List<Types.ChatMessage>,
    orderId : Common.OrderId,
  ) : [Types.ChatMessage] {
    let filtered = List.empty<Types.ChatMessage>();
    for (msg in chatMessages.values()) {
      if (msg.orderId == orderId) {
        filtered.add(msg);
      };
    };
    filtered.toArray();
  };

  public func addChatMessage(
    chatMessages : List.List<Types.ChatMessage>,
    nextChatId : { var value : Nat },
    caller : Principal,
    orderId : Common.OrderId,
    content : Text,
  ) : Types.ChatMessage {
    let now = Time.now().toNat();
    let id = nextChatId.value;
    nextChatId.value := id + 1;
    let msg : Types.ChatMessage = {
      id;
      orderId;
      content;
      author = caller;
      createdAt = now;
    };
    chatMessages.add(msg);
    msg;
  };

  public func exportOrders(orders : Map.Map<Common.OrderId, Types.Order>) : [Types.Order] {
    listOrders(orders);
  };

  public func importOrders(
    orders : Map.Map<Common.OrderId, Types.Order>,
    nextOrderId : { var value : Nat },
    caller : Principal,
    items : [Types.CreateOrderRequest],
  ) : [Types.Order] {
    let created = List.empty<Types.Order>();
    for (req in items.vals()) {
      let order = createOrder(orders, nextOrderId, caller, req);
      created.add(order);
    };
    created.toArray();
  };

  public func listShipments(shipments : Map.Map<Common.OrderId, Types.Shipment>) : [Types.Shipment] {
    shipments.entries().map<(Common.OrderId, Types.Shipment), Types.Shipment>(func(_, s) { s }).toArray()
  };
};
