import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
// import { errMsg } from '../../api.config';
import { Activity, UserProfile } from '../../models/profile';
import { AuthService } from '../../services/auth';
import { errMsg } from '../api.config';
import { ProfileService } from '../../services/profile';
// import { Profile } from '../../services/profile';


@Component({
  selector: 'app-profile',
  imports: [DatePipe, ReactiveFormsModule],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class MyProfile implements OnInit {
  private fb = inject(FormBuilder);
  private service = inject(ProfileService);
  private auth = inject(AuthService);
  private toastr = inject(ToastrService);

  profile = signal<UserProfile | null>(null);
  activities = signal<Activity[]>([]);
  editing = signal(false);
  saving = signal(false);
  showAll = signal(false);

  form = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.minLength(3)]],
    phone: ['', [Validators.required, Validators.pattern(/^\+?[0-9\s-]{10,15}$/)]],
    dateOfBirth: [''],
    location: ['']
  });

  ngOnInit() {
    this.service.get().subscribe({
      next: p => this.profile.set(p),
      error: err => this.toastr.error(errMsg(err))
    });
    this.loadActivities();
  }

  loadActivities() {
    this.service.activities(this.showAll() ? 30 : 3).subscribe({
      next: a => this.activities.set(a),
      error: err => this.toastr.error(errMsg(err))
    });
  }

  toggleAll() {
    this.showAll.set(!this.showAll());
    this.loadActivities();
  }

  invalid(name: string) {
    const c = this.form.get(name);
    return !!c && c.invalid && (c.touched || c.dirty);
  }

  startEdit() {
    const p = this.profile();
    if (!p) return;
    this.form.reset({
      fullName: p.fullName,
      phone: p.phone,
      dateOfBirth: p.dateOfBirth ? p.dateOfBirth.slice(0, 10) : '',
      location: p.location ?? ''
    });
    this.editing.set(true);
  }

  cancel() { this.editing.set(false); }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.toastr.warning('Please fix the highlighted fields');
      return;
    }
    const v = this.form.getRawValue();
    this.saving.set(true);

    this.service.update({
      fullName: v.fullName, phone: v.phone,
      dateOfBirth: v.dateOfBirth || null, location: v.location || null
    }).subscribe({
      next: p => {
        this.profile.set(p);
        this.auth.updateUser({ fullName: p.fullName });
        this.editing.set(false);
        this.saving.set(false);
        this.toastr.success('Profile updated successfully');
        this.loadActivities();
      },
      error: err => {
        this.saving.set(false);
        this.toastr.error(errMsg(err));
      }
    });
  }

  /** pick a photo -> shrink to 300px -> upload as base64 */
  onFile(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      this.toastr.warning('Please choose an image file');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      this.toastr.warning('Image must be smaller than 5 MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 300;
        const scale = Math.min(1, size / Math.min(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);

        this.service.updatePhoto(dataUrl).subscribe({
          next: p => {
            this.profile.set(p);
            this.auth.updateUser({ profileImage: p.profileImage });
            this.toastr.success('Profile photo updated');
            this.loadActivities();
          },
          error: err => this.toastr.error(errMsg(err))
        });
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  }

  initials(name: string) {
    return name.split(' ').map(p => p[0]).slice(0, 2).join('').toUpperCase();
  }
}