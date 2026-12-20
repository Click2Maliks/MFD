import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FundCardComponent, SectionTitleComponent, StatComponent } from '@abcfinserve/shared-ui';

import { sipFutureValue } from '../../core/calculators';
import { formatInr } from '../../core/format';
import { FundService } from '../../core/fund.service';

/**
 * Marketing landing page: hero, trust stats, product cards, curated fund
 * spotlight, interactive SIP teaser, differentiators, process and social proof.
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
