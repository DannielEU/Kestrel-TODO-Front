import { Component, inject, signal, computed, OnInit, input } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { NgClass, DecimalPipe } from '@angular/common';
import { WorksService } from '../../core/services/works.service';
import { ProjectsService } from '../../core/services/projects.service';
import { WorkspacesService } from '../../core/services/workspaces.service';
import { TagsService } from '../../core/services/tags.service';
import { CommentsService } from '../../core/services/comments.service';
import { WorkWithAssignees, WorkState, WorkLevel, Tag, Comment, HistoryEntry } from '../../core/models/work.model';
import { WorkspaceMember } from '../../core/models/workspace.model';
import { ProjectStats } from '../../core/models/project.model';
import { BadgeComponent } from '../../shared/ui/badge/badge.component';
import { AvatarComponent } from '../../shared/ui/avatar/avatar.component';
import { SkeletonComponent } from '../../shared/ui/skeleton/skeleton.component';
import { ConfirmDialogComponent } from '../../shared/ui/confirm-dialog/confirm-dialog.component';
import { HeaderComponent, Crumb } from '../../layout/header/header.component';

interface KanbanCol { state: WorkState; label: string; color: string; bg: string; }

const COLS: KanbanCol[] = [
  { state: 'PENDING',     label: 'Pendiente',   color: '#F59E0B', bg: '#FFFBEB' },
  { state: 'IN_PROGRESS', label: 'En progreso', color: '#6366F1', bg: '#EEF2FF' },
  { state: 'COMPLETED',   label: 'Completado',  color: '#10B981', bg: '#ECFDF5' },
  { state: 'BLOCKED',     label: 'Bloqueado',   color: '#EF4444', bg: '#FEF2F2' },
];

const ACTION_LABELS: Record<string, string> = {
  create: 'creó', update: 'actualizó', delete: 'eliminó', assign: 'asignó', unassign: 'desasignó',
};

