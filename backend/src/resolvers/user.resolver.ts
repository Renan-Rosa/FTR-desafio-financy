import { Arg, Ctx, Mutation, Query, Resolver, UseMiddleware } from "type-graphql";
import { UserModel } from "../models/user.model.js";
import { UserService } from "../services/user.service.js";
import { IsAuth } from "../middlewares/auth.middleware.js";
import { CreateUserInput, UpdateProfileInput } from "../dtos/input/user.input.js";
import { GraphqlContext } from "../graphql/context/index.js";

@Resolver(() => UserModel)
@UseMiddleware(IsAuth)
export class UserResolver {
    private userService: UserService = new UserService();

    @Mutation(() => UserModel)
    async createUser(@Arg("data", () => CreateUserInput) data: CreateUserInput): Promise<UserModel> {
        return this.userService.create(data);
    }

    @Mutation(() => UserModel)
    async updateProfile(
        @Arg("data", () => UpdateProfileInput) data: UpdateProfileInput,
        @Ctx() ctx: GraphqlContext,
    ): Promise<UserModel> {
        return this.userService.updateProfile(ctx.user!, data);
    }

    @Query(() => UserModel)
    async me(@Arg("id", () => String) id: string): Promise<UserModel> {
        return this.userService.me(id);
    }
}
