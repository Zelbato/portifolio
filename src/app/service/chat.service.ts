import { Injectable, signal, effect } from '@angular/core';

export type Role = 'user' | 'model';

export interface Message {
  role: Role;
  content: string;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
}

@Injectable({
  providedIn: 'root'
})
export class ChatService {

  // A chave do Gemini fica só no servidor (função /api/chat na Vercel).
  private apiUrl = '/api/chat';



  sessions = signal<ChatSession[]>([]);
  activeChatId = signal<string | null>(null);
  isChatOpen = signal(false);
  isLoading = signal(false);

  constructor() {
    const saved = localStorage.getItem('sessions');

    if (saved) {
      this.sessions.set(JSON.parse(saved) as ChatSession[]);
    }

    effect(() => {
      localStorage.setItem('sessions', JSON.stringify(this.sessions()));
    });

  }

  messages = () => {
    const chat = this.sessions().find(s => s.id === this.activeChatId());
    return chat?.messages ?? [];
  };

  createChat(firstMessage?: string) {
    this.cleanEmptyChats();

    const id = crypto.randomUUID();
    const title = firstMessage ? this.generateTitle(firstMessage) : 'Novo chat';

    const newChat: ChatSession = {
      id,
      title,
      messages: [
        { role: 'model', content: 'Olá! Como posso te ajudar hoje?' }
      ]
    };

    this.sessions.update(list => [newChat, ...list]);
    this.activeChatId.set(id);
  }

  deleteChat(id: string) {
    this.sessions.update(list => list.filter(chat => chat.id !== id));

    if (this.activeChatId() === id) {
      const remaining = this.sessions();
      this.activeChatId.set(remaining.length > 0 ? remaining[0].id : null);
    }
  }

  private cleanEmptyChats() {
    this.sessions.update(list =>
      list.filter(chat => chat.messages.length > 1 || chat.title !== 'Novo chat')
    );
  }

  selectChat(id: string) {
    this.activeChatId.set(id);
  }

  async sendMessage(text: string) {
    const clean = text.trim();
    if (!clean || this.isLoading()) return;

    let chatId = this.activeChatId();

    if (!chatId) {
      this.createChat(clean);
      chatId = this.activeChatId();
    }

    this.updateChat(chatId!, chat => ({
      ...chat,
      messages: [
        ...chat.messages,
        { role: 'user', content: clean }
      ],
      title: chat.title === 'Novo chat' ? this.generateTitle(clean) : chat.title
    }));

    this.isLoading.set(true);

    await this.callAI(chatId!);
  }

  private async callAI(chatId: string) {
    try {
      const chat = this.sessions().find(c => c.id === chatId);
      if (!chat) return;

      const response = await fetch(this.apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: chat.messages.map(m => ({ role: m.role, content: m.content ?? '' }))
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json() as { text?: string };
      const text = data.text || 'Sem resposta da IA.';

      this.updateChat(chatId, chat => ({
        ...chat,
        messages: [
          ...chat.messages,
          { role: 'model', content: text }
        ]
      }));

    } catch (err) {
      console.error('Erro HazAI:', err);

      this.updateChat(chatId, chat => ({
        ...chat,
        messages: [
          ...chat.messages,
          { role: 'model', content: 'Erro ao gerar resposta da IA.' }
        ]
      }));

    } finally {
      this.isLoading.set(false);
    }
  }

  private updateChat(id: string, updater: (chat: ChatSession) => ChatSession) {
    this.sessions.update(list =>
      list.map(c => c.id === id ? updater(c) : c)
    );
  }

  private generateTitle(text: string) {
    return text.length > 30 ? text.substring(0, 30) + '...' : text;
  }
}