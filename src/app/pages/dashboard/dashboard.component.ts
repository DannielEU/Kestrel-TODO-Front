import { Component, inject, computed, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgClass } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { WorksService } from '../../core/services/works.service';
import { WorkspacesService } from '../../core/services/workspaces.service';
import { BadgeComponent } from '../../shared/ui/badge/badge.component';
import { SkeletonComponent } from '../../shared/ui/skeleton/skeleton.component';
import { HeaderComponent } from '../../layout/header/header.component';
import { WorkState } from '../../core/models/work.model';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, NgClass, BadgeComponent, SkeletonComponent, HeaderComponent],
  template: `
    <app-header [crumbs]="[{ label: 'Dashboard' }]" />

    <div class="p-6 max-w-7xl mx-auto animate-page-in">
      <!-- Greeting -->
      <div class="mb-7">
        <h1 class="text-2xl font-bold text-slate-900" style="font-family: var(--font-display)">
          Buenos días, {{ firstName() }} 👋
        </h1>
        <p class="text-slate-500 mt-1">Aquí tienes el resumen de tu día</p>
      </div>

      <!-- Stats -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        @for (stat of stats(); track stat.label; let i = $index) {
          @if (works.loading()) {
            <div class="bg-white rounded-2xl border border-slate-100 p-5">
              <app-skeleton height="0.75rem" width="60%" />
              <app-skeleton height="2rem" class="mt-2 block" />
            </div>
          } @else {
            <div class="bg-white rounded-2xl border border-slate-100 p-5 card-hover animate-count-up"
                 [class]="'delay-' + ((i+1) * 100)">
              <div class="flex items-center justify-between mb-3">
                <span class="text-sm font-medium text-slate-500">{{ stat.label }}</span>
                <div class="w-8 h-8 rounded-lg flex items-center justify-center"
                     [style.background]="stat.bg">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                       [attr.stroke]="stat.color" stroke-width="2">
                    <path [attr.d]="stat.icon" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                </div>
              </div>
              <p class="text-3xl font-extrabold text-slate-900" style="font-family: var(--font-display)">
                {{ stat.value }}
              </p>
            </div>
          }
        }
      </div>

      <div class="grid lg:grid-cols-3 gap-6">
        <!-- My tasks -->
        <div class="lg:col-span-2">
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-lg font-bold text-slate-900" style="font-family: var(--font-display)">
              Mis tareas recientes
            </h2>
            <a routerLink="/app/workspaces" class="text-sm font-medium transition-colors" style="color: #6366F1">
              Ver workspaces →
            </a>
          </div>

          <div class="bg-white rounded-2xl border border-slate-100 overflow-hidden">
            @if (works.loading()) {
              @for (n of [1,2,3,4]; track n) {
                <div class="flex items-center gap-4 p-4 border-b border-slate-50">
                  <app-skeleton height="1.5rem" width="1.5rem" radius="50%" />
                  <div class="flex-1">
                    <app-skeleton height="0.875rem" width="60%" />
                    <app-skeleton height="0.75rem" width="40%" class="mt-1.5 block" />
                  </div>
                  <app-skeleton height="1.25rem" width="5rem" />
                </div>
              }
            } @else if (recentWorks().length === 0) {
              <div class="flex flex-col items-center py-14 text-slate-400">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="mb-3 opacity-40">
                  <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" stroke-linecap="round"/>
                </svg>
                <p class="text-sm font-medium">Sin tareas asignadas</p>
                <p class="text-xs mt-1">Crea un workspace y empieza a trabajar</p>
              </div>
            } @else {
              @for (work of recentWorks(); track work.id; let last = $last) {
                <div class="flex items-center gap-4 p-4 hover:bg-slate-50 transition-colors"
                     [class.border-b]="!last" [class.border-slate-50]="!last">
                  <div class="w-2 h-2 rounded-full shrink-0" [style.background]="stateColor(work.state)"></div>
                  <div class="flex-1 min-w-0">
                    <p class="text-sm font-semibold text-slate-800 truncate">{{ work.name }}</p>
                    <p class="text-xs text-slate-400 mt-0.5">{{ work.projectName }} · {{ work.workspaceName }}</p>
                  </div>
                  <app-badge [variant]="$any(work.state)" />
                </div>
              }
            }
          </div>
        </div>

        <!-- Workspaces -->
        <div>
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-lg font-bold text-slate-900" style="font-family: var(--font-display)">
              Workspaces
            </h2>
            <a routerLink="/app/workspaces" class="text-sm font-medium transition-colors" style="color: #6366F1">
              Ver todos →
            </a>
          </div>

          <div class="space-y-3">
            @if (wss.loading()) {
              @for (n of [1,2,3]; track n) {
                <div class="bg-white rounded-xl border border-slate-100 p-4">
                  <app-skeleton height="0.875rem" width="70%" />
                  <app-skeleton height="0.75rem" width="40%" class="mt-2 block" />
                </div>
              }
            } @else if (wss.workspaces().length === 0) {
              <div class="bg-white rounded-xl border border-dashed border-slate-200 p-6 text-center text-slate-400">
                <p class="text-sm">Sin workspaces aún</p>
                <a routerLink="/app/workspaces" class="text-xs mt-1 block font-medium" style="color: #6366F1">
                  Crear uno →
                </a>
              </div>
            } @else {
              @for (ws of wss.workspaces(); track ws.id) {
                <a [routerLink]="'/app/workspaces/' + ws.id"
                   class="flex items-center gap-3 bg-white rounded-xl border border-slate-100 p-4 card-hover block transition-colors hover:border-indigo-200">
                  <div class="w-9 h-9 rounded-lg flex items-center justify-center text-white text-sm font-bold shrink-0"
                       style="background: linear-gradient(135deg, #6366F1, #8B5CF6)">
                    {{ ws.name?.charAt(0) }}
                  </div>
                  <div class="flex-1 min-w-0">
                    <p class="text-sm font-semibold text-slate-800 truncate">{{ ws.name }}</p>
                    <p class="text-xs text-slate-400">{{ ws.role }}</p>
                  </div>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2">
                    <path d="M9 18l6-6-6-6" stroke-linecap="round"/>
                  </svg>
                </a>
              }
            }
          </div>
        </div>
      </div>
    </div>
  `,
})
export class DashboardComponent implements OnInit {
  auth = inject(AuthService);
  works = inject(WorksService);
  wss   = inject(WorkspacesService);

