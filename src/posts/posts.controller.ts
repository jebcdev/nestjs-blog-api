import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    ParseUUIDPipe,
    UseGuards,
    Req,
} from "@nestjs/common";
import { PostsService } from "./posts.service";
import { CreatePostDto, UpdatePostDto } from "./dto/";
import { handleErrors } from "@/common/utils";
import { JwtAuthGuard } from "@/auth/guards/auth.guard";
import type{ Request } from "express";


@Controller("posts")
export class PostsController {
    constructor(private readonly postsService: PostsService) {}

    @UseGuards(JwtAuthGuard)
    @Post()
    async create(@Body() createPostDto: CreatePostDto,@Req()req:Request) {
        try {
            return await this.postsService.create(createPostDto,req);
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

    @UseGuards(JwtAuthGuard)
    @Patch(":id")
    async update(
        @Param("id",ParseUUIDPipe) id: string,
        @Body() updatePostDto: UpdatePostDto,
        @Req() req: Request
    ) {
        try {
            return await this.postsService.update(id, updatePostDto,req);
        } catch (error) {
            handleErrors(error);
        }
    }

    @UseGuards(JwtAuthGuard)
    @Delete(":id")
    async remove(@Param("id",ParseUUIDPipe) id: string) {
        try {
            return await this.postsService.remove(id);
        } catch (error) {
            handleErrors(error);
        }
    }
}
