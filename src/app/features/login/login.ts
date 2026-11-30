import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
// import { errMsg } from '../../api.config';
import { AuthService } from '../../services/auth';
import { Logo } from '../../shared/component/logo/logo';
import { errMsg } from '../api.config';
// import { Logo } from '../../shared/logo/logo';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink, Logo],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private toastr = inject(ToastrService);

  showPwd = signal(false);
  loading = signal(false);
  needsVerify = signal(false);

  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  invalid(name: string) {
    const c = this.form.get(name);
    return !!c && c.invalid && (c.touched || c.dirty);
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.toastr.warning('Please enter a valid email and password');
      return;
    }
    this.loading.set(true);
    this.needsVerify.set(false);

    this.auth.login(this.form.getRawValue()).subscribe({
      next: res => {
        this.toastr.success(`Welcome back, ${res.fullName}!`);
        this.router.navigate(['/rooms']);
      },
      error: err => {
        this.loading.set(false);
        if (err.status === 403) this.needsVerify.set(true);
        this.toastr.error(errMsg(err));
      }
    });
  }

  resend() {
    this.auth.resendVerification(this.form.getRawValue().email).subscribe({
      next: r => this.toastr.success(r.message),
      error: err => this.toastr.error(errMsg(err))
    });
  }

  google() {
    this.toastr.info('Google sign-in is coming soon');
  }
}