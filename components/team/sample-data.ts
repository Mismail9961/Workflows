// TODO(step 3): real members, invitations and role definitions.
export const ROLES = ["Owner", "Admin", "Builder", "Operator", "Viewer"] as const;

export const MEMBERS = [
  { id: "m1", name: "Ada Lovelace", email: "ada@company.com", role: "Owner" },
  { id: "m2", name: "Grace Hopper", email: "grace@company.com", role: "Admin" },
  { id: "m3", name: "Alan Turing", email: "alan@company.com", role: "Builder" },
  { id: "m4", name: "Katherine Johnson", email: "katherine@company.com", role: "Viewer" },
];

export const INVITES = [{ id: "i1", email: "sam@company.com", role: "Builder", sent: "2 days ago" }];

const can = (...roles: string[]) => Object.fromEntries(ROLES.map((r) => [r, roles.includes(r)]));
export const PERMISSIONS = [
  { permission: "View automations and runs", roles: can("Owner", "Admin", "Builder", "Operator", "Viewer") },
  { permission: "Approve or reject requests", roles: can("Owner", "Admin", "Operator") },
  { permission: "Retry or cancel runs", roles: can("Owner", "Admin", "Builder", "Operator") },
  { permission: "Edit and test automations", roles: can("Owner", "Admin", "Builder") },
  { permission: "Publish and roll back", roles: can("Owner", "Admin", "Builder") },
  { permission: "Manage connections", roles: can("Owner", "Admin") },
  { permission: "Manage budgets", roles: can("Owner", "Admin") },
  { permission: "Invite and remove people", roles: can("Owner", "Admin") },
  { permission: "Workspace settings and deleting", roles: can("Owner") },
];
