import { Component } from '@angular/core';
import { NnsGridComponent } from '@cicco94/nextnstream-ui';
import { LeaderboardComponent } from './leaderboard/leaderboard.component';
import { SubmitScoreComponent } from './submit-score/submit-score.component';
import { ChatboxComponent } from './chat/chatbox.component';
import { WorkflowComponent } from './workflow/workflow.component';
import { SCORE_API_BASE_URL } from './score.service';
import { warmUpBackend } from './warm-up';

/** Main page of the score-manager product. */
@Component({
  selector: 'sm-score-manager',
  imports: [LeaderboardComponent, SubmitScoreComponent, ChatboxComponent, WorkflowComponent, NnsGridComponent],
  template: `
    <h1>🏆 Score Manager</h1>
    <nns-grid class="grid" min="320px">
      <sm-leaderboard />
      <sm-submit-score />
    </nns-grid>
    <!-- full width, below the two cards -->
    <sm-chatbox class="full" />
    <sm-workflow class="full" />
  `,
  styles: `
    h1 { margin-top: 0; }
    .grid { align-items: start; }
    /* same spacing as between the grid's cards (nns-grid default gap) */
    .full { display: block; margin-top: 16px; }
  `,
})
export class ScoreManagerComponent {
  constructor() {
    // HACK: wake up the backend and its database when the product is opened
    warmUpBackend(SCORE_API_BASE_URL);
  }
}
