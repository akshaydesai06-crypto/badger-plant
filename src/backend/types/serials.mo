module {
  public type SerialId = Text;

  public type StageKey = {
    #cellIssue;
    #bmsFitting;
    #spotWelding;
    #assembly;
    #testing;
    #qcApproval;
    #packing;
  };

  public type StageEntry = {
    stage : StageKey;
    completedAt : ?Nat;
    completedBy : ?Principal;
    notes : ?Text;
  };

  public type BatteryUnit = {
    serialId : SerialId;
    orderId : Nat;
    batteryModel : Text;
    stages : [StageEntry];
    createdAt : Nat;
    createdBy : Principal;
  };
};
