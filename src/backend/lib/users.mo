import Debug "mo:core/Debug";
import Map "mo:core/Map";
import Time "mo:core/Time";
import Principal "mo:core/Principal";

import Common "../types/common";
import Types "../types/users";

module {
  public func getUser(users : Map.Map<Principal, Types.UserProfile>, caller : Principal) : ?Types.UserProfile {
    users.get(caller);
  };

  public func setRole(
    users : Map.Map<Principal, Types.UserProfile>,
    caller : Principal,
    role : Common.Role,
  ) : Types.UserProfile {
    let now = Time.now().toNat();
    let profile : Types.UserProfile = {
      principal = caller;
      role;
      updatedAt = now;
      displayName = "";
    };
    users.add(caller, profile);
    profile;
  };

  public func setDisplayName(
    users : Map.Map<Principal, Types.UserProfile>,
    caller : Principal,
    displayName : Text,
  ) : Types.UserProfile {
    switch (users.get(caller)) {
      case (?profile) {
        let updated = { profile with displayName; updatedAt = Time.now().toNat() };
        users.add(caller, updated);
        updated;
      };
      case null {
        let now = Time.now().toNat();
        let profile : Types.UserProfile = {
          principal = caller;
          role = #sales;
          updatedAt = now;
          displayName;
        };
        users.add(caller, profile);
        profile;
      };
    };
  };

  public func listUsers(users : Map.Map<Principal, Types.UserProfile>) : [Types.UserProfile] {
    users.entries().map<(Principal, Types.UserProfile), Types.UserProfile>(func(_, u) { u }).toArray()
  };
};
