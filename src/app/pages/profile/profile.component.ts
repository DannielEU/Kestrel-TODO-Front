import { Component, inject, signal, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { AvatarComponent } from '../../shared/ui/avatar/avatar.component';
import { HeaderComponent } from '../../layout/header/header.component';
import { User } from '../../core/models/user.model';

@Component({
  selector: 'app-profile',
  imports: [FormsModule, AvatarComponent, HeaderComponent],
  template: `
    <app-header [crumbs]="[{ label: 'Perfil' }]" />

    <div class="p-6 max-w-2xl mx-auto animate-page-in">
      @if (loading()) {
        <div class="bg-white rounded-2xl border border-slate-100 p-8 text-center text-slate-400">
          Cargando...
        </div>
      } @else if (profile()) {
        <!-- Avatar section -->
        <div class="bg-white rounded-2xl border border-slate-100 p-8 mb-6 flex items-center gap-5">
          <app-avatar [name]="profile()!.name + ' ' + profile()!.lastname" [size]="72" />
          <div>
            <h1 class="text-2xl font-extrabold text-slate-900" style="font-family: var(--font-display)">
              {{ profile()!.name }} {{ profile()!.lastname }}
            </h1>
            <p class="text-slate-500">&#64;{{ profile()!.nickname }}</p>
            <p class="text-slate-400 text-sm mt-0.5">{{ profile()!.email }}</p>
          </div>
        </div>

        <!-- Edit form -->
        <div class="bg-white rounded-2xl border border-slate-100 p-8">
          <h2 class="text-lg font-bold text-slate-900 mb-6" style="font-family: var(--font-display)">
            Editar información
          </h2>

          @if (successMsg()) {
            <div class="flex items-center gap-2 p-3.5 mb-5 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-700 text-sm animate-scale-in">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M22 11.08V12a10 10 0 11-5.93-9.14M22 4L12 14.01l-3-3" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              {{ successMsg() }}
            </div>
          }

          @if (error()) {
            <div class="flex items-center gap-2 p-3.5 mb-5 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm animate-scale-in">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/><path d="M12 8v4m0 4h.01"/>
              </svg>
              {{ error() }}
            </div>
          }

          <form (ngSubmit)="saveProfile()" class="space-y-5">
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-semibold text-slate-700 mb-1.5">Nombre</label>
                <input type="text" [(ngModel)]="form.name" name="name" required class="input-base focus-ring"/>
              </div>
              <div>
                <label class="block text-sm font-semibold text-slate-700 mb-1.5">Apellido</label>
                <input type="text" [(ngModel)]="form.lastname" name="lastname" required class="input-base focus-ring"/>
              </div>
            </div>
            <div>
              <label class="block text-sm font-semibold text-slate-700 mb-1.5">Nickname</label>
              <div class="relative">
                <span class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">@</span>
                <input type="text" [(ngModel)]="form.nickname" name="nickname" required class="input-base focus-ring pl-7"/>
              </div>
            </div>

            <div class="flex justify-end pt-2">
              <button type="submit" [disabled]="saving()"
                      class="px-6 py-2.5 text-sm font-semibold text-white rounded-lg hover:opacity-90 disabled:opacity-60 transition-all"
                      style="background: linear-gradient(135deg, #6366F1, #8B5CF6)">
                {{ saving() ? 'Guardando...' : 'Guardar cambios' }}
              </button>
            </div>
          </form>
        </div>

        <!-- Danger zone -->
        <div class="bg-white rounded-2xl border border-red-100 p-8 mt-6">
          <h2 class="text-lg font-bold text-red-600 mb-2" style="font-family: var(--font-display)">
            Zona de peligro
          </h2>
          <p class="text-sm text-slate-500 mb-4">Una vez que elimines tu cuenta, no hay vuelta atrás.</p>
          <button class="px-4 py-2 text-sm font-semibold text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-colors">
            Eliminar cuenta
          </button>
        </div>
      }
    </div>
  `,
})
export class ProfileComponent implements OnInit {
  auth = inject(AuthService);

  profile    = signal<User | null>(null);
  loading    = signal(true);
  saving     = signal(false);
  successMsg = signal<string | null>(null);
  error      = signal<string | null>(null);

  form = { name: '', lastname: '', nickname: '' };

  ngOnInit() {
    this.auth.me().subscribe({
      next: (res) => {
        const user = res.data!.me;
        this.profile.set(user);
        this.form = { name: user.name, lastname: user.lastname, nickname: user.nickname };
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  saveProfile() {
    this.saving.set(true);
    this.error.set(null);
    this.successMsg.set(null);
    this.auth.updateMe({ name: this.form.name, lastname: this.form.lastname, nickname: this.form.nickname })
      .subscribe({
        next: (res) => {
          const user = res.data?.updateMe;
          if (user) {
            this.profile.update(p => p ? { ...p, ...user } : p);
            this.auth.currentUser.update(u => u ? { ...u, name: user.name, nickname: user.nickname } : u);
            // update localStorage
            const stored = localStorage.getItem('auth_user');
            if (stored) {
              const parsed = JSON.parse(stored);
              localStorage.setItem('auth_user', JSON.stringify({ ...parsed, name: user.name, nickname: user.nickname }));
            }
          }
          this.successMsg.set('Perfil actualizado correctamente');
          this.saving.set(false);
          setTimeout(() => this.successMsg.set(null), 3000);
        },
        error: (e) => {
          this.error.set(e?.graphQLErrors?.[0]?.message ?? 'Error al guardar');
          this.saving.set(false);
        },
      });
  }
}
