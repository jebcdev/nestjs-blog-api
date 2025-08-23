import { PartialType } from "@nestjs/mapped-types";
import { CreateUserDto } from "./create-user.dto";

/**
 * @class UpdateUserDto
 * @description
 * Data Transfer Object for updating an existing user.
 *
 * Extends CreateUserDto, making all fields optional for partial updates.
 * Ensures that updates respect the same validation rules as creation, but allows
 * partial modification of user data.
 */
export class UpdateUserDto extends PartialType(CreateUserDto) {}
