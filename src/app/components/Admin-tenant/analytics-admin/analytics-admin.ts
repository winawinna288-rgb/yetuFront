import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { areaY, barX, defineChart, dot, type ChartPoint } from '@tanstack/charts';
import { pie, polar, radialArc } from '@tanstack/charts/polar';
import { scaleBand } from '@tanstack/charts/scales/band';
import { scaleLinear } from '@tanstack/charts/scales/linear';
import { scalePoint } from '@tanstack/charts/scales/point';
import { tooltip } from '@tanstack/charts/tooltip';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmChartImports, HLM_CHART_THEME, hlmChartTooltip } from '@spartan-ng/helm/chart';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { TenantAdminService, TenantVisitorAnalytics } from '../../../core/services/tenant-admin.service';

interface VisitorActivity {
  id: string;
  event_type: string;
  url: string | null;
  occurred_at: string | null;
  visitor?: { country_code?: string | null; device_type?: string | null } | null;
}

interface DailyVisitPoint {
  day: string;
  visitors: number;
}

interface TopPagePoint {
  page: string;
  views: number;
}

interface EventTypePoint {
  type: string;
  count: number;
}

interface ActivityBubblePoint {
  id: string;
  dayIndex: number;
  dayLabel: string;
  eventType: string;
  deviceType: string;
  count: number;
  sourceActivities: readonly VisitorActivity[];
}

const CHART_COLORS = ['#10b981', '#06b6d4', '#6366f1', '#f59e0b', '#f43f5e', '#8b5cf6'];

@Component({
  selector: 'app-analytics-admin',
  imports: [DatePipe, DecimalPipe, HlmButtonImports, HlmChartImports, HlmSkeletonImports],
  styleUrl: './analytics-admin.css',
  templateUrl: './analytics-admin.html',
})
export class AnalyticsAdmin {
  private readonly tenantAdmin = inject(TenantAdminService);
  readonly analytics = signal<TenantVisitorAnalytics | null>(null);
  readonly activities = signal<VisitorActivity[]>([]);
  readonly focusedActivityPoint = signal<ActivityBubblePoint | null>(null);
  readonly selectedActivityPoint = signal<ActivityBubblePoint | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly analyticsError = signal('');
  readonly activitiesError = signal('');

  readonly dailyVisitRows = computed<DailyVisitPoint[]>(() =>
    (this.analytics()?.visitsByDay ?? [])
      .map((row) => ({ day: this.shortDate(row.date), visitors: Number(row.count) || 0 })),
  );

  readonly topPageRows = computed<TopPagePoint[]>(() =>
    (this.analytics()?.topPages ?? [])
      .map((row) => ({ page: this.shortPath(row.url), views: Number(row.views) || 0 }))
      .filter((row) => row.views > 0)
      .sort((first, second) => second.views - first.views),
  );

  readonly eventTypeRows = computed<EventTypePoint[]>(() => {
    const counts = new Map<string, number>();
    for (const activity of this.activities()) {
      const type = this.eventTypeLabel(activity.event_type);
      counts.set(type, (counts.get(type) ?? 0) + 1);
    }
    return [...counts.entries()].map(([type, count]) => ({ type, count })).sort((first, second) => second.count - first.count);
  });

  readonly activityBubbleRows = computed<ActivityBubblePoint[]>(() => {
    const grouped = new Map<string, {
      dayKey: string;
      dayLabel: string;
      eventType: string;
      deviceType: string;
      sourceActivities: VisitorActivity[];
    }>();

    for (const activity of this.activities()) {
      if (!activity.occurred_at) continue;
      const date = new Date(activity.occurred_at);
      if (Number.isNaN(date.getTime())) continue;

      const dayKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      const eventType = this.eventTypeLabel(activity.event_type);
      const deviceType = activity.visitor?.device_type?.trim() || 'Inconnu';
      const id = `${dayKey}:${eventType}:${deviceType}`;
      const existing = grouped.get(id);

      if (existing) {
        existing.sourceActivities.push(activity);
      } else {
        grouped.set(id, {
          dayKey,
          dayLabel: date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }),
          eventType,
          deviceType,
          sourceActivities: [activity],
        });
      }
    }

    const dayKeys = [...new Set([...grouped.values()].map((row) => row.dayKey))].sort();
    const dayIndexByKey = new Map(dayKeys.map((dayKey, index) => [dayKey, index + 1]));

