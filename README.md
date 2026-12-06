# Portfólio — Heitor Araujo

Portfólio profissional de Heitor Araujo, Desenvolvedor Full Stack. É uma aplicação Angular de página única que apresenta trajetória, competências e projetos. Inclui a **HazAI**, uma assistente de IA integrada ao Google Gemini.

## Funcionalidades

- **Seções do portfólio:** apresentação (hero), sobre, linha do tempo profissional, competências, projetos e contato.
- **HazAI, assistente de IA:**
  - Chat integrado ao modelo `gemini-2.5-flash`, por uma função serverless (`api/chat.js`) que guarda a chave no servidor.
  - Várias conversas, com histórico salvo no `localStorage`.
  - Respostas em Markdown (`marked`), com destaque de código (`highlight.js`).
- **Animações:** feitas com a biblioteca `motion`.
- **Ícones:** `lucide-angular`.
- **Layout responsivo**, com tema escuro.

## Stack

| Camada | Tecnologias |
| --- | --- |
| Framework | Angular 19 (componentes standalone, signals) |
| Linguagem | TypeScript 5.7 |
| Estilo | SCSS |
| IA | Google Gemini (API REST, via função serverless da Vercel) |
| Conteúdo | marked, highlight.js |
| Testes | Karma + Jasmine |
| Deploy | Vercel (SPA + função em `api/`) |

## Estrutura

```
api/
└── chat.js         # Função serverless que conversa com o Gemini
src/app/
├── pages/          # Seções: hero, about, timeline, skills, project, cta (com chat-box), blog-section
├── shared/         # Header e footer
├── service/        # chat.service.ts (HazAI / Gemini) e blog.service.ts
├── environment.ts  # Configuração por ambiente
└── app.config.ts   # Providers da aplicação
```

## Como rodar

Pré-requisitos: Node.js 18.19 ou superior e npm.

```bash
npm install
npm start          # http://localhost:4200
```

Build de produção:

```bash
npm run build      # saída em dist/
```

### Chave do Gemini (HazAI)

A chave **não fica no código do front-end**. O chat chama a função serverless `api/chat.js`, que roda na Vercel e lê a chave da variável de ambiente `GEMINI_API_KEY`.

- **Produção:** no painel da Vercel, abra Project → Settings → Environment Variables e crie `GEMINI_API_KEY`. A chave é gerada no [Google AI Studio](https://aistudio.google.com/apikey).
- **Local, com o chat funcionando:** copie `.env.example` para `.env.local`, preencha a chave e rode `npx vercel dev`. Com `npm start` o site abre normalmente, mas o chat não responde, porque a rota `/api/chat` só existe na Vercel.

## Autor

**Heitor Araujo** — Desenvolvedor Full Stack (Angular, TypeScript, Ionic, PHP, Laravel e Java)

- LinkedIn: [heitor-araujo-software-developer](https://www.linkedin.com/in/heitor-araujo-software-developer/)
- GitHub: [Zelbato](https://github.com/Zelbato)
