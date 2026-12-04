export class AuthResponse {
  token: string;

  constructor(token = '') {
    this.token = token;
  }
}
