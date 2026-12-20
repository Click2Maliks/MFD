import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { Fund, RiskLevel } from '@abcfinserve/shared-models';

import { BadgeComponent } from '../badge/badge.component';

type RiskTone = 'green' | 'amber' | 'red';

/** SEBI riskometer level to badge tone mapping. */
const RISK_TONES: Readonly<Record<RiskLevel, RiskTone>> = {
  Low: 'green',
  'Low to Moderate': 'green',
  Moderate: 'amber',
  'Moderately High': 'amber',
  High: 'red',
  'Very High': 'red',
};

/**
 * Compact fund summary card used on the home and funds pages.
 * Styling comes from the app global stylesheet (.fund-card__* classes).
 */
@Component({
  selector: 'shared-ui-fund-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, BadgeComponent],
  template: `
    <article class="fund-card">
      <div class="fund-card__top">
        <div>
          <h3 class="fund-card__name">{{ fund().name }}</h3>
          <p class="fund-card__amc">{{ fund().amc }}</p>
        </div>
        <span class="fund-card__rating" [attr.aria-label]="'Rated ' + fund().rating + ' of 5'">
          {{ stars() }}
        </span>
      </div>

      <div class="fund-card__badges">
        <shared-ui-badge tone="neutral">{{ fund().category }}</shared-ui-badge>
        <shared-ui-badge [tone]="riskTone()">{{ fund().risk }}</shared-ui-badge>
      </div>

      <div class="fund-card__navrow">
        <div>
          <span class="fund-card__navlabel">NAV on {{ fund().navDate }}</span>
          <div class="fund-card__nav">&#8377;{{ fund().nav.toFixed(2) }}</div>
        </div>
        <span [class.up]="isUp()" [class.down]="!isUp()">{{ changeText() }}</span>
      </div>

      <div class="fund-card__returns">
        <div class="fund-card__ret">
          <span class="fund-card__retlabel">1Y</span>
          <span
            class="fund-card__retvalue"
            [class.up]="fund().returns.y1 >= 0"
            [class.down]="fund().returns.y1 < 0"
          >
            {{ fund().returns.y1 }}%
          </span>
        </div>
        <div class="fund-card__ret">
          <span class="fund-card__retlabel">3Y</span>
          <span
            class="fund-card__retvalue"
            [class.up]="fund().returns.y3 >= 0"
            [class.down]="fund().returns.y3 < 0"
          >
            {{ fund().returns.y3 }}%
          </span>
        </div>
        <div class="fund-card__ret">
          <span class="fund-card__retlabel">5Y</span>
          <span
            class="fund-card__retvalue"
            [class.up]="fund().returns.y5 >= 0"
            [class.down]="fund().returns.y5 < 0"
          >
            {{ fund().returns.y5 }}%
          </span>
        </div>
      </div>

      <div class="fund-card__meta">
        <span>AUM &#8377;{{ formatInr(fund().aumCr) }} Cr</span>
        <span>TER {{ fund().expenseRatio }}%</span>
        <span>Min SIP &#8377;{{ formatInr(fund().minSip) }}</span>
      </div>

      <a class="fund-card__cta" [routerLink]="['/funds', fund().code]">View fund &rarr;</a>
    </article>
  `,
})
export class FundCardComponent {
  readonly fund = input.required<Fund>();

  private readonly inr = new Intl.NumberFormat('en-IN');

  protected readonly riskTone = computed<RiskTone>(() => RISK_TONES[this.fund().risk]);

  protected readonly isUp = computed(() => this.fund().navChangePercent >= 0);

  protected readonly changeText = computed(() => {
    const change = this.fund().navChangePercent;
    return `${change >= 0 ? '+' : ''}${change.toFixed(2)}%`;
  });

  protected readonly stars = computed(() => {
    const rating = this.fund().rating;
    return '\u2605'.repeat(rating) + '\u2606'.repeat(5 - rating);
  });

  protected formatInr(value: number): string {
    return this.inr.format(value);
  }
}
