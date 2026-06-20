import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { validate } from './config/env.validation';
import { GreetingsModule } from './greetings/greetings.module';

@Module({
  imports: [
    // Global, typed config validated at boot (see config/env.validation.ts).
    ConfigModule.forRoot({ isGlobal: true, validate }),
    GreetingsModule,
  ],
})
export class AppModule {}
