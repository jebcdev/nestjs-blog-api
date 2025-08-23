import {
    IsString,
    MinLength,
    MaxLength,
} from "class-validator";

/**
 * @class CreateCategoryDto
 * @description
 * Data Transfer Object for creating a new category.
 *
 * Contains validation rules and custom messages for each field, ensuring data integrity
 * and consistency with the Category entity in PostgreSQL.
 *
 * Fields:
 * - name: Category name (required, 1-255 chars, string, must be unique)
 *
 * Note: The slug is generated automatically from the name using the generateSlug utility
 * in the @BeforeInsert() hook, so it's not included in this DTO.
 *
 * All validation messages are in English for consistency in API responses.
 */
export class CreateCategoryDto {
    /**
     * Category name
     * Must be unique and will be used to generate the slug automatically
     */
    @IsString({ message: "Name must be a string" })
    @MinLength(3, {
        message: "Name must be at least 3 character long",
    })
    @MaxLength(255, { message: "Name cannot exceed 255 characters" })
    name: string;
}