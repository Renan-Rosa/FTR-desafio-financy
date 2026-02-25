import { User } from "@prisma/client";
import { prisma } from "../../prisma/prisma.js";
import { LoginInput, RegisterInput } from "../dtos/input/auth.input.js";
import { comparePassword, hashPassword } from "../utils/hash.js";
import { signJwt } from "../utils/jwt.js";

export class AuthService {
    async login(data: LoginInput) {
        const user = await prisma.user.findUnique({
            where: {
                email: data.email
            }
        })
        if (!user) {
            throw new Error("User not found")
        }

        if (!user.password) {
            throw new Error("Missing password")
        }
        const compare = await comparePassword(data.password, user.password);

        if (!compare) {
            throw new Error("Invalid password")
        }

        return this.generateToken(user);
    }
    async register(data: RegisterInput) {
        const existingUser = await prisma.user.findUnique({
            where: {
                email: data.email
            }
        })
        if (existingUser) {
            throw new Error("User already exists")
        }

        const hash = await hashPassword(data.password);
        const user = await prisma.user.create({
            data: {
                name: data.name,
                email: data.email,
                password: hash
            }
        })

        return this.generateToken(user);
    }

    generateToken(user: User) {
        const token = signJwt({ id: user.id, email: user.email }, "15m");
        const refreshToken = signJwt({ id: user.id, email: user.email }, "1d");
        return { token, refreshToken, user };
    }
}