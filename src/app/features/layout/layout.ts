import { Component, HostListener, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../../services/auth';
import { Logo } from '../../shared/component/logo/logo';

@Component({
  selector: 'app-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Logo],
  templateUrl: './layout.html',
  styleUrl: './layout.css'
})
export class Layout implements OnInit {
  auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private toastr = inject(ToastrService);

  header = signal({ title: '', subtitle: '', icon: 'fa-bed' });
  menuOpen = signal(false);

  firstName = computed(() => (this.auth.user()?.fullName ?? '').split(' ')[0]);
  initials = computed(() =>
    (this.auth.user()?.fullName ?? '?').split(' ').map(p => p[0]).slice(0, 2).join('').toUpperCase());

  constructor() {
    this.router.events
      .pipe(filter(e => e instanceof NavigationEnd), takeUntilDestroyed())
      .subscribe(() => this.updateHeader());
  }

  ngOnInit() {
    this.updateHeader();
  }

  private updateHeader() {
    let r = this.route.snapshot;
    while (r.firstChild) r = r.firstChild;
    const d = r.data ?? {};
    this.header.set({
      title: d['title'] ?? '',
      subtitle: d['subtitle'] ?? '',
      icon: d['icon'] ?? 'fa-bed'
    });
  }

  toggleMenu(e: Event) {
    e.stopPropagation();
    this.menuOpen.set(!this.menuOpen());
  }

  @HostListener('document:click')
  closeMenu() { this.menuOpen.set(false); }

  logout() {
    this.auth.logout();
    this.toastr.info('You have been logged out');
  }
}