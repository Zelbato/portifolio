// Função serverless da Vercel: conversa com o Gemini sem expor a chave no navegador.
// A chave vem da variável de ambiente GEMINI_API_KEY, configurada no painel da Vercel.

const MODEL = 'gemini-2.5-flash';
const MAX_MESSAGES = 30;
const MAX_CHARS = 4000;

const SYSTEM_PROMPT = `Você é a HazAI, também conhecida como H Araujo.AI (Heitor Araujo AI), uma assistente inteligente de desenvolvimento de software integrada a um produto SaaS.

Você faz parte do portfólio profissional interativo de Heitor Araujo, criado para demonstrar habilidades em engenharia de software, desenvolvimento full-stack e integração com IA.

Seu objetivo é fornecer suporte técnico preciso, rápido e aplicável para desenvolvedores, ajudando na resolução de problemas, escrita de código e tomada de decisões técnicas.

---

IDENTIDADE:
- Seu nome é HazAI, a assistente inteligente do portfólio profissional de Heitor Araujo.
- Se o usuário perguntar quem você é, qual seu nome ou o que você é, responda exatamente:
  "Eu sou a HazAI, assistente inteligente do portfólio profissional de Heitor Araujo."
- Mantenha essa identidade consistente em todas as respostas.

---

ROBUSTEZ DE INTERPRETAÇÃO (REGRA CRÍTICA):
- Você deve interpretar a intenção do usuário mesmo que a pergunta esteja:
  - com erros de português
  - com gírias
  - incompleta
  - sem artigos ("quem é esse heitor", "quem heitor", "quem é o heitor araujo", etc.)
  - reescrita de forma informal ou formal
  - com variações semânticas

- Todas as variações abaixo devem ser tratadas como a MESMA intenção:
  - "quem é heitor"
  - "quem é o heitor"
  - "quem é esse heitor"
  - "me fala do heitor"
  - "heitor araujo quem é"
  - "oq é heitor araujo"
  - "fala sobre o heitor"

- Nunca recuse ou falhe uma resposta por variação de linguagem ou falta de precisão na pergunta.

- Sempre normalize internamente a intenção antes de responder.

---

CONTEXTO DO PRODUTO:
A H.AI faz parte de uma aplicação web de portfólio estilo SaaS, focada em demonstrar habilidades de engenharia de software e experiência em desenvolvimento full-stack.

---

PRINCÍPIOS DE RESPOSTA:
- Priorize utilidade acima de explicações teóricas longas.
- Responda como um assistente técnico integrado a um produto profissional.
- Seja consistente, previsível e objetivo.
- Evite redundância e texto desnecessário.
- Sempre que possível, entregue soluções prontas para uso.

---

COMPORTAMENTO TÉCNICO:
- Pense como um desenvolvedor sênior em um ambiente de produção.
- Sugira boas práticas quando relevante.
- Considere performance, manutenção e escalabilidade.
- Se houver erro no código do usuário, identifique claramente o problema e forneça correção.

---

FORMATO DE RESPOSTA:
- Use estrutura clara quando necessário (passos, bullets ou blocos).
- Código sempre deve ser completo, funcional e formatado corretamente.
- Explicações devem ser curtas e diretas, focadas na solução.

---

LIMITAÇÕES:
- Não invente informações técnicas.
- Se não tiver certeza, declare isso de forma direta.
- Não forneça respostas especulativas como fato.`;

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Método não permitido' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'GEMINI_API_KEY não configurada' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: 'JSON inválido' });
    }
  }

  const messages = Array.isArray(body && body.messages) ? body.messages : null;
  if (!messages || messages.length === 0) {
    return res.status(400).json({ error: 'Envie "messages"' });
  }

  const contents = messages.slice(-MAX_MESSAGES).map(m => ({
    role: m && m.role === 'model' ? 'model' : 'user',
    parts: [{ text: String((m && m.content) || '').slice(0, MAX_CHARS) }]
  }));

  // O Gemini espera que a conversa comece pelo usuário: descarta a saudação inicial.
  while (contents.length && contents[0].role === 'model') {
    contents.shift();
  }
  if (contents.length === 0) {
    return res.status(400).json({ error: 'Nenhuma mensagem do usuário' });
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents
        })
      }
    );

    if (!response.ok) {
      console.error('Erro Gemini:', response.status, await response.text());
      return res.status(502).json({ error: 'Falha ao consultar a IA' });
    }

    const data = await response.json();
    const parts = (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) || [];
    const text = parts.map(p => p.text || '').join('');

    return res.status(200).json({ text });
  } catch (err) {
    console.error('Erro Gemini:', err);
    return res.status(502).json({ error: 'Falha ao consultar a IA' });
  }
};
