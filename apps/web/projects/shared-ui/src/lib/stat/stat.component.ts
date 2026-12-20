import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Stat tile with a big violet value and a muted label. */
@Component({
  selector: 'shared-ui-stat',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="stat">
      <div class="stat__value">{{ value() }}</div>
      <div class="stat__label">{{ label() }}</div>
    </div>
  `,
})
export class StatComponent {
  readonly value = input.required<string>();
  readonly label = input.required<string>();
}
