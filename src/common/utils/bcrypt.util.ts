import * as bcrypt from "bcryptjs";

const BCRYPT_SALT = parseInt(process.env.BCRYPT_SALT || "10");

const HashPassword = async (password: string): Promise<string> => {
    try {
        const salt = await bcrypt.genSalt(BCRYPT_SALT);
        const hashedPassword = await bcrypt.hash(password, salt);

        if (!hashedPassword) {
            throw new Error("Error hashing password");
        }

        return hashedPassword;
    } catch (error) {
        console.error("Hash Password Error:", error);
        throw new Error("Error hashing password");
    }
};

const ComparePassword = async (
    password: string,
    hashedPassword: string
): Promise<boolean> => {
    try {
        const isMatch = await bcrypt.compare(password, hashedPassword);
        return isMatch;
    } catch (error) {
        console.error("Compare Password Error:", error);
        throw new Error("Error comparing password");
    }
};

export const BcryptUtil = {
    HashPassword,
    ComparePassword,
};