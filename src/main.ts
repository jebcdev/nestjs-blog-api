/**
 * Punto de entrada principal de la aplicación NestJS Blog API
 *
 * Este archivo inicializa la aplicación, configura validaciones globales,
 * CORS, prefijos de rutas, y arranca el servidor en el puerto especificado.
 * Cada línea está comentada para máxima claridad y mantenibilidad.
 */

// Importa el método para crear la instancia principal de NestJS
import { NestFactory } from "@nestjs/core";
// Importa el módulo raíz de la aplicación
import { AppModule } from "./app.module";
// Importa utilidades de NestJS para logging y validación
import { Logger, ValidationPipe } from "@nestjs/common";
// Importa el servicio de configuración para acceder a variables de entorno
import { ConfigService } from "@nestjs/config";

/**
 * Función bootstrap que arranca la aplicación
 * Se ejecuta una sola vez al iniciar el servidor
 */
async function bootstrap() {
    // Instancia el logger para mostrar mensajes en consola
    const logger: Logger = new Logger("----- Bootstrap -----");

    // Crea la aplicación NestJS usando el módulo raíz
    const app = await NestFactory.create(AppModule);

    // Obtiene el servicio de configuración para acceder a variables de entorno
    const configService = app.get(ConfigService);

    // Define el puerto en el que se ejecutará la API (por defecto 3000)
    const PORT: number = configService.get<number>("PORT") || 3000;
    // Define el prefijo global para las rutas de la API (por defecto 'api/v1')
    const API_PREFIX: string =
        configService.get<string>("API_PREFIX") || "api/v1";

    // Establece el prefijo global para todas las rutas de la API
    app.setGlobalPrefix(API_PREFIX);

    // Configura el pipe de validación global para todos los DTOs
    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true, // Elimina propiedades no definidas en los DTOs
            forbidNonWhitelisted: true, // Lanza error si hay propiedades no permitidas
            transform: true, // Convierte automáticamente los payloads a instancias de DTO
            transformOptions: {
                enableImplicitConversion: true, // Permite conversión implícita de tipos
            },
        })
    );

    // Configura CORS para permitir peticiones desde otros dominios
    const corsOrigin =
        configService.get<string>("CORS_ORIGIN") || "*";
    app.enableCors({
        origin: corsOrigin, // Origen permitido (por defecto todos)
        methods: "GET,HEAD,PUT,PATCH,POST,DELETE", // Métodos HTTP permitidos
        allowedHeaders: "Content-Type, Accept", // Headers permitidos
        credentials: true, // Permite envío de credenciales (cookies, auth)
    });

    // Inicia el servidor en el puerto especificado
    await app.listen(PORT);
    // Muestra en consola la URL donde está corriendo la API
    logger.log(
        `Application is running on: http://localhost:${PORT}${API_PREFIX}`
    );
    // Muestra el entorno actual (development, production, etc.)
    logger.log(
        `Environment: ${
            configService.get<string>("NODE_ENV") || "development"
        }`
    );
}

// Ejecuta la función bootstrap para iniciar la aplicación
bootstrap();
