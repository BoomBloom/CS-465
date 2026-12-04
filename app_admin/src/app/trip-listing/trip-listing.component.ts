import { Component, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Trip } from '../models/trip';
import { AuthenticationService } from '../services/authentication.service';
import { TripData } from '../services/trip-data.service';
import { TripCard } from '../trip-card/trip-card.component';

@Component({
  imports: [TripCard],
  selector: 'app-trip-listing',
  styleUrl: './trip-listing.component.css',
  templateUrl: './trip-listing.component.html',
})
export class TripListing implements OnInit {
  private readonly tripData = inject(TripData);
  private readonly router = inject(Router);
  private readonly authenticationService = inject(AuthenticationService);

  protected readonly trips = signal<Trip[]>([]);
  protected readonly loading = signal(true);
  protected readonly errorMessage = signal('');

  ngOnInit(): void {
    this.loadTrips();
  }

  loadTrips(): void {
    this.loading.set(true);
    this.errorMessage.set('');

    this.tripData.getTrips().subscribe({
      next: (data) => {
        this.trips.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        if (err?.status === 404) {
          this.trips.set([]);
          return;
        }
        this.errorMessage.set(
          err?.error?.message || 'Unable to load trips from the Express API server.'
        );
      },
    });
  }

  addTrip(): void {
    this.router.navigate(['add-trip']);
  }

  isLoggedIn(): boolean {
    return this.authenticationService.isLoggedIn();
  }

  onTripDeleted(deletedCode: string): void {
    this.trips.update((current) => current.filter((trip) => trip.code !== deletedCode));
  }
}
