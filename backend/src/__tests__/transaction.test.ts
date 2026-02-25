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

async function createCategory(baseUrl: string, token: string) {
  const result = await graphqlRequest(
    baseUrl,
    `mutation ($data: CreateCategoryInput!) {
      createCategory(data: $data) { id }
    }`,
    { data: { title: "Food", icon: "🍔", color: "#FF0000" } },
    token,
  );
  return result.data.createCategory.id as string;
}

async function createTransaction(
  baseUrl: string,
  token: string,
  categoryId: string,
  overrides: Record<string, unknown> = {},
) {
  const result = await graphqlRequest(
    baseUrl,
    `mutation ($data: CreateTransactionInput!) {
      createTransaction(data: $data) { id description amount type categoryId }
    }`,
    {
      data: {
        description: "Lunch",
        amount: 25.5,
        date: "2026-01-15T12:00:00.000Z",
        type: "EXPENSE",
        categoryId,
        ...overrides,
      },
    },
    token,
  );
  return result.data.createTransaction as { id: string; description: string; amount: number; type: string; categoryId: string };
}

describe("Transacoes", () => {
  it("deve criar uma transacao com sucesso", async () => {
    const { token } = await registerAndLogin(baseUrl);
    const categoryId = await createCategory(baseUrl, token);

    const result = await graphqlRequest(
      baseUrl,
      `mutation ($data: CreateTransactionInput!) {
        createTransaction(data: $data) { id description amount type categoryId }
      }`,
      {
        data: {
          description: "Lunch",
          amount: 25.5,
          date: "2026-01-15T12:00:00.000Z",
          type: "EXPENSE",
          categoryId,
        },
      },
      token,
    );

    expect(result.errors).toBeUndefined();
    expect(result.data.createTransaction.description).toBe("Lunch");
    expect(result.data.createTransaction.amount).toBe(25.5);
    expect(result.data.createTransaction.type).toBe("EXPENSE");
    expect(result.data.createTransaction.categoryId).toBe(categoryId);
  });

  it("deve listar as transacoes do usuario autenticado com paginacao", async () => {
    const { token } = await registerAndLogin(baseUrl);
    const categoryId = await createCategory(baseUrl, token);

    await createTransaction(baseUrl, token, categoryId, { description: "Lunch", type: "EXPENSE" });
    await createTransaction(baseUrl, token, categoryId, { description: "Salary", amount: 5000, type: "ENTRY" });

    const result = await graphqlRequest(
      baseUrl,
      `query { transactions { items { id description amount type } total page limit } }`,
      undefined,
      token,
    );

    expect(result.errors).toBeUndefined();
    expect(result.data.transactions.items).toHaveLength(2);
    expect(result.data.transactions.total).toBe(2);
    expect(result.data.transactions.page).toBe(1);
    expect(result.data.transactions.limit).toBe(10);
  });

  it("deve filtrar transacoes por tipo", async () => {
    const { token } = await registerAndLogin(baseUrl);
    const categoryId = await createCategory(baseUrl, token);

    await createTransaction(baseUrl, token, categoryId, { description: "Lunch", type: "EXPENSE" });
    await createTransaction(baseUrl, token, categoryId, { description: "Salary", amount: 5000, type: "ENTRY" });

    const result = await graphqlRequest(
      baseUrl,
      `query ($filters: TransactionFiltersInput) { transactions(filters: $filters) { items { id type } total } }`,
      { filters: { type: "EXPENSE" } },
      token,
    );

    expect(result.errors).toBeUndefined();
    expect(result.data.transactions.items).toHaveLength(1);
    expect(result.data.transactions.items[0].type).toBe("EXPENSE");
    expect(result.data.transactions.total).toBe(1);
  });

  it("deve filtrar transacoes por busca de descricao", async () => {
    const { token } = await registerAndLogin(baseUrl);
    const categoryId = await createCategory(baseUrl, token);

    await createTransaction(baseUrl, token, categoryId, { description: "Almoço", type: "EXPENSE" });
    await createTransaction(baseUrl, token, categoryId, { description: "Salário", amount: 5000, type: "ENTRY" });

    const result = await graphqlRequest(
      baseUrl,
      `query ($filters: TransactionFiltersInput) { transactions(filters: $filters) { items { id description } total } }`,
      { filters: { search: "Almoço" } },
      token,
    );

    expect(result.errors).toBeUndefined();
    expect(result.data.transactions.items).toHaveLength(1);
    expect(result.data.transactions.items[0].description).toBe("Almoço");
  });

  it("deve filtrar transacoes por categoria", async () => {
    const { token } = await registerAndLogin(baseUrl);
    const cat1 = await createCategory(baseUrl, token);
    const cat2Result = await graphqlRequest(
      baseUrl,
      `mutation ($data: CreateCategoryInput!) { createCategory(data: $data) { id } }`,
      { data: { title: "Transport", icon: "🚗", color: "#00FF00" } },
      token,
    );
    const cat2 = cat2Result.data.createCategory.id as string;

    await createTransaction(baseUrl, token, cat1, { description: "Lunch" });
    await createTransaction(baseUrl, token, cat2, { description: "Uber" });

    const result = await graphqlRequest(
      baseUrl,
      `query ($filters: TransactionFiltersInput) { transactions(filters: $filters) { items { id categoryId } total } }`,
      { filters: { categoryId: cat2 } },
      token,
    );

    expect(result.errors).toBeUndefined();
    expect(result.data.transactions.items).toHaveLength(1);
    expect(result.data.transactions.items[0].categoryId).toBe(cat2);
  });

  it("deve filtrar transacoes por periodo (mes e ano)", async () => {
    const { token } = await registerAndLogin(baseUrl);
    const categoryId = await createCategory(baseUrl, token);

    await createTransaction(baseUrl, token, categoryId, { date: "2026-01-15T12:00:00.000Z", description: "Janeiro" });
    await createTransaction(baseUrl, token, categoryId, { date: "2026-02-10T12:00:00.000Z", description: "Fevereiro" });

    const result = await graphqlRequest(
      baseUrl,
      `query ($filters: TransactionFiltersInput) { transactions(filters: $filters) { items { id description } total } }`,
      { filters: { month: 1, year: 2026 } },
      token,
    );

    expect(result.errors).toBeUndefined();
    expect(result.data.transactions.items).toHaveLength(1);
    expect(result.data.transactions.items[0].description).toBe("Janeiro");
  });

  it("deve paginar transacoes corretamente", async () => {
    const { token } = await registerAndLogin(baseUrl);
    const categoryId = await createCategory(baseUrl, token);

    for (let i = 1; i <= 5; i++) {
      await createTransaction(baseUrl, token, categoryId, { description: `Transacao ${i}` });
    }

    const result = await graphqlRequest(
      baseUrl,
      `query ($filters: TransactionFiltersInput) { transactions(filters: $filters) { items { id } total page limit } }`,
      { filters: { page: 1, limit: 3 } },
      token,
    );

    expect(result.errors).toBeUndefined();
    expect(result.data.transactions.items).toHaveLength(3);
    expect(result.data.transactions.total).toBe(5);
    expect(result.data.transactions.page).toBe(1);
    expect(result.data.transactions.limit).toBe(3);

    const page2 = await graphqlRequest(
      baseUrl,
      `query ($filters: TransactionFiltersInput) { transactions(filters: $filters) { items { id } total page } }`,
      { filters: { page: 2, limit: 3 } },
      token,
    );

    expect(page2.errors).toBeUndefined();
    expect(page2.data.transactions.items).toHaveLength(2);
    expect(page2.data.transactions.page).toBe(2);
  });

  it("deve retornar transacoes em ordem decrescente por data", async () => {
    const { token } = await registerAndLogin(baseUrl);
    const categoryId = await createCategory(baseUrl, token);

    await createTransaction(baseUrl, token, categoryId, { date: "2026-01-01T12:00:00.000Z", description: "Primeiro" });
    await createTransaction(baseUrl, token, categoryId, { date: "2026-01-31T12:00:00.000Z", description: "Ultimo" });

    const result = await graphqlRequest(
      baseUrl,
      `query { transactions { items { description } } }`,
      undefined,
      token,
    );

    expect(result.errors).toBeUndefined();
    expect(result.data.transactions.items[0].description).toBe("Ultimo");
    expect(result.data.transactions.items[1].description).toBe("Primeiro");
  });

  it("deve atualizar uma transacao existente", async () => {
    const { token } = await registerAndLogin(baseUrl);
    const categoryId = await createCategory(baseUrl, token);

    const created = await createTransaction(baseUrl, token, categoryId);
    const transactionId = created.id;

    const result = await graphqlRequest(
      baseUrl,
      `mutation ($id: String!, $data: UpdateTransactionInput!) {
        updateTransaction(id: $id, data: $data) { id description amount }
      }`,
      { id: transactionId, data: { description: "Dinner", amount: 40 } },
      token,
    );

    expect(result.errors).toBeUndefined();
    expect(result.data.updateTransaction.description).toBe("Dinner");
    expect(result.data.updateTransaction.amount).toBe(40);
  });

  it("deve deletar uma transacao existente", async () => {
    const { token } = await registerAndLogin(baseUrl);
    const categoryId = await createCategory(baseUrl, token);

    const created = await createTransaction(baseUrl, token, categoryId);
    const transactionId = created.id;

    const result = await graphqlRequest(
      baseUrl,
      `mutation ($id: String!) { deleteTransaction(id: $id) }`,
      { id: transactionId },
      token,
    );

    expect(result.errors).toBeUndefined();
    expect(result.data.deleteTransaction).toBe(true);

    const listResult = await graphqlRequest(
      baseUrl,
      `query { transactions { items { id } total } }`,
      undefined,
      token,
    );

    expect(listResult.data.transactions.items).toHaveLength(0);
    expect(listResult.data.transactions.total).toBe(0);
  });

  it("deve falhar ao acessar sem token de autenticacao", async () => {
    const result = await graphqlRequest(
      baseUrl,
      `query { transactions { items { id } } }`,
    );

    expect(result.errors).toBeDefined();
  });
});

