import { FormBuilder, FormGroup, Validators } from '@angular/forms';

export const AVAILABLE_TRIP_IMAGES: readonly string[] = [
  'reef1.jpg',
  'reef2.jpg',
  'reef3.jpg',
  'deluxe.jpg',
  'suite.jpg',
  'first-class.jpg',
  'kayak.jpg',
  'sea-sound.jpg',
  'dive-site.png',
];

export function createTripForm(fb: FormBuilder): FormGroup {
  return fb.nonNullable.group({
    code: ['', [Validators.required]],
    name: ['', [Validators.required]],
    length: ['', [Validators.required]],
    start: ['', [Validators.required]],
    resort: ['', [Validators.required]],
    perPerson: ['', [Validators.required]],
    image: ['', [Validators.required]],
    description: ['', [Validators.required]],
  });
}

export function toDateInputValue(value: string): string {
  if (!value) {
    return '';
  }
  const match = /^(\d{4}-\d{2}-\d{2})/.exec(value);
  if (match) {
    return match[1];
  }
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? '' : parsed.toISOString().slice(0, 10);
}

export function toIsoStartDate(dateInput: string): string {
  if (!dateInput) {
    return dateInput;
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateInput)) {
    return `${dateInput}T12:00:00.000Z`;
  }
  return dateInput;
}
