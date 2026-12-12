# Chamego Web

Painel de gestão em português (pt-BR) para o negócio de velas artesanais **Chamego**.

## Stack

- React 19 + TypeScript + Vite
- Tailwind CSS 4
- TanStack Query + Axios
- React Router + Lucide + Sonner
- Auth JWT (login protegido)

## Deploy (produção)

| Serviço | Plataforma | Função |
|---------|------------|--------|
| Frontend | **[Vercel](https://vercel.com)** | App React (SPA) |
| API | **[Render](https://render.com)** | Backend Spring Boot |
| Banco | **[Supabase](https://supabase.com)** | PostgreSQL |
| E-mail | **[Resend](https://resend.com)** | Digest diário (disparado pela API) |

### Variáveis na Vercel

| Variável | Obrigatória | Descrição |
|----------|-------------|-----------|
| `VITE_API_URL` | sim | URL pública da API no Render (ex.: `https://chamego-api.onrender.com`) |

Após alterar `VITE_API_URL`, faça um novo deploy (a variável entra no build do Vite).

A origem da Vercel deve estar em `CORS_ALLOWED_ORIGINS` no Render.

## Desenvolvimento local

Pré-requisito: Node.js **20+** (recomendado 22).

1. Suba a API (`chamego-api`) em `http://localhost:8080`.
2. Neste diretório:

```bash
npm install
npm run dev
```

O Vite faz proxy de `/api` → `http://localhost:8080`, então **não** é necessário `VITE_API_URL` no dia a dia.

CORS na API já libera `http://localhost:5173` e `http://localhost:4173`.

```bash
npm run build   # produção
npm run preview # preview local do build
```

## Telas

| Rota | Tela | O que faz |
|------|------|-----------|
| `/` | Visão geral | Resultado financeiro do período, ranking resumido, entregas de hoje/próximas, aniversariantes, alertas de estoque, **Testar e-mail diário** |
| `/vendas` | Vendas | Pedidos (orçamento/venda), itens, kits com opcionais, pagamento, entrega, marcar como pago / entregue |
| `/clientes` | Clientes | Cadastro (aniversário/cupom), busca, ranking **Clientes que mais compram** (seção recolhível) |
| `/produtos` | Velas e kits | Catálogo, estoque, composição de kits (`kitItens`) |
| `/precificacao` | Precificação | Fichas e simulação de preço |
| `/insumos` | Estoque | Materiais / insumos |
| `/producao` | Produção | Lotes fabricados |
| `/gastos` | Gastos | Despesas (compras podem atualizar estoque) |
| `/ferramentas` | Ferramentas | Patrimônio / utensílios |
| `/login` | Login | Autenticação JWT |

## Integração com o digest de e-mail

O botão **Testar e-mail diário** na visão geral chama:

`POST /api/notifications/daily-digest/trigger`

O envio real depende das variáveis Resend no **Render** (não no frontend). Ver [chamego-api/README.md](../chamego-api/README.md).
