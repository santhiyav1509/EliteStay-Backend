import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import Swal from 'sweetalert2';
import { ToastrService } from 'ngx-toastr';

import { errMsg } from '../api.config';
import { BookingService } from '../../services/booking';
import { Booking } from '../../models/booking';



@Component({
  selector: 'app-booking-list',
  imports: [DatePipe, RouterLink],
  templateUrl: './booking-list.html',
  styleUrl: './booking-list.css'
})
export class BookingList implements OnInit {
  private service = inject(BookingService);
  private toastr = inject(ToastrService);
  private router = inject(Router);

  bookings = signal<Booking[]>([]);
  loading = signal(true);
  page = signal(1);
  readonly pageSize = 5;

  totalPages = computed(() => Math.max(1, Math.ceil(this.bookings().length / this.pageSize)));
  pages = computed(() => Array.from({ length: this.totalPages() }, (_, i) => i + 1));
  paged = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.bookings().slice(start, start + this.pageSize);
  });

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.service.getAll().subscribe({
      next: list => {
        this.bookings.set(list);
        this.page.set(Math.min(this.page(), Math.max(1, Math.ceil(list.length / this.pageSize))));
        this.loading.set(false);
      },
      error: err => {
        this.loading.set(false);
        this.toastr.error(errMsg(err));
      }
    });
  }

  go(p: number) {
    if (p >= 1 && p <= this.totalPages()) this.page.set(p);
  }

  rowNo(i: number) { return (this.page() - 1) * this.pageSize + i + 1; }

  edit(b: Booking) { this.router.navigate(['/edit-booking', b.id]); }

  /** centre-screen "Are you sure?" popup, then delete */
  async remove(b: Booking) {
    const result = await Swal.fire({
      title: 'Are you sure?',
      html: `Do you really want to delete <b>${this.escape(b.guestName)}</b>'s <b>${this.escape(b.roomType)}</b> booking?<br>This action cannot be undone.`,
      icon: 'warning',
      iconColor: '#d4af37',
      showCancelButton: true,
      confirmButtonText: '<i class="fa-solid fa-trash"></i>&nbsp; Yes, delete it',
      cancelButtonText: 'Cancel',
      reverseButtons: true,
      buttonsStyling: false,
      focusCancel: true,
      customClass: { popup: 'es-swal', confirmButton: 'es-confirm', cancelButton: 'es-cancel' }
    });

    if (!result.isConfirmed) return;

    this.service.delete(b.id!).subscribe({
      next: () => {
        this.toastr.success('Booking deleted successfully');
        this.load();
      },
      error: err => this.toastr.error(errMsg(err))
    });
  }

  private escape(s: string) {
    return s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
  }
}