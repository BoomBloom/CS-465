import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Trip } from '../models/trip';
import { TripData } from '../services/trip-data.service';
import {
  AVAILABLE_TRIP_IMAGES,
  createTripForm,
  toIsoStartDate,
} from '../utils/trip-form';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-add-trip',
  styleUrl: './add-trip.component.css',
  templateUrl: './add-trip.component.html',
})
export class AddTrip {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly tripData = inject(TripData);

  protected readonly availableImages = AVAILABLE_TRIP_IMAGES;
  protected readonly addForm = createTripForm(this.fb);
  protected readonly submitted = signal(false);
  protected readonly saving = signal(false);
  protected readonly errorMessage = signal('');

  get f() {
    return this.addForm.controls;
  }

  onSubmit(): void {
    this.submitted.set(true);
    this.errorMessage.set('');

    if (this.addForm.invalid) {
      return;
    }

    this.saving.set(true);
    const raw = this.addForm.getRawValue();
    const payload: Trip = {
      ...raw,
      start: toIsoStartDate(raw.start),
    };

    this.tripData.addTrip(payload).subscribe({
      next: () => {
        this.saving.set(false);
        this.router.navigate(['']);
      },
      error: (err) => {
        this.saving.set(false);
        this.errorMessage.set(err?.error?.message || 'Unable to add trip.');
      },
    });
  }
}
