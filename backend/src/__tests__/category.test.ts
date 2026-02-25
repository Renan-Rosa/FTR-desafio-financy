import { describe, it, expect, beforeAll, beforeEach, afterAll } from "vitest";
import { setupTestApp, teardownTestApp, graphqlRequest, registerAndLogin, cleanDatabase } from "./helpers.js";

let baseUrl: string;

beforeAll(async () => {
  const result = await setupTestApp();
  baseUrl = result.baseUrl;
});

afterAll(async () => {
  await teardownTestApp();
});

beforeEach(async () => {
  await cleanDatabase();
});

describe("Categorias", () => {
  it("deve criar uma categoria com sucesso", async () => {
    const { token } = await registerAndLogin(baseUrl);

    const result = await graphqlRequest(
      baseUrl,
      `mutation ($data: CreateCategoryInput!) {
        createCategory(data: $data) { id title description icon color }
      }`,
      { data: { title: "Food", description: "Food expenses", icon: "🍔", color: "#FF0000" } },
      token,
    );

    expect(result.errors).toBeUndefined();
    expect(result.data.createCategory.title).toBe("Food");
    expect(result.data.createCategory.color).toBe("#FF0000");
  });

  it("deve listar as categorias com contagem de transacoes e total de despesas", async () => {
    const { token } = await registerAndLogin(baseUrl);

    const cat1 = await graphqlRequest(
      baseUrl,
      `mutation ($data: CreateCategoryInput!) { createCategory(data: $data) { id } }`,
      { data: { title: "Food", icon: "🍔", color: "#FF0000" } },
      token,
    );
    const cat1Id = cat1.data.createCategory.id as string;

    await graphqlRequest(
      baseUrl,
      `mutation ($data: CreateCategoryInput!) { createCategory(data: $data) { id } }`,
      { data: { title: "Transport", icon: "🚗", color: "#0000FF" } },
      token,
    );

    // 3 despesas de R$10 na categoria Food
    for (let i = 0; i < 3; i++) {
      await graphqlRequest(
        baseUrl,
        `mutation ($data: CreateTransactionInput!) { createTransaction(data: $data) { id } }`,
        { data: { description: `Despesa ${i}`, amount: 10, date: "2026-01-10T12:00:00.000Z", type: "EXPENSE", categoryId: cat1Id } },
        token,
      );
    }
    // 1 entrada de R$500 na categoria Food (não deve entrar no totalExpenses)
    await graphqlRequest(
      baseUrl,
      `mutation ($data: CreateTransactionInput!) { createTransaction(data: $data) { id } }`,
      { data: { description: "Salário", amount: 500, date: "2026-01-10T12:00:00.000Z", type: "ENTRY", categoryId: cat1Id } },
      token,
    );

    const result = await graphqlRequest(
      baseUrl,
      `query { categories { id title transactionCount totalExpenses } }`,
      undefined,
      token,
    );

    expect(result.errors).toBeUndefined();
    expect(result.data.categories).toHaveLength(2);

    const food = result.data.categories.find((c: { title: string }) => c.title === "Food");
    const transport = result.data.categories.find((c: { title: string }) => c.title === "Transport");

    // Food: 4 transações totais, mas totalExpenses considera apenas as 3 EXPENSE de R$10
    expect(food.transactionCount).toBe(4);
    expect(food.totalExpenses).toBe(30);

    expect(transport.transactionCount).toBe(0);
    expect(transport.totalExpenses).toBe(0);
  });

  it("deve atualizar uma categoria existente", async () => {
    const { token } = await registerAndLogin(baseUrl);

    const created = await graphqlRequest(
      baseUrl,
      `mutation ($data: CreateCategoryInput!) {
        createCategory(data: $data) { id }
      }`,
      { data: { title: "Food", icon: "🍔", color: "#FF0000" } },
      token,
    );

    const categoryId = created.data.createCategory.id;

    const result = await graphqlRequest(
      baseUrl,
      `mutation ($id: String!, $data: UpdateCategoryInput!) {
        updateCategory(id: $id, data: $data) { id title color }
      }`,
      { id: categoryId, data: { title: "Meals", color: "#00FF00" } },
      token,
    );

    expect(result.errors).toBeUndefined();
    expect(result.data.updateCategory.title).toBe("Meals");
    expect(result.data.updateCategory.color).toBe("#00FF00");
  });

  it("deve deletar uma categoria existente", async () => {
    const { token } = await registerAndLogin(baseUrl);

    const created = await graphqlRequest(
      baseUrl,
      `mutation ($data: CreateCategoryInput!) {
        createCategory(data: $data) { id }
      }`,
      { data: { title: "Food", icon: "🍔", color: "#FF0000" } },
      token,
    );

    const categoryId = created.data.createCategory.id;

    const result = await graphqlRequest(
      baseUrl,
      `mutation ($id: String!) {
        deleteCategory(id: $id)
      }`,
      { id: categoryId },
      token,
    );

    expect(result.errors).toBeUndefined();
    expect(result.data.deleteCategory).toBe(true);

    const listResult = await graphqlRequest(
      baseUrl,
      `query { categories { id } }`,
      undefined,
      token,
    );

    expect(listResult.data.categories).toHaveLength(0);
  });

  it("deve retornar erro amigavel ao criar categoria com titulo duplicado", async () => {
    const { token } = await registerAndLogin(baseUrl);

    await graphqlRequest(
      baseUrl,
      `mutation ($data: CreateCategoryInput!) { createCategory(data: $data) { id } }`,
      { data: { title: "Food", icon: "🍔", color: "#FF0000" } },
      token,
    );

    const result = await graphqlRequest(
      baseUrl,
      `mutation ($data: CreateCategoryInput!) { createCategory(data: $data) { id } }`,
      { data: { title: "Food", icon: "🍔", color: "#FF0000" } },
      token,
    );

    expect(result.errors).toBeDefined();
    expect(result.errors![0].message).toBe("Category with this title already exists");
  });

  it("deve falhar ao acessar sem token de autenticacao", async () => {
    const result = await graphqlRequest(
      baseUrl,
      `query { categories { id title } }`,
    );

    expect(result.errors).toBeDefined();
  });
});

