// Importaciones de excepciones de NestJS para manejo de errores
import {
    BadRequestException,
    Injectable,
    NotFoundException,
    ForbiddenException,
} from "@nestjs/common";
// Decorador para inyección de repositorios TypeORM
import { InjectRepository } from "@nestjs/typeorm";
// Importaciones de TypeORM para operaciones de base de datos
import { Not, Repository } from "typeorm";
// Utilidad para validar UUIDs
import { validate as isUUID } from "uuid";
// Importación de DTOs para crear y actualizar tareas
import { CreateUserDto, UpdateUserDto } from "./dto";
// Importación de entidades relacionadas
import { User } from "@/users/entities/user.entity";
import { roleExists } from "@/common/enums/user-roles.enum";
import { BcryptUtil, handleErrors } from "@/common/utils";

@Injectable()
export class UsersService {
    constructor(
        @InjectRepository(User)
        private readonly userRepository: Repository<User>
    ) {}
    async create(createUserDto: CreateUserDto) {
        try {
            // Verificar que el estado de tarea especificado existe

            if (createUserDto.role) {
                if (!roleExists(createUserDto.role)) {
                    throw new BadRequestException(
                        `Invalid role: ${createUserDto.role}`
                    );
                }
            }

            // Verificar que no existe otro usuario con el mismo email
            const existingUser = await this.userRepository.findOne({
                where: { email: createUserDto.email },
            });
            if (existingUser) {
                throw new BadRequestException(
                    `User with email ${createUserDto.email} already exists`
                );
            }

            // Crear la nueva instancia del usuario
            createUserDto.password = await BcryptUtil.HashPassword(
                createUserDto.password
            );
            const newUser = this.userRepository.create(createUserDto);

            // Verificar que el usuario se creó correctamente
            if (!newUser) {
                throw new BadRequestException("Error creating user");
            }

            // Guardar el usuario en la base de datos
            const savedUser = await this.userRepository.save(newUser);

            // Verificar que se guardó correctamente
            if (!savedUser) {
                throw new BadRequestException("Error saving user");
            }

            // Retornar la tarea completa con relaciones cargadas
            return await this.userRepository.findOne({
                where: { id: savedUser.id },
                relations: ["posts"],
            });
        } catch (error) {
            handleErrors(error);
        }
    }

    async findAll() {
        try {
            const users = await this.userRepository.find({
                relations: ["posts"],
            });
            if (!users || users.length === 0) {
                throw new NotFoundException("No users found");
            }
            return users;
        } catch (error) {
            handleErrors(error);
        }
    }

    async findOne(id: string) {
        try {
            // Validar que el ID es un UUID válido
            if (!isUUID(id)) {
                throw new BadRequestException(
                    "Invalid user ID format"
                );
            }

            // Buscar usuario por ID
            const user = await this.userRepository.findOne({
                where: { id },
                relations: ["posts"],
            });

            // Si no se encuentra, lanzar excepción
            if (!user) {
                throw new NotFoundException(
                    `User with ID ${id} not found`
                );
            }

            return user;
        } catch (error) {
            handleErrors(error);
        }
    }

    async update(id: string, updateUserDto: UpdateUserDto) {
        try {
            const existUser = await this.userRepository.findOne({
                where: { id },
            });
            if (!existUser) {
                throw new NotFoundException(
                    `User with ID ${id} not found`
                );
            }

            if (
                updateUserDto.role &&
                !roleExists(updateUserDto.role)
            ) {
                throw new BadRequestException(
                    `Invalid role: ${updateUserDto.role}`
                );
            }

            // Validar email duplicado
            if (
                updateUserDto.email &&
                updateUserDto.email !== existUser.email
            ) {
                const userWithSameEmail =
                    await this.userRepository.findOne({
                        where: { email: updateUserDto.email },
                    });
                if (
                    userWithSameEmail &&
                    userWithSameEmail.id !== id
                ) {
                    throw new BadRequestException(
                        `Email "${updateUserDto.email}" is already in use by another user`
                    );
                }
            }

            // Actualizar el usuario con los nuevos datos
            let updatedUser;
            try {
                updatedUser = await this.userRepository.save({
                    ...existUser,
                    ...updateUserDto,
                });
            } catch (dbError) {
                // Captura errores de base de datos, como violación de unicidad
                if (dbError.code === "23505") {
                    throw new BadRequestException(
                        "Email must be unique"
                    );
                }
                throw dbError;
            }

            if (!updatedUser) {
                throw new BadRequestException("Error updating user");
            }

            return await this.userRepository.findOne({
                where: { id: updatedUser.id },
                relations: ["posts"],
            });
        } catch (error) {
            handleErrors(error);
        }
    }

    async remove(id: string) {
        try {
            // Validar que el ID es un UUID válido
            if (!isUUID(id)) {
                throw new BadRequestException(
                    "Invalid user ID format"
                );
            }

            // Buscar usuario por ID
            const user = await this.userRepository.findOne({
                where: { id },
            });

            // Si no se encuentra, lanzar excepción
            if (!user) {
                throw new NotFoundException(
                    `User with ID ${id} not found`
                );
            }

            // Eliminar el usuario
            const result = await this.userRepository.softDelete(id);

            // Verificar si se eliminó correctamente
            if (result.affected === 0) {
                throw new BadRequestException("Error deleting user");
            }

            return {
                message: `User with ID ${id} deleted successfully`,
            };
        } catch (error) {
            handleErrors(error);
        }
    }

    async findOneByEmail(email: string) {
        // Validar que el email es un formato correcto
        if (
            !email ||
            typeof email !== "string" ||
            !email.includes("@")
        ) {
            throw new BadRequestException("Invalid email format");
        }

        // Buscar usuario por email
        const user = await this.userRepository.findOne({
            where: { email },
            relations: ["posts"],
        });

        // Si no se encuentra, lanzar excepción
        if (!user) {
            throw new NotFoundException(
                `User with email ${email} not found`
            );
        }

        return user;
    }
}