@Component({
  selector: 'app-project-detail',
  imports: [FormsModule, NgClass, DecimalPipe, BadgeComponent, AvatarComponent, SkeletonComponent, ConfirmDialogComponent, HeaderComponent],
  template: `
    <app-header [crumbs]="crumbs()">
      @if (showStats()) {
        <button (click)="showStats.set(false)"
                class="px-3.5 py-2 text-sm font-semibold rounded-lg border border-indigo-200 text-indigo-600 bg-indigo-50 hover:bg-indigo-100 transition-all">
          Ocultar stats
        </button>
      } @else {
        <button (click)="loadStats()"
                class="px-3.5 py-2 text-sm font-semibold rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition-all">
          Estadísticas
        </button>
      }
      @if (isAdmin()) {
        <button (click)="showDeleteProject.set(true)"
                class="flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold text-red-600 rounded-lg hover:bg-red-50 border border-red-200 transition-all">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" stroke-linecap="round"/>
          </svg>
          Eliminar
        </button>
      }
      <button (click)="openCreate('PENDING')"
              class="flex items-center gap-2 px-3.5 py-2 text-sm font-semibold text-white rounded-lg hover:opacity-90 transition-all"
              style="background: linear-gradient(135deg, #6366F1, #8B5CF6)">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <path d="M12 5v14M5 12h14" stroke-linecap="round"/>
        </svg>
        Tarea
      </button>
    </app-header>

    <div class="p-6 animate-page-in">
      <!-- Stats panel -->
      @if (showStats() && stats()) {
        <div class="mb-6 bg-white rounded-2xl border border-slate-100 p-5 animate-scale-in">
          <div class="grid grid-cols-2 sm:grid-cols-5 gap-4 mb-4">
            @for (s of statsCards(); track s.label) {
              <div class="text-center">
                <p class="text-2xl font-extrabold" [style.color]="s.color" style="font-family: var(--font-display)">{{ s.value }}</p>
                <p class="text-xs text-slate-500">{{ s.label }}</p>
              </div>
            }
          </div>
          <div class="w-full bg-slate-100 rounded-full h-2">
            <div class="bg-emerald-500 h-2 rounded-full transition-all duration-500"
                 [style.width]="progressPct() + '%'"></div>
          </div>
          <p class="text-xs text-slate-500 mt-1">{{ progressPct() | number:'1.0-0' }}% completado</p>
        </div>
      }

      <!-- Search & filters -->
      <div class="flex flex-wrap gap-2 mb-4">
        <div class="relative flex-1 min-w-48">
          <svg class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35" stroke-linecap="round"/>
          </svg>
          <input type="text" [(ngModel)]="searchText" placeholder="Buscar tarea..."
                 class="input-base focus-ring pl-9 text-sm py-2"/>
        </div>
        <select [(ngModel)]="filterState" class="input-base focus-ring text-sm py-2 w-auto">
          <option value="">Todos los estados</option>
          <option value="PENDING">Pendiente</option>
          <option value="IN_PROGRESS">En progreso</option>
          <option value="COMPLETED">Completado</option>
          <option value="BLOCKED">Bloqueado</option>
        </select>
        <select [(ngModel)]="filterLevel" class="input-base focus-ring text-sm py-2 w-auto">
          <option value="">Toda prioridad</option>
          <option value="High">Alta</option>
          <option value="Medium">Normal</option>
          <option value="Low">Baja</option>
        </select>
        <select [(ngModel)]="filterMemberId" class="input-base focus-ring text-sm py-2 w-auto">
          <option value="">Todos los miembros</option>
          @for (m of members(); track m.id) {
            <option [value]="m.id">{{ m.name }}</option>
          }
        </select>
        @if (tagsService.workspaceTags().length > 0) {
          <select [(ngModel)]="filterTagId" class="input-base focus-ring text-sm py-2 w-auto">
            <option value="">Todos los tags</option>
            @for (t of tagsService.workspaceTags(); track t.id) {
              <option [value]="t.id">#{{ t.name }}</option>
            }
          </select>
        }
        @if (hasFilters()) {
          <button (click)="clearFilters()"
                  class="px-3 py-2 text-sm text-slate-500 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors">
            Limpiar ×
          </button>
        }
      </div>

      <!-- Kanban -->
      <div class="flex gap-4 overflow-x-auto pb-4" style="min-height: calc(100vh - 280px)">
        @for (col of columns; track col.state) {
          <div class="kanban-col flex flex-col">
            <div class="flex items-center justify-between mb-3 px-1">
              <div class="flex items-center gap-2">
                <span class="w-2.5 h-2.5 rounded-full" [style.background]="col.color"></span>
                <span class="text-sm font-bold text-slate-700">{{ col.label }}</span>
                <span class="text-xs font-semibold text-slate-400 bg-slate-100 rounded-full px-2 py-0.5">
                  {{ colWorks(col.state).length }}
                </span>
              </div>
              <button (click)="openCreate(col.state)"
                      class="w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 hover:bg-white transition-colors">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                  <path d="M12 5v14M5 12h14" stroke-linecap="round"/>
                </svg>
              </button>
            </div>

            <div class="flex-1 rounded-2xl p-3 space-y-2.5 min-h-[200px]" [style.background]="col.bg">
              @if (works.loading()) {
                @for (n of [1,2]; track n) {
                  <div class="bg-white rounded-xl p-4 shadow-sm">
                    <app-skeleton height="0.875rem" width="80%"/>
                    <app-skeleton height="0.75rem" width="50%" class="mt-2 block"/>
                  </div>
                }
              } @else {
                @for (work of colWorks(col.state); track work.id) {
                  <div class="bg-white rounded-xl p-4 shadow-sm cursor-pointer hover:shadow-md transition-all hover:-translate-y-0.5"
                       (click)="openDrawer(work)">
                    <div class="flex items-start justify-between gap-2 mb-1.5">
                      <p class="text-sm font-semibold text-slate-800 leading-snug">{{ work.name }}</p>
                      <app-badge [variant]="work.level"/>
                    </div>
                    @if (work.description) {
                      <p class="text-xs text-slate-500 mb-2 line-clamp-2">{{ work.description }}</p>
                    }
                    <!-- Tags -->
                    @if (work.tags.length > 0) {
                      <div class="flex flex-wrap gap-1 mb-2">
                        @for (tag of work.tags.slice(0,3); track tag.id) {
                          <span class="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-xs font-medium"
                                [style.background]="tag.color + '22'" [style.color]="tag.color">
                            #{{ tag.name }}
                          </span>
                        }
                      </div>
                    }
                    <!-- Meta: estimate + points -->
                    @if (work.timeEstimate || work.points) {
                      <div class="flex gap-2 mb-2">
                        @if (work.timeEstimate) {
                          <span class="text-xs text-slate-400 flex items-center gap-0.5">
                            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                              <circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2" stroke-linecap="round"/>
                            </svg>
                            {{ work.timeEstimate }}
                          </span>
                        }
                        @if (work.points) {
                          <span class="text-xs text-slate-400">{{ work.points }}pts</span>
                        }
                      </div>
                    }
                    <!-- Assignees -->
                    <div class="flex items-center justify-between">
                      <div class="flex items-center gap-1">
                        @for (a of work.assignees.slice(0,3); track a.id) {
                          <app-avatar [name]="a.name" [size]="22"/>
                        }
                        @if (work.assignees.length > 3) {
                          <span class="text-xs text-slate-400">+{{ work.assignees.length - 3 }}</span>
                        }
                      </div>
                      <div class="flex gap-1">
                        @if (col.state !== 'PENDING') {
                          <button (click)="moveWork(work, prevState(col.state)); $event.stopPropagation()"
                                  class="text-xs text-slate-400 hover:text-slate-600 px-1.5 py-0.5 rounded hover:bg-slate-50 transition-colors">
                            ←
                          </button>
                        }
                        @if (col.state !== 'BLOCKED') {
                          <button (click)="moveWork(work, nextState(col.state)); $event.stopPropagation()"
                                  class="text-xs text-slate-400 hover:text-slate-600 px-1.5 py-0.5 rounded hover:bg-slate-50 transition-colors">
                            →
                          </button>
                        }
                      </div>
                    </div>
                  </div>
                }
              }
            </div>
          </div>
        }
      </div>
    </div>

    <!-- ═══ SIDE DRAWER ═══ -->
    @if (drawerWork()) {
      <!-- Overlay -->
      <div class="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px] animate-fade-in"
           (click)="closeDrawer()"></div>

      <!-- Panel -->
      <aside class="fixed right-0 top-0 h-full z-50 flex flex-col bg-white shadow-2xl animate-slide-up"
             style="width: min(480px, 100vw); animation: slideInRight 0.25s ease-out both">
        <!-- Drawer header -->
        <div class="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <div class="flex items-center gap-2 flex-1 min-w-0">
            <app-badge [variant]="drawerWork()!.state"/>
            @if (!drawerEditingName()) {
              <h2 class="text-base font-bold text-slate-900 truncate cursor-pointer hover:text-indigo-600 transition-colors"
                  (click)="drawerEditingName.set(true)" style="font-family: var(--font-display)">
                {{ drawerWork()!.name }}
              </h2>
            } @else {
              <input type="text" [(ngModel)]="drawerForm.name" (blur)="saveField('name')" (keydown.enter)="saveField('name')"
                     class="flex-1 text-base font-bold border-b border-indigo-400 outline-none bg-transparent" autofocus/>
            }
          </div>
          <div class="flex items-center gap-1 shrink-0">
            <button (click)="showDeleteWork.set(true)"
                    class="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" stroke-linecap="round"/>
              </svg>
            </button>
            <button (click)="closeDrawer()"
                    class="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M18 6L6 18M6 6l12 12" stroke-linecap="round"/>
              </svg>
            </button>
          </div>
        </div>

        <!-- Drawer body (scrollable) -->
        <div class="flex-1 overflow-y-auto p-5 space-y-5">

          <!-- Quick fields -->
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-500 mb-1 uppercase tracking-wide">Estado</label>
              <select [(ngModel)]="drawerForm.state" (change)="saveField('state')" class="input-base focus-ring text-sm py-1.5">
                <option value="PENDING">Pendiente</option>
                <option value="IN_PROGRESS">En progreso</option>
                <option value="COMPLETED">Completado</option>
                <option value="BLOCKED">Bloqueado</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-500 mb-1 uppercase tracking-wide">Prioridad</label>
              <select [(ngModel)]="drawerForm.level" (change)="saveField('level')" class="input-base focus-ring text-sm py-1.5">
                <option value="Low">Baja</option>
                <option value="Medium">Normal</option>
                <option value="High">Alta</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-500 mb-1 uppercase tracking-wide">Estimación</label>
              <input type="text" [(ngModel)]="drawerForm.timeEstimate" (blur)="saveField('timeEstimate')" (keydown.enter)="saveField('timeEstimate')"
                     placeholder="ej: 2h, 1d" class="input-base focus-ring text-sm py-1.5"/>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-500 mb-1 uppercase tracking-wide">Puntos</label>
              <input type="number" [(ngModel)]="drawerForm.points" (blur)="saveField('points')" (keydown.enter)="saveField('points')"
                     placeholder="0" min="0" class="input-base focus-ring text-sm py-1.5"/>
            </div>
          </div>

          <!-- Description -->
          <div>
            <label class="block text-xs font-semibold text-slate-500 mb-1 uppercase tracking-wide">Descripción</label>
            <textarea [(ngModel)]="drawerForm.description" (blur)="saveField('description')"
                      rows="3" placeholder="Sin descripción..." class="input-base focus-ring text-sm resize-none"></textarea>
          </div>

          <!-- Assignees -->
          <div>
            <label class="block text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wide">Asignados</label>
            <div class="flex flex-wrap gap-2 items-center">
              @for (a of drawerWork()!.assignees; track a.id) {
                <div class="flex items-center gap-1.5 px-2 py-1 bg-slate-100 rounded-lg text-xs font-medium text-slate-700">
                  <app-avatar [name]="a.name" [size]="20"/>
                  {{ a.name }}
                  <button (click)="unassign(a.id)"
                          class="ml-0.5 text-slate-400 hover:text-red-500 transition-colors">×</button>
                </div>
              }
              <!-- Assign picker -->
              @if (unassignedMembers().length > 0) {
                <select (change)="assignFromSelect($event)" class="text-xs border border-slate-200 rounded-lg px-2 py-1 text-slate-600 bg-white focus:outline-none">
                  <option value="">+ Asignar</option>
                  @for (m of unassignedMembers(); track m.id) {
                    <option [value]="m.id">{{ m.name }}</option>
                  }
                </select>
              }
            </div>
          </div>

          <!-- Tags -->
          <div>
            <label class="block text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wide">Tags</label>
            <div class="flex flex-wrap gap-1.5 items-center">
              @for (tag of drawerWork()!.tags; track tag.id) {
                <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium"
                      [style.background]="tag.color + '22'" [style.color]="tag.color">
                  #{{ tag.name }}
                  <button (click)="removeTag(tag.id)" class="hover:opacity-70 transition-opacity">×</button>
                </span>
              }
              <!-- Add tag -->
              <div class="flex items-center gap-1.5">
                <select (change)="addTagFromSelect($event)"
                        class="text-xs border border-slate-200 rounded-lg px-2 py-1 text-slate-600 bg-white focus:outline-none">
                  <option value="">+ Tag</option>
                  @for (t of availableTags(); track t.id) {
                    <option [value]="t.id">#{{ t.name }}</option>
                  }
                </select>
                @if (showTagCreate()) {
                  <input type="text" [(ngModel)]="newTagName" placeholder="#nuevo" (keydown.enter)="createAndAddTag()"
                         class="text-xs border border-slate-200 rounded-lg px-2 py-1 w-24 focus:outline-none focus:border-indigo-400"/>
                  <input type="color" [(ngModel)]="newTagColor" class="w-6 h-6 rounded cursor-pointer border-0"/>
                  <button (click)="createAndAddTag()" class="text-xs text-indigo-600 font-medium hover:text-indigo-800">✓</button>
                } @else {
                  <button (click)="showTagCreate.set(true)"
                          class="text-xs text-slate-400 hover:text-slate-600 transition-colors">+ Crear</button>
                }
              </div>
            </div>
          </div>

          <!-- Comments -->
          <div>
            <label class="block text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wide">
              Comentarios ({{ commentsService.comments().length }})
            </label>
            @if (commentsService.loading()) {
              <app-skeleton height="2rem" class="block mb-2"/>
            } @else {
              <div class="space-y-3 mb-3">
                @for (c of commentsService.comments(); track c.id) {
                  <div class="flex gap-2.5">
                    <app-avatar [name]="c.author.name" [size]="28"/>
                    <div class="flex-1 bg-slate-50 rounded-xl px-3 py-2">
                      <div class="flex items-center gap-2 mb-0.5">
                        <span class="text-xs font-semibold text-slate-700">{{ c.author.name }}</span>
                        <span class="text-xs text-slate-400">{{ formatDate(c.createdAt) }}</span>
                      </div>
                      <p class="text-sm text-slate-600 leading-relaxed">{{ c.content }}</p>
                    </div>
                  </div>
                }
                @if (commentsService.comments().length === 0) {
                  <p class="text-xs text-slate-400 text-center py-3">Sin comentarios aún</p>
                }
              </div>
            }
            <div class="flex gap-2">
              <textarea [(ngModel)]="newComment" rows="2" placeholder="Añadir comentario..."
                        class="flex-1 input-base focus-ring text-sm resize-none py-2"></textarea>
              <button (click)="addComment()" [disabled]="!newComment.trim()"
                      class="self-end px-3 py-2 text-sm font-semibold text-white rounded-lg disabled:opacity-40 transition-all hover:opacity-90"
                      style="background: #6366F1">
                →
              </button>
            </div>
          </div>

          <!-- History -->
          <div>
            <label class="block text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wide">
              Historial
            </label>
            @if (history().length === 0) {
              <p class="text-xs text-slate-400 text-center py-3">Sin actividad registrada</p>
            } @else {
              <div class="space-y-2">
                @for (h of history(); track h.id) {
                  <div class="flex items-start gap-2 text-xs text-slate-500">
                    <div class="w-1.5 h-1.5 rounded-full bg-slate-300 mt-1.5 shrink-0"></div>
                    <div>
                      <span class="font-medium text-slate-700">{{ actionLabel(h.action) }}</span>
                      @if (h.field) {
                        <span> · {{ h.field }}</span>
                        @if (h.newValue) { <span class="text-indigo-600"> → {{ h.newValue }}</span> }
                      }
                      <span class="text-slate-400 ml-1">{{ formatDate(h.createdAt) }}</span>
                    </div>
                  </div>
                }
              </div>
            }
          </div>
        </div>
      </aside>
    }

    <!-- Create work modal (simple) -->
    @if (showCreateModal()) {
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
        <div class="absolute inset-0 bg-black/50 backdrop-blur-sm" (click)="showCreateModal.set(false)"></div>
        <div class="relative bg-white rounded-2xl shadow-2xl w-full max-w-md animate-scale-in p-6">
          <h2 class="text-lg font-bold text-slate-900 mb-4" style="font-family: var(--font-display)">Nueva tarea</h2>
          <form (ngSubmit)="saveNewWork()" class="space-y-3">
            <input type="text" [(ngModel)]="createForm.name" name="name" required
                   placeholder="Nombre de la tarea" class="input-base focus-ring" autofocus/>
            <textarea [(ngModel)]="createForm.description" name="desc" rows="2"
                      placeholder="Descripción (opcional)" class="input-base focus-ring resize-none text-sm"></textarea>
            <div class="grid grid-cols-3 gap-2">
              <select [(ngModel)]="createForm.state" name="state" class="input-base focus-ring text-sm py-1.5">
                <option value="PENDING">Pendiente</option>
                <option value="IN_PROGRESS">En progreso</option>
                <option value="COMPLETED">Completado</option>
                <option value="BLOCKED">Bloqueado</option>
              </select>
              <select [(ngModel)]="createForm.level" name="level" class="input-base focus-ring text-sm py-1.5">
                <option value="Low">Baja</option>
                <option value="Medium">Normal</option>
                <option value="High">Alta</option>
              </select>
              <input type="text" [(ngModel)]="createForm.timeEstimate" name="est"
                     placeholder="2h, 1d..." class="input-base focus-ring text-sm py-1.5"/>
            </div>
            <div class="flex gap-3 justify-end pt-1">
              <button type="button" (click)="showCreateModal.set(false)"
                      class="px-4 py-2 text-sm font-medium text-slate-600 rounded-lg hover:bg-slate-100 transition-colors">
                Cancelar
              </button>
              <button type="submit"
                      class="px-5 py-2 text-sm font-semibold text-white rounded-lg hover:opacity-90"
                      style="background: linear-gradient(135deg, #6366F1, #8B5CF6)">
                Crear tarea
              </button>
            </div>
          </form>
        </div>
      </div>
    }

    <!-- Confirm delete project -->
    @if (showDeleteProject()) {
      <app-confirm-dialog
        title="Eliminar proyecto"
        [message]="'¿Eliminar «' + projectName() + '»? Se borrarán todas sus tareas.'"
        confirmLabel="Eliminar"
        [danger]="true"
        (confirmed)="deleteProject()"
        (cancelled)="showDeleteProject.set(false)"/>
    }

    <!-- Confirm delete work -->
    @if (showDeleteWork()) {
      <app-confirm-dialog
        title="Eliminar tarea"
        [message]="'¿Eliminar «' + (drawerWork()?.name ?? '') + '»?'"
        confirmLabel="Eliminar"
        [danger]="true"
        (confirmed)="deleteWork()"
        (cancelled)="showDeleteWork.set(false)"/>
    }
  `,
  styles: [`
    @keyframes slideInRight {
      from { transform: translateX(100%); opacity: 0; }
      to   { transform: translateX(0);    opacity: 1; }
    }
  `],
})
export class ProjectDetailComponent implements OnInit {
  wsId      = input.required<string>();
  projectId = input.required<string>();

