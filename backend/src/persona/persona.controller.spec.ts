import { Test, TestingModule } from '@nestjs/testing';
import { PersonaController } from './persona.controller';
import { PersonaService } from './persona.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Persona } from './entities/persona.entity';

describe('PersonaController', () => {
  let controller: PersonaController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PersonaController],
      providers: [
        PersonaService,
        // Repositorio simulado: el controlador no toca la base de datos en este test
        { provide: getRepositoryToken(Persona), useValue: {} },
      ],
    }).compile();

    controller = module.get<PersonaController>(PersonaController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
