import { Component, computed, input } from '@angular/core';
import { NgStyle } from '@angular/common';

const COLORS = [
  '#6366F1','#8B5CF6','#EC4899','#F59E0B','#10B981',
  '#3B82F6','#EF4444','#14B8A6','#F97316','#84CC16',
];

function colorFor(name: string): string {
  let hash = 0;
  for (const ch of name) hash = ch.charCodeAt(0) + ((hash << 5) - hash);
  return COLORS[Math.abs(hash) % COLORS.length];
}

@Component({
  selector: 'app-avatar',
  imports: [NgStyle],
  template: `
    <span
      class="inline-flex items-center justify-center rounded-full font-semibold select-none shrink-0"
      [ngStyle]="{ background: bg(), color: '#fff', width: size() + 'px', height: size() + 'px', fontSize: fontSize() + 'px' }">
      {{ initials() }}
    </span>
  `,
})
export class AvatarComponent {
  name  = input.required<string>();
  size  = input<number>(32);

  initials = computed(() => {
    const parts = this.name().trim().split(/\s+/);
    return (parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '');
  });
  bg       = computed(() => colorFor(this.name()));
  fontSize = computed(() => Math.round(this.size() * 0.38));
}
