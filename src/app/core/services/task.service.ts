import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiRes, authOpts } from '../api-utils';

export type Priority = 'low' | 'medium' | 'high';

export interface Task {
    id: number;
    title: string;
    description: string | null;
    priority: Priority;
    status: 'pending' | 'done';
    dueDate: string | null;
    isDisabled: boolean;
    createdAt: string;
    assignee: { id: number; name: string; email: string } | null;
}

export interface TaskInput {
    title: string;
    description: string;
    priority: Priority;
    dueDate: string | null;
    userId?: number;
}

@Injectable({ providedIn: 'root' })
export class TaskService {
    private http = inject(HttpClient);
    private url = `${environment.apiUrl}/tasks`;

    private async unwrap<T>(o: Observable<ApiRes<T>>): Promise<T> {
        return (await firstValueFrom(o)).data;
    }

    list() {
        return this.unwrap(this.http.get<ApiRes<Task[]>>(this.url, authOpts()));
    }
    create(body: TaskInput) {
        return this.unwrap(this.http.post<ApiRes<Task>>(this.url, body, authOpts()));
    }
    update(id: number, body: TaskInput) {
        return this.unwrap(this.http.put<ApiRes<Task>>(`${this.url}/${id}`, body, authOpts()));
    }
    setStatus(id: number, status: 'pending' | 'done') {
        return this.unwrap(this.http.put<ApiRes<null>>(`${this.url}/${id}/status`, { status }, authOpts()));
    }
    setDisabled(id: number, isDisabled: boolean) {
        return this.unwrap(this.http.put<ApiRes<null>>(`${this.url}/${id}/disabled`, { isDisabled }, authOpts()));
    }
    summarize() {
        return this.unwrap(
            this.http.post<ApiRes<{ summary: string; source: string }>>(`${this.url}/summarize`, {}, authOpts())
        );
    }
}