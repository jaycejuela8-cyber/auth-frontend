import { Component, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, DatePipe, RouterLink],
  templateUrl: './dashboard.component.html',
  styles: [`
    .role-badge {
      display: inline-block;
      padding: .15rem .7rem;
      border-radius: 999px;
      background: #e5e7eb;
      color: #374151;
      font-size: .8rem;
      font-weight: 600;
      text-transform: capitalize;
    }
    .role-badge.admin { background: #dbeafe; color: #1d4ed8; }
    .admin-link { font-weight: 600; white-space: nowrap; }
  `]
})
export class DashboardComponent {
  private authService = inject(AuthService);

  currentUser = this.authService.currentUser;
  isLoggedIn = this.authService.isLoggedIn;
  isAdmin = this.authService.isAdmin;

  logout(): void {
    this.authService.logout();
  }
}