import { Component, input } from '@angular/core';

@Component({
  selector: 'app-skeleton',
  template: `
    <div class="skeleton" [style.height]="height()" [style.width]="width()" [style.border-radius]="radius()"></div>
  `,
})
export class SkeletonComponent {
  height = input<string>('1rem');
  width  = input<string>('100%');
  radius = input<string>('6px');
}
