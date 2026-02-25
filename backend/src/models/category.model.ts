import { Field, Float, GraphQLISODateTime, ID, Int, ObjectType } from "type-graphql";

@ObjectType()
export class CategoryModel {
    @Field(() => ID)
    id!: string;
    @Field(() => String)
    title!: string;
    @Field(() => String, { nullable: true })
    description?: string | null;
    @Field(() => String)
    icon!: string;
    @Field(() => String)
    color!: string;
    @Field(() => String)
    userId!: string;
    @Field(() => Int, { nullable: true })
    transactionCount?: number | null;
    @Field(() => Float, { nullable: true })
    totalExpenses?: number | null;
    @Field(() => GraphQLISODateTime)
    createdAt!: Date;
    @Field(() => GraphQLISODateTime)
    updatedAt!: Date;
}
