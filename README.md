# Portfólio — Heitor Araujo

Portfólio profissional de Heitor Araujo, Desenvolvedor Full Stack. É uma aplicação Angular de página única que apresenta trajetória, competências e projetos. Inclui a **HazAI**, uma assistente de IA integrada ao Google Gemini, hoje desativada.

## Funcionalidades

- **Seções do portfólio:** apresentação (hero), sobre, linha do tempo profissional, competências, projetos e contato.
- **HazAI, assistente de IA (desativada no momento):**
  - Chat integrado ao modelo `gemini-2.5-flash`, pelo SDK `@google/genai`.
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
| IA | Google Gemini (`@google/genai`), desativado |
| Conteúdo | marked, highlight.js |
| Testes | Karma + Jasmine |
| Deploy | Vercel (rewrite de SPA em `vercel.json`) |

## Estrutura

```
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

### Reativar a HazAI

O chat está comentado no código. Para reativar:

1. Descomente os trechos marcados com `HazAI desativada` em:
   - `src/app/app.component.html`
   - `src/app/app.component.ts`
   - `src/app/pages/cta/cta.component.html`
   - `src/app/pages/cta/cta.component.ts`
2. Coloque uma chave do Gemini em `geminiApiKey`, no arquivo `src/app/environment.ts`. A chave é gerada no [Google AI Studio](https://aistudio.google.com/apikey).

Não faça commit da chave. Ela vai junto no JavaScript do site, então qualquer visitante consegue ler. O ideal é chamar o Gemini por uma função no servidor.

## Autor

**Heitor Araujo** — Desenvolvedor Full Stack (Angular, TypeScript, Ionic, PHP, Laravel e Java)

- LinkedIn: [heitor-araujo-software-developer](https://www.linkedin.com/in/heitor-araujo-software-developer/)
- GitHub: [Zelbato](https://github.com/Zelbato)
