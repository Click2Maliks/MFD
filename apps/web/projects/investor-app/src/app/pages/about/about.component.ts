import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SectionTitleComponent, StatComponent } from '@abcfinserve/shared-ui';

/** Firm story, values and a contact CTA. */
@Component({
  selector: 'investor-about',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, SectionTitleComponent, StatComponent],
  templateUrl: './about.component.html',
})
export class AboutComponent {}
