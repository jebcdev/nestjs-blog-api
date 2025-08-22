import { Repository } from "typeorm";
import { CreateUserDto, UpdateUserDto } from "./dto";
import { User } from "@/users/entities/user.entity";
export declare class UsersService {
    private readonly userRepository;
    constructor(userRepository: Repository<User>);
    create(createUserDto: CreateUserDto): Promise<User | null | undefined>;
    findAll(): Promise<User[] | undefined>;
    findOne(id: string): Promise<User | undefined>;
    update(id: string, updateUserDto: UpdateUserDto): Promise<User | null | undefined>;
    remove(id: string): Promise<{
        message: string;
    } | undefined>;
    findOneByEmail(email: string): Promise<User>;
}
