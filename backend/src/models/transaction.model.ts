import { Field, Float, GraphQLISODateTime, ID, ObjectType, registerEnumType } from "type-graphql";
import { CategoryModel } from "./category.model.js";

export enum TransactionType {
    ENTRY = "ENTRY",
    EXPENSE = "EXPENSE",
}

registerEnumType(TransactionType, {
    name: "TransactionType",
    description: "Type of transaction",
});

@ObjectType()
export class TransactionModel {
    @Field(() => ID)
    id!: string;
    @Field(() => String)
    description!: string;
    @Field(() => Float)
    amount!: number;
    @Field(() => GraphQLISODateTime)
    date!: Date;
    @Field(() => TransactionType)
    type!: TransactionType;
    @Field(() => String)
    userId!: string;
    @Field(() => String)
    categoryId!: string;
    @Field(() => CategoryModel, { nullable: true })
    category?: CategoryModel;
    @Field(() => GraphQLISODateTime)
    createdAt!: Date;
    @Field(() => GraphQLISODateTime)
    updatedAt!: Date;
}
