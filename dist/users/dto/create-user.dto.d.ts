import { UserRole } from "@/common/enums/user-roles.enum";
export declare class CreateUserDto {
    name: string;
    lastname: string;
    email: string;
    avatar?: string;
    password: string;
    role?: UserRole;
}
