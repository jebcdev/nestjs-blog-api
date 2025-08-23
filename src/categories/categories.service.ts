// Importaciones de excepciones de NestJS para manejo de errores
import {
    BadRequestException,
    Injectable,
    NotFoundException,
} from "@nestjs/common";
// Decorador para inyección de repositorios TypeORM
import { InjectRepository } from "@nestjs/typeorm";
// Importaciones de TypeORM para operaciones de base de datos
import { Repository } from "typeorm";
// Utilidad para validar UUIDs
import { validate as isUUID } from "uuid";
// Importación de DTOs para crear y actualizar categorías
import { CreateCategoryDto, UpdateCategoryDto } from "./dto/";
// Importación de entidades relacionadas
import { Category } from "./entities/category.entity";
import { handleErrors } from "@/common/utils";

@Injectable()
export class CategoriesService {
    constructor(
        @InjectRepository(Category)
        private readonly categoryRepository: Repository<Category>
    ) {}

    async create(createCategoryDto: CreateCategoryDto) {
        try {
            // Verificar que no existe otra categoría con el mismo nombre
            const existingCategory =
                await this.categoryRepository.findOne({
                    where: { name: createCategoryDto.name },
                });
            if (existingCategory) {
                throw new BadRequestException(
                    `Category with name "${createCategoryDto.name}" already exists`
                );
            }

            // Crear la nueva instancia de la categoría
            const newCategory =
                this.categoryRepository.create(createCategoryDto);

            // Verificar que la categoría se creó correctamente
            if (!newCategory) {
                throw new BadRequestException(
                    "Error creating category"
                );
            }

            // Guardar la categoría en la base de datos
            const savedCategory = await this.categoryRepository.save(
                newCategory
            );

            // Verificar que se guardó correctamente
            if (!savedCategory) {
                throw new BadRequestException(
                    "Error saving category"
                );
            }

            // Retornar la categoría completa con posts
            return await this.categoryRepository.findOne({
                where: { id: savedCategory.id },
                relations: ["posts"],
            });
        } catch (error) {
            handleErrors(error);
        }
    }

    async findAll() {
        try {
            const categories = await this.categoryRepository.find({
                order: { createdAt: "DESC" },
                relations: ["posts"],
            });

            if (!categories || categories.length === 0) {
                throw new NotFoundException("No categories found");
            }

            return categories;
        } catch (error) {
            handleErrors(error);
        }
    }

    async findOne(id: string) {
        try {
            // Validar que el ID es un UUID válido
            if (!isUUID(id)) {
                throw new BadRequestException(
                    "Invalid category ID format"
                );
            }

            // Buscar categoría por ID
            const category = await this.categoryRepository.findOne({
                where: { id },
                relations: ["posts"],
            });

            // Si no se encuentra, lanzar excepción
            if (!category) {
                throw new NotFoundException(
                    `Category with ID ${id} not found`
                );
            }

            return category;
        } catch (error) {
            handleErrors(error);
        }
    }

    async update(id: string, updateCategoryDto: UpdateCategoryDto) {
        try {
            // Validar que el ID es un UUID válido
            if (!isUUID(id)) {
                throw new BadRequestException(
                    "Invalid category ID format"
                );
            }

            // Buscar la categoría existente
            const existingCategory =
                await this.categoryRepository.findOne({
                    where: { id },
                });

            if (!existingCategory) {
                throw new NotFoundException(
                    `Category with ID ${id} not found`
                );
            }

            // Validar nombre duplicado si se está actualizando el nombre
            if (
                updateCategoryDto.name &&
                updateCategoryDto.name !== existingCategory.name
            ) {
                const categoryWithSameName =
                    await this.categoryRepository.findOne({
                        where: { name: updateCategoryDto.name },
                    });
                if (
                    categoryWithSameName &&
                    categoryWithSameName.id !== id
                ) {
                    throw new BadRequestException(
                        `Category name "${updateCategoryDto.name}" is already in use by another category`
                    );
                }
            }

            // Actualizar la categoría con los nuevos datos
            let updatedCategory;
            try {
                updatedCategory = await this.categoryRepository.save({
                    ...existingCategory,
                    ...updateCategoryDto,
                });
            } catch (dbError) {
                // Captura errores de base de datos, como violación de unicidad
                if (dbError.code === "23505") {
                    throw new BadRequestException(
                        "Category name must be unique"
                    );
                }
                throw dbError;
            }

            if (!updatedCategory) {
                throw new BadRequestException(
                    "Error updating category"
                );
            }

            return await this.categoryRepository.findOne({
                where: { id: updatedCategory.id },
                relations: ["posts"],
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
                    "Invalid category ID format"
                );
            }

            // Buscar categoría por ID
            const category = await this.categoryRepository.findOne({
                where: { id },
            });

            // Si no se encuentra, lanzar excepción
            if (!category) {
                throw new NotFoundException(
                    `Category with ID ${id} not found`
                );
            }

            // Eliminar la categoría (soft delete)
            const result = await this.categoryRepository.softDelete(
                id
            );

            // Verificar si se eliminó correctamente
            if (result.affected === 0) {
                throw new BadRequestException(
                    "Error deleting category"
                );
            }

            return {
                message: `Category with ID ${id} deleted successfully`,
            };
        } catch (error) {
            handleErrors(error);
        }
    }

    /**
     * Buscar categoría por nombre
     */
    async findByName(name: string) {
        try {
            // Validar que el nombre no esté vacío
            if (
                !name ||
                typeof name !== "string" ||
                name.trim().length === 0
            ) {
                throw new BadRequestException(
                    "Invalid category name"
                );
            }

            // Buscar categoría por nombre
            const category = await this.categoryRepository.findOne({
                where: { name: name.trim() },
                relations: ["posts"],
            });

            // Si no se encuentra, lanzar excepción
            if (!category) {
                throw new NotFoundException(
                    `Category with name "${name}" not found`
                );
            }

            return category;
        } catch (error) {
            handleErrors(error);
        }
    }

    /**
     * Buscar categoría por slug
     */
    async findBySlug(slug: string) {
        try {
            // Validar que el slug no esté vacío
            if (
                !slug ||
                typeof slug !== "string" ||
                slug.trim().length === 0
            ) {
                throw new BadRequestException(
                    "Invalid category slug"
                );
            }

            // Buscar categoría por slug
            const category = await this.categoryRepository.findOne({
                where: { slug: slug.trim() },
                relations: ["posts"],
            });

            // Si no se encuentra, lanzar excepción
            if (!category) {
                throw new NotFoundException(
                    `Category with slug "${slug}" not found`
                );
            }

            return category;
        } catch (error) {
            handleErrors(error);
        }
    }
}