  worksService    = inject(WorksService);
  projService     = inject(ProjectsService);
  wssService      = inject(WorkspacesService);
  tagsService     = inject(TagsService);
  commentsService = inject(CommentsService);
  router          = inject(Router);

  works       = this.worksService;
  projectName = signal('Proyecto');
  columns     = COLS;

  members    = signal<WorkspaceMember[]>([]);
  isAdmin    = signal(false);
  stats      = signal<ProjectStats | null>(null);
  showStats  = signal(false);
  history    = signal<HistoryEntry[]>([]);

  // Filters
  searchText    = '';
  filterState   = '';
  filterLevel   = '';
  filterMemberId = '';
  filterTagId   = '';

  hasFilters = computed(() =>
    !!this.searchText || !!this.filterState || !!this.filterLevel || !!this.filterMemberId || !!this.filterTagId
  );

  filteredWorks = computed(() => {
    let list = this.works.projectWorks();
    if (this.searchText)     list = list.filter(w => w.name.toLowerCase().includes(this.searchText.toLowerCase()));
    if (this.filterState)    list = list.filter(w => w.state === this.filterState);
    if (this.filterLevel)    list = list.filter(w => w.level === this.filterLevel);
    if (this.filterMemberId) list = list.filter(w => w.assignees.some(a => a.id === this.filterMemberId));
    if (this.filterTagId)    list = list.filter(w => w.tags.some(t => t.id === this.filterTagId));
    return list;
  });

