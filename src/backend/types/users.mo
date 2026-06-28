import Common "common";

module {
  public type UserProfile = {
    principal : Common.UserId;
    role : Common.Role;
    updatedAt : Common.Timestamp;
    displayName : Text;
  };

  public type SetDisplayNameRequest = {
    displayName : Text;
  };

  public type SetRoleRequest = {
    role : Common.Role;
  };
};
