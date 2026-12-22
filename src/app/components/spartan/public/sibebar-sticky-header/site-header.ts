import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideBell, lucideMoon, lucideSearch, lucideSun } from '@ng-icons/lucide';
import { HlmBreadcrumbImports } from '@spartan-ng/helm/breadcrumb';
import { HlmInputGroupImports } from '@spartan-ng/helm/input-group';
import { HlmSeparatorImports } from '@spartan-ng/helm/separator';
import { HlmSidebarImports } from '@spartan-ng/helm/sidebar';
import { filter } from 'rxjs';
import { AuthUsers } from '../../../../core/services/auth-Tenant';
import { data } from '../../shared/data';
import { ThemeService } from '../../shared/themes';

@Component({
	selector: 'spartan-site-header-sticky',
	imports: [HlmSidebarImports, HlmSeparatorImports, HlmBreadcrumbImports, HlmInputGroupImports, NgIcon, AsyncPipe],
	providers: [provideIcons({ lucideSun, lucideMoon, lucideSearch, lucideBell })],
	changeDetection: ChangeDetectionStrategy.OnPush,
	template: `
		<header class="bg-background/95 fixed top-0 z-50 flex w-full items-center border-b border-border/80 backdrop-blur">
			<div class="flex h-(--header-height) w-full items-center gap-2 px-3 sm:gap-3 sm:px-5">
				<button hlmSidebarTrigger aria-label="Basculer le menu" class="rounded-md"></button>
				<hlm-separator orientation="vertical" class="mr-2" />
				<nav hlmBreadcrumb class="hidden sm:block">
					<ol hlmBreadcrumbList>
						<li hlmBreadcrumbItem>
							<a hlmBreadcrumbLink link="/admin/activities">Administration</a>
						</li>
						<li hlmBreadcrumbSeparator></li>
						<li hlmBreadcrumbItem>
							<a hlmBreadcrumbPage>{{ pageTitle() }}</a>
						</li>
					</ol>
				</nav>

				<div hlmInputGroup class="ml-auto hidden w-full max-w-sm sm:flex">
					<input hlmInputGroupInput placeholder="Rechercher dans la boutique..." />
					<div hlmInputGroupAddon>
						<ng-icon name="lucideSearch" />
					</div>
				</div>

				<button type="button" aria-label="Notifications" class="flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground">
					<ng-icon name="lucideBell" size="18" />
				</button>
				<button (click)="toggleTheme()" aria-label="Changer le thème" class="flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground">
					@if ((themeService.theme$ | async) === 'dark') {
						<ng-icon name="lucideSun" size="18" />
					} @else {
						<ng-icon name="lucideMoon" size="18" />
					}
				</button>
				<div class="flex size-8 shrink-0 items-center justify-center rounded-full bg-amber-400 text-xs font-semibold text-slate-950" [attr.aria-label]="userName()" [title]="userName()">{{ userInitials() }}</div>
			</div>
		</header>
	`,
})
export class SiteHeader {
	readonly themeService = inject(ThemeService);
	private readonly authUsers = inject(AuthUsers);
	private readonly router = inject(Router);
	private readonly currentPath = signal(this.router.url.split('?')[0]);
	private readonly currentUser = computed(() => this.authUsers.currentUser());
	readonly userName = computed(() => {
		const user = this.currentUser();
		return user?.name || `${user?.first_name || ''} ${user?.last_name || ''}`.trim() || 'Administrateur';
	});
	readonly userInitials = computed(() => this.userName().split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join('') || 'AD');
	readonly pageTitle = computed(() => {
		const path = this.currentPath();
		const direct = data.navMain.find((item) => item.url === path);
		if (direct) return direct.title;
		for (const section of data.navMain) {
			const child = section.items?.find((item) => item.url === path);
			if (child) return child.title;
		}
		return 'Administration';
	});

	constructor() {
		this.router.events
			.pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
			.subscribe((event) => this.currentPath.set(event.urlAfterRedirects.split('?')[0]));
	}

	public toggleTheme(): void {
		this.themeService.toggleDarkMode();
	}
}
