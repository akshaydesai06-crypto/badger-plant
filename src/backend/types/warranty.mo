module {
  public type WarrantyId = Nat;

  public type WarrantyStatus = {
    #active;
    #expired;
    #claimed;
    #resolved;
  };

  public type ClaimStatus = {
    #open;
    #inProgress;
    #resolved;
    #rejected;
  };

  public type WarrantyRecord = {
    id : WarrantyId;
    serialId : Text;
    batteryModel : Text;
    purchaseDate : Nat;
    dealerName : Text;
    warrantyMonths : Nat;
    status : WarrantyStatus;
    registeredAt : Nat;
  };

  public type WarrantyClaim = {
    id : Nat;
    warrantyId : WarrantyId;
    dateFiled : Nat;
    issueDescription : Text;
    status : ClaimStatus;
    resolutionNotes : ?Text;
  };
};
