import { Routes } from '@angular/router';
import { AddTrip } from './add-trip/add-trip.component';
import { EditTrip } from './edit-trip/edit-trip.component';
import { authGuard } from './guards/auth.guard';
import { Login } from './login/login.component';
import { TripListing } from './trip-listing/trip-listing.component';

export const routes: Routes = [
  { path: 'add-trip', component: AddTrip, canActivate: [authGuard] },
  { path: 'edit-trip', component: EditTrip, canActivate: [authGuard] },
  { path: 'login', component: Login },
  { path: '', component: TripListing, pathMatch: 'full' },
  { path: '**', redirectTo: '' },
];
