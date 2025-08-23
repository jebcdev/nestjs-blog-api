import { UserRole } from "@/common/enums/user-roles.enum";
import { Post } from "@/posts/entities/post.entity";
import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    Index,
    DeleteDateColumn,
    OneToMany,
} from "typeorm";

/**
 * @class User
 * @description
 * Entidad que representa a los usuarios del sistema de blog.
 *
 * Esta clase define la estructura de la tabla 'users' en la base de datos PostgreSQL,
 * incluyendo los campos principales, sus restricciones y métodos útiles para la lógica de negocio.
 *
 * Campos:
 * - id: UUID único generado automáticamente.
 * - name: Nombre del usuario (requerido).
 * - lastname: Apellido del usuario (requerido).
 * - email: Email único para autenticación (requerido).
 * - avatar: URL opcional del avatar, con valor por defecto generado por DiceBear si no se especifica.
 * - password: Contraseña hasheada (requerida).
 * - role: Enum que define el rol del usuario en el sistema (por defecto 'reader').
 *   El enum se consume desde CommonService para mantener la arquitectura centralizada y reutilizable.
 * - createdAt: Fecha de creación (automática).
 * - updatedAt: Fecha de última actualización (automática).
 * - deletedAt: Fecha de borrado lógico; si es null el usuario está activo, si tiene valor está eliminado.
 *
 * Métodos:
 * - getFullName(): Retorna el nombre completo del usuario.
 * - getAvatar(): Retorna la URL del avatar (personalizado o generado).
 * - hasRole(): Verifica si el usuario tiene el rol requerido o superior (deprecated, usar CommonService).
 *
 * Notas:
 * - El enum UserRole se importa desde el módulo común para mantener la consistencia en toda la aplicación.
 * - El avatar por defecto utiliza DiceBear, un servicio CDN gratuito para avatares SVG.
 * - El campo deletedAt permite implementar borrado lógico (soft delete) en la base de datos.
 */
@Entity("users")
export class User {
    /**
     * Identificador único del usuario
     * Utiliza UUID como tipo de dato para mayor seguridad
     */
    @PrimaryGeneratedColumn("uuid")
    id: string;

    /**
     * Nombre del usuario
     * Campo requerido con longitud máxima de 100 caracteres
     */
    @Column({
        type: "varchar",
        length: 100,
        nullable: false,
    })
    name: string;

    /**
     * Apellido del usuario
     * Campo requerido con longitud máxima de 100 caracteres
     */
    @Column({
        type: "varchar",
        length: 100,
        nullable: false,
        name: "last_name",
    })
    lastname: string;

    /**
     * Email del usuario
     * Campo único y requerido para autenticación
     */
    @Index({ unique: true })
    @Column({
        type: "varchar",
        length: 255,
        unique: true,
        nullable: false,
    })
    email: string;

    /**
     * URL del avatar del usuario
     * Campo opcional con avatar por defecto de DiceBear (servicio CDN gratuito)
     * Si no se proporciona, se asigna un avatar aleatorio basado en el email
     */
    @Column({
        type: "text",
        nullable: true,
        default: null,
        name: "avatar_url",
    })
    avatarUrl?: string;

    /**
     * Contraseña hasheada del usuario
     * Se almacena encriptada por seguridad
     */
    @Column({
        type: "varchar",
        length: 255,
        nullable: false,
        select: false, // No exponer en consultas por defecto
    })
    password: string;

    /**
     * Rol del usuario en el sistema
     * Determina los permisos y accesos disponibles
     */
    @Column({
        type: "enum",
        enum: UserRole,
        default: UserRole.READER,
    })
    role: string;

    /**
     * Fecha de creación del usuario
     * Se asigna automáticamente al crear el registro
     */
    @CreateDateColumn({
        type: "timestamp",
        default: () => "CURRENT_TIMESTAMP",
        name: "created_at",
    })
    createdAt: Date;

    /**
     * Fecha de última actualización del usuario
     * Se actualiza automáticamente en cada modificación
     */
    @UpdateDateColumn({
        type: "timestamp",
        default: () => "CURRENT_TIMESTAMP",
        onUpdate: "CURRENT_TIMESTAMP",
        name: "updated_at",
    })
    updatedAt: Date;

    /**
     * Fecha de borrado lógico del usuario
     * Si el usuario es eliminado, se asigna la fecha; si es null, el usuario está activo
     */
    @DeleteDateColumn({
        name: "deleted_at",
    })
    deletedAt: Date;

    /**
     * Relación uno a muchos con la entidad Post
     * Un usuario puede tener múltiples posts
     */
    @OneToMany(() => Post, (post) => post.author)
    posts: Post[];

    /**
     * Método para obtener el nombre completo del usuario
     * @returns string Nombre y apellido concatenados
     */
    getFullName(): string {
        return `${this.name} ${this.lastname}`;
    }

    /**
     * Método para obtener el avatar del usuario
     * Si no tiene avatar personalizado, genera uno aleatorio usando DiceBear
     * @returns string URL del avatar
     */
    getAvatar(): string {
        if (this.avatarUrl) {
            return this.avatarUrl;
        }

        // Genera un avatar aleatorio usando DiceBear Avatars (servicio CDN gratuito)
        // Utiliza el email como seed para que sea consistente
        const seed = encodeURIComponent(this.email);
        return `https://api.dicebear.com/7.x/initials/svg?seed=${seed}&backgroundColor=random`;
    }

    /**
     * Comprueba si el usuario es READER
     */
    isReader(): boolean {
        return this.role === UserRole.READER;
    }

    /**
     * Comprueba si el usuario es AUTHOR
     */
    isAuthor(): boolean {
        return this.role === UserRole.AUTHOR;
    }

    /**
     * Comprueba si el usuario es EDITOR
     */
    isEditor(): boolean {
        return this.role === UserRole.EDITOR;
    }

    /**
     * Comprueba si el usuario es MODERATOR
     */
    isModerator(): boolean {
        return this.role === UserRole.MODERATOR;
    }

    /**
     * Comprueba si el usuario es ADMIN
     */
    isAdmin(): boolean {
        return this.role === UserRole.ADMIN;
    }

    /**
     * Comprueba si el usuario es SUPER_ADMIN
     */
    isSuperAdmin(): boolean {
        return this.role === UserRole.SUPER_ADMIN;
    }
}
