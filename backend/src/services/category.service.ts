import { prisma } from "../../prisma/prisma.js";
import { CreateCategoryInput, UpdateCategoryInput } from "../dtos/input/category.input.js";
import { CategorySummaryOutput } from "../dtos/output/category.output.js";

export class CategoryService {
    async create(data: CreateCategoryInput, userId: string) {
        const existing = await prisma.category.findFirst({
            where: {
                title: data.title,
                userId,
            },
        });

        if (existing) {
            throw new Error("Category with this title already exists");
        }

        return prisma.category.create({
            data: {
                title: data.title,
                description: data.description,
                icon: data.icon,
                color: data.color,
                userId,
            },
        });
    }

    async findAll(userId: string) {
        const categories = await prisma.category.findMany({
            where: { userId },
            include: {
                _count: { select: { transactions: true } },
                transactions: {
                    where: { type: "EXPENSE" },
                    select: { amount: true },
                },
            },
        });

        return categories.map(({ _count, transactions, ...category }) => ({
            ...category,
            transactionCount: _count.transactions,
            totalExpenses: transactions.reduce((sum, t) => sum + Number(t.amount), 0),
        }));
    }

    async update(id: string, data: UpdateCategoryInput, userId: string) {
        const category = await prisma.category.findUnique({ where: { id } });

        if (!category) {
            throw new Error("Category not found");
        }

        if (category.userId !== userId) {
            throw new Error("Unauthorized");
        }

        return prisma.category.update({
            where: { id },
            data,
        });
    }

    async getSummary(userId: string): Promise<CategorySummaryOutput> {
        const [totalCategories, grouped] = await Promise.all([
            prisma.category.count({ where: { userId } }),
            prisma.transaction.groupBy({
                by: ["categoryId"],
                where: { userId },
                _count: { categoryId: true },
                orderBy: { _count: { categoryId: "desc" } },
                take: 1,
            }),
        ]);

        if (grouped.length === 0) {
            return { mostUsedCategory: null, mostUsedCategoryTransactionCount: 0, totalCategories };
        }

        const mostUsedCategory = await prisma.category.findUnique({
            where: { id: grouped[0].categoryId },
        });

        return {
            mostUsedCategory,
            mostUsedCategoryTransactionCount: grouped[0]._count.categoryId,
            totalCategories,
        };
    }

    async remove(id: string, userId: string) {
        const category = await prisma.category.findUnique({ where: { id } });

        if (!category) {
            throw new Error("Category not found");
        }

        if (category.userId !== userId) {
            throw new Error("Unauthorized");
        }

        await prisma.category.delete({ where: { id } });
        return true;
    }
}
