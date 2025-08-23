import {
    BadRequestException,
    Injectable,
    UnauthorizedException,
} from "@nestjs/common";
import { RegisterAuthDto, UpdateAuthDto, LoginAuthDto } from "./dto";
import { BcryptUtil, handleErrors } from "@/common/utils";
import { Repository } from "typeorm";
import { User } from "@/users/entities/user.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { roleExists } from "@/common/enums/user-roles.enum";
import { JwtService } from "@nestjs/jwt";
@Injectable()
export class AuthService {
    constructor(
        @InjectRepository(User)
        private readonly userRepository: Repository<User>,
        private jwtService: JwtService
    ) {}
    async register(registerAuthDto: RegisterAuthDto) {
        try {
            // Verificar que el estado de tarea especificado existe

            if (registerAuthDto.role) {
                if (!roleExists(registerAuthDto.role)) {
                    throw new BadRequestException(
                        `Invalid role: ${registerAuthDto.role}`
                    );
                }
            }

            // Verificar que no existe otro usuario con el mismo email
            const existingUser = await this.userRepository.findOne({
                where: { email: registerAuthDto.email },
            });
            if (existingUser) {
                throw new BadRequestException(
                    `User with email ${registerAuthDto.email} already exists`
                );
            }

            // Crear la nueva instancia del usuario
            registerAuthDto.password = await BcryptUtil.HashPassword(
                registerAuthDto.password
            );
            const newUser =
                this.userRepository.create(registerAuthDto);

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

    async login(loginAuthDto: LoginAuthDto) {
        try {
            const { email, password } = loginAuthDto;
            let user = await this.userRepository.findOne({
                where: { email },
                select: {
                    id: true,
                    email: true,
                    password: true,
                    role: true,
                },
            });

            if (!user) {
                throw new UnauthorizedException("Unauthorized");
            }

            const isMatch = await BcryptUtil.ComparePassword(
                password,
                user.password
            );
            if (!isMatch) {
                throw new UnauthorizedException("Unauthorized");
            }

            user = await this.userRepository.findOneBy({ email });
            if (!user) {
                throw new UnauthorizedException("Unauthorized");
            }
            
            const token = await this.generateToken(user);
            return { ...user, token };
        } catch (error) {
            if (error instanceof UnauthorizedException) {
                throw new UnauthorizedException("Unauthorized");
            }
            handleErrors(error);
        }
    }

    async update(id: string, updateAuthDto: UpdateAuthDto) {
        try {
        } catch (error) {
            handleErrors(error);
        }
    }

    async profile(userId: string) {
        try {
        } catch (error) {
            handleErrors(error);
        }
    }

    async checkToken(userId: string) {
        try {
        } catch (error) {
            handleErrors(error);
        }
    }

    async generateToken(user: User) {
        const payload = {
            id: user.id,
            email: user.email,
            role: user.role,
        };
        return this.jwtService.sign(payload);
    }
}
