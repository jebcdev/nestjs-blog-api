import { UserRole } from "@/common/enums/user-roles.enum";
import { IsString, MinLength, MaxLength, IsEmail, IsOptional, IsUrl, Matches, IsEnum } from "class-validator";

export class RegisterAuthDto {
    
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
