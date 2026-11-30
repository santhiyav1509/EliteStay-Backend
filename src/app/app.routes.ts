import { Routes } from '@angular/router';
import { Layout } from './features/layout/layout';
import { authGuard, guestGuard } from './guards/auth-guard-guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },

  // ---- public pages ----
  {
    path: 'login',
    canActivate: [guestGuard],
    
    loadComponent: () => import('./features/login/login').then(m => m.Login)
  },
  {
    path: 'register',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/register/register').then(m => m.Register)
  },
  {
    path: 'verify-email',
    loadComponent: () => import('./features/verify-email/verify-email').then(m => m.VerifyEmail)
  },

  // ---- protected pages (sidebar + header) ----
  {
    path: '',
    component: Layout,
    canActivate: [authGuard],
    children: [
      {
        path: 'rooms',
        data: { title: 'Room Details', subtitle: 'View all bookings details', icon: 'fa-bed' },
        loadComponent: () => import('./features/booking-list/booking-list').then(m => m.BookingList)
      },
      {
        path: 'add-booking',
        data: { title: 'Book Your Room', subtitle: 'Fill in the details to book a room', icon: 'fa-bed' },
        loadComponent: () => import('./features/booking-form/booking-form').then(m => m.BookingForm)
      },
      {
        path: 'edit-booking/:id',
        data: { title: 'Edit Booking', subtitle: 'Update your booking details', icon: 'fa-pen-to-square' },
        loadComponent: () => import('./features/booking-form/booking-form').then(m => m.BookingForm)
      },
      {
        path: 'profile',
        data: { title: 'My Profile', subtitle: 'View and manage your personal details', icon: 'fa-user' },
        loadComponent: () => import('./features/profile/profile').then(m => m.MyProfile)
      }
    ]
  },

  { path: '**', redirectTo: 'login' }
];