import { Field, Int, ObjectType } from "type-graphql";
import { CategoryModel } from "../../models/category.model.js";

@ObjectType()
export class CategorySummaryOutput {
    @Field(() => CategoryModel, { nullable: true })
    mostUsedCategory?: CategoryModel | null;
    @Field(() => Int)
    mostUsedCategoryTransactionCount!: number;
    @Field(() => Int)
    totalCategories!: number;
}
