import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TenantAdminService, TenantSettingsUpdate } from '../../../core/services/tenant-admin.service';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmLabelImports } from '@spartan-ng/helm/label';
import { HlmTextareaImports } from '@spartan-ng/helm/textarea';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';

@Component({
  imports: [FormsModule, HlmButtonImports, HlmInputImports, HlmLabelImports, HlmTextareaImports, HlmSkeletonImports, HlmSpinnerImports],
  selector: 'app-setting-admin',
  styleUrl: './setting-admin.css',
  templateUrl: './setting-admin.html',
})
export class SettingAdmin {
  private readonly tenantAdmin = inject(TenantAdminService);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly error = signal('');
  readonly message = signal('');
  form: TenantSettingsUpdate = { raison_sociale: '', email: '', description: '', telephone: '' };

  constructor() {
    this.tenantAdmin.getSettings().subscribe({
      next: ({ tenant }) => {
        this.form = {
          raison_sociale: tenant.raison_sociale,
          email: tenant.email ?? '',
          description: tenant.description ?? '',
          telephone: tenant.telephone ?? '',
          facebook_url: tenant.facebook_url ?? '',
          instagram_url: tenant.instagram_url ?? '',
          twitter_url: tenant.twitter_url ?? '',
          youtube_url: tenant.youtube_url ?? '',
          tiktok_url: tenant.tiktok_url ?? '',
        };
        this.loading.set(false);
      },
      error: () => { this.error.set('Impossible de charger les paramètres de la boutique.'); this.loading.set(false); },
    });
  }

  save(): void {
    this.saving.set(true);
    this.error.set('');
    this.message.set('');
    this.tenantAdmin.updateSettings(this.form).subscribe({
      next: ({ success }) => { this.message.set(success); this.saving.set(false); },
      error: () => { this.error.set('La mise à jour a échoué. Vérifiez les champs saisis.'); this.saving.set(false); },
    });
  }
}
