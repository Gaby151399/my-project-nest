export interface User {
  id: number;
  name: string;
  email: string;
  passwordHash: string;
}

export type PublicUser = Omit<User, 'passwordHash'>;
