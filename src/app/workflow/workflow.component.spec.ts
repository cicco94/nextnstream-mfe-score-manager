import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { WorkflowComponent } from './workflow.component';

describe('WorkflowComponent', () => {
  it('shows the diagram and the workflow JSON, without private data', async () => {
    await TestBed.configureTestingModule({
      imports: [WorkflowComponent],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();
    const fixture = TestBed.createComponent(WorkflowComponent);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('img')?.src).toContain('/img/score-report-n8n.png');
    const json = el.querySelector('details pre')?.textContent ?? '';
    expect(JSON.parse(json).name).toBe('Daily Top 10 Scores Email');
    // the page is public: a fresh export from n8n must be cleaned before replacing the file
    expect(json).not.toMatch(/"credentials"|"instanceId"|"webhookId"|@gmail\.com/);
  });
});
