module ProductionReportTypes {
  public type ProductionEfficiencyEntry = {
    date : Text;
    unitsCompleted : Nat;
  };

  public type ProductionEfficiencyRequest = {
    startDate : Text;
    endDate : Text;
  };

  public type ProductionEfficiencyResponse = {
    entries : [ProductionEfficiencyEntry];
    totalUnits : Nat;
  };
}
