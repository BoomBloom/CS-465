import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Trip } from '../models/trip';
import { TripData } from './trip-data.service';

describe('TripData', () => {
  let service: TripData;
  let httpMock: HttpTestingController;

  const sampleTrip: Trip = {
    code: 'GALR210214',
    name: 'Gale Reef',
    length: '4 nights / 5 days',
    start: '2021-02-14T08:00:00Z',
    resort: 'Emerald Bay, 3 stars',
    perPerson: '799.00',
    image: 'reef1.jpg',
    description: '<p>Test description</p>',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(TripData);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should send GET, POST, PUT, and DELETE requests to /api/trips', () => {
    service.getTrips().subscribe((trips) => expect(trips).toEqual([sampleTrip]));
    httpMock.expectOne('http://localhost:3000/api/trips').flush([sampleTrip]);

    service.addTrip(sampleTrip).subscribe((trip) => expect(trip).toEqual(sampleTrip));
    const postReq = httpMock.expectOne('http://localhost:3000/api/trips');
    expect(postReq.request.method).toBe('POST');
    postReq.flush(sampleTrip);

    service.getTrip('GALR210214').subscribe((trips) => expect(trips).toEqual([sampleTrip]));
    const getOneReq = httpMock.expectOne('http://localhost:3000/api/trips/GALR210214');
    expect(getOneReq.request.method).toBe('GET');
    getOneReq.flush([sampleTrip]);

    service.updateTrip(sampleTrip).subscribe((trip) => expect(trip).toEqual(sampleTrip));
    const putReq = httpMock.expectOne('http://localhost:3000/api/trips/GALR210214');
    expect(putReq.request.method).toBe('PUT');
    putReq.flush(sampleTrip);

    service.deleteTrip('GALR210214').subscribe((res) => expect(res.trip).toEqual(sampleTrip));
    const deleteReq = httpMock.expectOne('http://localhost:3000/api/trips/GALR210214');
    expect(deleteReq.request.method).toBe('DELETE');
    deleteReq.flush({ message: 'Deleted', trip: sampleTrip });
  });
});
