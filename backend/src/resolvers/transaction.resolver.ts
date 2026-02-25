import { Arg, Ctx, Int, Mutation, Query, Resolver, UseMiddleware } from "type-graphql";
import { TransactionModel } from "../models/transaction.model.js";
import { TransactionService } from "../services/transaction.service.js";
import { IsAuth } from "../middlewares/auth.middleware.js";
import { CreateTransactionInput, TransactionFiltersInput, UpdateTransactionInput } from "../dtos/input/transaction.input.js";
import { FinancialSummaryOutput, PaginatedTransactionsOutput } from "../dtos/output/transaction.output.js";
import { GraphqlContext } from "../graphql/context/index.js";

@Resolver(() => TransactionModel)
@UseMiddleware(IsAuth)
export class TransactionResolver {
    private transactionService = new TransactionService();

    @Mutation(() => TransactionModel)
    async createTransaction(
        @Arg("data", () => CreateTransactionInput) data: CreateTransactionInput,
        @Ctx() ctx: GraphqlContext,
    ): Promise<TransactionModel> {
        return this.transactionService.create(data, ctx.user!);
    }

    @Mutation(() => TransactionModel)
    async updateTransaction(
        @Arg("id", () => String) id: string,
        @Arg("data", () => UpdateTransactionInput) data: UpdateTransactionInput,
        @Ctx() ctx: GraphqlContext,
    ): Promise<TransactionModel> {
        return this.transactionService.update(id, data, ctx.user!);
    }

    @Mutation(() => Boolean)
    async deleteTransaction(
        @Arg("id", () => String) id: string,
        @Ctx() ctx: GraphqlContext,
    ): Promise<boolean> {
        return this.transactionService.remove(id, ctx.user!);
    }

    @Query(() => PaginatedTransactionsOutput)
    async transactions(
        @Arg("filters", () => TransactionFiltersInput, { nullable: true }) filters: TransactionFiltersInput | null,
        @Ctx() ctx: GraphqlContext,
    ): Promise<PaginatedTransactionsOutput> {
        return this.transactionService.findMany(filters ?? {}, ctx.user!);
    }

    @Query(() => FinancialSummaryOutput)
    async financialSummary(
        @Arg("month", () => Int) month: number,
        @Arg("year", () => Int) year: number,
        @Ctx() ctx: GraphqlContext,
    ): Promise<FinancialSummaryOutput> {
        return this.transactionService.getSummary(month, year, ctx.user!);
    }
}
