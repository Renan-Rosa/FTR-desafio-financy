## FTR Desafio FRONTEND - FINANCY 💵

### Instalação

```bash
pnpm i
```

### Configurar variáveis de ambiente

Crie um arquivo `.env` na raiz do frontend baseado no `.env.example`:

```
VITE_BACKEND_URL=http://localhost:4000
```

### Iniciar o servidor de desenvolvimento

```bash
pnpm run dev
```

A aplicação estará disponível em `http://localhost:5173`.

### Build para produção

```bash
pnpm run build
```

### Preview do build

```bash
pnpm run preview
```

---

## Stack

- **React** + **TypeScript** com **Vite**
- **GraphQL** via Apollo Client
- **Zustand** para gerenciamento de estado
- **TailwindCSS** + **shadcn/ui** para UI
- **React Hook Form** + **Zod** para formulários e validações
- **React Router Dom** para navegação

---

## Funcionalidades e Regras

Assim como na API, temos as seguintes funcionalidades e regras:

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

Além disso, também temos algumas regras importantes específicas para o front-end:

- [X]  É obrigatória a criação de uma aplicação React usando GraphQL para consultas na API e Vite como `bundler`;
- [X]  Siga o mais fielmente possível o layout do Figma;