  colWorks(state: WorkState) { return this.filteredWorks().filter(w => w.state === state); }

  progressPct = computed(() => {
    const s = this.stats();
    if (!s || s.total === 0) return 0;
    return (s.byState.completed / s.total) * 100;
  });

  statsCards = computed(() => {
    const s = this.stats();
    if (!s) return [];
    return [
      { label: 'Total',       value: s.total,                 color: '#6366F1' },
      { label: 'Pendientes',  value: s.byState.pending,       color: '#F59E0B' },
      { label: 'En progreso', value: s.byState.inProgress,    color: '#3B82F6' },
      { label: 'Completadas', value: s.byState.completed,     color: '#10B981' },
      { label: 'Avg pts',     value: s.avgPoints?.toFixed(1) ?? '—', color: '#8B5CF6' },
    ];
  });

  // Drawer
  drawerWork        = signal<WorkWithAssignees | null>(null);
  drawerEditingName = signal(false);
  drawerForm = { name: '', description: '', state: 'PENDING' as WorkState, level: 'Medium' as WorkLevel, timeEstimate: '', points: 0 };

  // Create modal
  showCreateModal = signal(false);
  createInitialState: WorkState = 'PENDING';
  createForm = { name: '', description: '', state: 'PENDING' as WorkState, level: 'Medium' as WorkLevel, timeEstimate: '' };

