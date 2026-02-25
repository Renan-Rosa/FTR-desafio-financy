import { Arg, Ctx, Mutation, Query, Resolver, UseMiddleware } from "type-graphql";
import { CategoryModel } from "../models/category.model.js";
import { CategoryService } from "../services/category.service.js";
import { IsAuth } from "../middlewares/auth.middleware.js";
import { CreateCategoryInput, UpdateCategoryInput } from "../dtos/input/category.input.js";
import { CategorySummaryOutput } from "../dtos/output/category.output.js";
import { GraphqlContext } from "../graphql/context/index.js";

@Resolver(() => CategoryModel)
@UseMiddleware(IsAuth)
export class CategoryResolver {
    private categoryService = new CategoryService();

    @Mutation(() => CategoryModel)
    async createCategory(
        @Arg("data", () => CreateCategoryInput) data: CreateCategoryInput,
        @Ctx() ctx: GraphqlContext,
    ): Promise<CategoryModel> {
        return this.categoryService.create(data, ctx.user!);
    }

    @Mutation(() => CategoryModel)
    async updateCategory(
        @Arg("id", () => String) id: string,
        @Arg("data", () => UpdateCategoryInput) data: UpdateCategoryInput,
        @Ctx() ctx: GraphqlContext,
    ): Promise<CategoryModel> {
        return this.categoryService.update(id, data, ctx.user!);
    }

    @Mutation(() => Boolean)
    async deleteCategory(
        @Arg("id", () => String) id: string,
        @Ctx() ctx: GraphqlContext,
    ): Promise<boolean> {
        return this.categoryService.remove(id, ctx.user!);
    }

    @Query(() => [CategoryModel])
    async categories(@Ctx() ctx: GraphqlContext): Promise<CategoryModel[]> {
        return this.categoryService.findAll(ctx.user!);
    }

    @Query(() => CategorySummaryOutput)
    async categorySummary(@Ctx() ctx: GraphqlContext): Promise<CategorySummaryOutput> {
        return this.categoryService.getSummary(ctx.user!);
    }
}
