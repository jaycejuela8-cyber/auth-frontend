import { Component, inject } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { session } from '../../core/api-utils';
import { AuthService } from '../../core/services/auth.service';
import { UI_STYLES } from '../../core/ui.styles';

@Component({
    selector: 'app-shell',
    standalone: true,
    imports: [RouterOutlet, RouterLink, RouterLinkActive],
    template: `
        <header class="bar">
            <div class="bar-inner">
                <div class="left">
                    <a routerLink="/dashboard" class="brand">
                        <span class="brand-mark" aria-hidden="true">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                                <path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
                            </svg>
                        </span>
                        <span>TaskFlow</span>
                    </a>
                    <nav>
                        <a routerLink="/dashboard" routerLinkActive="on">Overview</a>
                        <a routerLink="/tasks" routerLinkActive="on">Tasks</a>
                        @if (isAdmin) {
                            <a routerLink="/users" routerLinkActive="on">User Management</a>
                        }
                    </nav>
                </div>
                <div class="right">
                    @if (me) {
                        <div class="user-pill">
                            <span class="avatar">{{ initials }}</span>
                            <span class="user-name">{{ me.name }}</span>
                            <span class="role-badge" [class.admin]="isAdmin">
                                {{ isAdmin ? 'Admin' : 'User' }}
                            </span>
                        </div>
                    }
                    <button class="btn btn-sm" (click)="logout()">Sign out</button>
                </div>
            </div>
        </header>
        <main><router-outlet /></main>
    `,
    styles: [
        UI_STYLES,
        `
        :host{
            display:block;
            min-height:100vh;
            background:#f8fafc;
            font-family:'Inter',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;
            color:#0f172a;
        }
        .bar{
            position:sticky;
            top:0;
            z-index:30;
            background:rgba(255,255,255,.92);
            backdrop-filter:blur(10px);
            border-bottom:1px solid #e2e8f0;
        }
        .bar-inner{
            max-width:1164px;
            margin:0 auto;
            padding:12px 32px;
            display:flex;
            justify-content:space-between;
            align-items:center;
            gap:16px;
            flex-wrap:wrap;
        }
        .left{display:flex;align-items:center;gap:32px;flex-wrap:wrap}
        .brand{
            display:inline-flex;
            align-items:center;
            gap:10px;
            text-decoration:none;
            font-size:18px;
            font-weight:700;
            letter-spacing:-0.02em;
            color:#0f172a;
        }
        .brand-mark{
            width:32px;
            height:32px;
            border-radius:9px;
            background:linear-gradient(135deg,#4f46e5,#6366f1);
            color:#fff;
            display:inline-flex;
            align-items:center;
            justify-content:center;
            box-shadow:0 2px 6px rgba(79,70,229,.3);
        }
        nav{display:flex;gap:6px}
        nav a{
            color:#475569;
            text-decoration:none;
            font-weight:600;
            font-size:13.5px;
            padding:7px 13px;
            border-radius:8px;
            transition:all .15s ease;
        }
        nav a:hover{color:#0f172a;background:#f1f5f9}
        nav a.on{color:#4f46e5;background:#eef2ff}
        .right{display:flex;align-items:center;gap:12px}
        .user-pill{
            display:inline-flex;
            align-items:center;
            gap:8px;
            background:#f8fafc;
            border:1px solid #e2e8f0;
            padding:4px 10px 4px 5px;
            border-radius:999px;
        }
        .avatar{
            width:26px;
            height:26px;
            border-radius:50%;
            background:#e0e7ff;
            color:#4338ca;
            font-size:11px;
            font-weight:700;
            display:inline-flex;
            align-items:center;
            justify-content:center;
        }
        .user-name{font-size:13px;font-weight:600;color:#334155}
        .role-badge{
            font-size:11px;
            font-weight:700;
            text-transform:uppercase;
            letter-spacing:.04em;
            padding:2px 7px;
            border-radius:999px;
            background:#e2e8f0;
            color:#475569;
        }
        .role-badge.admin{
            background:#eef2ff;
            color:#4f46e5;
            border:1px solid #c7d2fe;
        }
        main{padding:0 16px 48px}
        `,
    ],
})
export class ShellComponent {
    private authService = inject(AuthService);
    me = this.authService.currentUser() ?? session.me();
    isAdmin = this.me?.role === 'admin';
    initials = (this.me?.name ?? 'U')
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();

    logout() {
        session.clear();
        this.authService.logout();
    }
}