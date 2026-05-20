import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgClass } from '@angular/common';

export interface Crumb { label: string; path?: string; }

@Component({
  selector: 'app-header',
  imports: [RouterLink, NgClass],
  template: `
    <header class="h-14 flex items-center justify-between px-6 bg-white border-b border-slate-100">
      <!-- Breadcrumbs -->
      <nav class="flex items-center gap-1.5 text-sm">
        @for (crumb of crumbs(); track crumb.label; let last = $last) {
          @if (crumb.path && !last) {
            <a [routerLink]="crumb.path"
               class="text-slate-400 hover:text-slate-700 transition-colors font-medium">
              {{ crumb.label }}
            </a>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                 stroke-width="2" class="text-slate-300">
              <path d="M9 18l6-6-6-6" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          } @else {
            <span class="text-slate-800 font-semibold">{{ crumb.label }}</span>
          }
        }
      </nav>

      <!-- Right actions slot -->
      <div class="flex items-center gap-2">
        <ng-content />
      </div>
    </header>
  `,
})
export class HeaderComponent {
  crumbs = input<Crumb[]>([]);
}
