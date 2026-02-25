import { prisma } from "../../prisma/prisma.js";
import { CreateUserInput, UpdateProfileInput } from "../dtos/input/user.input.js";
import { hashPassword } from "../utils/hash.js";

export class UserService {
    async create(data: CreateUserInput) {
        const user = await prisma.user.findUnique({
            where: {
                email: data.email
            }
        })
        if (!user) {
            throw new Error("User already exists");
        }

        return prisma.user.create({
            data: {
                name: data.name,
                email: data.email
            }
        })   
    }

    async updateProfile(id: string, data: UpdateProfileInput) {
        if (data.email) {
            const existing = await prisma.user.findFirst({
                where: { email: data.email, NOT: { id } },
            });
            if (existing) {
                throw new Error("User already exists");
            }
        }

        const updateData: Record<string, unknown> = {};
        if (data.name) updateData.name = data.name;
        if (data.email) updateData.email = data.email;
        if (data.password) updateData.password = await hashPassword(data.password);

        return prisma.user.update({ where: { id }, data: updateData });
    }

    async me(id: string) {
        const user = await prisma.user.findUnique({
            where: {
                id
            }
        })
        if (!user) {
            throw new Error("User not found");
        }
        return user;
    }
}