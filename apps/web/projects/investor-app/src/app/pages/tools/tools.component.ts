import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';

import { formatInr, formatInrCompact, formatMonths, formatNumber } from '../../core/format';
import { CalcCategory, CalcDef, CalcField, CalcResult } from './calculators/calc-types';
import { ALL_CALCULATORS, CALCULATOR_BY_SLUG, CALCULATOR_CATEGORIES } from './calculators/registry';

interface CalcGroup {
  category: CalcCategory;
  items: CalcDef[];
}

/**
 * Calculator hub. Without a slug the page lists all 44 calculators grouped by
 * category with search; with a slug it renders the matching CalcDef generically
 * (sliders + results + insight), so adding a calculator never touches markup.
 */
@Component({
  selector: 'investor-tools',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  templateUrl: './tools.component.html',
})
export class ToolsComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly title = inject(Title);

  /** Route slug; null on the /tools hub that lists every calculator. */
  protected readonly slug = toSignal(this.route.paramMap.pipe(map((p) => p.get('slug'))), {
    initialValue: null as string | null,
  });

  /** URL query params; deep links (the home-page hero product) can prefill inputs. */
  protected readonly queryParams = toSignal(
    this.route.queryParamMap.pipe(
      map((q) => {
        const params: Record<string, string> = {};
        for (const key of q.keys) {
          const value = q.get(key);
          if (value !== null) {
            params[key] = value;
          }
        }
        return params;
      }),
    ),
    { initialValue: {} as Record<string, string> },
  );

  protected readonly active = computed<CalcDef | null>(() => {
    const s = this.slug();
    return s ? (CALCULATOR_BY_SLUG[s] ?? null) : null;
  });

  protected readonly categories = CALCULATOR_CATEGORIES;
  protected readonly totalCount = ALL_CALCULATORS.length;

  protected readonly query = signal('');
  protected readonly cat = signal('all');

  /** Current inputs of the active calculator, keyed by CalcField.key. */
  protected readonly values = signal<Record<string, number>>({});

  protected readonly visibleGroups = computed<CalcGroup[]>(() => {
    const q = this.query().trim().toLowerCase();
    const cat = this.cat();
    return CALCULATOR_CATEGORIES.filter((c) => cat === 'all' || cat === c.id)
      .map((category) => ({
        category,
        items: ALL_CALCULATORS.filter(
          (c) =>
            c.category.id === category.id &&
            (q === '' || `${c.name} ${c.tagline}`.toLowerCase().includes(q)),
        ),
      }))
      .filter((group) => group.items.length > 0);
  });

  protected readonly results = computed<CalcResult[]>(() => {
    const def = this.active();
    return def ? def.compute(this.values()) : [];
  });

  protected readonly insight = computed(() => {
    const def = this.active();
    return def?.insight ? def.insight(this.values(), this.results()) : '';
  });

  protected readonly prev = computed<CalcDef | null>(() => this.neighbour(-1));
  protected readonly next = computed<CalcDef | null>(() => this.neighbour(1));

  constructor() {
    // Reset the input map, page title and scroll position whenever the active
    // calculator changes (including arriving from the hub listing). Query
    // params participate too, so deep links re-prefill when they change.
    effect(() => {
      const def = this.active();
      const params = this.queryParams();
      this.title.setTitle(def ? `${def.name} | ABC FinServe` : 'Calculators | ABC FinServe');
      if (def) {
        const values: Record<string, number> = {};
        for (const field of def.inputs) {
          values[field.key] = this.initialValue(field, params);
        }
        this.values.set(values);
        window.scrollTo({ top: 0 });
      }
    });
  }

  protected onQuery(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected setCat(id: string): void {
    this.cat.set(id);
  }

  /** Number of calculators in a category — shown on the chips and group headings. */
  protected countFor(id: string): number {
    return ALL_CALCULATORS.filter((c) => c.category.id === id).length;
  }

  protected onField(key: string, event: Event): void {
    const parsed = Number((event.target as HTMLInputElement).value);
    this.values.update((v) => ({ ...v, [key]: Number.isFinite(parsed) ? parsed : 0 }));
  }

  /** Label of the currently selected dropdown option. */
  protected optionLabel(field: CalcField, value: number): string {
    const match = field.options?.find((o) => o.value === value);
    return match ? match.label : String(value);
  }

  /** Slider readout: rupee fields get Indian formatting, others a suffix. */
  protected fieldDisplay(field: CalcField, value: number): string {
    if (field.prefix === '\u20B9') {
      return formatInr(value);
    }
    const shown = field.step < 1 ? value.toFixed(1) : String(value);
    return field.suffix ? `${shown} ${field.suffix}` : shown;
  }

  protected fmtResult(result: CalcResult): string {
    const value = result.value;
    switch (result.format ?? 'inr') {
      case 'inr-compact':
        return formatInrCompact(value);
      case 'pct':
        return `${value.toFixed(2)}%`;
      case 'num':
        return formatNumber(value);
      case 'months':
        return formatMonths(value);
      case 'inr':
      default:
        return formatInr(value);
    }
  }

  /**
   * A field's starting value: its default, overridden by a matching query
   * param (the home-page hero product links
   * /tools/sip-calculator?amount=300&years=20&rate=12). Out-of-range values
   * are clamped to the slider bounds and snapped to the step grid so the
   * runner always renders a valid position.
   */
  private initialValue(field: CalcField, params: Record<string, string>): number {
    const raw = params[field.key];
    if (raw === undefined || raw === '') {
      return field.default;
    }
    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) {
      return field.default;
    }
    const clamped = Math.min(field.max, Math.max(field.min, parsed));
    const snapped = field.min + Math.round((clamped - field.min) / field.step) * field.step;
    return Number(snapped.toFixed(2));
  }

  private neighbour(offset: number): CalcDef | null {
    const def = this.active();
    if (!def) {
      return null;
    }
    const index = ALL_CALCULATORS.indexOf(def);
    const target = index + offset;
    return index >= 0 && target >= 0 && target < ALL_CALCULATORS.length
      ? ALL_CALCULATORS[target]
      : null;
  }
}
