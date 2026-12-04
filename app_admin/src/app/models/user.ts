export class User {
  email: string;
  name: string;

  constructor(email = '', name = '') {
    this.email = email;
    this.name = name;
  }
}
