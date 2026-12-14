import { Component, computed, inject, signal } from '@angular/core';
import { TitleCasePipe } from '@angular/common';
import { TaskService, Task, Priority } from '../../core/services/task.service';
import { AdminUserService, AdminUser } from '../../core/services/admin-user.service';
import { session, errMsg } from '../../core/api-utils';
import { UI_STYLES } from '../../core/ui.styles';

type Tab = 'all' | 'pending' | 'done';

@Component({
    selector: 'app-tasks',
    standalone: true,
    imports: [TitleCasePipe],
    template: `
        <div class="card">
            <div class="head">
                <div>
                    <h1>{{ isAdmin ? 'All Tasks' : 'My Tasks' }}</h1>
                    <p class="sub">
                        {{ stats().total }} total · {{ stats().pending }} Pending · {{ stats().done }} Done ·
                        {{ stats().disabled }} Disabled
                    </p>
                </div>
                <div class="actions">
                    <button class="btn btn-primary" (click)="openNew()">New Task</button>
                    <button class="btn" [disabled]="summarizing()" (click)="summarize()">
                        {{ summarizing() ? 'Summarizing…' : 'Summarize with AI' }}
                    </button>
                    <button class="btn" (click)="load()">Refresh</button>
                </div>
            </div>

            @if (ok()) { <div class="alert alert-ok">{{ ok() }}</div> }
            @if (err()) { <div class="alert alert-err">{{ err() }}</div> }

            @if (summary()) {
                <div class="panel">
                    <h3>Summary</h3>
                    <p style="white-space:pre-line;margin:8px 0 14px;color:#334155;font-size:14px">{{ summary() }}</p>
                    <button class="btn btn-sm" (click)="summary.set('')">Close</button>
                </div>
            }

            @if (formOpen()) {
                <div class="panel">
                    <h3>{{ editId() ? 'Edit task' : 'New task' }}</h3>
                    <p class="hint">{{ isAdmin ? 'Pick who the task is assigned to.' : 'This task will be added to your list.' }}</p>
                    @if (formErr()) { <div class="alert alert-err">{{ formErr() }}</div> }
                    <div class="grid">
                        <label class="field">Title
                            <input maxlength="200" [value]="fTitle()" (input)="fTitle.set($any($event.target).value)" />
                        </label>
                        <label class="field">Priority
                            <select (change)="fPriority.set($any($event.target).value)">
                                <option value="high" [selected]="fPriority() === 'high'">High</option>
                                <option value="medium" [selected]="fPriority() === 'medium'">Medium</option>
                                <option value="low" [selected]="fPriority() === 'low'">Low</option>
                            </select>
                        </label>
                        <label class="field">Due date
                            <input type="date" [value]="fDue()" (input)="fDue.set($any($event.target).value)" />
                        </label>
                        @if (isAdmin) {
                            <label class="field">Assignee
                                <select (change)="fUser.set(+$any($event.target).value)">
                                    @for (u of activeUsers(); track u.id) {
                                        <option [value]="u.id" [selected]="u.id === fUser()">{{ u.name }}</option>
                                    }
                                </select>
                            </label>
                        }
                    </div>
                    <label class="field" style="margin-top:14px">Description
                        <textarea rows="3" [value]="fDesc()" (input)="fDesc.set($any($event.target).value)"></textarea>
                    </label>
                    <div class="actions" style="margin-top:16px">
                        <button class="btn btn-primary" [disabled]="saving()" (click)="save()">
                            {{ editId() ? 'Save changes' : 'Create task' }}
                        </button>
                        <button class="btn" (click)="formOpen.set(false)">Cancel</button>
                    </div>
                </div>
            }

            <div class="toolbar">
                <input class="search" placeholder="Search tasks..." [value]="search()" (input)="search.set($any($event.target).value)" />
                <div class="filters">
                    <div class="tabs">
                        @for (x of tabs; track x.v) {
                            <button [class.on]="tab() === x.v" (click)="tab.set(x.v)">{{ x.l }}</button>
                        }
                    </div>
                    <select (change)="priority.set($any($event.target).value)">
                        <option value="all">All Priorities</option>
                        <option value="high">High</option>
                        <option value="medium">Medium</option>
                        <option value="low">Low</option>
                    </select>
                    @if (isAdmin) {
                        <select (change)="userF.set($any($event.target).value)">
                            <option value="all">All Users</option>
                            @for (u of users(); track u.id) { <option [value]="u.id">{{ u.name }}</option> }
                        </select>
                        <select (change)="stateF.set($any($event.target).value)">
                            <option value="all">All States</option>
                            <option value="active">Active Only</option>
                            <option value="disabled">Disabled Only</option>
                        </select>
                    }
                </div>
            </div>

            @if (loading()) {
                <p class="empty">Loading tasks…</p>
            } @else if (!filtered().length) {
                <p class="empty">No tasks match. Click New Task to add one.</p>
            } @else {
                <div class="scroll">
                    <table>
                        <thead>
                            <tr>
                                <th>ID</th><th>Task</th>
                                @if (isAdmin) { <th>Assignee</th> }
                                <th>Priority</th><th>Status</th><th>Due</th><th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            @for (t of filtered(); track t.id) {
                                <tr [class.dim]="t.isDisabled">
                                    <td>#{{ t.id }}</td>
                                    <td><strong>{{ t.title }}</strong><div class="muted">{{ t.description }}</div></td>
                                    @if (isAdmin) {
                                        <td><strong>{{ t.assignee?.name }}</strong><div class="muted">{{ t.assignee?.email }}</div></td>
                                    }
                                    <td [class]="'p-' + t.priority">{{ t.priority | titlecase }}</td>
                                    <td>{{ t.isDisabled ? 'Disabled' : (t.status | titlecase) }}</td>
                                    <td>{{ t.dueDate ?? '—' }}</td>
                                    <td>
                                        <div class="row-actions">
                                            @if (!t.isDisabled) {
                                                <button class="btn btn-primary btn-sm" (click)="toggleDone(t)">
                                                    {{ t.status === 'done' ? 'Reopen' : 'Mark Done' }}
                                                </button>
                                                <button class="btn btn-sm" (click)="openEdit(t)">Edit</button>
                                            }
                                            @if (isAdmin) {
                                                <button class="btn btn-sm" [class.btn-danger]="!t.isDisabled" (click)="toggleDisabled(t)">
                                                    {{ t.isDisabled ? 'Enable' : 'Disable' }}
                                                </button>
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
    styles: [UI_STYLES],
})
export class TasksComponent {
    private api = inject(TaskService);
    private usersApi = inject(AdminUserService);

    private me = session.me();
    isAdmin = this.me?.role === 'admin';

    tabs: { v: Tab; l: string }[] = [
        { v: 'all', l: 'All' },
        { v: 'pending', l: 'Pending' },
        { v: 'done', l: 'Done' },
    ];

    tasks = signal<Task[]>([]);
    users = signal<AdminUser[]>([]);
    loading = signal(true);
    ok = signal('');
    err = signal('');

    search = signal('');
    tab = signal<Tab>('all');
    priority = signal('all');
    userF = signal('all');
    stateF = signal('all');

    formOpen = signal(false);
    editId = signal<number | null>(null);
    saving = signal(false);
    formErr = signal('');
    fTitle = signal('');
    fDesc = signal('');
    fPriority = signal<Priority>('medium');
    fDue = signal('');
    fUser = signal(0);

    summary = signal('');
    summarizing = signal(false);

    activeUsers = computed(() => this.users().filter((u) => u.isActive));

    stats = computed(() => {
        const t = this.tasks();
        const live = t.filter((x) => !x.isDisabled);
        return {
            total: t.length,
            pending: live.filter((x) => x.status === 'pending').length,
            done: live.filter((x) => x.status === 'done').length,
            disabled: t.filter((x) => x.isDisabled).length,
        };
    });

    filtered = computed(() => {
        const q = this.search().trim().toLowerCase();
        return this.tasks().filter((t) => {
            if (!this.isAdmin && t.isDisabled) return false;
            if (this.tab() !== 'all' && t.status !== this.tab()) return false;
            if (this.priority() !== 'all' && t.priority !== this.priority()) return false;
            if (this.isAdmin) {
                if (this.userF() !== 'all' && String(t.assignee?.id) !== this.userF()) return false;
                if (this.stateF() === 'active' && t.isDisabled) return false;
                if (this.stateF() === 'disabled' && !t.isDisabled) return false;
            }
            if (q) {
                const hay = `${t.title} ${t.description ?? ''} ${t.assignee?.name ?? ''}`.toLowerCase();
                if (!hay.includes(q)) return false;
            }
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
            this.tasks.set(await this.api.list());
            if (this.isAdmin) this.users.set(await this.usersApi.list());
        } catch (e) {
            this.err.set(errMsg(e));
        } finally {
            this.loading.set(false);
        }
    }

    openNew() {
        this.editId.set(null);
        this.fTitle.set('');
        this.fDesc.set('');
        this.fPriority.set('medium');
        this.fDue.set('');
        this.fUser.set(this.me?.userId ?? 0);
        this.formErr.set('');
        this.formOpen.set(true);
    }

    openEdit(t: Task) {
        this.editId.set(t.id);
        this.fTitle.set(t.title);
        this.fDesc.set(t.description ?? '');
        this.fPriority.set(t.priority);
        this.fDue.set(t.dueDate ?? '');
        this.fUser.set(t.assignee?.id ?? this.me?.userId ?? 0);
        this.formErr.set('');
        this.formOpen.set(true);
    }

    async save() {
        if (!this.fTitle().trim()) {
            this.formErr.set('Enter a title for the task.');
            return;
        }
        const body = {
            title: this.fTitle().trim(),
            description: this.fDesc().trim(),
            priority: this.fPriority(),
            dueDate: this.fDue() || null,
            ...(this.isAdmin ? { userId: this.fUser() } : {}),
        };
        this.saving.set(true);
        this.formErr.set('');
        try {
            const editing = this.editId();
            if (editing) await this.api.update(editing, body);
            else await this.api.create(body);
            this.ok.set(editing ? 'Task updated successfully.' : 'Task created successfully.');
            this.formOpen.set(false);
            await this.load();
        } catch (e) {
            this.formErr.set(errMsg(e));
        } finally {
            this.saving.set(false);
        }
    }

    async toggleDone(t: Task) {
        await this.run(() => this.api.setStatus(t.id, t.status === 'done' ? 'pending' : 'done'), t.status === 'done' ? 'Task reopened.' : 'Task marked as done.');
    }

    async toggleDisabled(t: Task) {
        await this.run(() => this.api.setDisabled(t.id, !t.isDisabled), t.isDisabled ? 'Task enabled.' : 'Task disabled.');
    }

    async summarize() {
        this.summarizing.set(true);
        this.err.set('');
        try {
            this.summary.set((await this.api.summarize()).summary);
        } catch (e) {
            this.err.set(errMsg(e));
        } finally {
            this.summarizing.set(false);
        }
    }

    private async run(action: () => Promise<unknown>, success: string) {
        this.err.set('');
        try {
            await action();
            this.ok.set(success);
            await this.load();
        } catch (e) {
            this.ok.set('');
            this.err.set(errMsg(e));
        }
    }
}
