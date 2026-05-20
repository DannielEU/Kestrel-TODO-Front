import { Component, inject, signal, OnInit, input, computed } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { WorkspacesService } from '../../../core/services/workspaces.service';
import { ProjectsService } from '../../../core/services/projects.service';
import { WorkspaceDetail } from '../../../core/models/workspace.model';
import { WorkspaceStats } from '../../../core/models/project.model';
import { ModalComponent } from '../../../shared/ui/modal/modal.component';
import { ConfirmDialogComponent } from '../../../shared/ui/confirm-dialog/confirm-dialog.component';
import { BadgeComponent } from '../../../shared/ui/badge/badge.component';
import { AvatarComponent } from '../../../shared/ui/avatar/avatar.component';
import { SkeletonComponent } from '../../../shared/ui/skeleton/skeleton.component';
import { HeaderComponent, Crumb } from '../../../layout/header/header.component';

@Component({
  selector: 'app-workspace-detail',
  imports: [RouterLink, FormsModule, ModalComponent, ConfirmDialogComponent, BadgeComponent, AvatarComponent, SkeletonComponent, HeaderComponent],
  template: `
    <app-header [crumbs]="crumbs()">
      @if (isAdmin()) {
        <button (click)="showInvite.set(true)"
                class="flex items-center gap-2 px-3.5 py-2 text-sm font-semibold text-white rounded-lg hover:opacity-90 transition-all"
                style="background: linear-gradient(135deg, #6366F1, #8B5CF6)">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <path d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" stroke-linecap="round"/>
          </svg>
          Invitar
        </button>
        <button (click)="showDeleteWs.set(true)"
                class="flex items-center gap-2 px-3.5 py-2 text-sm font-semibold text-red-600 rounded-lg hover:bg-red-50 transition-all border border-red-200">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" stroke-linecap="round"/>
          </svg>
          Eliminar
        </button>
      }
      <button (click)="showProject.set(true)"
              class="flex items-center gap-2 px-3.5 py-2 text-sm font-semibold rounded-lg border border-slate-200 hover:bg-slate-50 transition-all text-slate-700">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <path d="M12 5v14M5 12h14" stroke-linecap="round"/>
        </svg>
        Proyecto
      </button>
    </app-header>

    <div class="p-6 max-w-6xl mx-auto animate-page-in">
      @if (loading()) {
        <div class="space-y-4">
          <app-skeleton height="2rem" width="40%"/>
          <app-skeleton height="1rem" width="20%"/>
        </div>
      } @else if (workspace()) {
        <!-- Workspace header -->
        <div class="flex items-center gap-4 mb-6">
          <div class="w-14 h-14 rounded-2xl flex items-center justify-center text-white text-2xl font-bold"
               style="background: linear-gradient(135deg, #6366F1, #8B5CF6)">
            {{ workspace()!.name?.charAt(0)?.toUpperCase() }}
          </div>
          <div>
            <h1 class="text-2xl font-extrabold text-slate-900" style="font-family: var(--font-display)">
              {{ workspace()!.name }}
            </h1>
            <app-badge [variant]="workspace()!.role === 'admin' ? 'admin' : 'member'" />
          </div>
        </div>

        <!-- Stats panel -->
        @if (stats()) {
          <div class="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-6">
            @for (s of statsItems(); track s.label) {
              <div class="bg-white rounded-xl border border-slate-100 p-4 text-center">
                <p class="text-2xl font-extrabold" [style.color]="s.color" style="font-family: var(--font-display)">{{ s.value }}</p>
                <p class="text-xs text-slate-500 mt-0.5">{{ s.label }}</p>
              </div>
            }
            <div class="bg-white rounded-xl border border-slate-100 p-4 text-center col-span-1">
              <p class="text-2xl font-extrabold text-emerald-600" style="font-family: var(--font-display)">
                {{ formatRate(stats()!.completionRate) }}%
              </p>
              <p class="text-xs text-slate-500 mt-0.5">Completadas</p>
            </div>
          </div>
        }

        <div class="grid lg:grid-cols-3 gap-6">
          <!-- Projects -->
          <div class="lg:col-span-2">
            <h2 class="text-lg font-bold text-slate-900 mb-4" style="font-family: var(--font-display)">
              Proyectos ({{ proj.projects().length }})
            </h2>
            @if (proj.projects().length === 0) {
              <div class="bg-white rounded-2xl border border-dashed border-slate-200 p-12 text-center">
                <p class="text-slate-500 font-medium mb-1">Sin proyectos</p>
                <p class="text-sm text-slate-400 mb-4">Crea el primer proyecto de este workspace</p>
                <button (click)="showProject.set(true)"
                        class="px-4 py-2 text-sm font-semibold text-white rounded-lg hover:opacity-90"
                        style="background: #6366F1">
                  Crear proyecto
                </button>
              </div>
            } @else {
              <div class="grid sm:grid-cols-2 gap-4">
                @for (p of proj.projects(); track p.id; let i = $index) {
                  <a [routerLink]="'/app/workspaces/' + id() + '/projects/' + p.id"
                     class="block bg-white rounded-2xl border border-slate-100 p-5 card-hover animate-slide-up transition-colors hover:border-indigo-100"
                     [class]="'delay-' + (i * 50)">
                    <div class="w-9 h-9 rounded-lg flex items-center justify-center mb-3" style="background: #EEF2FF">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6366F1" stroke-width="2">
                        <path d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" stroke-linecap="round"/>
                      </svg>
                    </div>
                    <h3 class="font-bold text-slate-900 mb-1" style="font-family: var(--font-display)">{{ p.name }}</h3>
                    @if (p.description) {
                      <p class="text-sm text-slate-500 line-clamp-2">{{ p.description }}</p>
                    }
                    <p class="text-xs text-slate-400 mt-3">{{ formatDate(p.createdAt) }}</p>
                  </a>
                }
              </div>
            }
          </div>

          <!-- Members -->
          <div>
            <h2 class="text-lg font-bold text-slate-900 mb-4" style="font-family: var(--font-display)">
              Miembros ({{ workspace()!.members.length }})
            </h2>
            <div class="bg-white rounded-2xl border border-slate-100 overflow-hidden">
              @for (m of workspace()!.members; track m.id; let last = $last) {
                <div class="flex items-center gap-3 px-4 py-3 hover:bg-slate-50 transition-colors"
                     [class.border-b]="!last" [class.border-slate-50]="!last">
                  <app-avatar [name]="m.name" [size]="36"/>
                  <div class="flex-1 min-w-0">
                    <p class="text-sm font-semibold text-slate-800 truncate">{{ m.name }}</p>
                    <p class="text-xs text-slate-400">&#64;{{ m.nickname }}</p>
                  </div>
                  <app-badge [variant]="m.role === 'admin' ? 'admin' : 'member'"/>
                  @if (isAdmin() && m.role !== 'admin') {
                    <button (click)="confirmRemove(m.id, m.name)"
                            class="ml-1 w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                            title="Eliminar miembro">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M18 6L6 18M6 6l12 12" stroke-linecap="round"/>
                      </svg>
                    </button>
                  }
                </div>
              }
            </div>
          </div>
        </div>
      }
    </div>

    <!-- Invite modal -->
    @if (showInvite()) {
      <app-modal title="Invitar miembro" (closed)="showInvite.set(false)">
        <form (ngSubmit)="inviteMember()" class="space-y-4">
          <div>
            <label class="block text-sm font-semibold text-slate-700 mb-1.5">Email del usuario</label>
            <input type="email" [(ngModel)]="inviteEmail" name="email" required
                   placeholder="usuario@email.com" class="input-base focus-ring" autofocus/>
          </div>
          @if (inviteError()) {
            <p class="text-sm text-red-600">{{ inviteError() }}</p>
          }
          <div class="flex gap-3 justify-end pt-1">
            <button type="button" (click)="showInvite.set(false)"
                    class="px-4 py-2 text-sm font-medium text-slate-600 rounded-lg hover:bg-slate-100 transition-colors">
              Cancelar
            </button>
            <button type="submit" [disabled]="inviting()"
                    class="px-5 py-2 text-sm font-semibold text-white rounded-lg hover:opacity-90 disabled:opacity-60"
                    style="background: linear-gradient(135deg, #6366F1, #8B5CF6)">
              {{ inviting() ? 'Invitando...' : 'Invitar' }}
            </button>
          </div>
        </form>
      </app-modal>
    }

    <!-- Create project modal -->
    @if (showProject()) {
      <app-modal title="Nuevo proyecto" (closed)="showProject.set(false)">
        <form (ngSubmit)="createProject()" class="space-y-4">
          <div>
            <label class="block text-sm font-semibold text-slate-700 mb-1.5">Nombre</label>
            <input type="text" [(ngModel)]="projectForm.name" name="name" required
                   placeholder="Mi proyecto" class="input-base focus-ring" autofocus/>
          </div>
          <div>
            <label class="block text-sm font-semibold text-slate-700 mb-1.5">Descripción <span class="font-normal text-slate-400">(opcional)</span></label>
            <textarea [(ngModel)]="projectForm.desc" name="desc" rows="3"
                      placeholder="¿De qué trata este proyecto?" class="input-base focus-ring resize-none"></textarea>
          </div>
          <div class="flex gap-3 justify-end pt-1">
            <button type="button" (click)="showProject.set(false)"
                    class="px-4 py-2 text-sm font-medium text-slate-600 rounded-lg hover:bg-slate-100 transition-colors">
              Cancelar
            </button>
            <button type="submit" [disabled]="creatingProject()"
                    class="px-5 py-2 text-sm font-semibold text-white rounded-lg hover:opacity-90 disabled:opacity-60"
                    style="background: linear-gradient(135deg, #6366F1, #8B5CF6)">
              {{ creatingProject() ? 'Creando...' : 'Crear proyecto' }}
            </button>
          </div>
        </form>
      </app-modal>
    }

    <!-- Confirm delete workspace -->
    @if (showDeleteWs()) {
      <app-confirm-dialog
        title="Eliminar workspace"
        [message]="'¿Eliminar «' + (workspace()?.name ?? '') + '»? Se borrarán todos sus proyectos y tareas.'"
        confirmLabel="Eliminar"
        [danger]="true"
        (confirmed)="deleteWorkspace()"
        (cancelled)="showDeleteWs.set(false)" />
    }

    <!-- Confirm remove member -->
    @if (showRemoveMember()) {
      <app-confirm-dialog
        title="Eliminar miembro"
        [message]="'¿Eliminar a ' + removeMemberName() + ' del workspace?'"
        confirmLabel="Eliminar"
        [danger]="true"
        (confirmed)="removeMember()"
        (cancelled)="showRemoveMember.set(false)" />
    }
  `,
})
export class WorkspaceDetailComponent implements OnInit {
  id = input.required<string>();

