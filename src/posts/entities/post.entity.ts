import { User } from "@/users/entities/user.entity";
import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    DeleteDateColumn,
    ManyToOne,
    JoinColumn,
    ManyToMany,
    JoinTable,
} from "typeorm";

import { Category } from "@/categories/entities/category.entity";
/**
 * @class Post
 * @description
 * Entidad que representa los posts del blog.
 *
 * Campos:
 * - id: UUID único generado automáticamente.
 * - title: Título del post (requerido).
 * - content: Contenido del post (requerido).
 * - createdAt: Fecha de creación (automática).
 * - updatedAt: Fecha de última actualización (automática).
 */
@Entity("posts")
export class Post {
    /**
     * Identificador único del post
     */
    @PrimaryGeneratedColumn("uuid")
    id: string;

    /**
     * Título del post
     */
    @Column({
        type: "varchar",
        length: 255,
        nullable: false,
    })
    title: string;

    /**
     * Contenido del post
     */
    @Column({
        type: "text",
        nullable: false,
    })
    content: string;

    /**
     * URL de la imagen de portada del post
     */
    @Column({
        type: "varchar",
        length: 500,
        nullable: true,
        default: null,
        name: "cover_image_url",
    })
    coverImageUrl: string;

    /**
     * Indica si el post es un borrador
     */
    @Column({
        type: "boolean",
        nullable: false,
        default: true,
        name: "is_draft",
    })
    isDraft: boolean;

    /**
     * Fecha de publicación del post
     */
    @Column({
        type: "timestamp",
        nullable: true,
        default: () => "CURRENT_TIMESTAMP",
        name: "published_at",
    })
    publishedAt: Date;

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
    @DeleteDateColumn({ name: "deleted_at" })
    deletedAt: Date;

    /**
     * Relación muchos a uno con la entidad User
     * Un post es creado por un único usuario (autor)
     */
    @ManyToOne(() => User, (user) => user.posts, { nullable: false })
    @JoinColumn({ name: "author_id" })
    author: User;

    /**
     * Relación muchos a muchos con la entidad Category
     * Un post puede tener múltiples categorías y una categoría puede tener múltiples posts
     */
    @ManyToMany(() => Category, (category) => category.posts, {
        cascade: true,
        eager: false,
    })
    @JoinTable({
        name: "posts_categories", // Nombre de la tabla intermedia
        joinColumn: {
            name: "post_id",
            referencedColumnName: "id",
        },
        inverseJoinColumn: {
            name: "category_id",
            referencedColumnName: "id",
        },
    })
    categories: Category[];
}
