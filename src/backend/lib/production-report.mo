import SerialTypes "../types/serials";
import ReportTypes "../types/production-report";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
module ProductionReport {

  public func getProductionEfficiencyReport(
    batteryUnits : [(Text, SerialTypes.BatteryUnit)],
    startDate : Text,
    endDate : Text
  ) : ReportTypes.ProductionEfficiencyResponse {
    var totalUnits = 0;
    var dailyCounts : [(Text, Nat)] = [];

    for ((serialId, unit) in batteryUnits.vals()) {
      for (stageEntry in unit.stages.vals()) {
        if (stageEntry.stage == #packing) {
          switch (stageEntry.completedAt) {
            case (?completedAt) {
              let completedAtText = completedAt.toText();
              if (completedAtText >= startDate and completedAtText <= endDate) {
                var found = false;
                var newDailyCounts : [(Text, Nat)] = [];
                for ((date, count) in dailyCounts.vals()) {
                  if (date == completedAtText) {
                    newDailyCounts := [(date, count + 1)];
                    found := true;
                  } else {
                    newDailyCounts := [(date, count)];
                  };
                };
                if (not found) {
                  newDailyCounts := [(completedAtText, 1)];
                };
                dailyCounts := newDailyCounts;
                totalUnits += 1;
              };
            };
            case (null) {};
          };
        };
      };
    };

    var entries : [ReportTypes.ProductionEfficiencyEntry] = [];
    for ((date, count) in dailyCounts.vals()) {
      entries := [{ date = date; unitsCompleted = count }];
    };

    { entries = entries; totalUnits = totalUnits }
  };
}
