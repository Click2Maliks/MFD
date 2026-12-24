import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FundCardComponent, SectionTitleComponent, StatComponent } from '@abcfinserve/shared-ui';

import { sipFutureValue } from '../../core/calculators';
import { formatInr } from '../../core/format';
import { FundService } from '../../core/fund.service';

/** One tile in the home-page goal grid; each tile links to its calculator. */
interface GoalTeaser {
  readonly slug: string;
  readonly name: string;
  readonly blurb: string;
  readonly icon: string;
  readonly tone: string;
}

/**
 * Marketing landing page: hero with the Rs-10-a-day SIP spotlight, trust
 * stats, product cards, goal grid, curated fund spotlight, interactive SIP
 * teaser, differentiators, process and social proof.
 */
@Component({
  selector: 'investor-home',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, FundCardComponent, SectionTitleComponent, StatComponent],
  templateUrl: './home.component.html',
})
export class HomeComponent {
  private readonly fundService = inject(FundService);

  protected readonly featuredFunds = this.fundService.featured(6);

  protected readonly fmt = { inr: formatInr };

  protected readonly stats: readonly { readonly value: string; readonly label: string }[] = [
    { value: '24,500+', label: 'Investors served' },
    { value: '\u20B91,250 Cr+', label: 'Assets advised' },
    { value: '18,300+', label: 'SIPs live' },
    { value: '40+', label: 'AMCs on platform' },
  ];

  // Goal grid: every tile deep-links into its Goal Planning calculator at
  // /tools/<slug>, so a visitor prices the goal before picking funds.
  // Slugs must stay in sync with defs-goal-planning.ts in the tools feature.
  protected readonly goals: readonly GoalTeaser[] = [
    {
      slug: 'retirement-corpus-calculator',
      name: 'Retirement',
      blurb: 'Price the corpus that funds your retired years, then start the SIP that builds it.',
      icon: 'RET',
      tone: 'mint',
    },
    {
      slug: 'fire-number-calculator',
      name: 'Financial independence',
      blurb: 'Find your FIRE number and how many years stand between you and it.',
      icon: 'FIRE',
      tone: 'sky',
    },
    {
      slug: 'child-education-calculator',
      name: 'Child\u2019s education',
      blurb: 'Beat double-digit education inflation with a plan priced at today\u2019s course fees.',
      icon: 'EDU',
      tone: 'latte',
    },
    {
      slug: 'child-marriage-calculator',
      name: 'Child\u2019s marriage',
      blurb: 'A long runway turns small monthly SIPs into a proper wedding fund.',
      icon: 'WED',
      tone: 'blush',
    },
    {
      slug: 'emergency-fund-calculator',
      name: 'Emergency fund',
      blurb: 'Build the six-month buffer that keeps your SIPs alive in a bad month.',
      icon: 'EMG',
      tone: 'ice',
    },
    {
      slug: 'dream-home-calculator',
      name: 'Dream home',
      blurb: 'Down payment, EMI and the SIP for both - worked out in one place.',
      icon: 'HOME',
      tone: 'peach',
    },
    {
      slug: 'car-purchase-calculator',
      name: 'New car',
      blurb: 'Fund the upgrade with savings first and the shortest sensible loan.',
      icon: 'CAR',
      tone: 'rose',
    },
    {
      slug: 'vacation-fund-calculator',
      name: 'Vacation',
      blurb: 'Pay for the trip with SIPs, not with next month\u2019s credit-card bill.',
      icon: 'TRIP',
      tone: 'mint',
    },
    {
      slug: 'inflation-impact-calculator',
      name: 'Beat inflation',
      blurb: 'See what today\u2019s costs become in 20 years, and the returns it takes to stay ahead.',
      icon: 'INF',
      tone: 'sky',
    },
  ];

  // Hero product: the Rs-10-a-day SIP spotlight inside the hero panel. The
  // whole card links to /tools/sip-calculator with amount=300&years=20&rate=12
  // query params, and the projection below comes from the same engine the
  // tools page runs, so the card can never drift from what the calculator
  // shows for those inputs. Rs10 a day is Rs300 a month.
  protected readonly tenADay = sipFutureValue(300, 12, 20);

  // SIP teaser state.
  protected readonly amount = signal(10_000);
  protected readonly years = signal(10);
  protected readonly rate = signal(12);
  protected readonly sipPreview = computed(() =>
    sipFutureValue(this.amount(), this.rate(), this.years()),
  );
  protected readonly investedShare = computed(() => {
    const result = this.sipPreview();
    return result.total > 0 ? Math.round((result.invested / result.total) * 100) : 0;
  });
  protected readonly gainShare = computed(() => 100 - this.investedShare());

  protected onAmount(event: Event): void {
    this.amount.set(Number((event.target as HTMLInputElement).value) || 0);
  }

  protected onYears(event: Event): void {
    this.years.set(Number((event.target as HTMLInputElement).value) || 1);
  }

  protected onRate(event: Event): void {
    this.rate.set(Number((event.target as HTMLInputElement).value) || 0);
  }
}