describe("Resumo de Categorias", () => {
  async function createCategoryHelper(token: string, title: string) {
    const result = await graphqlRequest(
      baseUrl,
      `mutation ($data: CreateCategoryInput!) { createCategory(data: $data) { id } }`,
      { data: { title, icon: "🔖", color: "#000000" } },
      token,
    );
    return result.data.createCategory.id as string;
  }

  async function createTransactionHelper(token: string, categoryId: string, description = "Tx") {
    await graphqlRequest(
      baseUrl,
      `mutation ($data: CreateTransactionInput!) { createTransaction(data: $data) { id } }`,
      {
        data: {
          description,
          amount: 10,
          date: "2026-01-10T12:00:00.000Z",
          type: "EXPENSE",
          categoryId,
        },
      },
      token,
    );
  }

  it("deve retornar a categoria mais utilizada, total de transacoes dela e total de categorias", async () => {
    const { token } = await registerAndLogin(baseUrl);

    const cat1 = await createCategoryHelper(token, "Alimentação");
    const cat2 = await createCategoryHelper(token, "Transporte");

    // cat1: 3 transações | cat2: 1 transação
    await createTransactionHelper(token, cat1, "Almoço");
    await createTransactionHelper(token, cat1, "Jantar");
    await createTransactionHelper(token, cat1, "Café");
    await createTransactionHelper(token, cat2, "Uber");

    const result = await graphqlRequest(
      baseUrl,
      `query {
        categorySummary {
          mostUsedCategory { id title }
          mostUsedCategoryTransactionCount
          totalCategories
        }
      }`,
      undefined,
      token,
    );

    expect(result.errors).toBeUndefined();
    expect(result.data.categorySummary.mostUsedCategory.id).toBe(cat1);
    expect(result.data.categorySummary.mostUsedCategory.title).toBe("Alimentação");
    expect(result.data.categorySummary.mostUsedCategoryTransactionCount).toBe(3);
    expect(result.data.categorySummary.totalCategories).toBe(2);
  });

  it("deve retornar mostUsedCategory nulo e zeros quando usuario nao tem transacoes", async () => {
    const { token } = await registerAndLogin(baseUrl);
    await createCategoryHelper(token, "Alimentação");

    const result = await graphqlRequest(
      baseUrl,
      `query {
        categorySummary {
          mostUsedCategory { id title }
          mostUsedCategoryTransactionCount
          totalCategories
        }
      }`,
      undefined,
      token,
    );

    expect(result.errors).toBeUndefined();
    expect(result.data.categorySummary.mostUsedCategory).toBeNull();
    expect(result.data.categorySummary.mostUsedCategoryTransactionCount).toBe(0);
    expect(result.data.categorySummary.totalCategories).toBe(1);
  });

  it("deve retornar zeros quando usuario nao tem categorias", async () => {
    const { token } = await registerAndLogin(baseUrl);

    const result = await graphqlRequest(
      baseUrl,
      `query {
        categorySummary {
          mostUsedCategory { id }
          mostUsedCategoryTransactionCount
          totalCategories
        }
      }`,
      undefined,
      token,
    );

    expect(result.errors).toBeUndefined();
    expect(result.data.categorySummary.mostUsedCategory).toBeNull();
    expect(result.data.categorySummary.mostUsedCategoryTransactionCount).toBe(0);
    expect(result.data.categorySummary.totalCategories).toBe(0);
  });

  it("deve falhar ao acessar sem token de autenticacao", async () => {
    const result = await graphqlRequest(
      baseUrl,
      `query { categorySummary { totalCategories } }`,
    );

    expect(result.errors).toBeDefined();
  });
});
