import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';

import { CreateGreetingDto } from './dto/create-greeting.dto';
import { GreetingsService } from './greetings.service';

/** Thin controller: routing + status codes only, delegates to the service. */
@Controller('greetings')
export class GreetingsController {
  constructor(private readonly greetings: GreetingsService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  create(@Body() dto: CreateGreetingDto): { message: string } {
    return this.greetings.buildGreeting(dto.name);
  }
}
