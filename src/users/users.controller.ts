import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    ParseUUIDPipe,
} from "@nestjs/common";
import { UsersService } from "./users.service";
import { CreateUserDto, UpdateUserDto } from "./dto/";
import { handleErrors } from "@/common/utils/handle-errors.util";

/**
 * @class UsersController
 * @description
 * Controller for managing user resources in the API.
 *
 * Exposes RESTful endpoints for CRUD operations on users:
 * - POST /users: Create a new user
 * - GET /users: Retrieve all users
 * - GET /users/:id: Retrieve a user by UUID
 * - PATCH /users/:id: Update a user by UUID
 * - DELETE /users/:id: Delete a user by UUID
 *
 * Uses DTOs for validation and UsersService for business logic.
 * All endpoints use ParseUUIDPipe for id validation and return service responses.
 */
@Controller("users")
export class UsersController {
    constructor(private readonly usersService: UsersService) {}

    @Post()
    /**
     * Create a new user
     * @param createUserDto Data Transfer Object containing user creation data
     * @returns The created user or error response
     */
    @Post()
    async create(@Body() createUserDto: CreateUserDto) {
        try {
            return await this.usersService.create(createUserDto);
        } catch (error) {
            handleErrors(error);
        }
    }

    @Get()
    /**
     * Retrieve all users
     * @returns Array of user entities
     */
    @Get()
    async findAll() {
        try {
            return await this.usersService.findAll();
        } catch (error) {
            handleErrors(error);
        }
    }

    @Get(":id")
    /**
     * Retrieve a user by UUID
     * @param id User UUID
     * @returns User entity or error response if not found
     */
    @Get(":id")
    async findOne(@Param("id", ParseUUIDPipe) id: string) {
        try {
            return await this.usersService.findOne(id);
        } catch (error) {
            handleErrors(error);
        }
    }

    @Patch(":id")
    /**
     * Update a user by UUID
     * @param id User UUID
     * @param updateUserDto Data Transfer Object containing update data
     * @returns Updated user entity or error response
     */
    @Patch(":id")
    async update(
        @Param("id", ParseUUIDPipe) id: string,
        @Body() updateUserDto: UpdateUserDto
    ) {
        try {
            return await this.usersService.update(id, updateUserDto);
        } catch (error) {
            handleErrors(error);
        }
    }

    @Delete(":id")
    /**
     * Delete a user by UUID
     * @param id User UUID
     * @returns Success message or error response
     */
    @Delete(":id")
    async remove(@Param("id", ParseUUIDPipe) id: string) {
        try {
            return await this.usersService.remove(id);
        } catch (error) {
            handleErrors(error);
        }
    }
}
