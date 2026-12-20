import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { lumpsumFutureValue, sipFutureValue } from '../../core/calculators';
import { formatInr } from '../../core/format';

type CalcMode = 'sip' | 'lumpsum';

const SIP_AMOUNT_BOUNDS = { min: 500, max: 100_000, step: 500 } as const;
const LUMPSUM_AMOUNT_BOUNDS = { min: 5_000, max: 1_000_000, step: 5_000 } as const;

/** SIP and lumpsum projection calculators with shared sliders. */
@Component({
  selector: 'investor-tools',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  templateUrl: './tools.component.html',
})
export class ToolsComponent {
  protected readonly mode = signal<CalcMode>('sip');
  protected readonly amount = signal(10_000);
  protected readonly years = signal(10);
  protected readonly rate = signal(12);

  /** Slider bounds for the active mode, exposed for the template. */
  protected readonly bounds = computed(() =>
    this.mode() === 'sip' ? SIP_AMOUNT_BOUNDS : LUMPSUM_AMOUNT_BOUNDS,
  );

  protected readonly result = computed(() => {
    if (this.mode() === 'sip') {
      return sipFutureValue(this.amount(), this.rate(), this.years());
    }
    return lumpsumFutureValue(this.amount(), this.rate(), this.years());
  });

  protected readonly investedShare = computed(() => {
    const result = this.result();
    return result.total > 0 ? Math.round((result.invested / result.total) * 100) : 0;
  });
  protected readonly gainShare = computed(() => 100 - this.investedShare());

  protected readonly fmt = { inr: formatInr };

  protected setMode(mode: CalcMode): void {
    this.mode.set(mode);
    const bounds = this.bounds();
    this.amount.set(Math.min(bounds.max, Math.max(bounds.min, this.amount())));
  }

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
