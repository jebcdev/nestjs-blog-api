export declare const BcryptUtil: {
    HashPassword: (password: string) => Promise<string>;
    ComparePassword: (password: string, hashedPassword: string) => Promise<boolean>;
};
