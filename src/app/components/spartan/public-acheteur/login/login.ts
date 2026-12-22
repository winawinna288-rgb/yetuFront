import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { email, form, FormField, FormRoot, minLength, required } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { AuthUsers } from '../../../../core/services/auth-Tenant';

@Component({
	selector: 'spartan-simple-login-form',
	imports: [FormRoot, FormField, RouterLink, HlmCardImports, HlmFieldImports, HlmInputImports, HlmButtonImports, HlmSpinnerImports],
	changeDetection: ChangeDetectionStrategy.OnPush,
	template: `
		<hlm-card>
			<hlm-card-header>
						<h3 hlmCardTitle>Connexion acheteur</h3>
						<p hlmCardDescription>Connectez-vous à votre compte dans cette boutique.</p>
			</hlm-card-header>
			<div hlmCardContent>
				<form [formRoot]="form">
					<hlm-field-group>
						<hlm-field>
							<label hlmFieldLabel for="email">Adresse e-mail</label>
							<input hlmInput type="email" id="email" autocomplete="email" placeholder="vous@exemple.com" [formField]="form.email" />
							@for (error of form.email().errors(); track error) {
								<hlm-field-error [validator]="error.kind">{{ error.message }}</hlm-field-error>
							}
						</hlm-field>
						<hlm-field>
							<div class="flex items-center">
								<label hlmFieldLabel for="password">Mot de passe</label>
								<a hlmFieldDescription class="ml-auto text-sm underline-offset-4 hover:underline" routerLink="/register">
									Créer un compte
								</a>
							</div>
							<input hlmInput type="password" id="password" autocomplete="current-password" [formField]="form.password" />
							@for (error of form.password().errors(); track error) {
								<hlm-field-error [validator]="error.kind">{{ error.message }}</hlm-field-error>
							}
						</hlm-field>
						<hlm-field>
							@if (submitError()) { <p class="text-sm text-destructive" role="alert">{{ submitError() }}</p> }
							<button hlmBtn type="submit" [disabled]="form().submitting()">
								@if (form().submitting()) { <hlm-spinner aria-label="Connexion en cours" /> }
								{{ form().submitting() ? 'Connexion…' : 'Se connecter' }}
							</button>
							<p hlmFieldDescription class="text-center">
								Pas encore de compte ?
								<a routerLink="/register">Créer un compte acheteur</a>
							</p>
						</hlm-field>
					</hlm-field-group>
				</form>
			</div>
		</hlm-card>
	`,
})
export class LoginForm {
	private readonly authUsers = inject(AuthUsers);
	private readonly router = inject(Router);
	protected readonly submitError = signal('');
	protected readonly _model = signal({
		email: '',
		password: '',
	});

	public readonly form = form(
		this._model,
		(schemaPath) => {
			required(schemaPath.email, { message: 'Email is required.' });
			email(schemaPath.email, { message: 'Enter a valid email address.' });
			required(schemaPath.password, { message: 'Password is required.' });
			minLength(schemaPath.password, 8, { message: 'Password must be at least 8 characters long.' });
		},
		{
			submission: {
				action: async () => {
					this.submitError.set('');
					try {
						await firstValueFrom(this.authUsers.loginBuyer(this._model()));
						await this.router.navigateByUrl('/');
					} catch (error) {
						this.submitError.set(getAuthErrorMessage(error));
					}
				},
			},
		},
	);
}

function getAuthErrorMessage(error: unknown): string {
	if (!(error instanceof HttpErrorResponse)) {
		return error instanceof Error ? error.message : 'La connexion a échoué. Réessayez.';
	}
	const body = error.error as { message?: unknown; errors?: Record<string, string[]> } | null;
	const validationMessage = body?.errors ? Object.values(body.errors).flat()[0] : undefined;
	if (typeof validationMessage === 'string') return validationMessage;
	if (typeof body?.message === 'string') return body.message;
	if (error.status === 0) return 'Impossible de joindre le serveur de la boutique.';
	return 'Adresse e-mail ou mot de passe invalide, ou compte non inscrit comme acheteur dans cette boutique.';
}
