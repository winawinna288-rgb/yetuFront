import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BuyerAddress, BuyerAddressPayload, BuyerService } from '../../../core/services/buyer.service';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmLabelImports } from '@spartan-ng/helm/label';
import { HlmSelectImports } from '@spartan-ng/helm/select';
import { HlmAlertDialog, HlmAlertDialogImports } from '@spartan-ng/helm/alert-dialog';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';

@Component({
  imports: [FormsModule, HlmButtonImports, HlmInputImports, HlmLabelImports, HlmSelectImports, HlmAlertDialogImports, HlmSkeletonImports, HlmSpinnerImports],
  selector: 'app-adresse',
  styleUrl: './adresse.css',
  templateUrl: './adresse.html',
})
export class Adresse {
  private readonly buyerService = inject(BuyerService);
  readonly addresses = signal<BuyerAddress[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly editingId = signal<string | null>(null);
  readonly saving = signal(false);
  readonly pendingDelete = signal<BuyerAddress | null>(null);
  readonly deleting = signal(false);
  readonly settingDefaultId = signal<string | null>(null);
  form: BuyerAddressPayload = this.emptyForm();

  constructor() {
    this.loadAddresses();
  }

  private emptyForm(): BuyerAddressPayload {
    return { rue: '', complement: '', code_postal: '', ville: '', pays: '', telephone: '', type: 'livraison', est_defaut: false };
  }

  loadAddresses(): void {
    this.loading.set(true);
    this.buyerService.getAddresses().subscribe({
      next: ({ addresses }) => { this.addresses.set(addresses ?? []); this.loading.set(false); },
      error: () => { this.error.set('Impossible de charger vos adresses.'); this.loading.set(false); },
    });
  }

  edit(address: BuyerAddress): void {
    this.editingId.set(address.id);
    this.form = { rue: address.rue, complement: address.complement ?? '', code_postal: address.code_postal, ville: address.ville, pays: address.pays, telephone: address.telephone ?? '', type: address.type as BuyerAddressPayload['type'], est_defaut: address.est_defaut };
  }

  resetForm(): void {
    this.editingId.set(null);
    this.form = this.emptyForm();
  }

  setType(value: unknown): void { this.form.type = String(value) as BuyerAddressPayload['type']; }
  setDefaultChoice(value: unknown): void { this.form.est_defaut = value === 'true'; }

  save(): void {
    this.saving.set(true);
    const id = this.editingId();
    const request = id ? this.buyerService.updateAddress(id, this.form) : this.buyerService.createAddress(this.form);
    request.subscribe({
      next: () => { this.saving.set(false); this.error.set(''); this.resetForm(); this.loadAddresses(); },
      error: () => { this.saving.set(false); this.error.set('La sauvegarde de l’adresse a échoué. Vérifiez les champs.'); },
    });
  }

  askDelete(address: BuyerAddress): void { this.pendingDelete.set(address); }

  confirmDelete(dialog: HlmAlertDialog): void {
    const address = this.pendingDelete();
    if (!address) return;
    this.deleting.set(true);
    this.buyerService.deleteAddress(address.id).subscribe({
      next: () => {
        this.pendingDelete.set(null);
        this.deleting.set(false);
        dialog.close();
        this.loadAddresses();
      },
      error: () => {
        this.deleting.set(false);
        this.error.set('La suppression de l’adresse a échoué.');
      },
    });
  }

  setDefault(address: BuyerAddress): void {
    this.settingDefaultId.set(address.id);
    this.buyerService.setDefaultAddress(address.id).subscribe({
      next: () => { this.settingDefaultId.set(null); this.loadAddresses(); },
      error: () => { this.settingDefaultId.set(null); this.error.set('Impossible de définir cette adresse par défaut.'); },
    });
  }
}
