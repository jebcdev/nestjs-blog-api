/**
 * Módulo raíz de la aplicación NestJS Blog API
 *
 * Este archivo configura los módulos principales, la conexión a la base de datos,
 * la carga de archivos estáticos, y la inyección de dependencias globales.
 * Cada línea está comentada para máxima claridad y mantenibilidad.
 */

// Importa el decorador Module para definir módulos en NestJS
import { Module } from "@nestjs/common";
// Importa el módulo de configuración para variables de entorno
import { ConfigModule } from "@nestjs/config";
// Importa el módulo para servir archivos estáticos (public)
import { ServeStaticModule } from "@nestjs/serve-static";
// Importa el módulo de TypeORM para conexión a la base de datos
import { TypeOrmModule } from "@nestjs/typeorm";
// Importa la función join para construir rutas de archivos
import { join } from "path";
// Importa el módulo de usuarios (CRUD de usuarios)
import { UsersModule } from "./users/users.module";
// Importa el módulo común para utilidades compartidas
import { CommonModule } from "./common/common.module";
import { PostsModule } from './posts/posts.module';
import { CategoriesModule } from './categories/categories.module';
import { AuthModule } from './auth/auth.module';



/**
 * Decorador @Module que define la configuración del módulo raíz
 */
@Module({
    // Exporta dependencias globales (vacío por defecto)
    exports: [],
    // Importa y configura los módulos principales de la aplicación
    imports: [
        // Configura el módulo para servir archivos estáticos desde la carpeta 'public'
        ServeStaticModule.forRoot({
            rootPath: join(__dirname, "..", "public"), // Ruta absoluta a la carpeta de archivos estáticos
        }),
        // Configura el módulo de variables de entorno como global
        ConfigModule.forRoot({
            isGlobal: true, // Hace que ConfigModule esté disponible en todos los módulos
        }),
        // Configura la conexión a la base de datos PostgreSQL usando TypeORM
        TypeOrmModule.forRoot({
            type: (process.env.DB_TYPE as any) || "postgres", // Tipo de base de datos (por defecto postgres)
            host: process.env.DB_HOST || "localhost", // Host de la base de datos
            port: process.env.DB_PORT
                ? parseInt(process.env.DB_PORT) // Puerto de la base de datos
                : 5432, // Puerto por defecto para PostgreSQL
            username: process.env.DB_USER || "postgres", // Usuario de la base de datos
            password: process.env.DB_PASSWORD || "postgres", // Contraseña de la base de datos
            database: process.env.DB_NAME || "03-typeorm-pg", // Nombre de la base de datos
            autoLoadEntities: true, // Carga automática de entidades
            synchronize: process.env.NODE_ENV !== "production", // Sincroniza entidades solo en desarrollo
            logging: true, // Habilita logs de consultas SQL
        }),
        // Importa el módulo de usuarios para gestión CRUD
        UsersModule,
        // Importa el módulo común para utilidades compartidas
        CommonModule,
        PostsModule,
        CategoriesModule,
        AuthModule,
    ],
    // Controladores globales (vacío por defecto)
    controllers: [],
    // Proveedores globales (vacío por defecto)
    providers: [],
})

/**
 * Clase AppModule que representa el módulo raíz de la aplicación
 */
export class AppModule {}
