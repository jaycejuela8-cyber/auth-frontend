import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { AdminUserService, AdminUser } from '../../core/services/admin-user.service';
import { session, errMsg } from '../../core/api-utils';
import { UI_STYLES } from '../../core/ui.styles';

type Filter = 'all' | 'admin' | 'user' | 'disabled';

@Component({
    selector: 'app-user-management',
    standalone: true,
    imports: [DatePipe],
    template: `
        <div class="card">
            <div class="head">
                <div>
                    <h1>Directory &amp; Role Controls</h1>
                    <p class="sub">{{ stats().total }} total · {{ stats().admins }} Admin · {{ stats().disabled }} Disabled</p>
                </div>
                <div class="actions">
                    <button class="btn btn-primary" (click)="formOpen.set(!formOpen())">
                        {{ formOpen() ? 'Close Form' : 'New User' }}
                    </button>
                    <button class="btn" (click)="load()">Refresh List</button>
                </div>
            </div>

            @if (ok()) { <div class="alert alert-ok">{{ ok() }}</div> }
            @if (err()) { <div class="alert alert-err">{{ err() }}</div> }

            @if (formOpen()) {
                <div class="panel">
                    <h3>Create New User</h3>
                    <p class="hint">New users added here are automatically verified and ready to sign in.</p>
                    @if (formErr()) { <div class="alert alert-err">{{ formErr() }}</div> }
                    <div class="grid">
                        <label class="field">Full Name
                            <input placeholder="Jane Doe" [value]="fName()" (input)="fName.set($any($event.target).value)" />
                        </label>
                        <label class="field">Email
                            <input type="email" placeholder="Email address" [value]="fEmail()" (input)="fEmail.set($any($event.target).value)" />
                        </label>
                        <label class="field">Password
                            <input type="password" placeholder="At least 8 characters" [value]="fPass()" (input)="fPass.set($any($event.target).value)" />
                        </label>
                        <label class="field">Role
                            <select (change)="fRole.set($any($event.target).value)">
                                <option value="user" [selected]="fRole() === 'user'">User</option>
                                <option value="admin" [selected]="fRole() === 'admin'">Admin</option>
                            </select>
                        </label>
                        <label class="field">Age (optional)
                            <input type="number" min="1" max="120" [value]="fAge()" (input)="fAge.set($any($event.target).value)" />
                        </label>
                    </div>
                    <div class="actions" style="margin-top:16px">
                        <button class="btn btn-primary" [disabled]="saving()" (click)="create()">Create User</button>
                        <button class="btn" (click)="formOpen.set(false)">Cancel</button>
                    </div>
                </div>
            }

            <div class="toolbar">
                <input class="search" placeholder="Search by name or email..." [value]="search()" (input)="search.set($any($event.target).value)" />
                <div class="tabs">
                    @for (x of filters; track x.v) {
                        <button [class.on]="filter() === x.v" (click)="filter.set(x.v)">{{ x.l }}</button>
                    }
                </div>
            </div>

            @if (loading()) {
                <p class="empty">Loading users…</p>
            } @else if (!filtered().length) {
                <p class="empty">No users match that search.</p>
            } @else {
                <div class="scroll">
                    <table>
                        <thead>
                            <tr><th>ID</th><th>User</th><th>Status</th><th>Role</th><th>Joined</th><th>Action</th></tr>
                        </thead>
                        <tbody>
                            @for (u of filtered(); track u.id) {
                                <tr [class.dim]="!u.isActive">
                                    <td>#{{ u.id }}</td>
                                    <td>
                                        <strong>{{ u.name }}</strong>
                                        @if (u.id === myId) { <span class="muted"> (You)</span> }
                                        <div class="muted">{{ u.email }}</div>
                                    </td>
                                    <td>{{ u.isVerified ? 'Verified' : 'Unverified' }} · {{ u.isActive ? 'Active' : 'Disabled' }}</td>
                                    <td>
                                        <select [disabled]="u.id === myId" (change)="changeRole(u, $any($event.target).value)">
                                            <option value="user" [selected]="u.role === 'user'">User</option>
                                            <option value="admin" [selected]="u.role === 'admin'">Admin</option>
                                        </select>
                                    </td>
                                    <td>{{ u.createdAt | date: 'MMM d, y' }}</td>
                                    <td>
                                        @if (u.id === myId) {
                                            <span class="muted">Protected</span>
                                        } @else {
                                            <button class="btn btn-sm" [class.btn-danger]="u.isActive" (click)="toggleActive(u)">
                                                {{ u.isActive ? 'Disable' : 'Enable' }}
                                            </button>
                                        }
                                    </td>
                                </tr>
                            }
                        </tbody>
                    </table>
                </div>
            }
        </div>
    `,
    styles: [UI_STYLES],
})
export class UserManagementComponent {
    private api = inject(AdminUserService);
    myId = session.me()?.userId ?? 0;

