import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, EventEmitter, inject, Input, Output, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Trip } from '../models/trip';
import { AuthenticationService } from '../services/authentication.service';
import { TripData } from '../services/trip-data.service';

@Component({
  imports: [CurrencyPipe, DatePipe],
  selector: 'app-trip-card',
  styleUrl: './trip-card.component.css',
  templateUrl: './trip-card.component.html',
})
export class TripCard {
  @Input({ required: true }) trip!: Trip;
  @Output() tripDeleted = new EventEmitter<string>();

  private readonly router = inject(Router);
  private readonly tripData = inject(TripData);
  private readonly authenticationService = inject(AuthenticationService);

  protected readonly confirmingDelete = signal(false);
  protected readonly deleting = signal(false);
  protected readonly deleteError = signal('');

  isLoggedIn(): boolean {
    return this.authenticationService.isLoggedIn();
  }

  editTrip(trip: Trip): void {
    localStorage.removeItem('tripCode');
    localStorage.setItem('tripCode', trip.code);
    this.router.navigate(['edit-trip']);
  }

  requestDelete(): void {
    this.deleteError.set('');
    this.confirmingDelete.set(true);
  }

  cancelDelete(): void {
    this.confirmingDelete.set(false);
  }

  confirmDelete(): void {
    this.deleting.set(true);
    this.deleteError.set('');

    this.tripData.deleteTrip(this.trip.code).subscribe({
      next: () => {
        this.deleting.set(false);
        this.confirmingDelete.set(false);
        this.tripDeleted.emit(this.trip.code);
      },
      error: (err) => {
        this.deleting.set(false);
        this.deleteError.set(err?.error?.message || 'Unable to delete trip.');
      },
    });
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement | null;
    if (img && !img.src.endsWith('images/reef1.jpg')) {
      img.src = 'images/reef1.jpg';
    }
  }
}
