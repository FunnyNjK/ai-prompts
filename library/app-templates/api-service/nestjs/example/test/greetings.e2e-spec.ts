import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';

import { AppModule } from '../src/app.module';

describe('Greetings (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    // Mirror the production pipe so e2e exercises real validation.
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('POST /greetings returns a greeting', () => {
    return request(app.getHttpServer())
      .post('/greetings')
      .send({ name: 'Ada' })
      .expect(200)
      .expect({ message: 'Hello, Ada!' });
  });

  it('POST /greetings rejects an invalid body', () => {
    return request(app.getHttpServer())
      .post('/greetings')
      .send({ name: '', extra: 'nope' })
      .expect(400);
  });
});
