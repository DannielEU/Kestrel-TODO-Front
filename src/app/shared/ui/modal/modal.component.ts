import { Component, output, input, HostListener } from '@angular/core';
import { NgClass } from '@angular/common';

@Component({
  selector: 'app-modal',
  imports: [NgClass],
  template: `
    <div class="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in"
         (click)="onBackdrop($event)">
      <div class="absolute inset-0 bg-black/50 backdrop-blur-sm"></div>
      <div class="relative bg-white rounded-2xl shadow-2xl w-full animate-scale-in"
           [ngClass]="sizeClass()"
           (click)="$event.stopPropagation()">
        <div class="flex items-center justify-between p-6 border-b border-slate-100">
          <h2 class="text-lg font-semibold text-slate-900" style="font-family: var(--font-display)">
            {{ title() }}
          </h2>
          <button (click)="closed.emit()"
                  class="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M18 6L6 18M6 6l12 12"/>
            </svg>
          </button>
        </div>
        <div class="p-6">
          <ng-content />
        </div>
      </div>
    </div>
  `,
})
export class ModalComponent {
  title = input<string>('');
  size  = input<'sm' | 'md' | 'lg'>('md');
  closed = output<void>();

  @HostListener('document:keydown.escape')
  onEscape() { this.closed.emit(); }

  onBackdrop(e: MouseEvent) {
    if ((e.target as HTMLElement).classList.contains('fixed')) this.closed.emit();
  }

  sizeClass() {
    return { sm: 'max-w-sm', md: 'max-w-md', lg: 'max-w-2xl' }[this.size()];
  }
}
