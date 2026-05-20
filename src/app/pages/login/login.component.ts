import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { NgClass } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink, NgClass],
  template: `
    <div class="min-h-screen flex">
      <!-- Left panel — branding -->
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
          <blockquote class="text-3xl font-bold text-white leading-snug mb-6"
                      style="font-family: var(--font-display)">
            "El equipo que se organiza bien,<br>
            conquista cualquier objetivo."
          </blockquote>
          <p class="text-white/40 text-sm">— Principio de Kestrel</p>
        </div>

        <div class="flex gap-3">
          @for (dot of [1,2,3]; track dot) {
            <div class="h-1 rounded-full transition-all"
                 [style.background]="dot === 1 ? '#6366F1' : 'rgba(255,255,255,0.2)'"
                 [style.width]="dot === 1 ? '24px' : '8px'"></div>
          }
        </div>
      </div>

      <!-- Right panel — form -->
      <div class="flex-1 flex items-center justify-center p-8 bg-white">
        <div class="w-full max-w-sm animate-slide-up">
          <!-- Logo mobile -->
          <div class="flex items-center gap-2 mb-8 lg:hidden">
            <div class="w-7 h-7 rounded-lg flex items-center justify-center" style="background: #6366F1">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5">
                <path d="M9 11l3 3L22 4M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </div>
            <span class="text-slate-900 font-bold" style="font-family: var(--font-display)">Kestrel</span>
          </div>

          <h1 class="text-3xl font-extrabold text-slate-900 mb-2" style="font-family: var(--font-display)">
            Bienvenido de vuelta
          </h1>
          <p class="text-slate-500 mb-8">Ingresa tus credenciales para continuar</p>

          @if (auth.error()) {
            <div class="flex items-center gap-2 p-3.5 mb-5 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm animate-scale-in">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/><path d="M12 8v4m0 4h.01"/>
              </svg>
              {{ auth.error() }}
            </div>
          }

          <form (ngSubmit)="onSubmit()" class="space-y-4">
            <div>
              <label class="block text-sm font-semibold text-slate-700 mb-1.5">Email</label>
              <input type="email" [(ngModel)]="email" name="email" required
                     placeholder="tu@email.com" class="input-base focus-ring" autocomplete="email"/>
            </div>

            <div>
              <label class="block text-sm font-semibold text-slate-700 mb-1.5">Contraseña</label>
              <div class="relative">
                <input [type]="showPass() ? 'text' : 'password'"
                       [(ngModel)]="password" name="password" required
                       placeholder="••••••••" class="input-base focus-ring pr-11" autocomplete="current-password"/>
                <button type="button" (click)="showPass.set(!showPass())"
                        class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    @if (showPass()) {
                      <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24M1 1l22 22" stroke-linecap="round" stroke-linejoin="round"/>
                    } @else {
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke-linecap="round" stroke-linejoin="round"/>
                      <circle cx="12" cy="12" r="3"/>
                    }
                  </svg>
                </button>
              </div>
            </div>

            <button type="submit" [disabled]="auth.loading()"
                    class="w-full py-3 rounded-xl text-base font-semibold text-white transition-all duration-150 hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed mt-2"
                    style="background: linear-gradient(135deg, #6366F1, #8B5CF6)">
              @if (auth.loading()) {
                <span class="flex items-center justify-center gap-2">
                  <svg class="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.3)" stroke-width="3"/>
                    <path d="M12 2a10 10 0 0110 10" stroke="white" stroke-width="3" stroke-linecap="round"/>
                  </svg>
                  Iniciando...
                </span>
              } @else {
                Iniciar sesión
              }
            </button>
          </form>

          <p class="text-center text-sm text-slate-500 mt-6">
            ¿No tienes cuenta?
            <a routerLink="/register" class="font-semibold transition-colors" style="color: #6366F1">
              Crear cuenta
            </a>
          </p>
        </div>
      </div>
    </div>
  `,
})
export class LoginComponent {
  auth = inject(AuthService);
  email    = '';
  password = '';
  showPass = signal(false);

  onSubmit() {
    if (!this.email || !this.password) return;
    this.auth.login(this.email, this.password);
  }
}
