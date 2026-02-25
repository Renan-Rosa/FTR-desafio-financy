import { prisma } from "../../prisma/prisma.js";
import { CreateTransactionInput, TransactionFiltersInput, UpdateTransactionInput } from "../dtos/input/transaction.input.js";
import { TransactionType } from "../models/transaction.model.js";

export class TransactionService {
    async create(data: CreateTransactionInput, userId: string) {
        return prisma.transaction.create({
            data: {
                description: data.description,
                amount: data.amount,
                date: data.date,
                type: data.type,
                categoryId: data.categoryId,
                userId,
            },
        });
    }

    async findMany(filters: TransactionFiltersInput, userId: string) {
        const { search, type, categoryId, month, year, page = 1, limit = 10 } = filters;

        const where: Record<string, unknown> = { userId };

        if (search) {
            where.description = { contains: search };
        }
        if (type) {
            where.type = type;
        }
        if (categoryId) {
            where.categoryId = categoryId;
        }
        if (month != null && year != null) {
            const startDate = new Date(year, month - 1, 1);
            const endDate = new Date(year, month, 1);
            where.date = { gte: startDate, lt: endDate };
        }

        const skip = (page - 1) * limit;

        const [items, total] = await Promise.all([
            prisma.transaction.findMany({
                where,
                include: { category: true },
                orderBy: { date: "desc" },
                skip,
                take: limit,
            }),
            prisma.transaction.count({ where }),
        ]);

        return { items, total, page, limit };
    }

    async getSummary(month: number, year: number, userId: string) {
        const startDate = new Date(year, month - 1, 1);
        const endDate = new Date(year, month, 1);

        const [allEntries, allExpenses, monthlyEntries, monthlyExpenses] = await Promise.all([
            prisma.transaction.aggregate({
                where: { userId, type: TransactionType.ENTRY },
                _sum: { amount: true },
            }),
            prisma.transaction.aggregate({
                where: { userId, type: TransactionType.EXPENSE },
                _sum: { amount: true },
            }),
            prisma.transaction.aggregate({
                where: { userId, type: TransactionType.ENTRY, date: { gte: startDate, lt: endDate } },
                _sum: { amount: true },
            }),
            prisma.transaction.aggregate({
                where: { userId, type: TransactionType.EXPENSE, date: { gte: startDate, lt: endDate } },
                _sum: { amount: true },
            }),
        ]);

        return {
            balance: Number(allEntries._sum.amount ?? 0) - Number(allExpenses._sum.amount ?? 0),
            monthlyIncome: Number(monthlyEntries._sum.amount ?? 0),
            monthlyExpenses: Number(monthlyExpenses._sum.amount ?? 0),
        };
    }

    async update(id: string, data: UpdateTransactionInput, userId: string) {
        const transaction = await prisma.transaction.findUnique({ where: { id } });

        if (!transaction) {
            throw new Error("Transaction not found");
        }

        if (transaction.userId !== userId) {
            throw new Error("Unauthorized");
        }

        return prisma.transaction.update({
            where: { id },
            data,
        });
    }

    async remove(id: string, userId: string) {
        const transaction = await prisma.transaction.findUnique({ where: { id } });

        if (!transaction) {
            throw new Error("Transaction not found");
        }

        if (transaction.userId !== userId) {
            throw new Error("Unauthorized");
        }

        await prisma.transaction.delete({ where: { id } });
        return true;
    }
}
