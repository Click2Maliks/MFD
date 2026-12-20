import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { Fund } from '@abcfinserve/shared-models';
import { FundCardComponent } from '@abcfinserve/shared-ui';

import { FundService, type CategoryFilter, type SortKey } from '../../core/fund.service';

/** Catalogue page with category chips, text search and sorting. */
@Component({
  selector: 'investor-funds',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, FundCardComponent],
  templateUrl: './funds.component.html',
})
export class FundsComponent {
  private readonly fundService = inject(FundService);

  protected readonly categoryFilters = this.fundService.categoryFilters;
  protected readonly category = signal<CategoryFilter>('All');
  protected readonly query = signal('');
  protected readonly sort = signal<SortKey>('r3');

  protected readonly filtered = computed(() => {
    const query = this.query().trim().toLowerCase();
    const category = this.category();
    const sort = this.sort();
    const list = this.fundService.funds().filter(
      (fund) =>
        (category === 'All' || fund.category === category) &&
        (query === '' ||
          fund.name.toLowerCase().includes(query) ||
          fund.amc.toLowerCase().includes(query)),
    );
    return [...list].sort((a, b) => sortValue(b, sort) - sortValue(a, sort));
  });

  protected setCategory(category: CategoryFilter): void {
    this.category.set(category);
  }

  protected onQuery(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected onSort(event: Event): void {
    this.sort.set((event.target as HTMLSelectElement).value as SortKey);
  }
}

function sortValue(fund: Fund, sort: SortKey): number {
  switch (sort) {
    case 'r1':
      return fund.returns.y1;
    case 'r5':
      return fund.returns.y5;
    case 'aum':
      return fund.aumCr;
    default:
      return fund.returns.y3;
  }
}
