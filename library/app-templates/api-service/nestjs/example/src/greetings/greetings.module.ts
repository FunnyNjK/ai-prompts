import { Module } from '@nestjs/common';

import { GreetingsController } from './greetings.controller';
import { GreetingsService } from './greetings.service';

/** One module per resource. Wire it into AppModule's `imports`. */
@Module({
  controllers: [GreetingsController],
  providers: [GreetingsService],
})
export class GreetingsModule {}
