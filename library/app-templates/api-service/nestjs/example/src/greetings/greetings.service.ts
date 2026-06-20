import { Injectable } from '@nestjs/common';

/** Fat service: business logic lives here, not in the controller. */
@Injectable()
export class GreetingsService {
  buildGreeting(name: string): { message: string } {
    return { message: `Hello, ${name.trim()}!` };
  }
}
