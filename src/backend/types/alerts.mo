import Common "./common";

module {
  public type LowStockAlert = {
    itemName : Text;
    currentQuantity : Nat;
    threshold : Nat;
    alertTime : Common.Timestamp;
    message : Text;
  };
};
