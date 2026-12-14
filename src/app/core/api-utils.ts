import { HttpHeaders } from '@angular/common/http';

/**
 * IMPORTANT: these must match the localStorage keys your login code uses.
 * Check in the browser: F12 > Application > Local Storage > http://localhost:4200
 */
export const TOKEN_KEY = 'auth_token';
export const USER_KEY = 'current_user';

export interface Me {
    userId: number;
    email: string;
    role: 'user' | 'admin';
    name: string;
}

export interface ApiRes<T> {
    success: boolean;
    message?: string;
    data: T;
}

const decodePayload = (token: string): any => {
    try {
        const part = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
        return JSON.parse(atob(part));
    } catch {
        return null;
    }
};

export const session = {
    token: (): string | null => localStorage.getItem(TOKEN_KEY),

    /** Who is logged in, read from the JWT (userId, email, role) plus the saved name. */
    me(): Me | null {
        const token = session.token();
        const p = token ? decodePayload(token) : null;
        if (!p) return null;
        let name: string = p.email;
        try {
            name = JSON.parse(localStorage.getItem(USER_KEY) ?? '{}').name ?? p.email;
        } catch {
            /* keep email */
        }
        return { userId: p.userId, email: p.email, role: p.role, name };
    },

    clear(): void {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
    },
};

export const authOpts = () => ({
    headers: new HttpHeaders({ Authorization: 'Bearer ' + (session.token() ?? '') }),
});

export const errMsg = (e: any): string => e?.error?.message ?? e?.message ?? 'Something went wrong. Try again.';
