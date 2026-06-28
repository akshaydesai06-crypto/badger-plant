import Debug "mo:core/Debug";
import Map "mo:core/Map";
import Principal "mo:core/Principal";

import Common "../types/common";
import Types "../types/orders";
import OrdersLib "../lib/orders";
import Runtime "mo:core/Runtime";
import UserTypes "../types/users";
import UsersLib "../lib/users";
import List "mo:core/List";

mixin (
  orders : Map.Map<Common.OrderId, Types.Order>,
  shipments : Map.Map<Common.OrderId, Types.Shipment>,
  nextOrderId : { var value : Nat },
  nextShipmentId : { var value : Nat },
  users : Map.Map<Principal, UserTypes.UserProfile>,
  chatMessages : List.List<Types.ChatMessage>,
  nextChatId : { var value : Nat },
) {
  public query func listOrders() : async [Types.Order] {
    OrdersLib.listOrders(orders);
  };

  public query func getOrder(id : Common.OrderId) : async ?Types.OrderWithShipment {
    OrdersLib.getOrder(orders, shipments, id);
  };

  public shared ({ caller }) func createOrder(req : Types.CreateOrderRequest) : async Types.Order {
    let userOpt = UsersLib.getUser(users, caller);
    switch (userOpt) {
      case (?user) {
        switch (user.role) {
          case (#sales) { OrdersLib.createOrder(orders, nextOrderId, caller, req) };
          case _ { Runtime.trap("Only Sales can create orders") };
        };
      };
      case null { Runtime.trap("User not found") };
    };
  };

  public shared ({ caller }) func updateOrderStatus(req : Types.UpdateOrderStatusRequest) : async Types.Order {
    let userOpt = UsersLib.getUser(users, caller);
    switch (userOpt) {
      case (?user) {
        switch (user.role) {
          case (#production) { OrdersLib.updateOrderStatus(orders, req.id, req.status) };
          case _ { Runtime.trap("Only Production can update order status") };
        };
      };
      case null { Runtime.trap("User not found") };
    };
  };

  public shared ({ caller }) func createShipment(req : Types.CreateShipmentRequest) : async Types.Shipment {
    let userOpt = UsersLib.getUser(users, caller);
    switch (userOpt) {
      case (?user) {
        switch (user.role) {
          case (#dispatch) { OrdersLib.createShipment(orders, shipments, nextShipmentId, caller, req) };
          case _ { Runtime.trap("Only Dispatch can create shipments") };
        };
      };
      case null { Runtime.trap("User not found") };
    };
  };

  public shared ({ caller }) func updateOrder(req : Types.EditOrderRequest) : async Types.Order {
    let userOpt = UsersLib.getUser(users, caller);
    switch (userOpt) {
      case (?user) {
        switch (user.role) {
          case (#sales) { OrdersLib.updateOrder(orders, req.id, caller, req) };
          case _ { Runtime.trap("Only Sales can edit orders") };
        };
      };
      case null { Runtime.trap("User not found") };
    };
  };

  public shared ({ caller }) func completeProduction(req : Types.ProductionCompleteRequest) : async Types.Order {
    let userOpt = UsersLib.getUser(users, caller);
    switch (userOpt) {
      case (?user) {
        switch (user.role) {
          case (#production) { OrdersLib.completeProduction(orders, req.id, req.hours, req.notes) };
          case _ { Runtime.trap("Only Production can complete orders") };
        };
      };
      case null { Runtime.trap("User not found") };
    };
  };

  public query func getOrderChat(orderId : Common.OrderId) : async [Types.ChatMessage] {
    OrdersLib.getOrderChat(chatMessages, orderId);
  };

  public shared ({ caller }) func addChatMessage(orderId : Common.OrderId, content : Text) : async Types.ChatMessage {
    OrdersLib.addChatMessage(chatMessages, nextChatId, caller, orderId, content);
  };

  public query func exportOrders() : async [Types.Order] {
    OrdersLib.exportOrders(orders);
  };

  public shared ({ caller }) func importOrders(items : [Types.CreateOrderRequest]) : async [Types.Order] {
    let userOpt = UsersLib.getUser(users, caller);
    switch (userOpt) {
      case (?user) {
        switch (user.role) {
          case (#sales) { OrdersLib.importOrders(orders, nextOrderId, caller, items) };
          case _ { Runtime.trap("Only Sales can import orders") };
        };
      };
      case null { Runtime.trap("User not found") };
    };
  };

  public query func searchOrders(searchQuery : Text, status : ?Text, startDate : ?Nat, endDate : ?Nat) : async [Types.Order] {
    let lowerQuery = Text.toLower(searchQuery);
    let all = OrdersLib.listOrders(orders);
    let filtered = Array.filter(all, func(o) {
      let matchesQuery = if (lowerQuery == "") { true } else {
        Text.contains(Text.toLower(o.customerName), #text lowerQuery) or Text.contains(Nat.toText(o.id), #text lowerQuery)
      };
      let matchesStatus = switch (status) {
        case (?s) {
          let statusText = switch (o.status) {
            case (#pending) { "pending" };
            case (#inProduction) { "inProduction" };
            case (#completed) { "completed" };
            case (#shipped) { "shipped" };
          };
          statusText == s
        };
        case null { true };
      };
      let matchesDate = switch (startDate, endDate) {
        case (?start, ?end) { o.createdAt >= start and o.createdAt <= end };
        case (?start, null) { o.createdAt >= start };
        case (null, ?end) { o.createdAt <= end };
        case (null, null) { true };
      };
      matchesQuery and matchesStatus and matchesDate
    });
    filtered
  };

  public query func listShipments() : async [Types.Shipment] {
    OrdersLib.listShipments(shipments);
  };
};