  // Tags
  showTagCreate = signal(false);
  newTagName    = '';
  newTagColor   = '#6366F1';

  availableTags = computed(() => {
    const workTagIds = new Set(this.drawerWork()?.tags.map(t => t.id) ?? []);
    return this.tagsService.workspaceTags().filter(t => !workTagIds.has(t.id));
  });

  unassignedMembers = computed(() => {
    const assignedIds = new Set(this.drawerWork()?.assignees.map(a => a.id) ?? []);
    return this.members().filter(m => !assignedIds.has(m.id));
  });

  // Comments
  newComment = '';

  // Confirms
  showDeleteProject = signal(false);
  showDeleteWork    = signal(false);

  crumbs = (): Crumb[] => [
    { label: 'Workspaces', path: '/app/workspaces' },
    { label: 'Workspace',  path: `/app/workspaces/${this.wsId()}` },
    { label: this.projectName() },
  ];

  ngOnInit() {
    this.works.loadProjectWorks(this.projectId());
    this.projService.getProject(this.projectId()).subscribe({
      next: (r) => this.projectName.set(r.data!.project.name ?? 'Proyecto'),
    });
    this.wssService.getWorkspace(this.wsId()).subscribe({
      next: (r) => {
        this.members.set(r.data!.findOneWorkspace.members);
        const me = r.data!.findOneWorkspace.role;
        this.isAdmin.set(me === 'admin');
      },
    });
    this.tagsService.loadWorkspaceTags(this.wsId());
  }

