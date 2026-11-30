import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import { Booking } from '../models/booking';
import { API_URL } from '../features/api.config';

@Injectable({ providedIn: 'root' })
export class BookingService {
  private http = inject(HttpClient);
  private url = `${API_URL}/bookings`;

  getAll() { return this.http.get<Booking[]>(this.url); }
  getById(id: number) { return this.http.get<Booking>(`${this.url}/${id}`); }
  create(b: Booking) { return this.http.post<Booking>(this.url, b); }
  update(id: number, b: Booking) { return this.http.put<Booking>(`${this.url}/${id}`, b); }
  delete(id: number) { return this.http.delete<{ message: string }>(`${this.url}/${id}`); }
}