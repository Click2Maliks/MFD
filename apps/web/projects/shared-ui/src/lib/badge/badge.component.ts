import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type BadgeTone = 'teal' | 'violet' | 'green' | 'amber' | 'red' | 'neutral' | 'deep';

/**
 * Pill badge. Tone classes come from the app global stylesheet
 * (.badge, .badge--green, .badge--amber, ... in the fibe.in theme).
 * 'teal' is the brand default; 'violet' remains a legacy alias for it.
 */
@Component({
  selector: 'shared-ui-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="badge"
      [class.badge--green]="tone() === 'green'"
      [class.badge--amber]="tone() === 'amber'"
      [class.badge--red]="tone() === 'red'"
      [class.badge--neutral]="tone() === 'neutral'"
      [class.badge--deep]="tone() === 'deep'"
    >
      <ng-content />
    </span>
  `,
})
export class BadgeComponent {
  readonly tone = input<BadgeTone>('teal');
}