  loadStats() {
    this.showStats.set(true);
    this.projService.getStats(this.projectId()).subscribe({
      next: (r) => this.stats.set(r.data?.projectStats ?? null),
    });
  }

  openCreate(state: WorkState) {
    this.createForm = { name: '', description: '', state, level: 'Medium', timeEstimate: '' };
    this.showCreateModal.set(true);
  }

  saveNewWork() {
    if (!this.createForm.name.trim()) return;
    this.worksService.create({
      name: this.createForm.name.trim(),
      description: this.createForm.description || undefined,
      state: this.createForm.state,
      level: this.createForm.level,
      timeEstimate: this.createForm.timeEstimate || undefined,
      projectId: this.projectId(),
    }).subscribe({ next: () => { this.works.loadProjectWorks(this.projectId()); this.showCreateModal.set(false); } });
  }

  openDrawer(work: WorkWithAssignees) {
    this.drawerWork.set(work);
    this.drawerEditingName.set(false);
    this.drawerForm = {
      name: work.name, description: work.description ?? '',
      state: work.state, level: work.level,
      timeEstimate: work.timeEstimate ?? '', points: work.points ?? 0,
    };
    this.commentsService.loadComments(work.id);
    this.worksService.loadHistory(work.id, 'work').subscribe({
      next: (r) => this.history.set(r.data?.history ?? []),
    });
  }

