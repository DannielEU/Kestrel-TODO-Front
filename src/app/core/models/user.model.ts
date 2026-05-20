export interface User {
  id: string;
  nickname: string;
  email: string;
  name: string;
  lastname: string;
  birthdate?: string;
  createdAt?: string;
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  nickname: string;
}

export interface LoginResponse {
  token: string;
  user: AuthUser;
}
