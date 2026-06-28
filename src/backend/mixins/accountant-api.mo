import Map "mo:core/Map";
import List "mo:core/List";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";

import Common "../types/common";
import OrderTypes "../types/orders";
import UserTypes "../types/users";
import UsersLib "../lib/users";

mixin (
  orders : Map.Map<Common.OrderId, OrderTypes.Order>,
  users : Map.Map<Principal, UserTypes.UserProfile>,
) {
  func requireAccountantOrAdmin(caller : Principal) {
    let userOpt = UsersLib.getUser(users, caller);
    switch (userOpt) {
      case (?user) {
        switch (user.role) {
          case (#accountant) {};
          case (#admin) {};
          case _ { Runtime.trap("Accountant or Admin role required") };
        };
      };
      case null { Runtime.trap("User not found") };
    };
  };

  public query ({ caller }) func getFinancialSummary() : async {
    totalOrders : Nat;
    totalRevenue : Float;
    totalGstCollected : Float;
    totalAdvanceReceived : Float;
    totalBalanceDue : Float;
    ordersByStatus : {
      pending : Nat;
      inProduction : Nat;
      completed : Nat;
      shipped : Nat;
    };
  } {
    requireAccountantOrAdmin(caller);
    var totalRevenue : Float = 0.0;
    var totalGstCollected : Float = 0.0;
    var totalAdvanceReceived : Float = 0.0;
    var totalBalanceDue : Float = 0.0;
    var pendingCount : Nat = 0;
    var inProductionCount : Nat = 0;
    var completedCount : Nat = 0;
    var shippedCount : Nat = 0;
    for ((_, order) in orders.entries()) {
      totalRevenue += order.totalAmount;
      let gst = order.unitPrice * order.quantity.toFloat() * (order.gstPercent / 100.0);
      totalGstCollected += gst;
      totalAdvanceReceived += order.advancePayment;
      totalBalanceDue += order.balanceDue;
      switch (order.status) {
        case (#pending) { pendingCount += 1 };
        case (#inProduction) { inProductionCount += 1 };
        case (#completed) { completedCount += 1 };
        case (#shipped) { shippedCount += 1 };
      };
    };
    {
      totalOrders = orders.size();
      totalRevenue;
      totalGstCollected;
      totalAdvanceReceived;
      totalBalanceDue;
      ordersByStatus = {
        pending = pendingCount;
        inProduction = inProductionCount;
        completed = completedCount;
        shipped = shippedCount;
      };
    };
  };

  public shared ({ caller }) func markOrderPaid(orderId : Common.OrderId, advancePayment : Float) : async ?OrderTypes.Order {
    requireAccountantOrAdmin(caller);
    switch (orders.get(orderId)) {
      case (?order) {
        let updated = {
          order with
          advancePayment;
          balanceDue = order.totalAmount - advancePayment;
          updatedAt = Time.now().toNat();
        };
        orders.add(orderId, updated);
        ?updated;
      };
      case null { null };
    };
  };

  public query ({ caller }) func listOrdersForAccountant() : async [OrderTypes.Order] {
    requireAccountantOrAdmin(caller);
    let all = orders.entries().map(func(_, o) { o }).toArray();
    all.sort(func(a, b) { if (a.createdAt > b.createdAt) { #less } else if (a.createdAt < b.createdAt) { #greater } else { #equal } });
  };
};
