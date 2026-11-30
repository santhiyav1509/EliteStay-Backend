import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
// import { errMsg } from '../../api.config';
import { AuthService } from '../../services/auth';
import { Logo } from '../../shared/component/logo/logo';
import { errMsg } from '../api.config';
// import { Logo } from '../../shared/logo/logo';

function passwordsMatch(c: AbstractControl): ValidationErrors | null {
  return c.get('password')?.value === c.get('confirm')?.value ? null : { mismatch: true };
}

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink, Logo],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class Register {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private toastr = inject(ToastrService);

  loading = signal(false);
  sentTo = signal<string | null>(null);     // shows the "check your inbox" screen
  showPwd = signal(false);

  form = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.pattern(/^\+?[0-9\s-]{10,15}$/)]],
    dateOfBirth: [''],
    location: [''],
    password: ['', [Validators.required, Validators.minLength(6)]],
    confirm: ['', Validators.required]
  }, { validators: passwordsMatch });

  invalid(name: string) {
    const c = this.form.get(name);
    return !!c && c.invalid && (c.touched || c.dirty);
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.toastr.warning('Please fix the highlighted fields');
      return;
    }
    const v = this.form.getRawValue();
    this.loading.set(true);

    this.auth.register({
      fullName: v.fullName, email: v.email, phone: v.phone,
      dateOfBirth: v.dateOfBirth || null, location: v.location || null, password: v.password
    }).subscribe({
      next: r => {
        this.loading.set(false);
        this.toastr.success(r.message);
        this.sentTo.set(v.email);
      },
      error: err => {
        this.loading.set(false);
        this.toastr.error(errMsg(err));
      }
    });
  }

  resend() {
    const email = this.sentTo();
    if (!email) return;
    this.auth.resendVerification(email).subscribe({
      next: r => this.toastr.success(r.message),
      error: err => this.toastr.error(errMsg(err))
    });
  }

  goLogin() { this.router.navigate(['/login']); }
}