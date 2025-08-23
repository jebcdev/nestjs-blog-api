import {
    IsString,
    IsEmail,
    IsOptional,
    IsEnum,
    MinLength,
    MaxLength,
    Matches,
    IsUrl,
} from "class-validator";

import { UserRole } from "@/common/enums/user-roles.enum";

/**
 * @class CreateUserDto
 * @description
 * Data Transfer Object for creating a new user.
 *
 * Contains validation rules and custom messages for each field, ensuring data integrity
 * and consistency with the User entity in PostgreSQL.
 *
 * Fields:
 * - name: User's first name (required, 2-100 chars, string)
 * - lastname: User's last name (required, 2-100 chars, string)
 * - email: User's email address (required, valid email, max 255 chars)
 * - avatar: Optional avatar URL (valid URL)
 * - password: User password (required, 8-50 chars, must contain uppercase, lowercase, and number or special character)
 * - role: Optional user role (must be a valid value from CommonService.getAllRoles())
 *
 * All validation messages are in English for consistency in API responses.
 */
export class CreateUserDto {
    /**
     * User's first name
     */
    @IsString({ message: "Name must be a string" })
    @MinLength(2, {
        message: "Name must be at least 2 characters long",
    })
    @MaxLength(100, { message: "Name cannot exceed 100 characters" })
    name: string;

    /**
     * User's last name
     */
    @IsString({ message: "Lastname must be a string" })
    @MinLength(2, {
        message: "Lastname must be at least 2 characters long",
    })
    @MaxLength(100, {
        message: "Lastname cannot exceed 100 characters",
    })
    lastname: string;

    /**
     * User's email address
     */
    @IsEmail({}, { message: "Email must be a valid email address" })
    @MaxLength(255, { message: "Email cannot exceed 255 characters" })
    email: string;

    /**
     * Optional avatar URL
     */
    @IsOptional()
    @IsUrl({}, { message: "Avatar must be a valid URL" })
    avatar?: string;

    /**
     * User password
     * Must be 8-50 characters, contain uppercase, lowercase, and a number or special character
     */
    @IsString({ message: "Password must be a string" })
    @MinLength(8, {
        message: "Password must be at least 8 characters long",
    })
    @MaxLength(50, {
        message: "Password cannot exceed 50 characters",
    })
    @Matches(
        /(?:(?=.*\d)|(?=.*\W+))(?![.\n])(?=.*[A-Z])(?=.*[a-z]).*$/,
        {
            message:
                "Password must contain at least one uppercase letter, one lowercase letter, and a number or special character",
        }
    )
    password: string;

    /**
     * User role
     * Must be a valid value from UserRole enum
     */
    @IsOptional()
    @IsEnum(UserRole, {
        message: `Role must be one of: ${Object.values(UserRole).join(", ")}`,
    })
    role?: UserRole;
}
