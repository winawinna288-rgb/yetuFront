import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { BuyerLoyaltyAccount, BuyerService } from '../../../core/services/buyer.service';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';

@Component({
  imports: [DatePipe, DecimalPipe, HlmSkeletonImports, HlmButtonImports],
  selector: 'app-fidelite',
  styleUrl: './fidelite.css',
  templateUrl: './fidelite.html',
})
export class Fidelite {
  private readonly buyerService = inject(BuyerService);
  readonly account = signal<BuyerLoyaltyAccount | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');

  constructor() {
    this.loadAccount();
  }

  loadAccount(): void {
    this.loading.set(true);
    this.buyerService.getLoyaltyAccount().subscribe({
      next: ({ compte }) => {
        this.account.set(compte);
        this.error.set('');
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Impossible de charger votre compte fidélité.');
        this.loading.set(false);
      },
    });
  }

  levelLabel(account: BuyerLoyaltyAccount): string {
    if (account.niveau_libelle) return account.niveau_libelle;
    const labels: Record<string, string> = {
      bronze: 'Bronze', argent: 'Argent', or: 'Or', platine: 'Platine', diamant: 'Diamant',
    };
    return labels[(account.niveau ?? '').toLowerCase()] ?? 'Bronze';
  }

  progress(account: BuyerLoyaltyAccount): number {
    const nextThreshold = Number(account.prochain_seuil?.points_requis ?? this.fallbackThreshold(account.niveau));
    const points = Number(account.points_cumules ?? account.points ?? 0);
    if (!Number.isFinite(nextThreshold) || nextThreshold <= 0 || !Number.isFinite(points)) return 100;
    return Math.min(Math.max((points / nextThreshold) * 100, 0), 100);
  }

  nextLevel(account: BuyerLoyaltyAccount): string {
    if (account.prochain_seuil?.libelle) return account.prochain_seuil.libelle;
    const levels: Record<string, string> = {
      bronze: 'Argent', argent: 'Or', or: 'Platine', platine: 'Diamant', diamant: 'Niveau maximal',
    };
    return levels[(account.niveau ?? '').toLowerCase()] ?? 'Argent';
  }

  pointsToNextLevel(account: BuyerLoyaltyAccount): number | null {
    const explicit = account.prochain_seuil?.points_manquants;
    if (explicit !== undefined && explicit !== null) return Math.max(Number(explicit) || 0, 0);
    const threshold = this.fallbackThreshold(account.niveau);
    if (threshold === null) return null;
    return Math.max(threshold - Number(account.points_cumules ?? account.points ?? 0), 0);
  }

  transactionLabel(type: string): string {
    const labels: Record<string, string> = {
      gain: 'Points gagnés',
      utilisation: 'Points utilisés',
      expiration: 'Points expirés',
    };
    return labels[type.toLowerCase()] ?? type.replaceAll('_', ' ');
  }

  private fallbackThreshold(level?: string): number | null {
    const thresholds: Record<string, number | null> = {
      bronze: 500, argent: 2000, or: 5000, platine: 10000, diamant: null,
    };
    return thresholds[(level ?? '').toLowerCase()] ?? 500;
  }
}
