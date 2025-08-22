export declare class User {
    id: string;
    name: string;
    lastname: string;
    email: string;
    avatar?: string;
    password: string;
    role: string;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date;
    getFullName(): string;
    getAvatar(): string;
}