  closeDrawer() {
    this.drawerWork.set(null);
    this.drawerEditingName.set(false);
    this.showTagCreate.set(false);
  }

  saveField(field: string) {
    const work = this.drawerWork();
    if (!work) return;
    const input: Record<string, unknown> = {};
    if (field === 'name')         input['name'] = this.drawerForm.name;
    if (field === 'description')  input['description'] = this.drawerForm.description;
    if (field === 'state')        input['state'] = this.drawerForm.state;
    if (field === 'level')        input['level'] = this.drawerForm.level;
    if (field === 'timeEstimate') input['timeEstimate'] = this.drawerForm.timeEstimate || undefined;
    if (field === 'points')       input['points'] = this.drawerForm.points || undefined;

    this.worksService.update(work.id, input as any).subscribe({
      next: () => {
        this.drawerEditingName.set(false);
        this.works.projectWorks.update(prev =>
          prev.map(w => w.id === work.id ? { ...w, ...input } : w)
        );
        if (field === 'state' || field === 'level') {
          const updated = { ...work, ...input } as WorkWithAssignees;
          this.drawerWork.set(updated);
        }
      },
    });
  }

  assignFromSelect(event: Event) {
    const userId = (event.target as HTMLSelectElement).value;
    if (!userId) return;
    const work = this.drawerWork();
    if (!work) return;
    this.worksService.assignUser(work.id, userId).subscribe({
      next: () => {
        const member = this.members().find(m => m.id === userId);
        if (member) {
          const newAssignee = { id: member.id, name: member.name, nickname: member.nickname, assignedAt: new Date().toISOString() };
          const updated = { ...work, assignees: [...work.assignees, newAssignee] };
          this.drawerWork.set(updated);
          this.works.projectWorks.update(prev => prev.map(w => w.id === work.id ? updated : w));
        }
      },
    });
    (event.target as HTMLSelectElement).value = '';
  }

