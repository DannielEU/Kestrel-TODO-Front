import { inject, Injectable, signal, computed, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { Apollo, gql } from 'apollo-angular';
import { AuthUser, LoginResponse, User } from '../models/user.model';

const LOGIN = gql`
  mutation Login($input: StartUserInput!) {
    startUser(startUserInput: $input) {
      token
      user { id email name nickname }
    }
  }
`;

const REGISTER = gql`
  mutation Register($input: CreateUserInput!) {
    createUser(createUserInput: $input) {
      id email name nickname
    }
  }
`;

const ME = gql`
  query Me {
    me { id nickname email name lastname birthdate createdAt }
  }
`;

const UPDATE_ME = gql`
  mutation UpdateMe($input: UpdateMeInput!) {
    updateMe(updateMeInput: $input) {
      id nickname email name lastname
    }
  }
`;

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apollo = inject(Apollo);
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);

  currentUser = signal<AuthUser | null>(null);
  loading = signal(false);
  error = signal<string | null>(null);
  isAuthenticated = computed(() => this.currentUser() !== null);

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      const stored = localStorage.getItem('auth_user');
      if (stored) {
        try { this.currentUser.set(JSON.parse(stored)); } catch { }
      }
    }
  }

  login(email: string, password: string) {
    this.loading.set(true);
    this.error.set(null);
    return this.apollo.mutate<{ startUser: LoginResponse }>({
      mutation: LOGIN,
      variables: { input: { email, password } },
    }).subscribe({
      next: (res) => {
        const data = res.data?.startUser;
        if (data) {
          localStorage.setItem('auth_token', data.token);
          localStorage.setItem('auth_user', JSON.stringify(data.user));
          this.currentUser.set(data.user);
          this.router.navigate(['/app/dashboard']);
        }
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(
          err?.graphQLErrors?.[0]?.message ??
          err?.networkError?.message ??
          err?.message ??
          'Error al iniciar sesión'
        );
        this.loading.set(false);
      },
    });
  }

  register(input: {
    name: string; lastname: string; nickname: string;
    email: string; password: string; birthdate?: string;
  }) {
    this.loading.set(true);
    this.error.set(null);
    return this.apollo.mutate({ mutation: REGISTER, variables: { input } }).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/login']);
      },
      error: (err) => {
        this.error.set(
          err?.graphQLErrors?.[0]?.message ??
          err?.networkError?.message ??
          err?.message ??
          'Error al registrarse'
        );
        this.loading.set(false);
      },
    });
  }

  me() {
    return this.apollo.query<{ me: User }>({ query: ME, fetchPolicy: 'network-only' });
  }

  updateMe(input: { name?: string; lastname?: string; nickname?: string }) {
    return this.apollo.mutate<{ updateMe: User }>({
      mutation: UPDATE_ME,
      variables: { input },
    });
  }

  logout() {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
    this.currentUser.set(null);
    this.apollo.client.clearStore();
    this.router.navigate(['/login']);
  }
}
