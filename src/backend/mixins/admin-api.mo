import Map "mo:core/Map";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";

import Common "../types/common";
import UserTypes "../types/users";

mixin (
  inviteLinkRoles : Map.Map<Text, Common.InviteLinkEntry>,
  users : Map.Map<Principal, UserTypes.UserProfile>,
) {
  // Generate a unique code from time + caller
  private func makeCode(caller : Principal) : Text {
    let t = Time.now();
    "BBL-" # t.toText() # "-" # caller.toText();
  };

  private func isAdmin(caller : Principal) : Bool {
    switch (users.get(caller)) {
      case (?u) { u.role == #admin };
      case null { false };
    };
  };

  public shared ({ caller }) func generateInviteLink(role : Common.Role) : async Text {
    if (not isAdmin(caller)) {
      Runtime.trap("Admin only");
    };
    let code = makeCode(caller);
    let now : Common.Timestamp = Time.now().toNat();
    inviteLinkRoles.add(code, { role; createdAt = now; createdBy = caller });
    code;
  };

  public query ({ caller }) func listInviteLinks() : async [{ code : Text; role : Common.Role; createdAt : Common.Timestamp; createdBy : Principal }] {
    if (not isAdmin(caller)) {
      Runtime.trap("Admin only");
    };
    inviteLinkRoles.entries().map<(Text, Common.InviteLinkEntry), { code : Text; role : Common.Role; createdAt : Common.Timestamp; createdBy : Principal }>(
      func(code, entry) {
        { code; role = entry.role; createdAt = entry.createdAt; createdBy = entry.createdBy };
      }
    ).toArray();
  };
};
