import { UsersService } from "./users.service";
import { CreateUserDto, UpdateUserDto } from "./dto/";
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    create(createUserDto: CreateUserDto): Promise<import("./entities/user.entity").User | null | undefined>;
    findAll(): Promise<import("./entities/user.entity").User[] | undefined>;
    findOne(id: string): Promise<import("./entities/user.entity").User | undefined>;
    update(id: string, updateUserDto: UpdateUserDto): Promise<import("./entities/user.entity").User | null | undefined>;
    remove(id: string): Promise<{
        message: string;
    } | undefined>;
}
