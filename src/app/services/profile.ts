import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import { Activity, UserProfile } from '../models/profile';
import { API_URL } from '../features/api.config';

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private http = inject(HttpClient);
  private url = `${API_URL}/profile`;

  get() { return this.http.get<UserProfile>(this.url); }

  update(body: { fullName: string; phone: string; dateOfBirth: string | null; location: string | null }) {
    return this.http.put<UserProfile>(this.url, body);
  }

  updatePhoto(image: string) { return this.http.put<UserProfile>(`${this.url}/photo`, { image }); }

  activities(take = 3) { return this.http.get<Activity[]>(`${this.url}/activities`, { params: { take } }); }
}