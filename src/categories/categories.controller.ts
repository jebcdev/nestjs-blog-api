import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
} from "@nestjs/common";
import { CategoriesService } from "./categories.service";
import { CreateCategoryDto, UpdateCategoryDto } from "./dto/";
import { handleErrors } from "@/common/utils";

@Controller("categories")
export class CategoriesController {
    constructor(
        private readonly categoriesService: CategoriesService
    ) {}

    @Post()
    async create(@Body() createCategoryDto: CreateCategoryDto) {
        try {
            return await this.categoriesService.create(
                createCategoryDto
            );
        } catch (error) {
            handleErrors(error);
        }
    }

    @Get()
    async findAll() {
        try {
            return await this.categoriesService.findAll();
        } catch (error) {
            handleErrors(error);
        }
    }

    @Get(":id")
    async findOne(@Param("id") id: string) {
        try {
            return await this.categoriesService.findOne(id);
        } catch (error) {
            handleErrors(error);
        }
    }

    @Patch(":id")
    async update(
        @Param("id") id: string,
        @Body() updateCategoryDto: UpdateCategoryDto
    ) {
        try {
            return await this.categoriesService.update(
                id,
                updateCategoryDto
            );
        } catch (error) {
            handleErrors(error);
        }
    }

    @Delete(":id")
    async remove(@Param("id") id: string) {
        try {
            return await this.categoriesService.remove(id);
        } catch (error) {
            handleErrors(error);
        }
    }
}
