export interface LoginRequest { email: string; password: string; }

export interface RegisterRequest {
  fullName: string;
  email: string;
  phone: string;
  dateOfBirth: string | null;
  location: string | null;
  password: string;
}

export interface LoginResponse {
  token: string;
  fullName: string;
  email: string;
  profileImage?: string | null;
}

export interface SessionUser {
  fullName: string;
  email: string;
  profileImage?: string | null;
}