import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SiteFooterComponent, SiteHeaderComponent } from '@abcfinserve/shared-ui';

@Component({
  selector: 'investor-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, SiteHeaderComponent, SiteFooterComponent],
  template: `
    <shared-ui-site-header />
    <main class="app-main">
      <router-outlet />
    </main>
    <shared-ui-site-footer />
  `,
})
export class AppComponent {}
