import { useState } from 'react';
import { request } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useAction } from '@/lib/use-action';
import { Button, Card, Feedback, T } from '@/ui/components';

/**
 * Indica si el cliente aún no abre el enlace de verificación enviado al registrarse.
 * Una API anterior a la verificación no envía el campo: se considera verificado.
 */
export function useEmailVerificationPending() {
  const { profile } = useAuth();
  return !!profile && profile.correo_verificado === false;
}

/** Aviso con reenvío del enlace; la API no permite reservar hasta verificar el correo. */
export function EmailVerificationNotice() {
  const auth = useAuth();
  const pending = useEmailVerificationPending();
  const action = useAction();
  const [notice, setNotice] = useState('');
  if (!pending) return null;

  return (
    <Card tone="gold">
      <T variant="heading" style={{ fontSize: 17 }}>
        Verifica tu correo para poder reservar
      </T>
      <T tone="stone">
        Te enviamos un enlace a {auth.profile?.correo}. Ábrelo desde tu correo y vuelve a la app.
        Revisa también tu carpeta de spam.
      </T>
      <Feedback error={action.error} notice={notice} />
      <Button
        title="Reenviar correo"
        variant="secondary"
        size="sm"
        icon="mail-outline"
        busy={action.busy}
        onPress={() =>
          action.run(async () => {
            setNotice('');
            const result = await request<never>('/acceso/reenviar-verificacion', {
              method: 'POST',
            });
            setNotice(result.mensaje ?? 'Te enviamos un nuevo enlace.');
            // Si ya se verificó desde el navegador, el aviso desaparece al refrescar el perfil.
            await auth.refresh();
          })
        }
      />
    </Card>
  );
}
