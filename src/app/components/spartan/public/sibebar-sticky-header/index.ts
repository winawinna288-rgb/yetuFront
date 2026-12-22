import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { HlmSidebarImports } from '@spartan-ng/helm/sidebar';
import { RouterOutlet } from '@angular/router';
import { AppSidebar } from './app-sibar';
import { SiteHeader } from './site-header';

@Component({
	selector: 'spartan-sidebar-sticky-header',
	imports: [HlmSidebarImports, SiteHeader, AppSidebar, RouterOutlet],
	encapsulation: ViewEncapsulation.None,
	changeDetection: ChangeDetectionStrategy.OnPush,
	host: {
		class: 'block [--header-height:--spacing(14)]',
	},
	template: `
		<spartan-app-sidebar-sticky>
			<spartan-site-header-sticky header />
			<main hlmSidebarInset>
				<div class="min-w-0 flex-1 p-4 pt-16 md:p-6 md:pt-20">
					<router-outlet />
				</div>
			</main>
		</spartan-app-sidebar-sticky>
	`,
})
export default class SidebarStickyHeaderPage { }