  wss    = inject(WorkspacesService);
  proj   = inject(ProjectsService);
  router = inject(Router);

  workspace  = signal<WorkspaceDetail | null>(null);
  stats      = signal<WorkspaceStats | null>(null);
  loading    = signal(true);

  showInvite      = signal(false);
  showProject     = signal(false);
  showDeleteWs    = signal(false);
  showRemoveMember = signal(false);

  inviteEmail  = '';
  inviting     = signal(false);
  inviteError  = signal<string | null>(null);
  creatingProject = signal(false);
  projectForm  = { name: '', desc: '' };

  removeMemberId   = signal('');
  removeMemberName = signal('');

  isAdmin = computed(() => this.workspace()?.role === 'admin');

  statsItems = computed(() => {
    const s = this.stats();
    if (!s) return [];
    return [
      { label: 'Proyectos',  value: s.totalProjects,  color: '#6366F1' },
      { label: 'Miembros',   value: s.totalMembers,   color: '#8B5CF6' },
      { label: 'Tareas',     value: s.totalWorks,     color: '#3B82F6' },
      { label: 'Completadas', value: s.completedWorks, color: '#10B981' },
    ];
  });

  crumbs = (): Crumb[] => [
    { label: 'Workspaces', path: '/app/workspaces' },
    { label: this.workspace()?.name ?? '...' },
  ];

