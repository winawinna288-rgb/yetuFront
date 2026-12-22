import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { HlmBreadcrumbImports } from '@spartan-ng/helm/breadcrumb';
import { HlmSeparatorImports } from '@spartan-ng/helm/separator';
import { HlmSidebarImports } from '@spartan-ng/helm/sidebar';

@Component({
	selector: 'spartan-site-header-inset',
	imports: [HlmSidebarImports, HlmSeparatorImports, HlmBreadcrumbImports],
	changeDetection: ChangeDetectionStrategy.OnPush,
	template: `
		<div class="space-y-5">
			<header class="flex h-16 shrink-0 items-center gap-2 rounded-2xl border border-white/60 bg-white/65 shadow-sm backdrop-blur-xl dark:border-slate-800/80 dark:bg-slate-900/65">
				<div class="flex items-center gap-2 px-4">
					<button hlmSidebarTrigger aria-label="Ouvrir ou fermer la navigation" class="rounded-xl text-slate-600 dark:text-slate-300"></button>
					<hlm-separator orientation="vertical" class="mr-2 data-vertical:h-4 data-vertical:self-center" />
					<nav hlmBreadcrumb>
						<ol hlmBreadcrumbList>
							<li hlmBreadcrumbItem class="hidden sm:block"><a hlmBreadcrumbLink link="/admin-acheteur/dashboard">Mon compte</a></li>
							<li hlmBreadcrumbSeparator class="hidden sm:block"></li>
							<li hlmBreadcrumbItem><a hlmBreadcrumbPage>{{ pageTitle() }}</a></li>
						</ol>
					</nav>
				</div>
			</header>

			<section class="relative isolate overflow-hidden rounded-3xl border border-white/40 bg-white/80 shadow-2xl shadow-slate-200/50 backdrop-blur-2xl dark:border-white/10 dark:bg-slate-900/80 dark:shadow-black/30 sm:rounded-[2rem]">
				<div class="pointer-events-none absolute inset-0 -o-br bg-linear-to-r from-emerald-500/8 via-transparent to-cyan-500/6 dark:from-emerald-400/8 dark:to-cyan-400/5"></div>
				<div class="pointer-events-none absolute inset-x-0 top-0 -z-10 h-linearadient-to-r from-transparent via-emerald-400/50 to-transparent"></div>
				<div class="relative space-y-4 p-6 sm:p-8 lg:p-10">
					<span class="inline-flex rounded-full border border-emerald-200/70 bg-emerald-50/90 px-3 py-1 text-xs font-semibold text-emerald-700 shadow-sm dark:border-emerald-800/60 dark:bg-emerald-900/30 dark:text-emerald-300">✦ &nbsp;Espace client premium</span>
					<div class="space-y-2">
						<h1 class="text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">{{ pageTitle() }}</h1>
						<p class="max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-400 sm:text-base">{{ pageDescription() }}</p>
					</div>
				</div>
			</section>
		</div>
	`,
})
export class SiteHeader {
	private readonly router = inject(Router);
	public readonly pageTitle = signal(this.resolvePage(this.router.url).title);
	public readonly pageDescription = signal(this.resolvePage(this.router.url).description);

	constructor() {
		this.router.events
			.pipe(filter((event) => event instanceof NavigationEnd), takeUntilDestroyed())
			.subscribe(() => {
				const page = this.resolvePage(this.router.url);
				this.pageTitle.set(page.title);
				this.pageDescription.set(page.description);
			});
	}

	private resolvePage(url: string): { title: string; description: string } {
		const path = url.split('?')[0].replace(/\/$/, '');
		const pages: Record<string, { title: string; description: string }> = {
			'/admin-acheteur': { title: 'Vue d’ensemble', description: 'Suivez vos commandes, vos favoris et votre fidélité dans cette boutique.' },
			'/admin-acheteur/dashboard': { title: 'Vue d’ensemble', description: 'Suivez vos commandes, vos favoris et votre fidélité dans cette boutique.' },
			'/admin-acheteur/orders': { title: 'Mes commandes', description: 'Consultez les achats effectués dans cette boutique et leur statut.' },
			'/admin-acheteur/wishlist': { title: 'Wishlist', description: 'Gardez vos produits préférés à portée de main.' },
			'/admin-acheteur/loyalty': { title: 'Fidélité', description: 'Consultez votre solde de points, votre niveau et les opérations de votre compte.' },
			'/admin-acheteur/addresses': { title: 'Mes adresses', description: 'Gérez vos adresses de livraison et de facturation pour vos prochains achats.' },
			'/admin-acheteur/returns': { title: 'Retours', description: 'Suivez l’état de vos demandes de retour et de remboursement.' },
		};

		return pages[path] ?? { title: 'Mon espace acheteur', description: 'Gérez les informations de votre compte client.' };
	}
}
