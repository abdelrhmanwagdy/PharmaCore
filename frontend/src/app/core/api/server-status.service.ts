import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';

export type ServerStatus = 'checking' | 'up' | 'down';

/** Checks whether the backend is reachable via its actuator health endpoint. */
@Injectable({ providedIn: 'root' })
export class ServerStatusService {
  private readonly http = inject(HttpClient);

  readonly status = signal<ServerStatus>('checking');

  check(): void {
    this.status.set('checking');
    this.http.get<{ status: string }>('/actuator/health').subscribe({
      next: (res) => this.status.set(res.status === 'UP' ? 'up' : 'down'),
      error: () => this.status.set('down'),
    });
  }
}