describe("Resumo Financeiro", () => {
  it("deve retornar saldo total, receita e despesa do mes", async () => {
    const { token } = await registerAndLogin(baseUrl);
    const categoryId = await createCategory(baseUrl, token);

    // Transações no mês de Janeiro 2026
    await createTransaction(baseUrl, token, categoryId, {
      description: "Salário",
      amount: 5000,
      type: "ENTRY",
      date: "2026-01-05T12:00:00.000Z",
    });
    await createTransaction(baseUrl, token, categoryId, {
      description: "Aluguel",
      amount: 1500,
      type: "EXPENSE",
      date: "2026-01-10T12:00:00.000Z",
    });
    // Transação em Fevereiro (não deve entrar no resumo mensal de Janeiro)
    await createTransaction(baseUrl, token, categoryId, {
      description: "Compra fora do mês",
      amount: 200,
      type: "EXPENSE",
      date: "2026-02-01T12:00:00.000Z",
    });

    const result = await graphqlRequest(
      baseUrl,
      `query ($month: Int!, $year: Int!) {
        financialSummary(month: $month, year: $year) {
          balance monthlyIncome monthlyExpenses
        }
      }`,
      { month: 1, year: 2026 },
      token,
    );

    expect(result.errors).toBeUndefined();
    // Saldo total (todas as transações): 5000 - 1500 - 200 = 3300
    expect(result.data.financialSummary.balance).toBe(3300);
    // Receita de Janeiro: 5000
    expect(result.data.financialSummary.monthlyIncome).toBe(5000);
    // Despesas de Janeiro: 1500
    expect(result.data.financialSummary.monthlyExpenses).toBe(1500);
  });

  it("deve retornar zeros quando nao ha transacoes no periodo", async () => {
    const { token } = await registerAndLogin(baseUrl);

    const result = await graphqlRequest(
      baseUrl,
      `query ($month: Int!, $year: Int!) {
        financialSummary(month: $month, year: $year) {
          balance monthlyIncome monthlyExpenses
        }
      }`,
      { month: 6, year: 2025 },
      token,
    );

    expect(result.errors).toBeUndefined();
    expect(result.data.financialSummary.balance).toBe(0);
    expect(result.data.financialSummary.monthlyIncome).toBe(0);
    expect(result.data.financialSummary.monthlyExpenses).toBe(0);
  });

  it("deve falhar ao acessar sem token de autenticacao", async () => {
    const result = await graphqlRequest(
      baseUrl,
      `query { financialSummary(month: 1, year: 2026) { balance } }`,
    );

    expect(result.errors).toBeDefined();
  });
});