    filters: { v: Filter; l: string }[] = [
        { v: 'all', l: 'All' },
        { v: 'admin', l: 'Admins' },
        { v: 'user', l: 'Users' },
        { v: 'disabled', l: 'Disabled' },
    ];

    users = signal<AdminUser[]>([]);
    loading = signal(true);
    ok = signal('');
    err = signal('');
    search = signal('');
    filter = signal<Filter>('all');

    formOpen = signal(false);
    saving = signal(false);
    formErr = signal('');
    fName = signal('');
    fEmail = signal('');
    fPass = signal('');
    fRole = signal<'user' | 'admin'>('user');
    fAge = signal('');

    stats = computed(() => ({
        total: this.users().length,
        admins: this.users().filter((u) => u.role === 'admin').length,
        disabled: this.users().filter((u) => !u.isActive).length,
    }));

    filtered = computed(() => {
        const q = this.search().trim().toLowerCase();
        const f = this.filter();
        return this.users().filter((u) => {
            if (f === 'admin' && u.role !== 'admin') return false;
            if (f === 'user' && u.role !== 'user') return false;
            if (f === 'disabled' && u.isActive) return false;
            if (q && !`${u.name} ${u.email}`.toLowerCase().includes(q)) return false;
            return true;
        });
    });

    constructor() {
        this.load();
    }

    async load() {
        this.loading.set(true);
        this.err.set('');
        try {
            this.users.set(await this.api.list());
        } catch (e) {
            this.err.set(errMsg(e));
        } finally {
            this.loading.set(false);
        }
    }

    async create() {
        this.formErr.set('');
        if (this.fName().trim().length < 2) return this.formErr.set('Enter the full name (at least 2 characters).');
        if (!this.fEmail().trim()) return this.formErr.set('Enter an email address.');
        if (this.fPass().length < 8) return this.formErr.set('Password must be at least 8 characters.');

        this.saving.set(true);
        try {
            await this.api.create({
                name: this.fName().trim(),
                email: this.fEmail().trim(),
                password: this.fPass(),
                role: this.fRole(),
                ...(this.fAge() ? { age: Number(this.fAge()) } : {}),
            });
            this.ok.set('User created successfully.');
            this.fName.set('');
            this.fEmail.set('');
            this.fPass.set('');
            this.fRole.set('user');
            this.fAge.set('');
            this.formOpen.set(false);
            await this.load();
        } catch (e) {
            this.formErr.set(errMsg(e));
        } finally {
            this.saving.set(false);
        }
    }

    async changeRole(u: AdminUser, role: 'user' | 'admin') {
        await this.run(() => this.api.setRole(u.id, role), `${u.name} is now ${role === 'admin' ? 'an admin' : 'a user'}.`);
    }

    async toggleActive(u: AdminUser) {
        await this.run(() => this.api.setActive(u.id, !u.isActive), `${u.name} ${u.isActive ? 'disabled' : 'enabled'}.`);
    }

    private async run(action: () => Promise<unknown>, success: string) {
        this.err.set('');
        try {
            await action();
            this.ok.set(success);
        } catch (e) {
            this.ok.set('');
            this.err.set(errMsg(e));
        }
        await this.load();
    }
}