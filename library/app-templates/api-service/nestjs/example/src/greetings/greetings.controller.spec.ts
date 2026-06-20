import { Test, TestingModule } from '@nestjs/testing';

import { GreetingsController } from './greetings.controller';
import { GreetingsService } from './greetings.service';

describe('GreetingsController', () => {
  let controller: GreetingsController;
  const service = { buildGreeting: jest.fn() };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [GreetingsController],
      // Mock the provider so the controller is tested in isolation.
      providers: [{ provide: GreetingsService, useValue: service }],
    }).compile();

    controller = module.get(GreetingsController);
  });

  afterEach(() => jest.clearAllMocks());

  it('delegates to the service and returns its result', () => {
    service.buildGreeting.mockReturnValue({ message: 'Hello, Ada!' });

    expect(controller.create({ name: 'Ada' })).toEqual({ message: 'Hello, Ada!' });
    expect(service.buildGreeting).toHaveBeenCalledWith('Ada');
  });
});
