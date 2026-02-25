import { type Express } from "express";
import { type Server } from "node:http";
import { execSync } from "node:child_process";
import { createApp } from "../index.js";
import { prisma } from "../../prisma/prisma.js";

let appInstance: Express;
let serverInstance: Server;

export async function setupTestApp() {
  execSync("npx prisma db push --skip-generate", { stdio: "ignore" });

  const { app } = await createApp();
  appInstance = app;

  return new Promise<{ app: Express; baseUrl: string }>((resolve) => {
    serverInstance = appInstance.listen(0, () => {
      const address = serverInstance.address();
      const port = typeof address === "object" && address ? address.port : 0;
      resolve({ app: appInstance, baseUrl: `http://localhost:${port}` });
    });
  });
}

export async function teardownTestApp() {
  if (serverInstance) {
    await new Promise<void>((resolve) => serverInstance.close(() => resolve()));
  }
}

export async function graphqlRequest<T = any>(
  baseUrl: string,
  query: string,
  variables?: Record<string, unknown>,
  token?: string,
): Promise<{ data: T; errors?: Array<{ message: string }> }> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${baseUrl}/`, {
    method: "POST",
    headers,
    body: JSON.stringify({ query, variables }),
  });

  return response.json() as Promise<{ data: T; errors?: Array<{ message: string }> }>;
}

export async function registerAndLogin(baseUrl: string) {
  const email = `test-${Date.now()}@test.com`;
  const result = await graphqlRequest(baseUrl, `
    mutation {
      register(data: { name: "Test User", email: "${email}", password: "password123" }) {
        token
        user { id name email }
      }
    }
  `);

  return {
    token: result.data.register.token as string,
    user: result.data.register.user as { id: string; name: string; email: string },
  };
}

export async function cleanDatabase() {
  await prisma.transaction.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();
}
