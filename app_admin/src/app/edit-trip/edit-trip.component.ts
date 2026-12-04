import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Trip } from '../models/trip';
import { TripData } from '../services/trip-data.service';
import {
  AVAILABLE_TRIP_IMAGES,
  createTripForm,
  toDateInputValue,
  toIsoStartDate,
} from '../utils/trip-form';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-edit-trip',
  styleUrl: './edit-trip.component.css',
  templateUrl: './edit-trip.component.html',
})
export class EditTrip implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly tripData = inject(TripData);

  protected readonly availableImages = AVAILABLE_TRIP_IMAGES;
  protected readonly editForm = createTripForm(this.fb);
  protected readonly loading = signal(true);
  protected readonly submitted = signal(false);
  protected readonly saving = signal(false);
  protected readonly errorMessage = signal('');

  private originalTripCode = '';

  get f() {
    return this.editForm.controls;
  }

  ngOnInit(): void {
    const tripCode = localStorage.getItem('tripCode');
    if (!tripCode) {
      this.router.navigate(['']);
      return;
    }

    this.originalTripCode = tripCode;
    this.tripData.getTrip(tripCode).subscribe({
      next: (data) => {
        const trip = Array.isArray(data) ? data[0] : data;
        if (!trip) {
          this.loading.set(false);
          this.errorMessage.set(`Trip ${tripCode} was not found.`);
          return;
        }
        this.editForm.patchValue({
          code: trip.code,
          name: trip.name,
          length: trip.length,
          start: toDateInputValue(trip.start),
          resort: trip.resort,
          perPerson: trip.perPerson,
          image: trip.image,
          description: trip.description,
        });
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(err?.error?.message || 'Unable to retrieve trip details.');
      },
    });
  }

  onSubmit(): void {
    this.submitted.set(true);
    this.errorMessage.set('');

    if (this.editForm.invalid) {
      return;
    }

    this.saving.set(true);
    const raw = this.editForm.getRawValue();
    const payload: Trip = {
      ...raw,
      start: toIsoStartDate(raw.start),
    };

    this.tripData.updateTrip(payload, this.originalTripCode).subscribe({
      next: (updatedTrip) => {
        this.saving.set(false);
        if (updatedTrip?.code) {
          localStorage.setItem('tripCode', updatedTrip.code);
        }
        this.router.navigate(['']);
      },
      error: (err) => {
        this.saving.set(false);
        this.errorMessage.set(err?.error?.message || 'Unable to update trip.');
      },
    });
  }
}
