import "reflect-metadata";
import { ApolloServer } from "@apollo/server";
import express from "express";
import cors from "cors";
import { buildSchema } from "type-graphql";
import { expressMiddleware } from "@as-integrations/express5";
import { AuthResolver } from "./resolvers/auth.resolver.js";
import { UserResolver } from "./resolvers/user.resolver.js";
import { TransactionResolver } from "./resolvers/transaction.resolver.js";
import { CategoryResolver } from "./resolvers/category.resolver.js";
import { buildContext } from "./graphql/context/index.js";

export async function createApp() {
  const app = express()

  app.use(cors({
    origin: "http://localhost:5173",
    credentials: true,
  }))

  const schema = await buildSchema({
    resolvers: [AuthResolver, UserResolver, TransactionResolver, CategoryResolver],
    validate: false,
    emitSchemaFile: "./schema.graphql",
  })

  const server = new ApolloServer({
    schema,
  })

  await server.start()

  app.use("/", express.json(), expressMiddleware(server, { context: buildContext}))

  return { app, server }
}

async function bootstrap() {
  const { app } = await createApp()

  app.listen(4000, () => {
    console.log("Server is running on http://localhost:4000");
  })
}

if (process.env.NODE_ENV !== "test") {
  bootstrap();
}