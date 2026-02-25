import { Field, InputType } from "type-graphql";

@InputType()
export class CreateUserInput {
    @Field(() => String)
    name!: string;
    @Field(() => String)
    email!: string;
}

@InputType()
export class UpdateProfileInput {
    @Field(() => String, { nullable: true })
    name?: string;
    @Field(() => String, { nullable: true })
    email?: string;
    @Field(() => String, { nullable: true })
    password?: string;
}