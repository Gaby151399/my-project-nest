import { Injectable } from '@nestjs/common';
import { User } from 'types/users';

@Injectable()
export class UsersService {
  private readonly users: User[] = [
    {
      id: 1,
      name: 'John Doe',
      email: 'john.doe@example.com',
    },
    {
      id: 2,
      name: 'Jane Smith',
      email: 'jane.smith@example.com',
    },
    {
      id: 3,
      name: 'Alice Johnson',
      email: 'alice.johnson@example.com',
    },
    {
      id: 4,
      name: 'Bob Brown',
      email: 'bob.brown@example.com',
    },
    {
      id: 5,
      name: 'Charlie Davis',
      email: 'charlie.davis@example.com',
    },
  ];

  findAll(): User[] {
    return this.users;
  }

  findOne(id: number): User | string {
    const user = this.users.find((user) => user.id === id ) as User;
    if(!user) { 
      return `User with id ${id} not found`;
    }
    return user;
  }

  update(id: number, payload: Partial<User>): User {
    const user = this.users.find((user) => user.id === id);
    if (!user) {
      throw new Error(`User with id ${id} not found`);
    }
    Object.assign(user, payload);
    return user;    
  }

  delete(id: number): string {
    const index = this.users.findIndex((user) => user.id === id);
    if (index === -1) {
      throw new Error(`User with id ${id} not found`);
    }
    this.users.splice(index, 1);
    return `User with id ${id} has been deleted`;
  }

  create(payload: User): User {
    const newUser: User = {
        ...payload,
        id: this.users.length + 1,
    };
    this.users.push(newUser);
    return newUser;
  }
}
