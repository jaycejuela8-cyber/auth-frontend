import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { environment } from '../../../environments/environment';
import { AuthService, User } from '../../core/services/auth.service';

interface UsersResponse {
  success: boolean;
  data?: User[];
  message?: string;
}

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="page">
      <header class="header">
        <div class="title">
          <h1>Admin Dashboard</h1>
          <span class="badge badge-admin">Admin</span>
        </div>
        <div class="actions">
          <a routerLink="/dashboard" class="link">My Dashboard</a>
          <button class="btn" (click)="logout()">Logout</button>
        </div>
      </header>

      <p class="welcome">Welcome, {{ authService.currentUser()?.name }}</p>

      @if (loading()) {
        <div class="panel"><p>Loading users...</p></div>
      } @else if (error()) {
        <div class="panel"><p class="error">{{ error() }}</p></div>
      } @else if (users().length === 0) {
        <div class="panel"><p>No users found.</p></div>
      } @else {
        <div class="stats">
          <div class="card"><strong>{{ users().length }}</strong><span>Total users</span></div>
          <div class="card"><strong>{{ adminCount() }}</strong><span>Admins</span></div>
          <div class="card"><strong>{{ activeCount() }}</strong><span>Active</span></div>
        </div>

        <div class="panel table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (u of users(); track u.id) {
                <tr>
                  <td>{{ u.id }}</td>
                  <td>{{ u.name }}</td>
                  <td>{{ u.email }}</td>
                  <td>
                    <span class="badge" [class.badge-admin]="u.role === 'admin'">{{ u.role }}</span>
                  </td>
                  <td>
                    <span class="status" [class.status-off]="!u.isActive">
                      {{ u.isActive ? 'Active' : 'Inactive' }}
                    </span>
                  </td>
                  <td>
                    <div class="row-actions">
                      @if (u.id !== authService.currentUser()?.id) {
                        <button class="btn" (click)="toggleRole(u)">
                          {{ u.role === 'admin' ? 'Make user' : 'Make admin' }}
                        </button>
                        <button class="btn danger" (click)="remove(u)">Delete</button>
                      } @else {
                        <span class="muted">You</span>
                      }
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>
  `,
  styles: [`
    .page { max-width: 1000px; margin: 2rem auto; padding: 0 1rem; font-family: system-ui, sans-serif; color: #111827; }
    .header { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; }
    .title { display: flex; align-items: center; gap: .75rem; }
    .title h1 { margin: 0; color: #fff; }
    .actions { display: flex; align-items: center; gap: 1rem; }
    .link { color: #fff; text-decoration: underline; white-space: nowrap; }
    .welcome { color: #f3f4f6; margin: .5rem 0 1rem; }
    .stats { display: flex; gap: 1rem; margin: 1rem 0; flex-wrap: wrap; }
    .card { flex: 1; min-width: 140px; padding: 1rem; background: #fff; border-radius: 10px; display: flex; flex-direction: column; box-shadow: 0 2px 8px rgba(0,0,0,.12); }
    .card strong { font-size: 1.75rem; }
    .card span { color: #6b7280; }
    .panel { background: #fff; border-radius: 10px; padding: 1rem; box-shadow: 0 2px 8px rgba(0,0,0,.12); }
    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; }
    th, td { text-align: left; padding: .7rem .6rem; border-bottom: 1px solid #e5e7eb; white-space: nowrap; }
    th { color: #374151; font-size: .85rem; text-transform: uppercase; letter-spacing: .03em; }
    .badge { display: inline-block; min-width: 3rem; text-align: center; padding: .15rem .7rem; border-radius: 999px; background: #e5e7eb; color: #374151; font-size: .8rem; text-transform: capitalize; }
    .badge-admin { background: #dbeafe; color: #1d4ed8; }
    .status { color: #15803d; font-weight: 500; }
    .status-off { color: #b91c1c; }
    .row-actions { display: flex; gap: .5rem; }
    .btn { border: 1px solid #d1d5db; background: #fff; color: #111827; padding: .35rem .8rem; border-radius: 6px; cursor: pointer; font-weight: 600; }
    .btn:hover { background: #f3f4f6; }
    .btn.danger { background: #dc2626; color: #fff; border-color: #dc2626; }
    .btn.danger:hover { background: #b91c1c; }
    .muted { color: #9ca3af; }
    .error { color: #dc2626; }
  `],
})
export class AdminDashboardComponent implements OnInit {
  private http = inject(HttpClient);
  authService = inject(AuthService);

  users = signal<User[]>([]);
  loading = signal(true);
  error = signal('');

  adminCount = computed(() => this.users().filter(u => u.role === 'admin').length);
  activeCount = computed(() => this.users().filter(u => u.isActive).length);

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading.set(true);
    this.error.set('');

    this.http
      .get<UsersResponse>(`${environment.apiUrl}/users?limit=100`)
      .subscribe({
        next: (res) => {
          this.users.set(res.data ?? []);
          this.loading.set(false);
        },
        error: (err) => {
          this.error.set(err.error?.error?.message || err.error?.message || 'Failed to load users');
          this.loading.set(false);
        },
      });
  }

  toggleRole(user: User): void {
    const newRole = user.role === 'admin' ? 'user' : 'admin';
    if (!confirm(`Change ${user.email} to ${newRole}?`)) return;

    this.http
      .put(`${environment.apiUrl}/users/${user.id}`, { role: newRole })
      .subscribe({
        next: () =>
          this.users.update(list =>
            list.map(u => (u.id === user.id ? { ...u, role: newRole } : u))
          ),
        error: (err) => alert(err.error?.error?.message || err.error?.message || 'Update failed'),
      });
  }

  remove(user: User): void {
    if (!confirm(`Delete ${user.email}? This cannot be undone.`)) return;

    this.http.delete(`${environment.apiUrl}/users/${user.id}`).subscribe({
      next: () => this.users.update(list => list.filter(u => u.id !== user.id)),
      error: (err) => alert(err.error?.error?.message || err.error?.message || 'Delete failed'),
    });
  }

  logout(): void {
    this.authService.logout();
  }
}