import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

// Tabla rol: catálogo de roles del sistema (Administrador, Bibliotecario, Lector...).
// Los nombres de las propiedades son los mismos de las columnas (id_rol...), como en la guía.
@Entity({ name: 'rol' })
export class Rol {
  @PrimaryGeneratedColumn('uuid')
  id_rol: string;

  /** Nombre del rol; único */
  @Column({ type: 'varchar', length: 50, unique: true })
  nombre: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  descripcion: string | null;

  @Column({ type: 'boolean', default: true })
  estado: boolean;
}
