import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { BuyerDashboard, BuyerService } from '../../../core/services/buyer.service';

@Component({
  imports: [DatePipe, DecimalPipe, RouterLink, HlmButtonImports, HlmSkeletonImports],
  selector: 'app-dashbord',
  styleUrl: './dashbord.css',
  templateUrl: './dashbord.html',
})
export class Dashbord {
  private readonly buyerService = inject(BuyerService);
  readonly dashboard = signal<BuyerDashboard | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');

  constructor() {
    this.buyerService.getDashboard().subscribe({
      next: (dashboard) => {
        this.dashboard.set(dashboard);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Impossible de charger le résumé de votre compte.');
        this.loading.set(false);
      },
    });
  }

  statusLabel(status: string): string {
    const labels: Record<string, string> = {
      en_attente: 'En attente',
      en_cours: 'En cours',
      termine: 'Terminée',
      annule: 'Annulée',
      rejete: 'Rejetée',
    };
    return labels[status.toLowerCase()] ?? status.replaceAll('_', ' ');
  }

  statusTone(status: string): string {
    const tones: Record<string, string> = {
      en_attente: 'bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300',
      en_cours: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-300',
      termine: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300',
      annule: 'bg-rose-100 text-rose-800 dark:bg-rose-950/50 dark:text-rose-300',
      rejete: 'bg-rose-100 text-rose-800 dark:bg-rose-950/50 dark:text-rose-300',
      confirmee: 'bg-blue-100 text-blue-800 dark:bg-blue-950/50 dark:text-blue-300',
      en_preparation: 'bg-violet-100 text-violet-800 dark:bg-violet-950/50 dark:text-violet-300',
      expediee: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-300',
      livree: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300',
      annulee: 'bg-rose-100 text-rose-800 dark:bg-rose-950/50 dark:text-rose-300',
    };

    return tones[status.toLowerCase()] ?? 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';
  }

  loyaltyProgress(points: number | string | undefined): number {
    const parsedPoints = Number(points ?? 0);
    return Number.isFinite(parsedPoints) ? Math.min(parsedPoints / 500 * 100, 100) : 0;
  }
}
