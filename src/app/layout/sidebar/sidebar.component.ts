import { Component, inject, signal, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NgClass } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { AvatarComponent } from '../../shared/ui/avatar/avatar.component';

interface NavItem {
  label: string;
  path: string;
  icon: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard',   path: '/app/dashboard',   icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
  { label: 'Workspaces',  path: '/app/workspaces',  icon: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10' },
  { label: 'Perfil',      path: '/app/profile',     icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' },
];

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive, NgClass, AvatarComponent],
  template: `
    <aside class="flex flex-col h-full" style="background: var(--color-sidebar);">
      <!-- Logo -->
      <div class="px-6 py-5 border-b border-white/5">
        <div class="flex items-center gap-2.5">
          <div class="w-8 h-8 rounded-lg flex items-center justify-center"
               style="background: var(--color-primary)">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5">
              <path d="M9 11l3 3L22 4" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" stroke-linecap="round"/>
            </svg>
          </div>
          <span class="text-white font-bold text-lg tracking-tight" style="font-family: var(--font-display)">
            Kestrel
          </span>
        </div>
      </div>

      <!-- Nav -->
      <nav class="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        @for (item of navItems; track item.path) {
          <a [routerLink]="item.path"
             routerLinkActive="!bg-white/10 !text-white"
             [routerLinkActiveOptions]="{ exact: false }"
             class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-white/60 hover:text-white hover:bg-white/5 transition-all duration-150 text-sm font-medium group">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75">
              <path [attr.d]="item.icon" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            {{ item.label }}
          </a>
        }
      </nav>

      <!-- User footer -->
      <div class="px-3 py-4 border-t border-white/5">
        <div class="flex items-center gap-3 px-3 py-2 rounded-lg">
          <app-avatar [name]="userName()" [size]="32" />
          <div class="flex-1 min-w-0">
            <p class="text-white text-sm font-medium truncate">{{ userName() }}</p>
            <p class="text-white/40 text-xs truncate">{{ userNickname() }}</p>
          </div>
          <button (click)="auth.logout()"
                  title="Cerrar sesión"
                  class="w-7 h-7 flex items-center justify-center rounded-md text-white/40 hover:text-white hover:bg-white/10 transition-colors">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
        </div>
      </div>
    </aside>
  `,
})
export class SidebarComponent {
  auth = inject(AuthService);
  navItems = NAV_ITEMS;

  userName()     { return this.auth.currentUser()?.name ?? 'Usuario'; }
  userNickname() { return '@' + (this.auth.currentUser()?.nickname ?? ''); }
}
