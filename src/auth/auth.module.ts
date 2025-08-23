import { Module } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { AuthController } from "./auth.controller";
import { User } from "@/users/entities/user.entity";
import { TypeOrmModule } from "@nestjs/typeorm";
import { JwtStrategy, LocalStrategy } from "./strategies";
import { PassportModule } from "@nestjs/passport";
import { JwtModule } from "@nestjs/jwt";
import { jwtConstants } from "./constants";

@Module({
    controllers: [AuthController],
    exports: [AuthService, LocalStrategy],
    imports: [
        PassportModule,
        JwtModule.register({
            secret: jwtConstants.secret,
            signOptions: { expiresIn: "5h" },
        }),
        JwtModule.registerAsync({
            useFactory: async () => ({
                secret: jwtConstants.secret,
                signOptions: { expiresIn: "5h" },
            }),
        }),
        TypeOrmModule.forFeature([User]),
    ],
    providers: [AuthService, LocalStrategy, JwtStrategy],
})
export class AuthModule {}
