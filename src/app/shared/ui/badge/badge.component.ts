import { Component, input } from '@angular/core';
import { NgClass } from '@angular/common';

type BadgeVariant =
  | 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'BLOCKED'
  | 'Low' | 'Medium' | 'High'
  | 'admin' | 'member';

const CLASS_MAP: Record<string, string> = {
  PENDING:     'bg-amber-50 text-amber-800 border border-amber-200',
  IN_PROGRESS: 'bg-indigo-50 text-indigo-800 border border-indigo-200',
  COMPLETED:   'bg-emerald-50 text-emerald-800 border border-emerald-200',
  BLOCKED:     'bg-red-50 text-red-800 border border-red-200',
  Low:         'bg-green-50 text-green-800 border border-green-200',
  Medium:      'bg-amber-50 text-amber-700 border border-amber-200',
  High:        'bg-red-50 text-red-700 border border-red-200',
  admin:       'bg-indigo-100 text-indigo-700 border border-indigo-200',
  member:      'bg-slate-100 text-slate-600 border border-slate-200',
};

const LABEL_MAP: Record<string, string> = {
  PENDING:     'Pendiente',
  IN_PROGRESS: 'En progreso',
  COMPLETED:   'Completado',
  BLOCKED:     'Bloqueado',
  Low:         'Baja',
  Medium:      'Normal',
  High:        'Alta',
  admin:       'Admin',
  member:      'Miembro',
};

@Component({
  selector: 'app-badge',
  imports: [NgClass],
  template: `
    <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium"
          [ngClass]="classes()">
      {{ label() }}
    </span>
  `,
})
export class BadgeComponent {
  variant = input.required<BadgeVariant>();

  classes() { return CLASS_MAP[this.variant()] ?? 'bg-slate-100 text-slate-600'; }
  label()   { return LABEL_MAP[this.variant()] ?? this.variant(); }
}
