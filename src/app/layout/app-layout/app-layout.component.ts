import { Component, signal, HostListener } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NgClass } from '@angular/common';
import { SidebarComponent } from '../sidebar/sidebar.component';

@Component({
  selector: 'app-app-layout',
  imports: [RouterOutlet, NgClass, SidebarComponent],
  template: `
    <div class="flex h-screen overflow-hidden">
      <!-- Mobile overlay -->
      @if (mobileOpen()) {
        <div class="fixed inset-0 z-20 bg-black/50 lg:hidden animate-fade-in"
             (click)="mobileOpen.set(false)"></div>
      }

      <!-- Sidebar -->
      <aside class="shrink-0 w-60 z-30 transition-transform duration-200"
             [ngClass]="{
               'fixed inset-y-0 left-0 lg:relative lg:translate-x-0': true,
               '-translate-x-full lg:translate-x-0': !mobileOpen(),
               'translate-x-0': mobileOpen()
             }">
        <app-sidebar />
      </aside>

      <!-- Main content -->
      <div class="flex-1 flex flex-col min-w-0 overflow-hidden">
        <!-- Mobile header bar -->
        <div class="lg:hidden flex items-center px-4 h-14 bg-white border-b border-slate-100">
          <button (click)="mobileOpen.set(true)"
                  class="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-slate-100 transition-colors">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M3 12h18M3 6h18M3 18h18" stroke-linecap="round"/>
            </svg>
          </button>
          <span class="ml-3 font-bold text-slate-900" style="font-family: var(--font-display)">Kestrel</span>
        </div>

        <main class="flex-1 overflow-y-auto bg-slate-50">
          <router-outlet />
        </main>
      </div>
    </div>
  `,
})
export class AppLayoutComponent {
  mobileOpen = signal(false);

  @HostListener('document:keydown.escape')
  onEscape() { this.mobileOpen.set(false); }
}
