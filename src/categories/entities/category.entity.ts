import {
    CreateDateColumn,
    UpdateDateColumn,
    DeleteDateColumn,
    Column,
    PrimaryGeneratedColumn,
    Index,
    BeforeInsert,
    BeforeUpdate,
    Entity,
    ManyToMany,
} from "typeorm";
import { generateSlug } from "@/common/utils";
import { Post } from "@/posts/entities/post.entity";

@Entity("categories")
export class Category {
    /**
     * Identificador único de la categoría
     */
    @PrimaryGeneratedColumn("uuid")
    id: string;

    /**
     * Nombre de la categoría
     */
    @Index({ unique: true })
    @Column({
        type: "varchar",
        length: 255,
        nullable: false,
        unique: true,
    })
    name: string;

    /**
     * Slug de la categoría para URLs amigables
     */

    @Index({ unique: true })
    @Column({
        type: "varchar",
        length: 255,
        nullable: false,
        unique: true,
    })
    slug: string;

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

    @BeforeInsert()
    generateInsertSlug() {
        if (!this.name) return;

        this.slug = generateSlug(this.name);
    }

    @BeforeUpdate()
    generateUpdateSlug() {
        if (!this.name) return;

        this.slug = generateSlug(this.name);
    }

    /**
     * Relación muchos a muchos con la entidad Post
     * Una categoría puede estar en múltiples posts y un post puede tener múltiples categorías
     */
    @ManyToMany(() => Post, (post) => post.categories)
    posts: Post[];
}
