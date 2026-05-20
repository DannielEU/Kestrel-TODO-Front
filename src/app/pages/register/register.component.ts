import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-register',
  imports: [FormsModule, RouterLink],
  template: `
    <div class="min-h-screen flex">
      <!-- Left panel -->
      <div class="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 gradient-mesh dot-grid">
        <div class="flex items-center gap-2.5">
          <div class="w-8 h-8 rounded-lg flex items-center justify-center" style="background: #6366F1">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5">
              <path d="M9 11l3 3L22 4M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <span class="text-white font-bold text-xl" style="font-family: var(--font-display)">Kestrel</span>
        </div>

        <div>
          <h2 class="text-3xl font-extrabold text-white mb-4" style="font-family: var(--font-display)">
            Únete a miles de equipos que ya trabajan mejor
          </h2>
          <ul class="space-y-3">
            @for (feat of features; track feat) {
              <li class="flex items-center gap-3 text-white/70 text-sm">
                <span class="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
                      style="background: rgba(99,102,241,0.3)">
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#818CF8" stroke-width="3">
                    <path d="M5 13l4 4L19 7" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                </span>
                {{ feat }}
              </li>
            }
          </ul>
        </div>
        <div></div>
      </div>

      <!-- Right panel -->
      <div class="flex-1 flex items-center justify-center p-8 bg-white overflow-y-auto">
        <div class="w-full max-w-sm py-4 animate-slide-up">
          <h1 class="text-3xl font-extrabold text-slate-900 mb-2" style="font-family: var(--font-display)">
            Crear cuenta
          </h1>
          <p class="text-slate-500 mb-7">Empieza gratis, sin tarjeta de crédito</p>

          @if (auth.error()) {
            <div class="flex items-center gap-2 p-3.5 mb-5 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm animate-scale-in">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/><path d="M12 8v4m0 4h.01"/>
              </svg>
              {{ auth.error() }}
            </div>
          }

          <form (ngSubmit)="onSubmit()" class="space-y-3.5">
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Nombre</label>
                <input type="text" [(ngModel)]="form.name" name="name" required
                       placeholder="Juan" class="input-base focus-ring text-sm"/>
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Apellido</label>
                <input type="text" [(ngModel)]="form.lastname" name="lastname" required
                       placeholder="Pérez" class="input-base focus-ring text-sm"/>
              </div>
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Nickname</label>
              <div class="relative">
                <span class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">@</span>
                <input type="text" [(ngModel)]="form.nickname" name="nickname" required
                       placeholder="juanp" class="input-base focus-ring text-sm pl-7"/>
              </div>
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Email</label>
              <input type="email" [(ngModel)]="form.email" name="email" required
                     placeholder="tu@email.com" class="input-base focus-ring text-sm" autocomplete="email"/>
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Contraseña</label>
              <div class="relative">
                <input [type]="showPass() ? 'text' : 'password'"
                       [(ngModel)]="form.password" name="password" required
                       placeholder="Mín. 8 caracteres" class="input-base focus-ring text-sm pr-11"/>
                <button type="button" (click)="showPass.set(!showPass())"
                        class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    @if (showPass()) {
                      <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24M1 1l22 22" stroke-linecap="round" stroke-linejoin="round"/>
                    } @else {
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke-linecap="round"/>
                      <circle cx="12" cy="12" r="3"/>
                    }
                  </svg>
                </button>
              </div>
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Fecha de nacimiento <span class="text-slate-400 font-normal">(opcional)</span></label>
              <input type="date" [(ngModel)]="form.birthdate" name="birthdate"
                     class="input-base focus-ring text-sm"/>
            </div>

            <button type="submit" [disabled]="auth.loading()"
                    class="w-full py-3 rounded-xl text-sm font-semibold text-white transition-all duration-150 hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed mt-1"
                    style="background: linear-gradient(135deg, #6366F1, #8B5CF6)">
              @if (auth.loading()) {
                <span class="flex items-center justify-center gap-2">
                  <svg class="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.3)" stroke-width="3"/>
                    <path d="M12 2a10 10 0 0110 10" stroke="white" stroke-width="3" stroke-linecap="round"/>
                  </svg>
                  Creando cuenta...
                </span>
              } @else {
                Crear cuenta
              }
            </button>
          </form>

          <p class="text-center text-sm text-slate-500 mt-5">
            ¿Ya tienes cuenta?
            <a routerLink="/login" class="font-semibold transition-colors" style="color: #6366F1">
              Iniciar sesión
            </a>
          </p>
        </div>
      </div>
    </div>
  `,
})
export class RegisterComponent {
  auth = inject(AuthService);
  showPass = signal(false);

  form = {
    name: '', lastname: '', nickname: '', email: '', password: '', birthdate: '',
  };

  features = [
    'Workspaces ilimitados para tu equipo',
    'Tableros Kanban visuales e intuitivos',
    'Historial completo de cambios',
    'Asignación de tareas por miembro',
  ];

  onSubmit() {
    const { name, lastname, nickname, email, password, birthdate } = this.form;
    if (!name || !lastname || !nickname || !email || !password) return;
    this.auth.register({ name, lastname, nickname, email, password, birthdate: birthdate || undefined });
  }
}
