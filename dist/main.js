"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
async function bootstrap() {
    const logger = new common_1.Logger("----- Bootstrap -----");
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    const configService = app.get(config_1.ConfigService);
    const PORT = configService.get("PORT") || 3000;
    const API_PREFIX = configService.get("API_PREFIX") || "api/v1";
    app.setGlobalPrefix(API_PREFIX);
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: {
            enableImplicitConversion: true,
        },
    }));
    const corsOrigin = configService.get("CORS_ORIGIN") || "*";
    app.enableCors({
        origin: corsOrigin,
        methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
        allowedHeaders: "Content-Type, Accept",
        credentials: true,
    });
    await app.listen(PORT);
    logger.log(`Application is running on: http://localhost:${PORT}${API_PREFIX}`);
    logger.log(`Environment: ${configService.get("NODE_ENV") || "development"}`);
}
bootstrap();
//# sourceMappingURL=main.js.map