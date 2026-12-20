import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

interface NavLink {
  readonly path: string;
  readonly label: string;
  readonly exact: boolean;
}

/**
 * Sticky application header: brand mark, primary navigation and auth actions.
 * Styling comes from the app global stylesheet (.site-header*, .brand*, .site-nav*,
 * .menu-toggle* classes in the fibe.in theme).
 */
@Component({
  selector: 'shared-ui-site-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="site-header">
      <div class="container site-header__inner">
        <a routerLink="/" class="brand" (click)="closeMenu()">
          <span class="brand__mark">abc</span><span class="brand__name">finserve</span>
        </a>

        <nav
          class="site-nav"
          [class.site-nav--open]="menuOpen()"
          aria-label="Primary navigation"
        >
          @for (link of links; track link.path) {
            <a
              class="site-nav__link"
              [routerLink]="link.path"
              routerLinkActive="is-active"
              [routerLinkActiveOptions]="{ exact: link.exact }"
              (click)="closeMenu()"
            >
              {{ link.label }}
            </a>
          }

          <div class="site-nav__actions">
            <a class="btn btn--ghost btn--sm" routerLink="/signin" (click)="closeMenu()">
              Sign in
            </a>
            <a class="btn btn--primary btn--sm" routerLink="/signin" (click)="closeMenu()">
              Get started
            </a>
          </div>
        </nav>

        <button
          type="button"
          class="menu-toggle"
          (click)="toggleMenu()"
          [attr.aria-expanded]="menuOpen()"
          aria-label="Toggle navigation menu"
        >
          <span class="menu-toggle__bar"></span>
          <span class="menu-toggle__bar"></span>
          <span class="menu-toggle__bar"></span>
        </button>
      </div>
    </header>
  `,
})
export class SiteHeaderComponent {
  protected readonly menuOpen = signal(false);

  protected readonly links: readonly NavLink[] = [
    { path: '/', label: 'Home', exact: true },
    { path: '/funds', label: 'Funds', exact: false },
    { path: '/tools', label: 'Calculators', exact: false },
    { path: '/about', label: 'About', exact: false },
    { path: '/contact', label: 'Contact', exact: false },
  ];

  protected toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  protected closeMenu(): void {
    this.menuOpen.set(false);
  }
}
