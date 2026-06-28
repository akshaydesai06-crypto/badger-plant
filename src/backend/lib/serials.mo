
import Map "mo:core/Map";
import Time "mo:core/Time";
import Types "../types/serials";

module {

  /// Create a new battery unit. Returns null if the serialId already exists.
  public func createBatteryUnit(
    batteryUnits : Map.Map<Types.SerialId, Types.BatteryUnit>,
    serialId : Types.SerialId,
    orderId : Nat,
    batteryModel : Text,
    caller : Principal,
  ) : ?Types.BatteryUnit {
    if (batteryUnits.get(serialId) != null) {
      return null;
    };
    let unit : Types.BatteryUnit = {
      serialId;
      orderId;
      batteryModel;
      stages = [];
      createdAt = Time.now().toNat();
      createdBy = caller;
    };
    batteryUnits.add(serialId, unit);
    ?unit;
  };

  /// Retrieve a single battery unit by serial ID.
  public func getBatteryUnit(
    batteryUnits : Map.Map<Types.SerialId, Types.BatteryUnit>,
    serialId : Types.SerialId,
  ) : ?Types.BatteryUnit {
    batteryUnits.get(serialId);
  };

  /// List all battery units belonging to a specific order.
  public func listBatteryUnitsByOrder(
    batteryUnits : Map.Map<Types.SerialId, Types.BatteryUnit>,
    orderId : Nat,
  ) : [Types.BatteryUnit] {
    batteryUnits.values().filter(func(u : Types.BatteryUnit) : Bool {
      u.orderId == orderId;
    }).toArray();
  };

  /// Mark a specific stage as complete. Returns null if the serial does not exist.
  public func markStageComplete(
    batteryUnits : Map.Map<Types.SerialId, Types.BatteryUnit>,
    serialId : Types.SerialId,
    stage : Types.StageKey,
    notes : ?Text,
    caller : Principal,
  ) : ?Types.BatteryUnit {
    switch (batteryUnits.get(serialId)) {
      case null null;
      case (?existing) {
        let newEntry : Types.StageEntry = {
          stage;
          completedAt = ?(Time.now().toNat());
          completedBy = ?caller;
          notes;
        };
        // Remove any prior entry for this stage and append the new one
        let filtered = existing.stages.filter(func(e : Types.StageEntry) : Bool {
          e.stage != stage;
        });
        let updated : Types.BatteryUnit = {
          existing with
          stages = filtered.concat([newEntry]);
        };
        batteryUnits.add(serialId, updated);
        ?updated;
      };
    };
  };

  /// Return all stage log entries for a battery unit.
  public func getStageLog(
    batteryUnits : Map.Map<Types.SerialId, Types.BatteryUnit>,
    serialId : Types.SerialId,
  ) : [Types.StageEntry] {
    switch (batteryUnits.get(serialId)) {
      case null [];
      case (?unit) unit.stages;
    };
  };
};
