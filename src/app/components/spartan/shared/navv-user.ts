import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronsUpDown, lucideLogOut, lucideMapPinned, lucideShoppingBag } from '@ng-icons/lucide';
import { HlmAvatarImports } from '@spartan-ng/helm/avatar';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import { HlmSidebarImports, HlmSidebarService } from '@spartan-ng/helm/sidebar';

@Component({
	selector: 'spartan-nav-user',
	imports: [HlmSidebarImports, HlmAvatarImports, NgIcon, HlmDropdownMenuImports, RouterLink],
	providers: [
		provideIcons({
			lucideChevronsUpDown,
			lucideShoppingBag,
			lucideMapPinned,
			lucideLogOut,
		}),
	],
	changeDetection: ChangeDetectionStrategy.OnPush,
	template: `
		@let u = user();
		<ul hlmSidebarMenu>
			<li hlmSidebarMenuItem>
				<button hlmSidebarMenuButton size="lg" [hlmDropdownMenuTrigger]="menu" [side]="_menuSide()" align="end">
					<hlm-avatar class="rounded-lg">
						@if (u.avatar) { <img [src]="u.avatar" [alt]="u.name" hlmAvatarImage /> }
						<span class="rounded-lg bg-emerald-600 text-white" hlmAvatarFallback>{{ initials() }}</span>
					</hlm-avatar>
					<div class="grid flex-1 text-left text-sm leading-tight">
						<span class="truncate font-medium">{{ u.name }}</span>
						<span class="truncate text-xs">{{ u.email }}</span>
					</div>
					<ng-icon name="lucideChevronsUpDown" class="ml-auto text-base" />
				</button>
			</li>
		</ul>

		<ng-template #menu>
			<hlm-dropdown-menu class="min-w-56 rounded-lg">
				<hlm-dropdown-menu-label>
					<div class="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
						<hlm-avatar class="rounded-lg">
							@if (u.avatar) { <img [src]="u.avatar" [alt]="u.name" hlmAvatarImage /> }
							<span class="rounded-lg bg-emerald-600 text-white" hlmAvatarFallback>{{ initials() }}</span>
						</hlm-avatar>
						<div class="grid flex-1 text-left text-sm leading-tight">
							<span class="truncate font-medium">{{ u.name }}</span>
							<span class="truncate text-xs">{{ u.email }}</span>
						</div>
					</div>
				</hlm-dropdown-menu-label>
				<hlm-dropdown-menu-separator />
				<hlm-dropdown-menu-group>
					<a hlmDropdownMenuItem routerLink="/admin-acheteur/orders"><ng-icon name="lucideShoppingBag" />Mes commandes</a>
					<a hlmDropdownMenuItem routerLink="/admin-acheteur/addresses"><ng-icon name="lucideMapPinned" />Mes adresses</a>
				</hlm-dropdown-menu-group>
				<hlm-dropdown-menu-separator />
				<button hlmDropdownMenuItem (click)="logout.emit()">
					<ng-icon name="lucideLogOut" />
					Se déconnecter
				</button>
			</hlm-dropdown-menu>
		</ng-template>
	`,
})
export class NavvUser {
	private readonly _sidebarService = inject(HlmSidebarService);
	protected readonly _menuSide = computed(() => (this._sidebarService.isMobile() ? 'top' : 'right'));

	public readonly user = input.required<{
		name: string;
		email: string;
		avatar: string;
	}>();
	public readonly logout = output<void>();
	protected readonly initials = computed(() => this.user().name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'A');
}
