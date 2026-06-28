module {
  public type BatteryModelId = Nat;

  public type BatteryModel = {
    id : BatteryModelId;
    name : Text;
    basePrice : Float;
    gstRate : Float;
    createdAt : Nat;
    updatedAt : Nat;
  };

  public type CreateBatteryModelRequest = {
    name : Text;
    basePrice : Float;
    gstRate : Float;
  };
};