  firstName = computed(() => this.auth.currentUser()?.name?.split(' ')[0] ?? 'Usuario');

  recentWorks = computed(() => this.works.myWorks().slice(0, 6));

  stats = computed(() => {
    const all = this.works.myWorks();
    return [
      { label: 'Total tareas',   value: all.length, color: '#6366F1', bg: '#EEF2FF',
        icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2' },
      { label: 'Pendientes',     value: all.filter(w => w.state === 'PENDING').length, color: '#F59E0B', bg: '#FFFBEB',
        icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' },
      { label: 'En progreso',    value: all.filter(w => w.state === 'IN_PROGRESS').length, color: '#3B82F6', bg: '#EFF6FF',
        icon: 'M13 10V3L4 14h7v7l9-11h-7z' },
      { label: 'Completadas',    value: all.filter(w => w.state === 'COMPLETED').length, color: '#10B981', bg: '#ECFDF5',
        icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z' },
    ];
  });

  stateColor(state: string): string {
    const map: Record<string, string> = {
      PENDING: '#F59E0B', IN_PROGRESS: '#6366F1', COMPLETED: '#10B981', BLOCKED: '#EF4444',
    };
    return map[state] ?? '#94A3B8';
  }

  ngOnInit() {
    this.works.loadMyWorks();
    this.wss.loadWorkspaces();
  }
}
