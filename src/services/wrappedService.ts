import type { GetMyWrappedResponse } from '../types/wrapped';
import { mockMembers } from '../data/mockWrapped';
import communityConfig from '../../config/community.config.json';
import { backend, isMockMode } from '../lib/amplifyBackend';

export interface VerifyOTPResult {
  success: boolean;
  error?: 'invalid_code' | 'expired' | 'rate_limit' | 'daily_quota_exceeded' | 'network_error';
  dailyQuotaInfo?: {
    resetTime: string; // utcResetLocalTimeLabel del config
  };
}

export interface RequestOTPResult {
  success: boolean;
  error?: 'daily_quota_exceeded' | 'network_error' | 'invalid_email';
  dailyQuotaInfo?: {
    resetTime: string;
  };
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

// Zero-PII: ningún método de este servicio imprime correos, códigos ni sesiones.
// Los errores que se lanzan hacia arriba son genéricos.

function isQuotaError(error: { status?: number; code?: string; message?: string }): boolean {
  if (error.status === 429) return true;
  const raw = `${error.code ?? ''} ${error.message ?? ''}`.toLowerCase();
  return (
    raw.includes('limit') ||
    raw.includes('quota') ||
    raw.includes('429') ||
    raw.includes('too many')
  );
}

export const wrappedService = {
  isMockMode,

  async requestOTP(email: string): Promise<RequestOTPResult> {
    if (isMockMode || !backend) {
      // En modo mock siempre acepta
      await sleep(800);
      return { success: true };
    }

    const clean = email.trim().toLowerCase();
    if (!EMAIL_RE.test(clean)) {
      return { success: false, error: 'invalid_email' };
    }

    try {
      const { error } = await backend.auth.emailOtp.sendVerificationOtp({ email: clean });

      if (error) {
        if (isQuotaError(error)) {
          return {
            success: false,
            error: 'daily_quota_exceeded',
            dailyQuotaInfo: { resetTime: communityConfig.utcResetLocalTimeLabel },
          };
        }
        return { success: false, error: 'network_error' };
      }

      return { success: true };
    } catch {
      return { success: false, error: 'network_error' };
    }
  },

  async verifyOTP(email: string, code: string): Promise<VerifyOTPResult> {
    if (isMockMode || !backend) {
      // En modo mock acepta cualquier código de 6 dígitos
      await sleep(600);

      if (code.length === 6 && /^\d+$/.test(code)) {
        return { success: true };
      }

      return { success: false, error: 'invalid_code' };
    }

    const otp = code.replace(/\D/g, '').slice(0, 6);
    if (otp.length !== 6) {
      return { success: false, error: 'invalid_code' };
    }

    try {
      const { error } = await backend.auth.signIn.emailOtp({
        email: email.trim().toLowerCase(),
        otp,
      });

      if (error) {
        if (error.status === 429) return { success: false, error: 'rate_limit' };
        if (/expired/i.test(`${error.code ?? ''} ${error.message ?? ''}`)) {
          return { success: false, error: 'expired' };
        }
        return { success: false, error: 'invalid_code' };
      }

      return { success: true };
    } catch {
      return { success: false, error: 'network_error' };
    }
  },

  /**
   * Zero-IDOR: en modo real el correo NO viaja en el request. La función SQL
   * lee auth.email() del JWT de la sesión. El parámetro solo se usa en modo mock.
   */
  async getMyWrapped(mockEmail?: string): Promise<GetMyWrappedResponse> {
    if (isMockMode || !backend) {
      const email = mockEmail?.toLowerCase() || '';
      await sleep(400);

      const data = mockMembers[email];
      if (data) {
        return { found: true, data };
      }

      return { found: false };
    }

    const client = backend;
    const callRpc = () => client.rpc('get_my_wrapped');

    let res = await callRpc();

    // Reintento único ante 503 (Postgres despertando)
    if (res.error && res.status === 503) {
      await sleep(1500);
      res = await callRpc();
    }

    if (res.error || !res.data) {
      throw new Error('get_my_wrapped_failed');
    }

    return res.data as GetMyWrappedResponse;
  },

  /** ¿Sigue viva la sesión del backend (cookie)? Sirve para retomar el Wrapped tras recargar. */
  async hasSession(): Promise<boolean> {
    if (isMockMode || !backend) return false;

    try {
      const { data, error } = await backend.auth.getSession();
      return !error && !!data?.session;
    } catch {
      return false;
    }
  },

  /** Cierra la sesión del backend. En modo mock no hay sesión que cerrar. */
  async signOut(): Promise<void> {
    if (isMockMode || !backend) return;

    try {
      await backend.auth.signOut();
    } catch {
      // Sin red igual dejamos la UI en estado cerrado; la sesión expira sola.
    }
  },

  getCommunityConfig() {
    return communityConfig;
  },
};
