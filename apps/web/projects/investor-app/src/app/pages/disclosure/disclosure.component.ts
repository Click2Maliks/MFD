import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Statutory and practice disclosures. */
@Component({
  selector: 'investor-disclosure',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  templateUrl: './disclosure.component.html',
})
export class DisclosureComponent {}
