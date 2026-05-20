import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-landing',
  imports: [RouterLink],
  template: `
    <!-- NAV -->
    <nav class="fixed top-0 inset-x-0 z-50 flex items-center justify-between px-6 md:px-12 h-16"
         style="background: rgba(9,9,11,0.85); backdrop-filter: blur(12px); border-bottom: 1px solid rgba(255,255,255,0.06);">
      <div class="flex items-center gap-2.5">
        <div class="w-7 h-7 rounded-lg flex items-center justify-center" style="background: #6366F1">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5">
            <path d="M9 11l3 3L22 4M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
        <span class="text-white font-bold text-lg" style="font-family: var(--font-display)">Kestrel</span>
      </div>
      <div class="flex items-center gap-3">
        <a routerLink="/login" class="text-white/60 hover:text-white text-sm font-medium transition-colors px-4 py-2">
          Iniciar sesión
        </a>
        <a routerLink="/register"
           class="px-4 py-2 text-sm font-semibold text-white rounded-lg transition-all duration-150 hover:opacity-90 hover:-translate-y-px"
           style="background: #6366F1">
          Empezar gratis
        </a>
      </div>
    </nav>

    <!-- HERO -->
    <section class="gradient-mesh dot-grid min-h-screen flex items-center justify-center px-6 pt-16">
      <div class="max-w-4xl mx-auto text-center">
        <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium text-indigo-300 border border-indigo-500/30 mb-8 animate-fade-in"
             style="background: rgba(99,102,241,0.1)">
          <span class="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse"></span>
          Organización de equipos moderna
        </div>

        <h1 class="text-5xl md:text-7xl font-extrabold text-white mb-6 animate-slide-up delay-100"
            style="font-family: var(--font-display); line-height: 1.05; letter-spacing: -0.03em">
          Organiza tu equipo.<br>
          <span style="background: linear-gradient(135deg, #818CF8, #C084FC); -webkit-background-clip: text; -webkit-text-fill-color: transparent">
            Logra más juntos.
          </span>
        </h1>

        <p class="text-lg md:text-xl text-white/50 max-w-2xl mx-auto mb-10 animate-slide-up delay-200"
           style="font-family: var(--font-body); line-height: 1.7">
          Workspaces colaborativos, proyectos organizados y seguimiento de tareas en tiempo real.
          Todo lo que tu equipo necesita en un solo lugar.
        </p>

        <div class="flex flex-col sm:flex-row gap-3 justify-center animate-slide-up delay-300">
          <a routerLink="/register"
             class="px-8 py-3.5 text-base font-semibold text-white rounded-xl transition-all duration-150 hover:opacity-90 hover:-translate-y-0.5 hover:shadow-lg"
             style="background: linear-gradient(135deg, #6366F1, #8B5CF6); box-shadow: 0 4px 20px rgba(99,102,241,0.4)">
            Empezar gratis →
          </a>
          <a routerLink="/login"
             class="px-8 py-3.5 text-base font-semibold rounded-xl transition-all duration-150 hover:-translate-y-0.5"
             style="background: rgba(255,255,255,0.07); color: rgba(255,255,255,0.8); border: 1px solid rgba(255,255,255,0.1)">
            Iniciar sesión
          </a>
        </div>

        <!-- Dashboard preview -->
        <div class="mt-16 animate-slide-up delay-400">
          <div class="rounded-2xl overflow-hidden border border-white/10 shadow-2xl mx-auto max-w-3xl"
               style="background: rgba(255,255,255,0.04)">
            <div class="flex items-center gap-1.5 px-4 py-3 border-b border-white/5">
              <span class="w-3 h-3 rounded-full bg-red-400/70"></span>
              <span class="w-3 h-3 rounded-full bg-amber-400/70"></span>
              <span class="w-3 h-3 rounded-full bg-emerald-400/70"></span>
            </div>
            <div class="p-5 grid grid-cols-4 gap-3">
              @for (stat of previewStats; track stat.label) {
                <div class="rounded-xl p-4" style="background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.06)">
                  <p class="text-white/40 text-xs mb-1">{{ stat.label }}</p>
                  <p class="text-white text-2xl font-bold" style="font-family: var(--font-display)">{{ stat.value }}</p>
                </div>
              }
            </div>
            <div class="px-5 pb-5 grid grid-cols-3 gap-2">
              @for (task of previewTasks; track task.name) {
                <div class="rounded-lg p-3" style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.05)">
                  <div class="flex items-center gap-1.5 mb-1">
                    <span class="w-1.5 h-1.5 rounded-full" [style.background]="task.color"></span>
                    <span class="text-white/40 text-xs">{{ task.state }}</span>
                  </div>
                  <p class="text-white/80 text-xs font-medium">{{ task.name }}</p>
                </div>
              }
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- FEATURES -->
    <section class="bg-white py-24 px-6">
      <div class="max-w-5xl mx-auto">
        <div class="text-center mb-16">
          <h2 class="text-4xl font-bold text-slate-900 mb-4" style="font-family: var(--font-display)">
            Todo lo que necesitas para trabajar en equipo
          </h2>
          <p class="text-lg text-slate-500 max-w-xl mx-auto">
            Diseñado para equipos que quieren claridad, velocidad y resultados.
          </p>
        </div>

        <div class="grid md:grid-cols-3 gap-8">
          @for (feat of features; track feat.title) {
            <div class="card-hover p-8 rounded-2xl border border-slate-100">
              <div class="w-12 h-12 rounded-xl flex items-center justify-center mb-5"
                   [style.background]="feat.bg">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
                     [attr.stroke]="feat.color" stroke-width="2">
                  <path [attr.d]="feat.icon" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </div>
              <h3 class="text-xl font-bold text-slate-900 mb-3" style="font-family: var(--font-display)">
                {{ feat.title }}
              </h3>
              <p class="text-slate-500 leading-relaxed">{{ feat.desc }}</p>
            </div>
          }
        </div>
      </div>
    </section>

    <!-- HOW IT WORKS -->
    <section class="bg-slate-50 py-24 px-6">
      <div class="max-w-4xl mx-auto">
        <div class="text-center mb-16">
          <h2 class="text-4xl font-bold text-slate-900 mb-4" style="font-family: var(--font-display)">
            Empieza en 3 simples pasos
          </h2>
        </div>
        <div class="grid md:grid-cols-3 gap-8">
          @for (step of steps; track step.num; let i = $index) {
            <div class="text-center">
              <div class="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-5 text-2xl font-black text-white"
                   style="background: linear-gradient(135deg, #6366F1, #8B5CF6); font-family: var(--font-display)">
                {{ step.num }}
              </div>
              <h3 class="text-lg font-bold text-slate-900 mb-2" style="font-family: var(--font-display)">{{ step.title }}</h3>
              <p class="text-slate-500 text-sm leading-relaxed">{{ step.desc }}</p>
            </div>
          }
        </div>
      </div>
    </section>

    <!-- CTA -->
    <section class="py-24 px-6 text-center"
             style="background: linear-gradient(135deg, #4F46E5, #7C3AED)">
      <div class="max-w-2xl mx-auto">
        <h2 class="text-4xl font-extrabold text-white mb-4" style="font-family: var(--font-display)">
          Listo para organizarte?
        </h2>
        <p class="text-indigo-200 text-lg mb-8">Crea tu cuenta en segundos, sin tarjeta de crédito.</p>
        <a routerLink="/register"
           class="inline-block px-8 py-4 bg-white text-indigo-600 font-bold text-lg rounded-xl hover:opacity-95 hover:-translate-y-0.5 transition-all">
          Crear cuenta gratis →
        </a>
      </div>
    </section>

    <!-- FOOTER -->
    <footer class="bg-slate-900 py-10 px-6 text-center">
      <div class="flex items-center justify-center gap-2 mb-3">
        <div class="w-6 h-6 rounded-md flex items-center justify-center" style="background: #6366F1">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5">
            <path d="M9 11l3 3L22 4M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
        <span class="text-white font-bold" style="font-family: var(--font-display)">Kestrel</span>
      </div>
      <p class="text-slate-500 text-sm">© 2026 Kestrel. Todos los derechos reservados.</p>
    </footer>
  `,
})
export class LandingComponent {
  previewStats = [
    { label: 'Tareas', value: '48' },
    { label: 'Pendientes', value: '12' },
    { label: 'En curso', value: '7' },
    { label: 'Listas', value: '29' },
  ];

