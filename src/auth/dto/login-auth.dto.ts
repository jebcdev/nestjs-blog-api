import { UserRole } from "@/common/enums/user-roles.enum";
import {
    IsString,
    MinLength,
    MaxLength,
    IsEmail,
    IsOptional,
    IsUrl,
    Matches,
    IsEnum,
} from "class-validator";

export class LoginAuthDto {
    /**
     * User's email address
     */
    @IsEmail({}, { message: "Email must be a valid email address" })
    @MaxLength(255, { message: "Email cannot exceed 255 characters" })
    email: string;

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
}
