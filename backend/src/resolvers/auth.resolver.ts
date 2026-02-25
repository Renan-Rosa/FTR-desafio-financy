import { Arg, Mutation, Resolver, UseMiddleware } from "type-graphql";
import { LoginInput, RegisterInput } from "../dtos/input/auth.input.js";
import { LoginOutput, RegisterOutput } from "../dtos/output/auth.output.js";
import { AuthService } from "../services/auth.service.js";
import { IsAuth } from "../middlewares/auth.middleware.js";

@Resolver()
export class AuthResolver {
    private authService = new AuthService()

    @Mutation(() => LoginOutput)
    async login(@Arg("data", () => LoginInput) data: LoginInput): Promise<LoginOutput> {
        return this.authService.login(data);
    }

    @Mutation(() => RegisterOutput)
    async register(@Arg("data", () => RegisterInput) data: RegisterInput): Promise<RegisterOutput> {
        return this.authService.register(data);
    }

    @Mutation(() => Boolean)
    @UseMiddleware(IsAuth)
    async logout(): Promise<boolean> {
        return true;
    }
}