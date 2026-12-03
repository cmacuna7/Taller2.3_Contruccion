import { Test, TestingModule } from '@nestjs/testing';
import { PersonaService } from './persona.service';
import { jest, describe, beforeEach, it, expect } from '@jest/globals'; import { NotFoundException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm'; import { Persona } from './entities/persona.entity';
import { CreatePersonaDto } from './dto/create-persona.dto';


describe('PersonaService', () => {
  let service: PersonaService;

  let repo:{
    create: jest.Mock<(dto: CreatePersonaDto) => Persona>,
    save: jest.Mock<(persona: Persona) => Promise<Persona>>,
    find: jest.Mock<() => Promise<Persona[]>>,
    findOneBy: jest.Mock<(id: {id_persona: string}) => Promise<Persona | null>>,
    update: jest.Mock<(id: string, updatePersonaDto: Partial<Persona>) => Promise<void>>,
    remove: jest.Mock<(persona: Persona) => Promise<void>>,
  }

  const ejemplo=(): Persona => {
    const persona = new Persona();
    persona.id_persona = '550e8400-e29b-41d4-a716-446655440000';
    persona.nombres = 'Marcelo';
    persona.apellidos = 'Acuña';
    persona.identificacion = '1850598010';
    persona.correo = 'marcelo.acuna@example.com';
    persona.telefono = '0998025146';
    persona.estado = true;

    return persona;
  };

  beforeEach(async () => {
    repo = {
      create: jest.fn(),
      save: jest.fn(),
      find: jest.fn(),
      findOneBy: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [PersonaService, 
        {
      provide: getRepositoryToken(Persona),
      useValue: repo,
        }],
    }).compile();

    service = module.get<PersonaService>(PersonaService);
  });

  it('C01: crea y guarda una persona', async () => {
    // Arrange
    const persona = ejemplo();
    const dto: CreatePersonaDto = {
      nombres: persona.nombres,
      apellidos: persona.apellidos,
      identificacion: persona.identificacion,
      correo: persona.correo,
      telefono: persona.telefono ?? undefined,
      estado: persona.estado,
    };
    repo.create.mockReturnValue(persona);
    repo.save.mockResolvedValue(persona);

    // Act
    const resultado = await service.create(dto);

    // Assert
    expect(resultado).toEqual(persona);
    expect(repo.create).toHaveBeenCalledWith(dto);
    expect(repo.save).toHaveBeenCalledWith(persona);
  });


it('C02: lista todas las personas', async () => {
  // Arrange
  const personas = [ejemplo()];
  repo.find.mockResolvedValue(personas);

  // Act
  const resultado = await service.findAll();

  // Assert
  expect(resultado).toEqual(personas);
  expect(repo.find).toHaveBeenCalled();
});

it('C03: devuelve lista vacía cuando no hay personas', async () => {
  // Arrange
  repo.find.mockResolvedValue([]);

  // Act
  const resultado = await service.findAll();

  // Assert
  expect(resultado).toEqual([]);
  expect(repo.find).toHaveBeenCalled();
});

it('C04: actualiza una persona existente', async () => {
  // Arrange
  const persona = ejemplo();
  repo.findOneBy.mockResolvedValue(persona);
  repo.save.mockImplementation(async (p: Persona) => p);

  // Act
  const resultado = await service.update(persona.id_persona, { nombres: 'Juan' });

  // Assert
  expect(resultado.nombres).toBe('Juan');
  expect(repo.findOneBy).toHaveBeenCalledWith({ id_persona: persona.id_persona });
  expect(repo.save).toHaveBeenCalledWith(expect.objectContaining({ nombres: 'Juan' }));
});

it('C05: rechaza actualizar un ID que no existe', async () => {
  // Arrange
  const id = ejemplo().id_persona;
  repo.findOneBy.mockResolvedValue(null);

  // Act
  await expect(service.update(id, { nombres: 'Juan' })).rejects.toThrow(NotFoundException);

  // Assert
  expect(repo.save).not.toHaveBeenCalled();
});

it('C06: rechaza un ID que no existe', async () => {
  // Arrange
  const id = ejemplo().id_persona;
  repo.findOneBy.mockResolvedValue(null);

  // Act 
  await expect(service.findOne(id)).rejects.toThrow(NotFoundException);
  // Assert
  expect(repo.findOneBy).toHaveBeenCalledWith({ id_persona: id });
});

it('C07: obtiene una persona por ID existente', async () => {
  // Arrange
  const persona = ejemplo();
  repo.findOneBy.mockResolvedValue(persona);

  // Act
  const resultado = await service.findOne(persona.id_persona);

  // Assert
  expect(resultado).toEqual(persona);
  expect(repo.findOneBy).toHaveBeenCalledWith({ id_persona: persona.id_persona });
});

it('C08: elimina una persona existente', async () => {
  // Arrange
  const persona = ejemplo();
  repo.findOneBy.mockResolvedValue(persona);
  repo.remove.mockResolvedValue(undefined);

  // Act
  await service.remove(persona.id_persona);

  // Assert
  expect(repo.remove).toHaveBeenCalledWith(persona);
});

it('C09: rechaza eliminar un ID que no existe', async () => {
  // Arrange
  const id = ejemplo().id_persona;
  repo.findOneBy.mockResolvedValue(null);

  // Act
  await expect(service.remove(id)).rejects.toThrow(NotFoundException);

  // Assert
  expect(repo.remove).not.toHaveBeenCalled();
});

it('C10: propaga el error cuando la base de datos falla al guardar', async () => {
  // Arrange
  const persona = ejemplo();
  const dto: CreatePersonaDto = {
    nombres: persona.nombres,
    apellidos: persona.apellidos,
    identificacion: persona.identificacion,
    correo: persona.correo,
    telefono: persona.telefono ?? undefined,
    estado: persona.estado,
  };
  repo.create.mockReturnValue(persona);
  repo.save.mockRejectedValue(new Error('fallo de base de datos'));

  // Act & Assert
  await expect(service.create(dto)).rejects.toThrow('fallo de base de datos');
});

});