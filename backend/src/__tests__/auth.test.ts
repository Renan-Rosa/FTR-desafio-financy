import { describe, it, expect, beforeAll, beforeEach, afterAll } from "vitest";
import { setupTestApp, teardownTestApp, graphqlRequest, cleanDatabase, registerAndLogin } from "./helpers.js";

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

describe("Autenticacao", () => {
  describe("Registro", () => {
    it("deve registrar um novo usuario com sucesso", async () => {
      const result = await graphqlRequest(baseUrl, `
        mutation {
          register(data: { name: "John", email: "john@test.com", password: "password123" }) {
            token
            user { id name email }
          }
        }
      `);

      expect(result.errors).toBeUndefined();
      expect(result.data.register.token).toBeDefined();
      expect(result.data.register.user.name).toBe("John");
      expect(result.data.register.user.email).toBe("john@test.com");
    });

    it("deve falhar ao registrar com email duplicado", async () => {
      await graphqlRequest(baseUrl, `
        mutation {
          register(data: { name: "John", email: "john@test.com", password: "password123" }) {
            token
          }
        }
      `);

      const result = await graphqlRequest(baseUrl, `
        mutation {
          register(data: { name: "John 2", email: "john@test.com", password: "password456" }) {
            token
          }
        }
      `);

      expect(result.errors).toBeDefined();
    });
  });

  describe("Login", () => {
    it("deve fazer login com credenciais validas", async () => {
      await graphqlRequest(baseUrl, `
        mutation {
          register(data: { name: "John", email: "john@test.com", password: "password123" }) {
            token
          }
        }
      `);

      const result = await graphqlRequest(baseUrl, `
        mutation {
          login(data: { email: "john@test.com", password: "password123" }) {
            token
            user { id name email }
          }
        }
      `);

      expect(result.errors).toBeUndefined();
      expect(result.data.login.token).toBeDefined();
      expect(result.data.login.user.email).toBe("john@test.com");
    });

    it("deve falhar ao fazer login com senha incorreta", async () => {
      await graphqlRequest(baseUrl, `
        mutation {
          register(data: { name: "John", email: "john@test.com", password: "password123" }) {
            token
          }
        }
      `);

      const result = await graphqlRequest(baseUrl, `
        mutation {
          login(data: { email: "john@test.com", password: "wrongpassword" }) {
            token
          }
        }
      `);

      expect(result.errors).toBeDefined();
    });
  });
});

describe("Perfil do Usuario", () => {
  it("deve atualizar o nome do usuario", async () => {
    const { token } = await registerAndLogin(baseUrl);

    const result = await graphqlRequest(
      baseUrl,
      `mutation ($data: UpdateProfileInput!) {
        updateProfile(data: $data) { id name email }
      }`,
      { data: { name: "Novo Nome" } },
      token,
    );

    expect(result.errors).toBeUndefined();
    expect(result.data.updateProfile.name).toBe("Novo Nome");
  });

  it("deve atualizar o email do usuario", async () => {
    const { token } = await registerAndLogin(baseUrl);

    const result = await graphqlRequest(
      baseUrl,
      `mutation ($data: UpdateProfileInput!) {
        updateProfile(data: $data) { id email }
      }`,
      { data: { email: "novo@email.com" } },
      token,
    );

    expect(result.errors).toBeUndefined();
    expect(result.data.updateProfile.email).toBe("novo@email.com");
  });

  it("deve atualizar a senha e permitir login com a nova senha", async () => {
    const { token, user } = await registerAndLogin(baseUrl);

    await graphqlRequest(
      baseUrl,
      `mutation ($data: UpdateProfileInput!) { updateProfile(data: $data) { id } }`,
      { data: { password: "novaSenha456" } },
      token,
    );

    const loginResult = await graphqlRequest(baseUrl, `
      mutation {
        login(data: { email: "${user.email}", password: "novaSenha456" }) {
          token
          user { id }
        }
      }
    `);

    expect(loginResult.errors).toBeUndefined();
    expect(loginResult.data.login.token).toBeDefined();
  });

  it("deve falhar ao atualizar email para um ja existente", async () => {
    await graphqlRequest(baseUrl, `
      mutation {
        register(data: { name: "Outro", email: "outro@test.com", password: "123456" }) { token }
      }
    `);

    const { token } = await registerAndLogin(baseUrl);

    const result = await graphqlRequest(
      baseUrl,
      `mutation ($data: UpdateProfileInput!) { updateProfile(data: $data) { id } }`,
      { data: { email: "outro@test.com" } },
      token,
    );

    expect(result.errors).toBeDefined();
    expect(result.errors![0].message).toBe("User already exists");
  });

  it("deve falhar ao atualizar perfil sem autenticacao", async () => {
    const result = await graphqlRequest(
      baseUrl,
      `mutation ($data: UpdateProfileInput!) { updateProfile(data: $data) { id } }`,
      { data: { name: "Hacker" } },
    );

    expect(result.errors).toBeDefined();
  });
});

describe("Logout", () => {
  it("deve fazer logout com sucesso", async () => {
    const { token } = await registerAndLogin(baseUrl);

    const result = await graphqlRequest(baseUrl, `mutation { logout }`, undefined, token);

    expect(result.errors).toBeUndefined();
    expect(result.data.logout).toBe(true);
  });

  it("deve falhar ao fazer logout sem autenticacao", async () => {
    const result = await graphqlRequest(baseUrl, `mutation { logout }`);

    expect(result.errors).toBeDefined();
  });
});
