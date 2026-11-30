import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
// import { errMsg } from '../../api.config';
import { AuthService } from '../../services/auth';
import { Logo } from '../../shared/component/logo/logo';
import { errMsg } from '../api.config';
// import { Logo } from '../../shared/logo/logo';

@Component({
  selector: 'app-verify-email',
  imports: [RouterLink, Logo],
  templateUrl: './verify-email.html',
  styleUrl: './verify-email.css'
})
export class VerifyEmail implements OnInit {
  private route = inject(ActivatedRoute);
  private auth = inject(AuthService);
  private toastr = inject(ToastrService);

  state = signal<'loading' | 'success' | 'error'>('loading');
  message = signal('');
  private email = '';

  ngOnInit() {
    const q = this.route.snapshot.queryParamMap;
    this.email = q.get('email') ?? '';
    const token = q.get('token') ?? '';

    if (!this.email || !token) {
      this.state.set('error');
      this.message.set('This verification link is not valid.');
      return;
    }

    this.auth.verifyEmail(this.email, token).subscribe({
      next: r => {
        this.state.set('success');
        this.message.set(r.message);
        this.toastr.success(r.message);
      },
      error: err => {
        this.state.set('error');
        this.message.set(errMsg(err));
        this.toastr.error(errMsg(err));
      }
    });
  }

  resend() {
    if (!this.email) return;
    this.auth.resendVerification(this.email).subscribe({
      next: r => this.toastr.success(r.message),
      error: err => this.toastr.error(errMsg(err))
    });
  }
}