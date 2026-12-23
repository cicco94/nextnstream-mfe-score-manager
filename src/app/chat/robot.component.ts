import { Component, input } from '@angular/core';

/**
 * Floating robot mascot of the chat (pure SVG + CSS animations, no assets).
 * While `thinking` is true the dots in its speech bubble bounce.
 */
@Component({
  selector: 'sm-robot',
  host: { 'aria-hidden': 'true', '[class.thinking]': 'thinking()' },
  template: `
    <svg viewBox="0 0 250 300" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="sm-robot-shell" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#ffffff" />
          <stop offset="1" stop-color="#ddd2f5" />
        </linearGradient>
        <radialGradient id="sm-robot-visor" cx="0.4" cy="0.35" r="0.8">
          <stop offset="0" stop-color="#3d2a78" />
          <stop offset="1" stop-color="#140d2b" />
        </radialGradient>
        <filter id="sm-robot-glow" x="-1" y="-1" width="3" height="3">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>

      <!-- shadow on the "floor": shrinks when the robot goes up -->
      <ellipse class="shadow" cx="160" cy="288" rx="42" ry="6" />

      <!-- speech bubble -->
      <g transform="translate(6 34) rotate(-14)">
        <g class="bubble">
          <path d="M12 0h56a12 12 0 0 1 12 12v30a12 12 0 0 1-12 12H58l2 10-14-10H12A12 12 0 0 1 0 42V12A12 12 0 0 1 12 0z" fill="url(#sm-robot-shell)" />
          <circle class="dot" cx="22" cy="27" r="6" />
          <circle class="dot" cx="40" cy="27" r="6" />
          <circle class="dot" cx="58" cy="27" r="6" />
        </g>
      </g>

      <!-- robot -->
      <g transform="translate(60 20)">
        <g class="float">
          <g class="arm left">
            <rect x="52" y="158" width="10" height="8" rx="2" fill="#4b4566" />
            <ellipse cx="46" cy="186" rx="9" ry="27" fill="url(#sm-robot-shell)" />
          </g>
          <g class="arm right">
            <rect x="138" y="158" width="10" height="8" rx="2" fill="#4b4566" />
            <ellipse cx="154" cy="186" rx="9" ry="27" fill="url(#sm-robot-shell)" />
          </g>
          <path d="M62 152C62 140 138 140 138 152C138 190 120 232 100 236C80 232 62 190 62 152Z" fill="url(#sm-robot-shell)" />
          <rect x="80" y="134" width="40" height="9" rx="4" fill="#6b6385" />
          <g class="head">
            <ellipse cx="100" cy="80" rx="62" ry="57" fill="url(#sm-robot-shell)" />
            <ellipse cx="100" cy="85" rx="48" ry="40" fill="url(#sm-robot-visor)" />
            <g class="eyes" filter="url(#sm-robot-glow)">
              <circle cx="80" cy="80" r="8" />
              <circle cx="120" cy="80" r="8" />
            </g>
            <path class="mouth" d="M93 96h14a7 7 0 0 1-14 0z" />
          </g>
        </g>
      </g>
    </svg>
  `,
  styles: `
    :host { display: block; }
    svg { display: block; width: 100%; height: auto; overflow: visible; }

    .float { animation: float 3.2s ease-in-out infinite; }
    .shadow { fill: #7c5cd6; opacity: 0.25; transform-box: fill-box; transform-origin: center; animation: shadow 3.2s ease-in-out infinite; }
    .head { transform-box: fill-box; transform-origin: 50% 90%; animation: tilt 6.4s ease-in-out infinite; }
    .arm { transform-box: fill-box; transform-origin: 50% 0; animation: swing 3.2s ease-in-out infinite; }
    .arm.right { animation-direction: reverse; }
    .eyes { fill: #f1e6ff; transform-box: fill-box; transform-origin: center; animation: blink 4.5s infinite; }
    .mouth { fill: #f1e6ff; }
    .bubble { animation: float 3.2s ease-in-out -1s infinite; }
    .dot { fill: #1c1338; transform-box: fill-box; transform-origin: center; }
    :host(.thinking) .dot { animation: bounce 0.9s ease-in-out infinite; }
    :host(.thinking) .dot:nth-of-type(2) { animation-delay: 0.15s; }
    :host(.thinking) .dot:nth-of-type(3) { animation-delay: 0.3s; }

    @keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-12px); } }
    @keyframes shadow { 0%, 100% { transform: scale(1); opacity: 0.25; } 50% { transform: scale(0.75); opacity: 0.15; } }
    @keyframes tilt { 0%, 100% { transform: rotate(-3deg); } 50% { transform: rotate(3deg); } }
    @keyframes swing { 0%, 100% { transform: rotate(-6deg); } 50% { transform: rotate(8deg); } }
    @keyframes blink { 0%, 92%, 100% { transform: scaleY(1); } 95% { transform: scaleY(0.1); } }
    @keyframes bounce { 0%, 100% { transform: translateY(0); } 40% { transform: translateY(-6px); } }

    @media (prefers-reduced-motion: reduce) {
      *, :host(.thinking) .dot { animation: none !important; }
    }
  `,
})
export class RobotComponent {
  /** The agent is preparing an answer. */
  readonly thinking = input(false);
}
