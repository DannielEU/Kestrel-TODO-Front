import { Component, input, output, HostListener } from '@angular/core';
import { NgClass } from '@angular/common';

@Component({
  selector: 'app-confirm-dialog',
  imports: [NgClass],
  template: `
    <div class="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
      <div class="absolute inset-0 bg-black/50 backdrop-blur-sm" (click)="cancelled.emit()"></div>
      <div class="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm animate-scale-in p-6">
        <div class="flex items-center gap-3 mb-4">
          <div class="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
               [ngClass]="danger() ? 'bg-red-100' : 'bg-amber-100'">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
                 [attr.stroke]="danger() ? '#DC2626' : '#D97706'" stroke-width="2">
              <path d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
                    stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <div>
            <h3 class="text-base font-bold text-slate-900" style="font-family: var(--font-display)">{{ title() }}</h3>
            <p class="text-sm text-slate-500 mt-0.5">{{ message() }}</p>
          </div>
        </div>
        <div class="flex gap-3 justify-end">
          <button (click)="cancelled.emit()"
                  class="px-4 py-2 text-sm font-medium text-slate-600 rounded-lg hover:bg-slate-100 transition-colors">
            Cancelar
          </button>
          <button (click)="confirmed.emit()"
                  class="px-5 py-2 text-sm font-semibold text-white rounded-lg transition-all hover:opacity-90"
                  [ngClass]="danger() ? 'bg-red-600 hover:bg-red-700' : 'bg-amber-500 hover:bg-amber-600'">
            {{ confirmLabel() }}
          </button>
        </div>
      </div>
    </div>
  `,
})
export class ConfirmDialogComponent {
  title        = input<string>('¿Estás seguro?');
  message      = input<string>('Esta acción no se puede deshacer.');
  confirmLabel = input<string>('Confirmar');
  danger       = input<boolean>(true);

  confirmed = output<void>();
  cancelled = output<void>();

  @HostListener('document:keydown.escape')
  onEscape() { this.cancelled.emit(); }
}