  unassign(userId: string) {
    const work = this.drawerWork();
    if (!work) return;
    this.worksService.unassignUser(work.id, userId).subscribe({
      next: () => {
        const updated = { ...work, assignees: work.assignees.filter(a => a.id !== userId) };
        this.drawerWork.set(updated);
        this.works.projectWorks.update(prev => prev.map(w => w.id === work.id ? updated : w));
      },
    });
  }

  addTagFromSelect(event: Event) {
    const tagId = (event.target as HTMLSelectElement).value;
    if (!tagId) return;
    const work = this.drawerWork();
    if (!work) return;
    this.tagsService.addToWork(work.id, tagId).subscribe({
      next: () => {
        const tag = this.tagsService.workspaceTags().find(t => t.id === tagId)!;
        const updated = { ...work, tags: [...work.tags, tag] };
        this.drawerWork.set(updated);
        this.works.projectWorks.update(prev => prev.map(w => w.id === work.id ? updated : w));
      },
    });
    (event.target as HTMLSelectElement).value = '';
  }

  removeTag(tagId: string) {
    const work = this.drawerWork();
    if (!work) return;
    this.tagsService.removeFromWork(work.id, tagId).subscribe({
      next: () => {
        const updated = { ...work, tags: work.tags.filter(t => t.id !== tagId) };
        this.drawerWork.set(updated);
        this.works.projectWorks.update(prev => prev.map(w => w.id === work.id ? updated : w));
      },
    });
  }

  createAndAddTag() {
    if (!this.newTagName.trim()) return;
    this.tagsService.create(this.newTagName.trim(), this.newTagColor, this.wsId()).subscribe({
      next: (r) => {
        const tag = r.data?.createTag;
        if (tag) {
          this.tagsService.workspaceTags.update(prev => [...prev, tag]);
          const work = this.drawerWork();
          if (work) this.addTagFromSelectById(tag.id, work);
        }
        this.newTagName = '';
        this.showTagCreate.set(false);
      },
    });
  }

  private addTagFromSelectById(tagId: string, work: WorkWithAssignees) {
    this.tagsService.addToWork(work.id, tagId).subscribe({
      next: () => {
        const tag = this.tagsService.workspaceTags().find(t => t.id === tagId)!;
        const updated = { ...work, tags: [...work.tags, tag] };
        this.drawerWork.set(updated);
        this.works.projectWorks.update(prev => prev.map(w => w.id === work.id ? updated : w));
      },
    });
  }

  addComment() {
    const content = this.newComment.trim();
    const work = this.drawerWork();
    if (!content || !work) return;
    this.commentsService.create(work.id, content).subscribe({
      next: (r) => {
        const c = r.data?.createComment;
        if (c) this.commentsService.comments.update(prev => [...prev, c]);
        this.newComment = '';
      },
    });
  }

  moveWork(work: WorkWithAssignees, newState: WorkState | null) {
    if (!newState) return;
    this.worksService.update(work.id, { state: newState }).subscribe({
      next: () => this.works.projectWorks.update(prev =>
        prev.map(w => w.id === work.id ? { ...w, state: newState } : w)
      ),
    });
  }

  deleteWork() {
    const work = this.drawerWork();
    if (!work) return;
    this.worksService.delete(work.id).subscribe({
      next: () => { this.works.projectWorks.update(prev => prev.filter(w => w.id !== work.id)); this.closeDrawer(); this.showDeleteWork.set(false); },
    });
  }

  deleteProject() {
    this.projService.delete(this.projectId()).subscribe({
      next: () => this.router.navigate(['/app/workspaces', this.wsId()]),
    });
  }

  clearFilters() {
    this.searchText = this.filterState = this.filterLevel = this.filterMemberId = this.filterTagId = '';
  }

  nextState(s: WorkState): WorkState | null {
    const o: WorkState[] = ['PENDING', 'IN_PROGRESS', 'COMPLETED'];
    return o[o.indexOf(s) + 1] ?? null;
  }
  prevState(s: WorkState): WorkState | null {
    const o: WorkState[] = ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'BLOCKED'];
    return o[o.indexOf(s) - 1] ?? null;
  }

  formatDate(d: string) {
    return new Date(d).toLocaleDateString('es', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  }

  actionLabel(action: string): string {
    return ACTION_LABELS[action] ?? action;
  }
}