  previewTasks = [
    { name: 'Diseño del sistema', state: 'En progreso', color: '#6366F1' },
    { name: 'API de usuarios', state: 'Completado', color: '#10B981' },
    { name: 'Tests unitarios', state: 'Pendiente', color: '#F59E0B' },
  ];

  features = [
    {
      title: 'Workspaces colaborativos',
      desc: 'Agrupa a tu equipo en espacios de trabajo compartidos. Controla roles y accesos desde un solo lugar.',
      icon: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10',
      color: '#6366F1',
      bg: '#EEF2FF',
    },
    {
      title: 'Kanban visual',
      desc: 'Arrastra y mueve tareas entre columnas. Visualiza el estado de cada proyecto de un vistazo.',
      icon: 'M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2',
      color: '#10B981',
      bg: '#ECFDF5',
    },
    {
      title: 'Historial completo',
      desc: 'Cada cambio queda registrado. Sabe quién modificó qué y cuándo con el historial de auditoría.',
      icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
      color: '#F59E0B',
      bg: '#FFFBEB',
    },
  ];

  steps = [
    { num: '1', title: 'Crea tu cuenta',    desc: 'Registro rápido con email y contraseña. Sin procesos complicados.' },
    { num: '2', title: 'Crea un workspace', desc: 'Organiza tu equipo en un espacio de trabajo e invita a tus compañeros.' },
    { num: '3', title: 'Empieza a trabajar', desc: 'Crea proyectos, asigna tareas y sigue el progreso en tiempo real.' },
  ];
}
