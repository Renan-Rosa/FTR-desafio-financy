import { Field, Float, Int, ObjectType } from "type-graphql";
import { TransactionModel } from "../../models/transaction.model.js";

@ObjectType()
export class PaginatedTransactionsOutput {
    @Field(() => [TransactionModel])
    items!: TransactionModel[];
    @Field(() => Int)
    total!: number;
    @Field(() => Int)
    page!: number;
    @Field(() => Int)
    limit!: number;
}

@ObjectType()
export class FinancialSummaryOutput {
    @Field(() => Float)
    balance!: number;
    @Field(() => Float)
    monthlyIncome!: number;
    @Field(() => Float)
    monthlyExpenses!: number;
}
