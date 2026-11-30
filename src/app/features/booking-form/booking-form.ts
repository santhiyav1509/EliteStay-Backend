import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';

import { BookingService } from '../../services/booking';
import { AuthService } from '../../services/auth';
import { errMsg } from '../api.config';

function dateRange(c: AbstractControl): ValidationErrors | null {
  const a = c.get('checkIn')?.value;
  const b = c.get('checkOut')?.value;
  return a && b && b <= a ? { dateRange: true } : null;
}

@Component({
  selector: 'app-booking-form',
  imports: [ReactiveFormsModule],
  templateUrl: './booking-form.html',
  styleUrl: './booking-form.css'
})
export class BookingForm implements OnInit {
  private fb = inject(FormBuilder);
  private service = inject(BookingService);
  private auth = inject(AuthService);
  private toastr = inject(ToastrService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  roomTypes = ['Standard Room', 'Deluxe Room', 'Premium Room', 'Suite Room', 'Executive Suite'];
  statuses = ['Pending', 'Confirmed', 'Cancelled'];
  features = ['Free Wi-Fi', 'Room Service', 'Swimming Pool', '24/7 Support'];

  editId = signal<number | null>(null);
  isEdit = computed(() => this.editId() !== null);
  saving = signal(false);
  today = new Date().toLocaleDateString('en-CA');     // yyyy-MM-dd in local time

  form = this.fb.nonNullable.group({
    guestName: ['', [Validators.required, Validators.minLength(3)]],
    roomType: ['', Validators.required],
    checkIn: ['', Validators.required],
    checkOut: ['', Validators.required],
    specialRequest: [''],
    status: ['Pending']
  }, { validators: dateRange });

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');

    if (id) {
      this.editId.set(+id);
      this.service.getById(+id).subscribe({
        next: b => this.form.patchValue({
          guestName: b.guestName,
          roomType: b.roomType,
          checkIn: b.checkIn.slice(0, 10),
          checkOut: b.checkOut.slice(0, 10),
          specialRequest: b.specialRequest ?? '',
          status: b.status ?? 'Pending'
        }),
        error: err => {
          this.toastr.error(errMsg(err));
          this.router.navigate(['/rooms']);
        }
      });
    } else {
      this.form.patchValue({ guestName: this.auth.user()?.fullName ?? '' });
    }
  }

  invalid(name: string) {
    const c = this.form.get(name);
    return !!c && c.invalid && (c.touched || c.dirty);
  }

  get checkOutMin() { return this.form.value.checkIn || this.today; }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.toastr.warning(this.form.hasError('dateRange')
        ? 'Check-out must be after check-in'
        : 'Please fill all required fields');
      return;
    }

    const v = this.form.getRawValue();
    const body = { guestName: v.guestName, roomType: v.roomType, checkIn: v.checkIn, checkOut: v.checkOut,
                   specialRequest: v.specialRequest || null, status: this.isEdit() ? v.status : undefined };

    this.saving.set(true);
    const call = this.isEdit() ? this.service.update(this.editId()!, body) : this.service.create(body);

    call.subscribe({
      next: () => {
        this.toastr.success(this.isEdit() ? 'Booking updated successfully' : 'Room booked successfully');
        this.router.navigate(['/rooms']);
      },
      error: err => {
        this.saving.set(false);
        this.toastr.error(errMsg(err));
      }
    });
  }
}