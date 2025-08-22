"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.roleExists = exports.UserRole = void 0;
var UserRole;
(function (UserRole) {
    UserRole["READER"] = "reader";
    UserRole["AUTHOR"] = "author";
    UserRole["EDITOR"] = "editor";
    UserRole["MODERATOR"] = "moderator";
    UserRole["ADMIN"] = "admin";
    UserRole["SUPER_ADMIN"] = "super_admin";
})(UserRole || (exports.UserRole = UserRole = {}));
const roleExists = (role) => {
    return (typeof role === "string" &&
        Object.values(UserRole).includes(role));
};
exports.roleExists = roleExists;
//# sourceMappingURL=user-roles.enum.js.map