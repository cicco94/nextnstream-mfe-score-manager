import { Component, ElementRef, afterRenderEffect, inject, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NnsButtonComponent, NnsCardComponent } from '@cicco94/nextnstream-ui';
import { CHAT_MESSAGE_MAX_LENGTH, ChatService, toChatErrorMessage } from './chat.service';
import { renderMarkdown } from './markdown';
import { RobotComponent } from './robot.component';

export interface ChatMessage {
  role: 'user' | 'agent';
  text: string;
  /** Agent answers only: the markdown rendered as (escaped) HTML. */
  html?: string;
}

/** Chat with the leaderboard agent (POST /chat). */
@Component({
  selector: 'sm-chatbox',
  imports: [FormsModule, NnsCardComponent, NnsButtonComponent, RobotComponent],
  templateUrl: './chatbox.component.html',
  styleUrl: './chatbox.component.css',
})
export class ChatboxComponent {
  private readonly chatService = inject(ChatService);
  private readonly log = viewChild<ElementRef<HTMLElement>>('log');

  readonly maxLength = CHAT_MESSAGE_MAX_LENGTH;
  readonly messages = signal<ChatMessage[]>([]);
  readonly draft = signal('');
  readonly sending = signal(false);
  readonly error = signal<string | null>(null);
  /** Sent back with each message so the agent remembers the conversation. */
  private conversationId: string | null = null;

  constructor() {
    // keep the latest message visible
    afterRenderEffect(() => {
      this.messages();
      this.sending();
      const el = this.log()?.nativeElement;
      if (el) el.scrollTop = el.scrollHeight;
    });
  }

  send(): void {
    const text = this.draft().trim();
    if (!text || this.sending()) return;

    this.messages.update((m) => [...m, { role: 'user', text }]);
    this.draft.set('');
    this.error.set(null);
    this.sending.set(true);

    this.chatService.send(text, this.conversationId).subscribe({
      next: ({ conversationId, answer }) => {
        this.conversationId = conversationId;
        this.messages.update((m) => [...m, { role: 'agent', text: answer, html: renderMarkdown(answer) }]);
        this.sending.set(false);
      },
      error: (err) => {
        this.error.set(toChatErrorMessage(err));
        this.sending.set(false);
      },
    });
  }

  /** Enter sends, Shift+Enter adds a new line. */
  onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      this.send();
    }
  }

  /** Forgets the conversation: the next message starts a new one. */
  reset(): void {
    this.conversationId = null;
    this.messages.set([]);
    this.error.set(null);
  }
}
