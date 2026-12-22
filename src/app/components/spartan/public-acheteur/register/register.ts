import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { email, form, FormField, FormRoot, minLength, required, validate } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { AuthUsers } from '../../../../core/services/auth-Tenant';

@Component({
	selector: 'spartan-simple-signup-form',
	imports: [FormRoot, FormField, RouterLink, HlmCardImports, HlmFieldImports, HlmInputImports, HlmButtonImports, HlmSpinnerImports],
	changeDetection: ChangeDetectionStrategy.OnPush,
	template: `
		<hlm-card>
			<hlm-card-header>
						<h3 hlmCardTitle>Créer un compte acheteur</h3>
						<p hlmCardDescription>Créez votre compte pour suivre vos achats dans cette boutique.</p>
			</hlm-card-header>
			<div hlmCardContent>
				<form [formRoot]="form">
					<hlm-field-group>
						<hlm-field>
							<label hlmFieldLabel for="name">Nom complet</label>
							<input hlmInput type="text" id="name" autocomplete="name" placeholder="Votre nom" [formField]="form.name" />
							@for (error of form.name().errors(); track error) {
								<hlm-field-error [validator]="error.kind">{{ error.message }}</hlm-field-error>
							}
						</hlm-field>
						<hlm-field>
							<label hlmFieldLabel for="email">Adresse e-mail</label>
							<input hlmInput type="email" id="email" autocomplete="email" placeholder="vous@exemple.com" [formField]="form.email" />
							@if (!(form.email().touched() && form.email().invalid())) {
								<hlm-field-description>
									Cette adresse sera associée à votre compte acheteur.
								</hlm-field-description>
							}
							@for (error of form.email().errors(); track error) {
								<hlm-field-error [validator]="error.kind">{{ error.message }}</hlm-field-error>
							}
						</hlm-field>
						<hlm-field>
							<label hlmFieldLabel for="password">Mot de passe</label>
							<input hlmInput type="password" id="password" autocomplete="new-password" [formField]="form.password" />
							@if (!(form.password().touched() && form.password().invalid())) {
								<hlm-field-description>8 caractères minimum.</hlm-field-description>
							}
							@for (error of form.password().errors(); track error) {
								<hlm-field-error [validator]="error.kind">{{ error.message }}</hlm-field-error>
							}
						</hlm-field>
						<hlm-field>
							<label hlmFieldLabel for="confirmPassword">Confirmer le mot de passe</label>
							<input hlmInput type="password" id="confirmPassword" autocomplete="new-password" [formField]="form.confirmPassword" />
							@if (!(form.confirmPassword().touched() && form.confirmPassword().invalid())) {
								<hlm-field-description>Répétez le mot de passe choisi.</hlm-field-description>
							}
							@if (form.confirmPassword().touched() && form.confirmPassword().invalid()) {
								@for (error of form.confirmPassword().errors(); track error) {
									<hlm-field-error [validator]="error.kind">{{ error.message }}</hlm-field-error>
								}
							}
						</hlm-field>
						<hlm-field>
							@if (submitError()) { <p class="text-sm text-destructive" role="alert">{{ submitError() }}</p> }
							<button hlmBtn type="submit" [disabled]="form().submitting()">
								@if (form().submitting()) { <hlm-spinner aria-label="Création du compte en cours" /> }
								{{ form().submitting() ? 'Création…' : 'Créer mon compte' }}
							</button>
							<p hlmFieldDescription class="text-center">
								Vous avez déjà un compte ?
								<a routerLink="/login">Se connecter</a>
							</p>
						</hlm-field>
					</hlm-field-group>
				</form>
			</div>
		</hlm-card>
	`,
})
export class SignupForm {
	private readonly authUsers = inject(AuthUsers);
	private readonly router = inject(Router);
	protected readonly submitError = signal('');
	protected readonly _model = signal({
		name: '',
		email: '',
		password: '',
		confirmPassword: '',
	});

	public readonly form = form(
		this._model,
		(schemaPath) => {
			required(schemaPath.name, { message: 'Name is required.' });
			required(schemaPath.email, { message: 'Email is required.' });
			email(schemaPath.email, { message: 'Enter a valid email address.' });
			required(schemaPath.password, { message: 'Password is required.' });
			minLength(schemaPath.password, 8, { message: 'Password must be at least 8 characters long.' });
			required(schemaPath.confirmPassword, { message: 'Confirming your password is required.' });

			validate(schemaPath.confirmPassword, ({ value, valueOf, stateOf }) => {
				if (value() === '') return null;
				if (!stateOf(schemaPath.password).touched()) return null;
				if (value() !== valueOf(schemaPath.password)) {
					return {
						kind: 'passwordMismatch',
						message: 'Passwords must match.',
					};
				}
				return null;
			});
		},
		{
			submission: {
				action: async () => {
					this.submitError.set('');
					const model = this._model();
					try {
						await firstValueFrom(this.authUsers.registerBuyer({
							name: model.name.trim(),
							email: model.email.trim(),
							password: model.password,
							password_confirmation: model.confirmPassword,
						}));
						await this.router.navigateByUrl('/');
					} catch (error) {
						this.submitError.set(getAuthErrorMessage(error, 'La création du compte a échoué. Réessayez.'));
					}
				},
			},
		},
	);
}

function getAuthErrorMessage(error: unknown, fallback: string): string {
	if (!(error instanceof HttpErrorResponse)) return fallback;
	const body = error.error as { message?: unknown; errors?: Record<string, string[]> } | null;
	const validationMessage = body?.errors ? Object.values(body.errors).flat()[0] : undefined;
	if (typeof validationMessage === 'string') return validationMessage;
	if (typeof body?.message === 'string') return body.message;
	if (error.status === 0) return 'Impossible de joindre le serveur de la boutique.';
	return fallback;
}
