import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, InjectionToken, inject } from '@angular/core';
import { Observable } from 'rxjs';

/** The leaderboard agent (Cloud Run). The same URL is used in every environment. */
export const CHAT_API_BASE_URL = 'https://score-agent-791045478622.europe-west1.run.app';

/**
 * Base URL of the agent, injectable so tests (or a future environment) can replace it.
 * The agent must allow the frontend's origin in its CORS configuration, otherwise the browser blocks the calls.
 */
export const CHAT_API_URL = new InjectionToken<string>('CHAT_API_URL', {
  providedIn: 'root',
  factory: () => CHAT_API_BASE_URL,
});

/** Max length of a message accepted by POST /chat. */
export const CHAT_MESSAGE_MAX_LENGTH = 2000;

export interface ChatRequest {
  message: string;
  /** Omit to start a new conversation. */
  conversationId?: string | null;
}

export interface ChatAnswer {
  conversationId: string;
  answer: string;
}

@Injectable({ providedIn: 'root' })
export class ChatService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(CHAT_API_URL);

  /** POST /chat → the agent's answer and the conversation id to send back next time. */
  send(message: string, conversationId: string | null): Observable<ChatAnswer> {
    const body: ChatRequest = conversationId ? { message, conversationId } : { message };
    return this.http.post<ChatAnswer>(`${this.baseUrl}/chat`, body);
  }
}

/** Turns agent errors into messages a user can understand. */
export function toChatErrorMessage(err: unknown): string {
  if (err instanceof HttpErrorResponse) {
    switch (err.status) {
      case 0:
        // status 0 = no response: network down, agent down, or blocked by CORS
        return 'The agent is not reachable (offline, or this site is not allowed by its CORS settings).';
      case 502:
      case 503:
      case 504:
        return 'The agent is not reachable.';
      case 400:
        return `Invalid message: it must not be blank or longer than ${CHAT_MESSAGE_MAX_LENGTH} characters.`;
      case 429:
        return 'Too many messages: wait 5 seconds and try again.';
    }
  }
  return 'Unexpected error, please try again.';
}