  ngOnInit() {
    this.wss.getWorkspace(this.id()).subscribe({
      next: (r) => { this.workspace.set(r.data!.findOneWorkspace); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
    this.proj.loadProjects(this.id());
    this.wss.getStats(this.id()).subscribe({ next: (r) => this.stats.set(r.data?.workspaceStats ?? null) });
  }

  inviteMember() {
    if (!this.inviteEmail) return;
    this.inviting.set(true);
    this.inviteError.set(null);
    this.wss.addMember(this.id(), this.inviteEmail).subscribe({
      next: () => { this.inviting.set(false); this.showInvite.set(false); this.inviteEmail = ''; this.ngOnInit(); },
      error: (e) => { this.inviteError.set(e?.graphQLErrors?.[0]?.message ?? 'Error al invitar'); this.inviting.set(false); },
    });
  }

  createProject() {
    if (!this.projectForm.name.trim()) return;
    this.creatingProject.set(true);
    this.proj.create({ name: this.projectForm.name.trim(), description: this.projectForm.desc.trim() || '', workspaceId: this.id() })
      .subscribe({
        next: (r) => {
          const p = r.data?.createProject;
          if (p) this.proj.projects.update(prev => [...prev, p]);
          this.showProject.set(false);
          this.projectForm = { name: '', desc: '' };
          this.creatingProject.set(false);
        },
        error: () => this.creatingProject.set(false),
      });
  }

  deleteWorkspace() {
    this.wss.delete(this.id()).subscribe({
      next: () => this.router.navigate(['/app/workspaces']),
    });
  }

  confirmRemove(userId: string, name: string) {
    this.removeMemberId.set(userId);
    this.removeMemberName.set(name);
    this.showRemoveMember.set(true);
  }

  removeMember() {
    this.wss.removeMember(this.id(), this.removeMemberId()).subscribe({
      next: () => {
        this.showRemoveMember.set(false);
        this.ngOnInit();
      },
    });
  }

  formatDate(date: string) {
    return new Date(date).toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  formatRate(rate: number): string {
    return Math.round(rate).toString();
  }
}
