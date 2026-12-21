import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/**
 * Jet-grey site footer (#1F1F1F - fibe.in bg-jet-grey) with platform,
 * company and contact columns plus the mandatory mutual fund disclosures.
 */
@Component({
  selector: 'shared-ui-site-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <footer class="site-footer">
      <div class="container site-footer__grid">
        <div>
          <a routerLink="/" class="brand brand--light">
            <span class="brand__mark">abc</span><span class="brand__name">finserve</span>
          </a>
          <p class="site-footer__blurb">
            Mutual fund distributor helping investors build wealth with disciplined,
            goal-based investing across equity, hybrid and debt funds.
          </p>
        </div>

        <div>
          <h4 class="site-footer__heading">Platform</h4>
          <a class="site-footer__link" routerLink="/funds">Explore funds</a>
          <a class="site-footer__link" routerLink="/tools">SIP &amp; lumpsum calculators</a>
          <a class="site-footer__link" routerLink="/signin">Sign in</a>
        </div>

        <div>
          <h4 class="site-footer__heading">Company</h4>
          <a class="site-footer__link" routerLink="/about">About us</a>
          <a class="site-footer__link" routerLink="/contact">Contact</a>
          <a class="site-footer__link" routerLink="/disclosures">Disclosures</a>
        </div>

        <div>
          <h4 class="site-footer__heading">Reach us</h4>
          <a class="site-footer__link" href="mailto:support@abcfinserve.com">
            support@abcfinserve.com
          </a>
          <p class="site-footer__muted">Mon&ndash;Sat, 9:30&ndash;18:30 IST</p>
        </div>
      </div>

      <div class="container site-footer__legal">
        <p>
          Mutual fund investments are subject to market risks. Read all scheme related documents
          carefully. Past performance is not indicative of future returns.
        </p>
        <p>
          ABC FinServe is a mutual fund distributor. Data shown on this site is representative
          demo data for illustration only and should not be treated as investment advice.
        </p>
        <p>&copy; {{ year }} ABC FinServe. All rights reserved.</p>
      </div>
    </footer>
  `,
})
export class SiteFooterComponent {
  protected readonly year = new Date().getFullYear();
}
