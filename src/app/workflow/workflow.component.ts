import { Component } from '@angular/core';
import { NnsCardComponent } from '@cicco94/nextnstream-ui';
import workflow from './daily-scores-workflow.json';

/** This micro-frontend's own origin: inside the shell a relative URL would point to the shell instead. */
const REMOTE_ORIGIN = new URL(import.meta.url).origin;

/** The n8n workflow behind the daily scores email: what it does, its diagram and its JSON. */
@Component({
  selector: 'sm-workflow',
  imports: [NnsCardComponent],
  templateUrl: './workflow.component.html',
  styleUrl: './workflow.component.css',
})
export class WorkflowComponent {
  readonly imageUrl = `${REMOTE_ORIGIN}/img/score-report-n8n.png`;
  /** Public copy of the n8n export: no recipient address, credential or instance ids. */
  readonly json = JSON.stringify(workflow, null, 2);
}
