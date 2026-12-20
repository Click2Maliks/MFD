import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { RiskLevel } from '@abcfinserve/shared-models';
import { BadgeComponent } from '@abcfinserve/shared-ui';
import type { BadgeTone } from '@abcfinserve/shared-ui';

import { sipFutureValue } from '../../core/calculators';
import { formatCr, formatInr, formatNav } from '../../core/format';
import { FundService } from '../../core/fund.service';

interface SparkPoints {
  readonly line: string;
  readonly area: string;
}

const RISK_TONES: Readonly<Record<RiskLevel, BadgeTone>> = {
  Low: 'green',
  'Low to Moderate': 'green',
  Moderate: 'amber',
  'Moderately High': 'amber',
  High: 'red',
  'Very High': 'red',
};

/** Scheme detail page: NAV trend, returns vs category, facts, holdings and SIP illustration. */
@Component({
  selector: 'investor-fund-detail',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, BadgeComponent],
  templateUrl: './fund-detail.component.html',
})
export class FundDetailComponent {
  private readonly fundService = inject(FundService);

  /** Route parameter bound via withComponentInputBinding. */
  readonly code = input.required<string>();

  protected readonly fund = computed(() => this.fundService.byCode(this.code()));

  protected readonly riskTone = computed<BadgeTone>(() => {
    const fund = this.fund();
    return fund ? RISK_TONES[fund.risk] : 'neutral';
  });

  protected readonly stars = computed(() => {
    const fund = this.fund();
    return fund ? '\u2605'.repeat(fund.rating) + '\u2606'.repeat(5 - fund.rating) : '';
  });

  protected readonly spark = computed<SparkPoints>(() => {
    const history = this.fund()?.navHistory ?? [];
    if (history.length < 2) {
      return { line: '', area: '' };
    }
    const width = 640;
    const height = 180;
    const pad = 10;
    const navs = history.map((point) => point.nav);
    const min = Math.min(...navs);
    const max = Math.max(...navs);
    const span = max - min || 1;
    const points = history.map((point, index) => {
      const x = pad + (index * (width - 2 * pad)) / (history.length - 1);
      const y = height - pad - ((point.nav - min) / span) * (height - 2 * pad);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });
    const line = points.join(' ');
    return {
      line,
      area: `${pad},${height - pad} ${line} ${width - pad},${height - pad}`,
    };
  });

  // SIP illustration state.
  protected readonly sipAmount = signal(10_000);
  protected readonly sipYears = signal(10);
  protected readonly sipRate = computed(() => Math.max(this.fund()?.returns.y3 ?? 12, 6));
  protected readonly sipIllustration = computed(() => {
    const fund = this.fund();
    if (!fund) {
      return null;
    }
    return sipFutureValue(this.sipAmount(), this.sipRate(), this.sipYears());
  });

  protected readonly fmt = { inr: formatInr, nav: formatNav, cr: formatCr };

  protected onSipAmount(event: Event): void {
    this.sipAmount.set(Math.max(500, Number((event.target as HTMLInputElement).value) || 0));
  }

  protected onSipYears(event: Event): void {
    this.sipYears.set(Math.max(1, Number((event.target as HTMLInputElement).value) || 1));
  }
}
