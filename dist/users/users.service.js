"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const uuid_1 = require("uuid");
const user_entity_1 = require("./entities/user.entity");
const user_roles_enum_1 = require("../common/enums/user-roles.enum");
const utils_1 = require("../common/utils");
let UsersService = class UsersService {
    userRepository;
    constructor(userRepository) {
        this.userRepository = userRepository;
    }
    async create(createUserDto) {
        try {
            if (createUserDto.role) {
                if (!(0, user_roles_enum_1.roleExists)(createUserDto.role)) {
                    throw new common_1.BadRequestException(`Invalid role: ${createUserDto.role}`);
                }
            }
            const existingUser = await this.userRepository.findOne({
                where: { email: createUserDto.email },
            });
            if (existingUser) {
                throw new common_1.BadRequestException(`User with email ${createUserDto.email} already exists`);
            }
            createUserDto.password = await utils_1.BcryptUtil.HashPassword(createUserDto.password);
            const newUser = this.userRepository.create(createUserDto);
            if (!newUser) {
                throw new common_1.BadRequestException("Error creating user");
            }
            const savedUser = await this.userRepository.save(newUser);
            if (!savedUser) {
                throw new common_1.BadRequestException("Error saving user");
            }
            return await this.userRepository.findOne({
                where: { id: savedUser.id },
            });
        }
        catch (error) {
            (0, utils_1.handleErrors)(error);
        }
    }
    async findAll() {
        try {
            const users = await this.userRepository.find();
            if (!users || users.length === 0) {
                throw new common_1.NotFoundException("No users found");
            }
            return users;
        }
        catch (error) {
            (0, utils_1.handleErrors)(error);
        }
    }
    async findOne(id) {
        try {
            if (!(0, uuid_1.validate)(id)) {
                throw new common_1.BadRequestException("Invalid user ID format");
            }
            const user = await this.userRepository.findOne({
                where: { id },
            });
            if (!user) {
                throw new common_1.NotFoundException(`User with ID ${id} not found`);
            }
            return user;
        }
        catch (error) {
            (0, utils_1.handleErrors)(error);
        }
    }
    async update(id, updateUserDto) {
        try {
            const existUser = await this.userRepository.findOne({ where: { id } });
            if (!existUser) {
                throw new common_1.NotFoundException(`User with ID ${id} not found`);
            }
            if (updateUserDto.role && !(0, user_roles_enum_1.roleExists)(updateUserDto.role)) {
                throw new common_1.BadRequestException(`Invalid role: ${updateUserDto.role}`);
            }
            if (updateUserDto.email && updateUserDto.email !== existUser.email) {
                const userWithSameEmail = await this.userRepository.findOne({ where: { email: updateUserDto.email } });
                if (userWithSameEmail && userWithSameEmail.id !== id) {
                    throw new common_1.BadRequestException(`Email "${updateUserDto.email}" is already in use by another user`);
                }
            }
            let updatedUser;
            try {
                updatedUser = await this.userRepository.save({
                    ...existUser,
                    ...updateUserDto,
                });
            }
            catch (dbError) {
                if (dbError.code === '23505') {
                    throw new common_1.BadRequestException('Email must be unique');
                }
                throw dbError;
            }
            if (!updatedUser) {
                throw new common_1.BadRequestException("Error updating user");
            }
            return await this.userRepository.findOne({ where: { id: updatedUser.id } });
        }
        catch (error) {
            (0, utils_1.handleErrors)(error);
        }
    }
    async remove(id) {
        try {
            if (!(0, uuid_1.validate)(id)) {
                throw new common_1.BadRequestException("Invalid user ID format");
            }
            const user = await this.userRepository.findOne({ where: { id } });
            if (!user) {
                throw new common_1.NotFoundException(`User with ID ${id} not found`);
            }
            const result = await this.userRepository.softDelete(id);
            if (result.affected === 0) {
                throw new common_1.BadRequestException("Error deleting user");
            }
            return { message: `User with ID ${id} deleted successfully` };
        }
        catch (error) {
            (0, utils_1.handleErrors)(error);
        }
    }
    async findOneByEmail(email) {
        if (!email ||
            typeof email !== "string" ||
            !email.includes("@")) {
            throw new common_1.BadRequestException("Invalid email format");
        }
        const user = await this.userRepository.findOne({
            where: { email },
        });
        if (!user) {
            throw new common_1.NotFoundException(`User with email ${email} not found`);
        }
        return user;
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], UsersService);
//# sourceMappingURL=users.service.js.map