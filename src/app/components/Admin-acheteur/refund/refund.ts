import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BuyerReturn, BuyerService } from '../../../core/services/buyer.service';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { HlmButtonImports } from '@spartan-ng/helm/button';

@Component({
  imports: [DatePipe, RouterLink, HlmSkeletonImports, HlmButtonImports],
  selector: 'app-refund',
  styleUrl: './refund.css',
  templateUrl: './refund.html',
})
export class Refund {
  private readonly buyerService = inject(BuyerService);
  readonly returns = signal<BuyerReturn[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly currentPage = signal(1);
  readonly lastPage = signal(1);

  constructor() {
    this.loadReturns();
  }

  loadReturns(page = this.currentPage()): void {
    this.error.set('');
    this.loading.set(true);
    this.buyerService.getReturns(page).subscribe({
      next: ({ returns }) => {
        this.returns.set(returns.data ?? []);
        this.currentPage.set(returns.current_page ?? page);
        this.lastPage.set(returns.last_page ?? 1);
        this.loading.set(false);
      },
      error: () => { this.error.set('Impossible de charger vos demandes de retour.'); this.loading.set(false); },
    });
  }

  statusTone(status: string): string {
    const tones: Record<string, string> = {
      en_attente: 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300',
      accepte: 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300',
      en_cours: 'border-indigo-200 bg-indigo-50 text-indigo-800 dark:border-indigo-900/60 dark:bg-indigo-950/40 dark:text-indigo-300',
      refuse: 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300',
      termine: 'border-cyan-200 bg-cyan-50 text-cyan-800 dark:border-cyan-900/60 dark:bg-cyan-950/40 dark:text-cyan-300',
    };
    return tones[status.toLowerCase()] ?? 'border-slate-200 bg-slate-100 text-slate-700 dark:border-white/10 dark:bg-slate-800 dark:text-slate-300';
  }

  statusLabel(status: string): string {
    const labels: Record<string, string> = {
      en_attente: 'En attente',
      accepte: 'Accepté',
      en_cours: 'En cours de traitement',
      refuse: 'Refusé',
      termine: 'Terminé',
    };
    return labels[status.toLowerCase()] ?? status.replaceAll('_', ' ');
  }
}
