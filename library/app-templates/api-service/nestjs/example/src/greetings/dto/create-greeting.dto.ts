import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

/** Request body for POST /greetings. Validated by the global ValidationPipe. */
export class CreateGreetingDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  name!: string;
}
