import { Test, TestingModule } from '@nestjs/testing';
import { jest, describe, beforeEach, it, expect } from '@jest/globals';
import { NotFoundException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { RolService } from './rol.service';
import { Rol } from './entities/rol.entity';
import { CreateRolDto } from './dto/create-rol.dto';

describe('RolService', () => {
  let service: RolService;

  // Repositorio simulado (mock) que sustituye al repositorio TypeORM real
  let repo: {
    create: jest.Mock<(dto: CreateRolDto) => Rol>,
    save: jest.Mock<(rol: Rol) => Promise<Rol>>,
    find: jest.Mock<() => Promise<Rol[]>>,
    findOneBy: jest.Mock<(where: { id_rol: string }) => Promise<Rol | null>>,
    remove: jest.Mock<(rol: Rol) => Promise<Rol>>,
  };

  const ejemplo = (): Rol => {
    const rol = new Rol();
    rol.id_rol = '550e8400-e29b-41d4-a716-446655440000';
    rol.nombre = 'Administrador';
    rol.descripcion = 'Acceso total al sistema';
    rol.estado = true;

    return rol;
  };

  beforeEach(async () => {
    repo = {
      create: jest.fn(),
      save: jest.fn(),
      find: jest.fn(),
      findOneBy: jest.fn(),
      remove: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RolService,
        { provide: getRepositoryToken(Rol), useValue: repo },
      ],
    }).compile();

    service = module.get<RolService>(RolService);
  });

  it('C01: crea y guarda un rol', async () => {
    // Arrange
    const rol = ejemplo();
    const dto: CreateRolDto = {
      nombre: rol.nombre,
      descripcion: rol.descripcion ?? undefined,
      estado: rol.estado,
    };
    repo.create.mockReturnValue(rol);
    repo.save.mockResolvedValue(rol);

    // Act
    const resultado = await service.create(dto);

    // Assert
    expect(resultado).toEqual(rol);
    expect(repo.create).toHaveBeenCalledWith(dto);
    expect(repo.save).toHaveBeenCalledWith(rol);
  });

  it('C02: lista todos los roles', async () => {
    // Arrange
    const roles = [ejemplo()];
    repo.find.mockResolvedValue(roles);

    // Act
    const resultado = await service.findAll();

    // Assert
    expect(resultado).toEqual(roles);
    expect(repo.find).toHaveBeenCalled();
  });

  it('C03: devuelve lista vacía cuando no hay roles', async () => {
    // Arrange
    repo.find.mockResolvedValue([]);

    // Act
    const resultado = await service.findAll();

    // Assert
    expect(resultado).toEqual([]);
    expect(repo.find).toHaveBeenCalled();
  });

  it('C04: actualiza un rol existente', async () => {
    // Arrange
    const rol = ejemplo();
    repo.findOneBy.mockResolvedValue(rol);
    repo.save.mockImplementation(async (r: Rol) => r);

    // Act
    const resultado = await service.update(rol.id_rol, { nombre: 'Bibliotecario' });

    // Assert
    expect(resultado.nombre).toBe('Bibliotecario');
    expect(repo.findOneBy).toHaveBeenCalledWith({ id_rol: rol.id_rol });
    expect(repo.save).toHaveBeenCalledWith(expect.objectContaining({ nombre: 'Bibliotecario' }));
  });

  it('C05: rechaza actualizar un ID que no existe', async () => {
    // Arrange
    const id = ejemplo().id_rol;
    repo.findOneBy.mockResolvedValue(null);

    // Act
    await expect(service.update(id, { nombre: 'Bibliotecario' })).rejects.toThrow(NotFoundException);

    // Assert
    expect(repo.save).not.toHaveBeenCalled();
  });

  it('C06: rechaza un ID que no existe', async () => {
    // Arrange
    const id = ejemplo().id_rol;
    repo.findOneBy.mockResolvedValue(null);

    // Act
    await expect(service.findOne(id)).rejects.toThrow(NotFoundException);

    // Assert
    expect(repo.findOneBy).toHaveBeenCalledWith({ id_rol: id });
  });

  it('C07: obtiene un rol por ID existente', async () => {
    // Arrange
    const rol = ejemplo();
    repo.findOneBy.mockResolvedValue(rol);

    // Act
    const resultado = await service.findOne(rol.id_rol);

    // Assert
    expect(resultado).toEqual(rol);
    expect(repo.findOneBy).toHaveBeenCalledWith({ id_rol: rol.id_rol });
  });

  it('C08: elimina un rol existente', async () => {
    // Arrange
    const rol = ejemplo();
    repo.findOneBy.mockResolvedValue(rol);
    repo.remove.mockResolvedValue(rol);

    // Act
    await service.remove(rol.id_rol);

    // Assert
    expect(repo.remove).toHaveBeenCalledWith(rol);
  });

  it('C09: rechaza eliminar un ID que no existe', async () => {
    // Arrange
    const id = ejemplo().id_rol;
    repo.findOneBy.mockResolvedValue(null);

    // Act
    await expect(service.remove(id)).rejects.toThrow(NotFoundException);

    // Assert
    expect(repo.remove).not.toHaveBeenCalled();
  });

  it('C10: propaga el error cuando la base de datos falla al guardar', async () => {
    // Arrange
    const rol = ejemplo();
    const dto: CreateRolDto = {
      nombre: rol.nombre,
      descripcion: rol.descripcion ?? undefined,
      estado: rol.estado,
    };
    repo.create.mockReturnValue(rol);
    repo.save.mockRejectedValue(new Error('fallo de base de datos'));

    // Act & Assert
    await expect(service.create(dto)).rejects.toThrow('fallo de base de datos');
  });
});
