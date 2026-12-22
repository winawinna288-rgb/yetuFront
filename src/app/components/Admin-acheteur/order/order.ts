import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BuyerOrder, BuyerService } from '../../../core/services/buyer.service';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { HlmButtonImports } from '@spartan-ng/helm/button';

@Component({
  imports: [DatePipe, DecimalPipe, RouterLink, HlmSkeletonImports, HlmButtonImports],
  selector: 'app-order',
  styleUrl: './order.css',
  templateUrl: './order.html',
})
export class Order {
  private readonly buyerService = inject(BuyerService);
  readonly orders = signal<BuyerOrder[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly currentPage = signal(1);
  readonly lastPage = signal(1);

  constructor() {
    this.loadOrders();
  }

  loadOrders(page = this.currentPage()): void {
    this.error.set('');
    this.loading.set(true);
    this.buyerService.getOrders(page).subscribe({
      next: ({ orders }) => {
        this.orders.set(orders.data ?? []);
        this.currentPage.set(orders.current_page ?? page);
        this.lastPage.set(orders.last_page ?? 1);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Impossible de charger vos commandes. Vérifiez votre connexion.');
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
      en_attente: 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300',
      en_cours: 'border-indigo-200 bg-indigo-50 text-indigo-800 dark:border-indigo-900/60 dark:bg-indigo-950/40 dark:text-indigo-300',
      termine: 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300',
      annule: 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300',
      rejete: 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300',
      confirmee: 'border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-300',
      en_preparation: 'border-violet-200 bg-violet-50 text-violet-800 dark:border-violet-900/60 dark:bg-violet-950/40 dark:text-violet-300',
      expediee: 'border-indigo-200 bg-indigo-50 text-indigo-800 dark:border-indigo-900/60 dark:bg-indigo-950/40 dark:text-indigo-300',
      livree: 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300',
      annulee: 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300',
    };
    return tones[status.toLowerCase()] ?? 'border-slate-200 bg-slate-100 text-slate-700 dark:border-white/10 dark:bg-slate-800 dark:text-slate-300';
  }
}
