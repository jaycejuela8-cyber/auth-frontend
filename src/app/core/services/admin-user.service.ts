import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiRes, authOpts } from '../api-utils';

export interface AdminUser {
    id: number;
    name: string;
    email: string;
    role: 'user' | 'admin';
    age: number | null;
    isActive: boolean;
    isVerified: boolean;
    createdAt: string;
}

export interface NewUser {
    name: string;
    email: string;
    password: string;
    role: 'user' | 'admin';
    age?: number;
}

@Injectable({ providedIn: 'root' })
export class AdminUserService {
    private http = inject(HttpClient);
    private url = `${environment.apiUrl}/admin/users`;

    private async unwrap<T>(o: Observable<ApiRes<T>>): Promise<T> {
        return (await firstValueFrom(o)).data;
    }

    list() {
        return this.unwrap(this.http.get<ApiRes<AdminUser[]>>(this.url, authOpts()));
    }
    create(body: NewUser) {
        return this.unwrap(this.http.post<ApiRes<AdminUser>>(this.url, body, authOpts()));
    }
    setRole(id: number, role: 'user' | 'admin') {
        return this.unwrap(this.http.put<ApiRes<null>>(`${this.url}/${id}/role`, { role }, authOpts()));
    }
    setActive(id: number, isActive: boolean) {
        return this.unwrap(this.http.put<ApiRes<null>>(`${this.url}/${id}/status`, { isActive }, authOpts()));
    }
}