# NestJS Blog API

API RESTful para la gestión de usuarios, posts y categorías en un blog, desarrollada con [NestJS](https://nestjs.com/), [TypeORM](https://typeorm.io/), y [PostgreSQL](https://www.postgresql.org/). Este proyecto está diseñado para ser modular, escalable y seguro, siguiendo las mejores prácticas de desarrollo backend.

---

## Tabla de Contenidos

-   [Descripción General](#descripción-general)
-   [Arquitectura y Tecnologías](#arquitectura-y-tecnologías)
-   [Características Principales](#características-principales)
-   [Requisitos](#requisitos)
-   [Instalación y Configuración](#instalación-y-configuración)
-   [Estructura del Proyecto](#estructura-del-proyecto)
-   [Scripts Disponibles](#scripts-disponibles)
-   [Uso Básico](#uso-básico)
-   [Endpoints Principales](#endpoints-principales)
-   [Autenticación y Roles](#autenticación-y-roles)
-   [Testing](#testing)
-   [Buenas Prácticas y Convenciones](#buenas-prácticas-y-convenciones)
-   [Ejemplos de Uso](#ejemplos-de-uso)
-   [Recursos y Utilidades](#recursos-y-utilidades)
-   [Licencia](#licencia)

---

## Descripción General

NestJS Blog API es una solución backend para la gestión de contenidos en blogs, permitiendo operaciones CRUD sobre usuarios, posts y categorías, con autenticación JWT, roles, validaciones, y borrado lógico. Ideal para proyectos educativos, prototipos o como base para aplicaciones más complejas.

---

## Arquitectura y Tecnologías

-   **NestJS:** Framework Node.js para construir aplicaciones escalables y mantenibles.
-   **TypeORM:** ORM para la gestión de entidades y relaciones en PostgreSQL.
-   **PostgreSQL:** Base de datos relacional robusta y eficiente.
-   **Passport + JWT:** Autenticación segura basada en tokens.
-   **Modularización:** Separación por dominios (users, posts, categories, auth, common).
-   **DTOs y Validaciones:** Uso de `class-validator` y `class-transformer` para datos seguros.

---

## Características Principales

-   CRUD completo para usuarios, posts y categorías.
-   Autenticación y autorización con JWT y Passport.
-   Roles de usuario: reader, author, editor, moderator, admin, super_admin.
-   Validaciones estrictas con DTOs.
-   Borrado lógico (soft delete) en entidades principales.
-   Relación entre usuarios, posts y categorías.
-   Utilidades para manejo de errores, generación de slugs y contraseñas.
-   Servidor de archivos estáticos.
-   Estructura modular y escalable.
-   Logging y configuración por entorno.

---

## Requisitos

-   Node.js >= 18
-   npm >= 9
-   PostgreSQL >= 13
-   Git

---

## Instalación y Configuración

1. **Clona el repositorio:**

    ```bash
    git clone https://github.com/<tu-usuario>/nestjs-blog-api.git
    cd nestjs-blog-api
    ```

2. **Instala dependencias:**

    ```bash
    npm install
    ```

3. **Configura las variables de entorno:**
   Crea un archivo `.env` en la raíz con el siguiente contenido:

    ```env
    PORT=3000
    API_PREFIX=api/v1
    DB_HOST=localhost
    DB_PORT=5432
    DB_USERNAME=postgres
    DB_PASSWORD=tu_password
    DB_DATABASE=blog_db
    JWT_SECRET=tu_jwt_secret
    CORS_ORIGIN=*
    NODE_ENV=development
    ```

4. **Prepara la base de datos:**
    - Crea la base de datos indicada en `DB_DATABASE`.
    - Asegúrate de que el usuario y contraseña sean correctos.

---

## Estructura del Proyecto

```
nestjs-blog-api/
├── src/
│   ├── app.module.ts
│   ├── main.ts
│   ├── auth/           # Módulo de autenticación (JWT, Passport)
│   ├── categories/     # CRUD de categorías
│   ├── common/         # Utilidades, enums, helpers
│   ├── posts/          # CRUD de posts
│   ├── users/          # CRUD de usuarios
├── public/             # Archivos estáticos
├── test/               # Pruebas e2e
├── package.json
├── tsconfig.json
├── nest-cli.json
├── README.md
```

---

## Scripts Disponibles

-   `npm run start` - Inicia la API en modo producción.
-   `npm run start:dev` - Inicia la API en modo desarrollo con hot reload.
-   `npm run build` - Compila el proyecto.
-   `npm run test` - Ejecuta los tests unitarios.
-   `npm run test:e2e` - Ejecuta los tests end-to-end.
-   `npm run lint` - Linting y formateo de código.

---

## Uso Básico

1. **Inicia la API:**
    ```bash
    npm run start:dev
    ```
2. **Accede a la API:**  
   [http://localhost:3000/api/v1](http://localhost:3000/api/v1)

---

## Endpoints Principales

### Auth

-   `POST /auth/login` - Login y obtención de JWT.
-   `POST /auth/register` - Registro de usuario.

### Users

-   `GET /users` - Listar usuarios.
-   `POST /users` - Crear usuario.
-   `GET /users/:id` - Obtener usuario por ID.
-   `PUT /users/:id` - Actualizar usuario.
-   `DELETE /users/:id` - Borrado lógico.

### Posts

-   `GET /posts` - Listar posts.
-   `POST /posts` - Crear post.
-   `GET /posts/:id` - Obtener post por ID.
-   `PUT /posts/:id` - Actualizar post.
-   `DELETE /posts/:id` - Borrado lógico.

### Categories

-   `GET /categories` - Listar categorías.
-   `POST /categories` - Crear categoría.
-   `GET /categories/:id` - Obtener categoría por ID.
-   `PUT /categories/:id` - Actualizar categoría.
-   `DELETE /categories/:id` - Borrado lógico.

---

## Autenticación y Roles

-   **Autenticación:** JWT y Passport.
-   **Roles definidos:**  
    `reader`, `author`, `editor`, `moderator`, `admin`, `super_admin`.
-   **Verificación de roles:**  
    Métodos en la entidad User:  
    `isReader()`, `isAuthor()`, `isEditor()`, `isModerator()`, `isAdmin()`, `isSuperAdmin()`
-   **Protección de rutas:**  
    Usa guards y decorators para restringir acceso según rol.

---

## Testing

-   **Unitarios:**
    ```bash
    npm run test
    ```
-   **End-to-End:**
    ```bash
    npm run test:e2e
    ```
-   **Cobertura:**  
     Genera reportes con `npm run test -- --coverage`

---

## Buenas Prácticas y Convenciones

-   Uso de DTOs para validación y transferencia de datos.
-   Soft delete en entidades principales.
-   Modularización por dominio.
-   Uso de TypeORM para relaciones y migraciones.
-   Documentación y comentarios en el código.
-   Configuración centralizada con `ConfigModule`.
-   Logging con `Logger`.

---

## Ejemplos de Uso

### Registro de Usuario

```http
POST /auth/register
Content-Type: application/json

{
  "email": "usuario@ejemplo.com",
  "password": "123456",
  "name": "Usuario Ejemplo"
}
```

### Login y obtención de JWT

```http
POST /auth/login
Content-Type: application/json

{
  "email": "usuario@ejemplo.com",
  "password": "123456"
}
```

### Crear un Post (requiere JWT)

```http
POST /posts
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "title": "Mi primer post",
  "content": "Contenido del post",
  "categoryId": 1
}
```

---

## Recursos y Utilidades

-   **Manejo de errores:**  
    `src/common/utils/handle-errors.util.ts`
-   **Generación de slugs:**  
    `src/common/utils/generate-slug.util.ts`
-   **Hash de contraseñas:**  
    `src/common/utils/bcrypt.util.ts`
-   **Enums de roles:**  
    `src/common/enums/user-roles.enum.ts`
-   **Decorators y guards personalizados:**  
    `src/common/decorators/`, `src/common/guards/`

---

## Licencia

Este proyecto se distribuye bajo la licencia UNLICENSED.

---

¿Quieres agregar ejemplos avanzados, colección Postman, OpenAPI/Swagger, o detalles extra? Indícalo y lo incluyo.
