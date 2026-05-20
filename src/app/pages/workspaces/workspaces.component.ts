import { Component, inject, signal, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { WorkspacesService } from '../../core/services/workspaces.service';
import { ModalComponent } from '../../shared/ui/modal/modal.component';
import { SkeletonComponent } from '../../shared/ui/skeleton/skeleton.component';
import { BadgeComponent } from '../../shared/ui/badge/badge.component';
import { HeaderComponent } from '../../layout/header/header.component';

@Component({
  selector: 'app-workspaces',
  imports: [RouterLink, FormsModule, ModalComponent, SkeletonComponent, BadgeComponent, HeaderComponent],
  template: `
    <app-header [crumbs]="[{ label: 'Workspaces' }]">
      <button (click)="showCreate.set(true)"
              class="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white rounded-lg transition-all hover:opacity-90"
              style="background: linear-gradient(135deg, #6366F1, #8B5CF6)">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <path d="M12 5v14M5 12h14" stroke-linecap="round"/>
        </svg>
        Nuevo workspace
      </button>
    </app-header>

    <div class="p-6 max-w-6xl mx-auto animate-page-in">
      @if (wss.loading()) {
        <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          @for (n of [1,2,3,4,5,6]; track n) {
            <div class="bg-white rounded-2xl border border-slate-100 p-6">
              <app-skeleton height="1rem" width="60%" />
              <app-skeleton height="0.75rem" width="30%" class="mt-2 block" />
              <app-skeleton height="2rem" class="mt-4 block" />
            </div>
          }
        </div>
      } @else if (wss.workspaces().length === 0) {
        <div class="flex flex-col items-center justify-center py-24 text-slate-400">
          <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" class="mb-4 opacity-40">
            <path d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" stroke-linecap="round"/>
          </svg>
          <p class="text-lg font-semibold text-slate-500 mb-1">Sin workspaces</p>
          <p class="text-sm mb-5">Crea tu primer workspace para empezar</p>
          <button (click)="showCreate.set(true)"
                  class="px-5 py-2.5 text-sm font-semibold text-white rounded-lg transition-all hover:opacity-90"
                  style="background: linear-gradient(135deg, #6366F1, #8B5CF6)">
            Crear workspace
          </button>
        </div>
      } @else {
        <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          @for (ws of wss.workspaces(); track ws.id; let i = $index) {
            <a [routerLink]="'/app/workspaces/' + ws.id"
               class="block bg-white rounded-2xl border border-slate-100 p-6 card-hover animate-slide-up transition-colors hover:border-indigo-100"
               [class]="'delay-' + (i * 50)">
              <div class="flex items-start justify-between mb-4">
                <div class="w-11 h-11 rounded-xl flex items-center justify-center text-white text-lg font-bold"
                     style="background: linear-gradient(135deg, #6366F1, #8B5CF6)">
                  {{ ws.name?.charAt(0)?.toUpperCase() }}
                </div>
                <app-badge [variant]="ws.role === 'admin' ? 'admin' : 'member'" />
              </div>
              <h3 class="text-lg font-bold text-slate-900 mb-1" style="font-family: var(--font-display)">
                {{ ws.name }}
              </h3>
              <p class="text-xs text-slate-400">
                Creado {{ formatDate(ws.createdAt) }}
              </p>
              <div class="mt-4 flex items-center gap-1 text-xs font-medium" style="color: #6366F1">
                Ver proyectos
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                  <path d="M9 18l6-6-6-6" stroke-linecap="round"/>
                </svg>
              </div>
            </a>
          }
        </div>
      }
    </div>

    <!-- Create modal -->
    @if (showCreate()) {
      <app-modal title="Nuevo workspace" (closed)="showCreate.set(false)">
        <form (ngSubmit)="createWorkspace()" class="space-y-4">
          <div>
            <label class="block text-sm font-semibold text-slate-700 mb-1.5">Nombre del workspace</label>
            <input type="text" [(ngModel)]="newName" name="name" required
                   placeholder="Mi equipo de trabajo" class="input-base focus-ring" autofocus/>
          </div>
          <div class="flex gap-3 justify-end pt-2">
            <button type="button" (click)="showCreate.set(false)"
                    class="px-4 py-2 text-sm font-medium text-slate-600 rounded-lg hover:bg-slate-100 transition-colors">
              Cancelar
            </button>
            <button type="submit" [disabled]="creating()"
                    class="px-5 py-2 text-sm font-semibold text-white rounded-lg transition-all hover:opacity-90 disabled:opacity-60"
                    style="background: linear-gradient(135deg, #6366F1, #8B5CF6)">
              {{ creating() ? 'Creando...' : 'Crear workspace' }}
            </button>
          </div>
        </form>
      </app-modal>
    }
  `,
})
export class WorkspacesComponent implements OnInit {
  wss = inject(WorkspacesService);
  showCreate = signal(false);
  newName    = '';
  creating   = signal(false);

  ngOnInit() { this.wss.loadWorkspaces(); }

  createWorkspace() {
    if (!this.newName.trim()) return;
    this.creating.set(true);
    this.wss.create(this.newName.trim()).subscribe({
      next: (res) => {
        const ws = res.data?.createWorkspace;
        if (ws) this.wss.workspaces.update(prev => [...prev, { ...ws, role: 'admin' }]);
        this.showCreate.set(false);
        this.newName = '';
        this.creating.set(false);
      },
      error: () => this.creating.set(false),
    });
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' });
  }
}
