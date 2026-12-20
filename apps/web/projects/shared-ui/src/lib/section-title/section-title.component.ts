import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Eyebrow + heading + optional description block used at the top of page sections. */
@Component({
  selector: 'shared-ui-section-title',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="section-title" [class.section-title--center]="center()">
      @if (eyebrow()) {
        <span class="section-title__eyebrow">{{ eyebrow() }}</span>
      }
      <h2 class="section-title__heading">{{ heading() }}</h2>
      @if (description()) {
        <p class="section-title__description">{{ description() }}</p>
      }
    </div>
  `,
})
export class SectionTitleComponent {
  readonly eyebrow = input<string>('');
  readonly heading = input.required<string>();
  readonly description = input<string>('');
  readonly center = input<boolean>(false);
}