    return [...grouped.entries()]
      .map(([id, row]) => ({
        id,
        dayIndex: dayIndexByKey.get(row.dayKey) ?? 0,
        dayLabel: row.dayLabel,
        eventType: row.eventType,
        deviceType: row.deviceType,
        count: row.sourceActivities.length,
        sourceActivities: row.sourceActivities,
      }))
      .sort((first, second) => first.dayIndex - second.dayIndex || first.eventType.localeCompare(second.eventType));
  });

  readonly activityDeviceSegments = computed(() =>
    [...new Set(this.activityBubbleRows().map((row) => row.deviceType))].sort(),
  );

  readonly activityBubbleOptions = computed(() => {
    const rows = this.activityBubbleRows();
    const deviceSegments = this.activityDeviceSegments();
    const maxCount = Math.max(1, ...rows.map((row) => row.count));

    return {
      definition: defineChart({
        marks: [dot(rows, {
          id: 'activity-volume',
          x: 'dayIndex',
          y: 'eventType',
          r: 'count',
          rScale: (count) => 4 + Math.sqrt(count / maxCount) * 14,
          color: 'deviceType',
          key: 'id',
          stroke: '#ffffff',
          strokeWidth: 1.5,
        })],
        scales: {
          x: { scale: scaleLinear, nice: true, grid: true, axis: { label: 'Jour observé' } },
          y: { scale: () => scalePoint<string>().padding(0.45), axis: { label: 'Type d’événement' } },
        },
        color: { domain: deviceSegments, range: CHART_COLORS },
        theme: HLM_CHART_THEME,
      }, {
        tooltip: {
          use: tooltip,
          content: (points) => {
            const point = points[0];
            const row = point?.datum;
            if (!row) return { title: 'Activité', rows: [] };
            return {
              title: `${row.eventType} · ${row.dayLabel}`,
              color: point.color,
              rows: [
                { label: 'Appareil', value: row.deviceType },
                { label: 'Événements', value: String(row.count) },
                { label: 'Lignes API conservées', value: String(row.sourceActivities.length) },
              ],
            };
          },
        },
      }),
      height: 300,
      ariaLabel: 'Volume des événements de la boutique par jour, type et appareil',
      onFocusChange: (point: ChartPoint<ActivityBubblePoint, number, string> | null) => this.focusedActivityPoint.set(point?.datum ?? null),
      onSelect: (point: ChartPoint<ActivityBubblePoint, number, string> | null) => this.selectedActivityPoint.set(point?.datum ?? null),
    };
  });

  readonly visitsChartOptions = computed(() => {
    const rows = this.dailyVisitRows();
    return {
      definition: defineChart({
        marks: [areaY(rows, { x: 'day', y: 'visitors', key: 'day', fill: CHART_COLORS[0], fillOpacity: 0.2, stroke: CHART_COLORS[0], strokeWidth: 2 })],
        scales: {
          x: { scale: () => scalePoint<string>().padding(0.2) },
          y: { scale: scaleLinear, nice: true, grid: true, axis: { label: 'Visiteurs' } },
        },
        theme: HLM_CHART_THEME,
      }, { tooltip: hlmChartTooltip() }),
      height: 280,
      ariaLabel: 'Nombre de visiteurs par jour sur les 30 derniers jours',
    };
  });

  readonly pagesChartOptions = computed(() => {
    const rows = this.topPageRows();
    return {
      definition: defineChart({
        marks: [barX(rows, { x: 'views', y: 'page', key: 'page', fill: CHART_COLORS[1], radius: 4, inset: 2 })],
        scales: {
          x: { scale: scaleLinear, nice: true, grid: true, axis: { label: 'Vues' } },
          y: { scale: () => scaleBand<string>().domain(rows.map((row) => row.page)).padding(0.18) },
        },
        theme: HLM_CHART_THEME,
      }, { tooltip: hlmChartTooltip() }),
      height: Math.max(260, rows.length * 46),
      ariaLabel: 'Pages de la boutique les plus consultées',
    };
  });

  readonly eventTypesChartOptions = computed(() => {
    const rows = this.eventTypeRows();
    const slices = pie(rows, { value: 'count' });
    return {
      definition: defineChart({
        marks: [polar({
          inset: 8,
          radiusRatio: 0.86,
          marks: [radialArc(slices, { innerRadius: ({ radius }) => radius * 0.55, cornerRadius: 4, color: 'type', key: 'type' })],
          scales: { angle: null, radius: null },
        })],
        scales: { x: null, y: null },
        color: { domain: rows.map((row) => row.type), range: CHART_COLORS },
        theme: HLM_CHART_THEME,
      }, { tooltip: hlmChartTooltip() }),
      height: 280,
      ariaLabel: 'Répartition des types d’événements récents',
    };
  });

  constructor() {
    this.loadData();
  }

  loadData(): void {
    this.loading.set(true);
    this.error.set('');
    this.analyticsError.set('');
    this.activitiesError.set('');
    this.focusedActivityPoint.set(null);
    this.selectedActivityPoint.set(null);

    forkJoin({
      analytics: this.tenantAdmin.getVisitorAnalytics().pipe(catchError(() => of(null))),
      activities: this.tenantAdmin.getRecentActivities<VisitorActivity[]>().pipe(catchError(() => of(null))),
    }).subscribe(({ analytics, activities }) => {
      this.analytics.set(analytics);
      this.activities.set(activities ?? []);
      this.analyticsError.set(analytics ? '' : 'Les statistiques de fréquentation ne sont pas disponibles.');
      this.activitiesError.set(activities === null ? 'Les événements récents ne sont pas disponibles.' : '');
      if (!analytics && activities === null) {
        this.error.set('Impossible de charger les données d’activité de la boutique. Vérifiez votre session et le tenant actif.');
      }
      this.loading.set(false);
    });
  }

  eventTypeLabel(type: string): string {
    return type.replaceAll('_', ' ').replaceAll('-', ' ');
  }

  chartColor(index: number): string {
    return CHART_COLORS[index % CHART_COLORS.length];
  }

  private shortDate(value: string): string {
    const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
    return match ? `${match[3]}/${match[2]}` : value;
  }

  private shortPath(value: string): string {
    try {
      return new URL(value, window.location.origin).pathname || '/';
    } catch {
      return value.split('?')[0] || '/';
    }
  }
}
