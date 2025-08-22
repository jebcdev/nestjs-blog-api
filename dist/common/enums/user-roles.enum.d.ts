export declare enum UserRole {
    READER = "reader",
    AUTHOR = "author",
    EDITOR = "editor",
    MODERATOR = "moderator",
    ADMIN = "admin",
    SUPER_ADMIN = "super_admin"
}
export declare const roleExists: (role: UserRole | string) => boolean;
