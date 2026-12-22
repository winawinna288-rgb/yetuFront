import { Component, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HlmAlertDialog, HlmAlertDialogImports } from '@spartan-ng/helm/alert-dialog';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { BuyerWishlistItem, BuyerService } from '../../../core/services/buyer.service';

@Component({
  imports: [RouterLink, DecimalPipe, HlmAlertDialogImports, HlmButtonImports, HlmSkeletonImports, HlmSpinnerImports],
  selector: 'app-wishlist',
  styleUrl: './wishlist.css',
  templateUrl: './wishlist.html',
})
export class Wishlist {
  private readonly buyerService = inject(BuyerService);
  readonly items = signal<BuyerWishlistItem[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly pendingRemoval = signal<BuyerWishlistItem | null>(null);
  readonly removingProductId = signal<string | null>(null);

  constructor() {
    this.loadWishlist();
  }

  loadWishlist(): void {
    this.loading.set(true);
    this.buyerService.getWishlist().subscribe({
      next: ({ items }) => {
        this.items.set(items ?? []);
        this.error.set('');
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Impossible de charger votre liste de souhaits.');
        this.loading.set(false);
      },
    });
  }

  askRemoval(item: BuyerWishlistItem): void {
    this.pendingRemoval.set(item);
  }

  remove(dialog: HlmAlertDialog): void {
    const item = this.pendingRemoval();
    if (!item) return;

    this.removingProductId.set(item.produit.id);
    this.buyerService.removeWishlistProduct(item.produit.id).subscribe({
      next: () => {
        this.pendingRemoval.set(null);
        this.removingProductId.set(null);
        dialog.close();
        this.loadWishlist();
      },
      error: () => {
        this.removingProductId.set(null);
        this.error.set('Impossible de retirer ce produit de votre liste.');
      },
    });
  }
}
