// Importaciones de excepciones de NestJS para manejo de errores
import {
    BadRequestException,
    Injectable,
    NotFoundException,
    ForbiddenException,
} from "@nestjs/common";
// Decorador para inyección de repositorios TypeORM
import { InjectRepository } from "@nestjs/typeorm";
// Importaciones de TypeORM para operaciones de base de datos
import { Repository } from "typeorm";
// Utilidad para validar UUIDs
import { validate as isUUID } from "uuid";
// Importación de DTOs para crear y actualizar posts
import { CreatePostDto, UpdatePostDto } from "./dto/";
// Importación de entidades relacionadas
import { Post } from "./entities/post.entity";
import { User } from "@/users/entities/user.entity";
import { handleErrors } from "@/common/utils";
import { Category } from "@/categories/entities/category.entity";

@Injectable()
export class PostsService {
    constructor(
        @InjectRepository(User)
        private readonly usersRepository: Repository<User>,
        @InjectRepository(Post)
        private readonly postsRepository: Repository<Post>,
        @InjectRepository(Category)
        private readonly categoriesRepository: Repository<Category>
    ) {}

    async create(createPostDto: CreatePostDto) {
        try {
            // Verificar que el autor (usuario) existe
            const author = await this.usersRepository.findOne({
                where: { id: createPostDto.authorId },
            });

            if (!author) {
                throw new NotFoundException(
                    `Author with ID ${createPostDto.authorId} not found`
                );
            }

            // Verificar y obtener las categorías si se proporcionaron
            let categories: Category[] = [];
            if (
                createPostDto.categoryIds &&
                createPostDto.categoryIds.length > 0
            ) {
                categories =
                    await this.categoriesRepository.findByIds(
                        createPostDto.categoryIds
                    );

                if (
                    categories.length !==
                    createPostDto.categoryIds.length
                ) {
                    throw new NotFoundException(
                        "One or more categories not found"
                    );
                }
            }

            // Crear la nueva instancia del post
            const newPost = this.postsRepository.create({
                title: createPostDto.title,
                content: createPostDto.content,
                coverImageUrl: createPostDto.coverImageUrl,
                isDraft: createPostDto.isDraft,
                author: author,
                categories: categories,
            });

            // Guardar el post en la base de datos
            const savedPost = await this.postsRepository.save(
                newPost
            );

            // Retornar el post completo con relaciones cargadas
            return await this.postsRepository.findOne({
                where: { id: savedPost.id },
                relations: ["author", "categories"],
            });
        } catch (error) {
            handleErrors(error);
        }
    }

    async findAll() {
        try {
            const posts = await this.postsRepository.find({
                relations: ["author", "categories"],
                order: { createdAt: "DESC" },
            });

            if (!posts || posts.length === 0) {
                throw new NotFoundException("No posts found");
            }

            return posts;
        } catch (error) {
            handleErrors(error);
        }
    }

    async findOne(id: string) {
        try {
            // Validar que el ID es un UUID válido
            if (!isUUID(id)) {
                throw new BadRequestException(
                    "Invalid post ID format"
                );
            }

            // Buscar post por ID con relaciones
            const post = await this.postsRepository.findOne({
                where: { id },
                relations: ["author", "categories"],
            });

            // Si no se encuentra, lanzar excepción
            if (!post) {
                throw new NotFoundException(
                    `Post with ID ${id} not found`
                );
            }

            return post;
        } catch (error) {
            handleErrors(error);
        }
    }

    async update(id: string, updatePostDto: UpdatePostDto) {
        try {
            // Validar que el ID es un UUID válido
            if (!isUUID(id)) {
                throw new BadRequestException(
                    "Invalid post ID format"
                );
            }

            // Buscar el post existente
            const existingPost = await this.postsRepository.findOne({
                where: { id },
                relations: ["author"],
            });

            if (!existingPost) {
                throw new NotFoundException(
                    `Post with ID ${id} not found`
                );
            }

            // Si se está actualizando el autor, verificar que existe
            if (
                updatePostDto.authorId &&
                updatePostDto.authorId !== existingPost.author.id
            ) {
                const newAuthor = await this.usersRepository.findOne({
                    where: { id: updatePostDto.authorId },
                });

                if (!newAuthor) {
                    throw new NotFoundException(
                        `Author with ID ${updatePostDto.authorId} not found`
                    );
                }
            }

            // Actualizar el post con los nuevos datos
            let updatedPost;
            try {
                const updateData = { ...updatePostDto };

                // Si se cambió el autor, actualizar la relación
                if (
                    updatePostDto.authorId &&
                    updatePostDto.authorId !== existingPost.author.id
                ) {
                    const newAuthor =
                        await this.usersRepository.findOne({
                            where: { id: updatePostDto.authorId },
                        });
                    updateData.authorId = newAuthor?.id;
                }

                // Remover authorId del objeto de actualización ya que usamos la relación
                delete updateData.authorId;

                updatedPost = await this.postsRepository.save({
                    ...existingPost,
                    ...updateData,
                });
            } catch (dbError) {
                throw new BadRequestException("Error updating post");
            }

            if (!updatedPost) {
                throw new BadRequestException("Error updating post");
            }

            return await this.postsRepository.findOne({
                where: { id: updatedPost.id },
                relations: ["author", "categories"],
            });
        } catch (error) {
            handleErrors(error);
        }
    }

    async remove(id: string) {
        try {
            // Validar que el ID es un UUID válido
            if (!isUUID(id)) {
                throw new BadRequestException(
                    "Invalid post ID format"
                );
            }

            // Buscar post por ID
            const post = await this.postsRepository.findOne({
                where: { id },
            });

            // Si no se encuentra, lanzar excepción
            if (!post) {
                throw new NotFoundException(
                    `Post with ID ${id} not found`
                );
            }

            // Eliminar el post (soft delete)
            const result = await this.postsRepository.softDelete(id);

            // Verificar si se eliminó correctamente
            if (result.affected === 0) {
                throw new BadRequestException("Error deleting post");
            }

            return {
                message: `Post with ID ${id} deleted successfully`,
            };
        } catch (error) {
            handleErrors(error);
        }
    }

    /**
     * Buscar posts por autor
     */
    async findByAuthor(authorId: string) {
        try {
            // Validar que el ID es un UUID válido
            if (!isUUID(authorId)) {
                throw new BadRequestException(
                    "Invalid author ID format"
                );
            }

            // Verificar que el autor existe
            const author = await this.usersRepository.findOne({
                where: { id: authorId },
            });

            if (!author) {
                throw new NotFoundException(
                    `Author with ID ${authorId} not found`
                );
            }

            // Buscar posts del autor
            const posts = await this.postsRepository.find({
                where: { author: { id: authorId } },
                relations: ["author", "categories"],
                order: { createdAt: "DESC" },
            });

            return posts;
        } catch (error) {
            handleErrors(error);
        }
    }

    /**
     * Buscar posts publicados (no borradores)
     */
    async findPublished() {
        try {
            const posts = await this.postsRepository.find({
                where: { isDraft: false },
                relations: ["author", "categories"],
                order: { publishedAt: "DESC" },
            });

            return posts;
        } catch (error) {
            handleErrors(error);
        }
    }

    /**
     * Buscar posts en borrador
     */
    async findDrafts() {
        try {
            const posts = await this.postsRepository.find({
                where: { isDraft: true },
                relations: ["author", "categories"],
                order: { createdAt: "DESC" },
            });

            return posts;
        } catch (error) {
            handleErrors(error);
        }
    }
}
