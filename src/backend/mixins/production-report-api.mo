import Types "../types/production-report";
import SerialTypes "../types/serials";
import Common "../types/common";
import UserTypes "../types/users";
import ProductionReport "../lib/production-report";
import Map "mo:core/Map";
import Iter "mo:core/Iter";
import Principal "mo:core/Principal";

mixin (batteryUnits : Map.Map<Text, SerialTypes.BatteryUnit>, users : Map.Map<Principal, UserTypes.UserProfile>) {
  public shared ({ caller }) func getProductionEfficiencyReport(request : Types.ProductionEfficiencyRequest) : async Types.ProductionEfficiencyResponse {
    switch (users.get(caller)) {
      case (?user) {
        if (user.role != #admin and user.role != #production and user.role != #accountant) {
          throw Error.reject("Access denied: requires admin, production, or accountant role");
        };
      };
      case (null) {
        throw Error.reject("User not found");
      };
    };
    ProductionReport.getProductionEfficiencyReport(batteryUnits.entries().toArray(), request.startDate, request.endDate)
  };
}
