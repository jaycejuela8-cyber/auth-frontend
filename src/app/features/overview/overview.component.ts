import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TaskService, Task } from '../../core/services/task.service';
import { AdminUserService, AdminUser } from '../../core/services/admin-user.service';
import { session, errMsg } from '../../core/api-utils';
import { UI_STYLES } from '../../core/ui.styles';

@Component({
    selector: 'app-overview',
    standalone: true,
    imports: [RouterLink],
    template: `
        <div class="card">
            <h1>Overview</h1>
            <p class="sub">{{ isAdmin ? 'Tasks and people across the whole team.' : 'Your tasks at a glance.' }}</p>

            @if (err()) { <div class="alert alert-err">{{ err() }}</div> }

            <div class="stats">
                @for (s of cards(); track s.label) {
                    <div class="stat">
                        <div class="n">{{ s.value }}</div>
                        <div class="muted">{{ s.label }}</div>
                    </div>
                }
            </div>

            <div class="actions">
                <a class="btn btn-primary" routerLink="/tasks">Open tasks</a>
                @if (isAdmin) { <a class="btn" routerLink="/users">Manage users</a> }
            </div>
        </div>
    `,
    styles: [
        UI_STYLES,
        `
        .stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:14px;margin:24px 0}
        .stat{border:1px solid #e2e8f0;border-radius:12px;padding:18px}
        .n{font-size:30px;font-weight:700;color:#1e293b}
        a.btn{text-decoration:none;display:inline-block}
        `,
    ],
})
export class OverviewComponent {
    private tasksApi = inject(TaskService);
    private usersApi = inject(AdminUserService);

    isAdmin = session.me()?.role === 'admin';
    tasks = signal<Task[]>([]);
    users = signal<AdminUser[]>([]);
    err = signal('');

    cards = computed(() => {
        const t = this.tasks().filter((x) => !x.isDisabled);
        const today = new Date().toISOString().slice(0, 10);
        const list = [
            { label: 'Total tasks', value: t.length },
            { label: 'Pending', value: t.filter((x) => x.status === 'pending').length },
            { label: 'Done', value: t.filter((x) => x.status === 'done').length },
            { label: 'Overdue', value: t.filter((x) => x.status === 'pending' && x.dueDate && x.dueDate < today).length },
        ];
        if (this.isAdmin) {
            list.push(
                { label: 'Users', value: this.users().length },
                { label: 'Admins', value: this.users().filter((u) => u.role === 'admin').length }
            );
        }
        return list;
    });

    constructor() {
        this.load();
    }

    private async load() {
        try {
            this.tasks.set(await this.tasksApi.list());
            if (this.isAdmin) this.users.set(await this.usersApi.list());
        } catch (e) {
            this.err.set(errMsg(e));
        }
    }
}