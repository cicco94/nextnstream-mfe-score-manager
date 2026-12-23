import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { CHAT_API_BASE_URL, ChatAnswer, ChatService, toChatErrorMessage } from './chat.service';

describe('ChatService', () => {
  let service: ChatService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ChatService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('starts a new conversation without conversationId', () => {
    let result: ChatAnswer | undefined;
    service.send('Who is first in game 1?', null).subscribe((r) => (result = r));

    const req = http.expectOne(`${CHAT_API_BASE_URL}/chat`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ message: 'Who is first in game 1?' });
    req.flush({ conversationId: 'abc', answer: 'cicco94' });

    expect(result).toEqual({ conversationId: 'abc', answer: 'cicco94' });
  });

  it('continues a conversation with its id', () => {
    service.send('And second?', 'abc').subscribe();

    const req = http.expectOne(`${CHAT_API_BASE_URL}/chat`);
    expect(req.request.body).toEqual({ message: 'And second?', conversationId: 'abc' });
    req.flush({ conversationId: 'abc', answer: 'someone' });
  });

  it('translates HTTP errors into readable messages', () => {
    expect(toChatErrorMessage(new HttpErrorResponse({ status: 429 }))).toContain('wait 5 seconds');
    expect(toChatErrorMessage(new HttpErrorResponse({ status: 400 }))).toContain('Invalid message');
    expect(toChatErrorMessage(new HttpErrorResponse({ status: 0 }))).toContain('not reachable');
  });
});
