import { Component, OnInit, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { ButtonModule } from 'primeng/button';

import { LanguageService } from './core/i18n/language.service';
import { ServerStatusService } from './core/api/server-status.service';

@Component({
  imports: [RouterOutlet, TranslocoPipe, ButtonModule],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App implements OnInit {
  protected readonly language = inject(LanguageService);
  protected readonly server = inject(ServerStatusService);

  ngOnInit(): void {
    this.server.check();
  }
}
