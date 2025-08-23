import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    ParseUUIDPipe,
} from "@nestjs/common";
import { PostsService } from "./posts.service";
import { CreatePostDto, UpdatePostDto } from "./dto/";
import { handleErrors } from "@/common/utils";

@Controller("posts")
export class PostsController {
    constructor(private readonly postsService: PostsService) {}

    @Post()
    async create(@Body() createPostDto: CreatePostDto) {
        try {
            return await this.postsService.create(createPostDto);
        } catch (error) {
            handleErrors(error);
        }
    }

    @Get()
    async findAll() {
        try {
            return await this.postsService.findAll();
        } catch (error) {
            handleErrors(error);
        }
    }

    @Get(":id")
    async findOne(@Param("id",ParseUUIDPipe) id: string) {
        try {
            return await this.postsService.findOne(id);
        } catch (error) {
            handleErrors(error);
        }
    }

    @Patch(":id")
    async update(
        @Param("id",ParseUUIDPipe) id: string,
        @Body() updatePostDto: UpdatePostDto
    ) {
        try {
            return await this.postsService.update(id, updatePostDto);
        } catch (error) {
            handleErrors(error);
        }
    }

    @Delete(":id")
    async remove(@Param("id",ParseUUIDPipe) id: string) {
        try {
            return await this.postsService.remove(id);
        } catch (error) {
            handleErrors(error);
        }
    }
}
