import {
    IsString,
    IsOptional,
    IsBoolean,
    IsUUID,
    MinLength,
    MaxLength,
    IsUrl,
    IsArray,
} from "class-validator";

/**
 * @class CreatePostDto
 * @description
 * Data Transfer Object for creating a new post.
 *
 * Contains validation rules and custom messages for each field, ensuring data integrity
 * and consistency with the Post entity in PostgreSQL.
 *
 * Fields:
 * - title: Post title (required, 1-255 chars, string)
 * - content: Post content (required, minimum 10 chars, text)
 * - coverImageUrl: Optional cover image URL (valid URL, max 500 chars)
 * - isDraft: Optional draft status (boolean, defaults to true in entity)
 * - authorId: ID of the user creating the post (required, valid UUID)
 *
 * All validation messages are in English for consistency in API responses.
 */
export class CreatePostDto {
    /**
     * Post title
     */
    @IsString({ message: "Title must be a string" })
    @MinLength(5, {
        message: "Title must be at least 5 character long",
    })
    @MaxLength(255, { message: "Title cannot exceed 255 characters" })
    title: string;

    /**
     * Post content
     */
    @IsString({ message: "Content must be a string" })
    @MinLength(10, {
        message: "Content must be at least 10 characters long",
    })
    content: string;

    /**
     * Optional cover image URL
     */
    @IsOptional()
    @IsUrl({}, { message: "Cover image URL must be a valid URL" })
    @MaxLength(500, {
        message: "Cover image URL cannot exceed 500 characters",
    })
    coverImageUrl?: string;

    /**
     * Optional draft status
     * If not provided, defaults to true in the entity
     */
    @IsOptional()
    @IsBoolean({ message: "isDraft must be a boolean value" })
    isDraft?: boolean;

    /**
     * Author ID (User ID)
     * References the user creating the post
     */
    /* @IsUUID("4", { message: "Author ID must be a valid UUID" })
    authorId: string; */

     /**
     * Array de IDs de categorías para asociar al post
     */
    @IsOptional()
    @IsArray({ message: "Categories must be an array" })
    @IsUUID("4", { 
        each: true, 
        message: "Each category ID must be a valid UUID" 
    })
    categoryIds?: string[];
}