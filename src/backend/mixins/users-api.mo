import Debug "mo:core/Debug";
import Map "mo:core/Map";
import Principal "mo:core/Principal";

import Common "../types/common";
import Types "../types/users";
import UsersLib "../lib/users";
import Runtime "mo:core/Runtime";

mixin (users : Map.Map<Principal, Types.UserProfile>) {
  public query ({ caller }) func getUser() : async ?Types.UserProfile {
    UsersLib.getUser(users, caller);
  };

  public shared ({ caller }) func setRole(req : Types.SetRoleRequest) : async Types.UserProfile {
    switch (users.get(caller)) {
      case (?u) {
        if (u.role != #admin) {
          Runtime.trap("Admin only");
        };
      };
      case null {
        Runtime.trap("Admin only");
      };
    };
    UsersLib.setRole(users, caller, req.role);
      };

      public shared ({ caller }) func assignRole(targetPrincipal : Principal, role : Common.Role) : async Types.UserProfile {
    switch (users.get(caller)) {
      case (?u) {
        if (u.role != #admin) {
          Runtime.trap("Admin only");
        };
      };
      case null {
        Runtime.trap("Admin only");
      };
    };
    UsersLib.setRole(users, targetPrincipal, role);
  };

  public shared ({ caller }) func setDisplayName(req : Types.SetDisplayNameRequest) : async Types.UserProfile {
    UsersLib.setDisplayName(users, caller, req.displayName);
  };

  public query func listUsers() : async [Types.UserProfile] {
    UsersLib.listUsers(users);
  };
  public query ({ caller }) func getAdminStats() : async {
    totalUsers : Nat;
    byRole : {
      sales : Nat;
      production : Nat;
      dispatch : Nat;
      admin_ : Nat;
      accountant : Nat;
    };
  } {
    switch (users.get(caller)) {
      case (?u) {
        if (u.role != #admin and u.role != #accountant) {
          Runtime.trap("Admin or Accountant only");
        };
      };
      case null {
        Runtime.trap("Admin or Accountant only");
      };
    };
    var sales = 0;
    var production = 0;
    var dispatch = 0;
    var admin_ = 0;
    var accountant = 0;
    for ((_, u) in users.entries()) {
      switch (u.role) {
        case (#sales) { sales += 1 };
        case (#production) { production += 1 };
        case (#dispatch) { dispatch += 1 };
        case (#admin) { admin_ += 1 };
        case (#accountant) { accountant += 1 };
      };
    };
    {
      totalUsers = users.size();
      byRole = { sales; production; dispatch; admin_; accountant };
    };
  };
};
