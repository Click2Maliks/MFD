import { Injectable, signal } from '@angular/core';
import type { Fund, FundCategory } from '@abcfinserve/shared-models';

import { CATEGORY_ORDER } from './categories';
import { FUND_CATALOG } from './fund-data';

export type CategoryFilter = 'All' | FundCategory;
export type SortKey = 'r1' | 'r3' | 'r5' | 'aum';

/**
 * Signal-based fund store. Today it serves the demo catalog synchronously;
 * tomorrow the same interface is backed by the REST API (shared-api) with
 * resource()-based loading, without touching any page component.
 */
@Injectable({ providedIn: 'root' })
export class FundService {
  private readonly fundsSignal = signal<readonly Fund[]>(FUND_CATALOG);

  /** All listed schemes as a readonly signal store. */
  readonly funds = this.fundsSignal.asReadonly();

  /** Filter chips for the funds page ('All' first, then canonical category order). */
  readonly categoryFilters: readonly CategoryFilter[] = ['All', ...CATEGORY_ORDER];

  byCode(code: string): Fund | undefined {
    return this.funds().find((fund) => fund.code === code);
  }

  /** Top schemes by 3Y annualised return - used for the home page spotlight. */
  featured(count = 6): Fund[] {
    return [...this.funds()].sort((a, b) => b.returns.y3 - a.returns.y3).slice(0, count);
  }
}
