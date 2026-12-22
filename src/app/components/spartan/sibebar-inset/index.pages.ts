import { ChangeDetectionStrategy, Component, output, ViewEncapsulation } from '@angular/core';
import { HlmSidebarImports } from '@spartan-ng/helm/sidebar';
import { AppSidebarInset } from './sibebar-inset/app-sibebar';
import { SiteHeader } from './sibebar-inset/site-headers'


@Component({
	selector: 'App-spartan-sidebar-inset',
	imports: [HlmSidebarImports, SiteHeader, AppSidebarInset],
	encapsulation: ViewEncapsulation.None,
	changeDetection: ChangeDetectionStrategy.OnPush,
	host: {
		class: 'block',
	},
	template: `
		<spartan-app-sidebar-inset (logout)="logout.emit()">
			<main hlmSidebarInset class="relative min-h-screen overflow-hidden bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
				<div class="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
					<div class="absolute -top-36 right-0 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl"></div>
					<div class="absolute bottom-0 -left-24 h-96 w-96 rounded-full bg-cyan-500/5 blur-3xl"></div>
				</div>
				<div class="relative flex min-h-screen flex-col gap-4 p-4 sm:p-6 lg:p-8">
				<spartan-site-header-inset />
					<div class="mx-auto w-full max-w-7xl flex-1 pt-2">
						<ng-content />
					</div>
				</div>
			</main>
		</spartan-app-sidebar-inset>
	`,
})
export default class SidebarInsetPage {
	public readonly logout = output<void>();
}
