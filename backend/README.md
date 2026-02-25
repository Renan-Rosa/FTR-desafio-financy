## FTR Deasafio BACKEND - FINANCY 💵

### Instalacao

```bash
npm install
```

### Configurar variaveis de ambiente

Crie um arquivo `.env` na raiz do backend:

```
NODE_ENV="development"
DATABASE_URL="file:./dev.db"
JWT_SECRET="jwt_secret_key"
```

### Criar o banco de dados

```bash
npx prisma migrate dev
```

### Iniciar o servidor

```bash
npm run dev
```

O servidor estara disponivel em `http://localhost:4000`.

### Rodar os testes

```bash
npm test
```

O banco de teste (`test.db`) e criado automaticamente.

Para rodar em modo watch:

```bash
npm run test:watch
```

---

## Funcionalidades e Regras

<aside>
⚠️ Para esse desafio é esperado que você utilize o banco de dados SQLite. Caso prefira pode usar o Postgres como opção.
</aside>

- [X]  O usuário pode criar uma conta e fazer login
- [X]  O usuário pode ver e gerenciar apenas as transações e categorias criadas por ele
- [X]  Deve ser possível criar uma transação
- [X]  Deve ser possível deletar uma transação
- [X]  Deve ser possível editar uma transação
- [X]  Deve ser possível listar todas as transações
- [X]  Deve ser possível criar uma categoria
- [X]  Deve ser possível deletar uma categoria
- [X]  Deve ser possível editar uma categoria
- [X]  Deve ser possível listar todas as categorias