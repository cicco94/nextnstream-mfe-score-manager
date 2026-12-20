import { Component } from '@angular/core';
import { NnsGridComponent } from '@cicco94/nextnstream-ui';
import { LeaderboardComponent } from './leaderboard/leaderboard.component';
import { SubmitScoreComponent } from './submit-score/submit-score.component';
import { SCORE_API_BASE_URL } from './score.service';
import { warmUpBackend } from './warm-up';

/** Main page of the score-manager product. */
@Component({
  selector: 'sm-score-manager',
  imports: [LeaderboardComponent, SubmitScoreComponent, NnsGridComponent],
  template: `
    <h1>🏆 Score Manager</h1>
    <nns-grid class="grid" min="320px">
      <sm-leaderboard />
      <sm-submit-score />
    </nns-grid>
  `,
  styles: `
    h1 { margin-top: 0; }
    .grid { align-items: start; }
  `,
})
export class ScoreManagerComponent {
  constructor() {
    // HACK: wake up the backend and its database when the product is opened
    warmUpBackend(SCORE_API_BASE_URL);
  }
}
