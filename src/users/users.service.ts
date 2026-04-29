import { Injectable, NotFoundException } from '@nestjs/common';
import { randomBytes, scryptSync, timingSafeEqual } from 'crypto';
import type { CreateUserDto } from './dto/create-user.dto';
import type { UpdateUserDto } from './dto/update-user.dto';
import type { PublicUser, User } from './entities/user.entity';

@Injectable()
export class UsersService {
  private readonly users: User[] = [
    {
      id: 1,
      name: 'John Doe',
      email: 'john.doe@example.com',
      passwordHash: this.hashPassword('password123'),
    },
    {
      id: 2,
      name: 'Jane Smith',
      email: 'jane.smith@example.com',
      passwordHash: this.hashPassword('password123'),
    },
    {
      id: 3,
      name: 'Alice Johnson',
      email: 'alice.johnson@example.com',
      passwordHash: this.hashPassword('password123'),
    },
    {
      id: 4,
      name: 'Bob Brown',
      email: 'bob.brown@example.com',
      passwordHash: this.hashPassword('password123'),
    },
    {
      id: 5,
      name: 'Charlie Davis',
      email: 'charlie.davis@example.com',
      passwordHash: this.hashPassword('password123'),
    },
  ];

  findAll(): PublicUser[] {
    return this.users.map((user) => this.toPublicUser(user));
  }

  findOne(id: number): PublicUser {
    return this.toPublicUser(this.findUserById(id));
  }

  findByEmail(email: string): User | undefined {
    return this.users.find((user) => user.email === email);
  }

  validatePassword(user: User, password: string): boolean {
    const [salt, storedHash] = user.passwordHash.split('.');

    if (!salt || !storedHash) {
      return false;
    }

    const hashedPassword = this.hashPassword(password, salt).split('.')[1];

    return this.safeCompare(hashedPassword, storedHash);
  }

  create(payload: CreateUserDto): PublicUser {
    const newUser: User = {
      id: this.getNextId(),
      name: payload.name,
      email: payload.email,
      passwordHash: this.hashPassword(payload.password),
    };

    this.users.push(newUser);
    return this.toPublicUser(newUser);
  }

  update(id: number, payload: UpdateUserDto): PublicUser {
    const user = this.findUserById(id);

    if (payload.name !== undefined) {
      user.name = payload.name;
    }

    if (payload.email !== undefined) {
      user.email = payload.email;
    }

    if (payload.password !== undefined) {
      user.passwordHash = this.hashPassword(payload.password);
    }

    return this.toPublicUser(user);
  }

  delete(id: number): string {
    const index = this.users.findIndex((user) => user.id === id);

    if (index === -1) {
      throw new NotFoundException(`User with id ${id} not found`);
    }

    this.users.splice(index, 1);
    return `User with id ${id} has been deleted`;
  }

  private findUserById(id: number): User {
    const user = this.users.find((user) => user.id === id);

    if (!user) {
      throw new NotFoundException(`User with id ${id} not found`);
    }

    return user;
  }

  private getNextId(): number {
    return Math.max(...this.users.map((user) => user.id), 0) + 1;
  }

  private toPublicUser(user: User): PublicUser {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
    };
  }

  private hashPassword(
    password: string,
    salt = randomBytes(16).toString('hex'),
  ): string {
    const hash = scryptSync(password, salt, 64).toString('hex');

    return `${salt}.${hash}`;
  }

  private safeCompare(value: string, expected: string): boolean {
    const valueBuffer = Buffer.from(value, 'hex');
    const expectedBuffer = Buffer.from(expected, 'hex');

    return (
      valueBuffer.length === expectedBuffer.length &&
      timingSafeEqual(valueBuffer, expectedBuffer)
    );
  }
}
