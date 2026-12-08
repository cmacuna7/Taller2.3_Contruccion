import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { DataSource } from 'typeorm';

// Valida firma y vencimiento del JWT, y vuelve a consultar en PostgreSQL que la cuenta
// siga activa, verificada y con sus roles actuales (no confía en los roles guardados en el token).
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService, private readonly db: DataSource) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.getOrThrow<string>('JWT_SECRET'),
    });
  }

  async validate(payload: { sub: string }) {
    const filas: Array<{ id_usuario: string; username: string; estado: boolean;
      correo_verificado: boolean; roles: string[] }> = await this.db.query(
      `SELECT u.id_usuario, u.username, u.estado, u.correo_verificado,
              COALESCE(array_agg(r.nombre) FILTER (WHERE ur.estado AND r.estado), '{}') AS roles
       FROM usuario u
       LEFT JOIN usuario_rol ur ON ur.id_usuario = u.id_usuario
       LEFT JOIN rol r ON r.id_rol = ur.id_rol
       WHERE u.id_usuario = $1
       GROUP BY u.id_usuario, u.username, u.estado, u.correo_verificado`,
      [payload.sub],
    );
    const usuario = filas[0];
    if (!usuario || !usuario.estado || !usuario.correo_verificado) throw new UnauthorizedException();
    return { id_usuario: usuario.id_usuario, username: usuario.username, roles: usuario.roles };
  }
}
