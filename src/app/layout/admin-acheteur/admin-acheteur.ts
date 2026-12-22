import { Component, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { AuthUsers } from '../../core/services/auth-Tenant';
import SidebarInsetPage from '../../components/spartan/sibebar-inset/index.pages';

@Component({
	imports: [RouterOutlet, SidebarInsetPage],
  selector: 'app-admin-acheteur',
  styleUrl: './admin-acheteur.css',
  templateUrl: './admin-acheteur.html',
})
export class AdminAcheteur {
	private readonly authUsers = inject(AuthUsers);
	private readonly router = inject(Router);

	logout(): void {
		this.authUsers.logout();
		void this.router.navigateByUrl('/login');
  }
}
