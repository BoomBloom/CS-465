import { Routes } from '@angular/router';
import { AddTrip } from './add-trip/add-trip.component';
import { EditTrip } from './edit-trip/edit-trip.component';
import { TripListing } from './trip-listing/trip-listing.component';

export const routes: Routes = [
  { path: 'add-trip', component: AddTrip },
  { path: 'edit-trip', component: EditTrip },
  { path: '', component: TripListing, pathMatch: 'full' },
  { path: '**', redirectTo: '' },
];
