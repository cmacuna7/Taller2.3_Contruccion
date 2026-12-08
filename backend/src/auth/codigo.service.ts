import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';

// Genera el código de verificación de seis dígitos y guarda solo su resumen HMAC-SHA-256.
@Injectable()
export class CodigoService {
  private readonly pimienta: string;

  constructor(config: ConfigService) {
    this.pimienta = config.getOrThrow<string>('OTP_PEPPER');
  }

  generar(): string {
    return randomInt(0, 1_000_000).toString().padStart(6, '0');
  }

  resumen(codigo: string): string {
    return createHmac('sha256', this.pimienta).update(codigo).digest('hex');
  }

  coincide(codigo: string, resumen: string): boolean {
    if (!/^\d{6}$/.test(codigo) || !/^[a-f0-9]{64}$/.test(resumen)) return false;
    const esperado = Buffer.from(this.resumen(codigo), 'hex');
    const recibido = Buffer.from(resumen, 'hex');
    return esperado.length === recibido.length && timingSafeEqual(esperado, recibido);
  }
}
