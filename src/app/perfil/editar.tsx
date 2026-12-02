import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { request } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useAppTheme } from '@/lib/theme';
import type { Profile } from '@/lib/types';
import { useAction } from '@/lib/use-action';
import { validateEmail, validatePassword } from '@/lib/validation';
import { AuthGate, Button, Card, Feedback, Field, Icon, Screen, T } from '@/ui/components';

function Editor({ initial }: { initial: Profile }) {
  const auth = useAuth();
  const action = useAction();
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    nombre: initial.persona?.nombre || '',
    apellido_paterno: initial.persona?.apellido_paterno || '',
    apellido_materno: initial.persona?.apellido_materno || '',
    telefono: initial.persona?.telefono || '',
    correo_contacto: initial.persona?.correo_contacto || '',
  });
  const change = (key: keyof typeof form) => (value: string) => {
    setSaved(false);
    setForm((old) => ({ ...old, [key]: value }));
  };

  return (
    <Card>
      <Field
        label="Nombre"
        value={form.nombre}
        onChangeText={change('nombre')}
        autoComplete="given-name"
        maxLength={100}
        editable={!action.busy}
      />
      <Field
        label="Apellido paterno"
        value={form.apellido_paterno}
        onChangeText={change('apellido_paterno')}
        autoComplete="family-name"
        maxLength={100}
        editable={!action.busy}
      />
      <Field
        label="Apellido materno (opcional)"
        value={form.apellido_materno}
        onChangeText={change('apellido_materno')}
        maxLength={100}
        editable={!action.busy}
      />
      <Field
        label="Teléfono"
        value={form.telefono}
        onChangeText={change('telefono')}
        keyboardType="phone-pad"
        maxLength={30}
        editable={!action.busy}
      />
      <Field
        label="Correo de contacto"
        value={form.correo_contacto}
        onChangeText={change('correo_contacto')}
        autoCapitalize="none"
        keyboardType="email-address"
        maxLength={255}
        editable={!action.busy}
      />
      <T variant="small" tone="stone">
        El correo de contacto puede ser distinto del correo que usas para iniciar sesión. Tu
        documento y correo de acceso se conservan.
      </T>
      <Feedback
        error={action.error}
        notice={saved ? 'Tus datos se guardaron correctamente.' : ''}
      />
      <Button
        title="Guardar mis datos"
        busy={action.busy}
        onPress={() =>
          action.run(async () => {
            if (!form.nombre.trim()) throw new Error('Ingresa tu nombre.');
            if (!form.apellido_paterno.trim()) throw new Error('Ingresa tu apellido paterno.');
            if (form.correo_contacto.trim()) validateEmail(form.correo_contacto);
            const result = await request<Profile>('/mi-perfil', {
              method: 'PATCH',
              body: {
                nombre: form.nombre.trim(),
                apellido_paterno: form.apellido_paterno.trim(),
                apellido_materno: form.apellido_materno.trim() || null,
                telefono: form.telefono.trim() || null,
                correo_contacto: form.correo_contacto.trim() || null,
              },
            });
            auth.updateProfile(result.datos);
            setSaved(true);
          })
        }
      />
      {saved && (
        <Button
          title="Volver a mi perfil"
          variant="secondary"
          onPress={() => router.replace('/perfil')}
        />
      )}
    </Card>
  );
}

function PasswordCard() {
  const { palette } = useAppTheme();
  const action = useAction();
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    contrasena_actual: '',
    contrasena: '',
    contrasena_confirmacion: '',
  });
  const change = (key: keyof typeof form) => (value: string) => {
    setSaved(false);
    setForm((old) => ({ ...old, [key]: value }));
  };

  return (
    <Card>
      <T variant="heading" tone="ivory">
        Contraseña
      </T>
      <T variant="small" tone="stone">
        Actualiza tu contraseña para mantener protegida tu cuenta. Al cambiarla se cerrarán tus
        demás sesiones activas.
      </T>
      {saved && <Feedback notice="Tu contraseña se actualizó correctamente." />}
      {open ? (
        <>
          <Field
            label="Contraseña actual"
            password
            autoComplete="current-password"
            autoCapitalize="none"
            value={form.contrasena_actual}
            onChangeText={change('contrasena_actual')}
            editable={!action.busy}
          />
          <Field
            label="Nueva contraseña"
            password
            autoComplete="new-password"
            autoCapitalize="none"
            value={form.contrasena}
            onChangeText={change('contrasena')}
            editable={!action.busy}
          />
          <View className="rounded-2xl bg-graphite/70 border border-line p-3.5 gap-2">
            {[
              ['Mínimo 10 caracteres', form.contrasena.length >= 10],
              ['Una mayúscula (A–Z)', /[A-Z]/.test(form.contrasena)],
              ['Una minúscula (a–z)', /[a-z]/.test(form.contrasena)],
              ['Un número (0–9)', /\d/.test(form.contrasena)],
            ].map(([label, ok]) => (
              <View key={label as string} className="flex-row items-center gap-2">
                <Icon
                  name={ok ? 'checkmark-circle' : 'ellipse-outline'}
                  size={15}
                  color={ok ? palette.sageLight : palette.stone}
                />
                <T variant="small" tone={ok ? 'sageLight' : 'stone'}>
                  {label}
                </T>
              </View>
            ))}
          </View>
          <Field
            label="Confirmar nueva contraseña"
            password
            autoComplete="new-password"
            autoCapitalize="none"
            value={form.contrasena_confirmacion}
            onChangeText={change('contrasena_confirmacion')}
            editable={!action.busy}
          />
          <Feedback error={action.error} />
          <Button
            title="Guardar nueva contraseña"
            busy={action.busy}
            onPress={() =>
              action.run(async () => {
                if (!form.contrasena_actual) throw new Error('Ingresa tu contraseña actual.');
                validatePassword(form.contrasena, form.contrasena_confirmacion);
                await request('/acceso/contrasena', {
                  method: 'PUT',
                  body: {
                    contrasena_actual: form.contrasena_actual,
                    contrasena: form.contrasena,
                    contrasena_confirmacion: form.contrasena_confirmacion,
                  },
                });
                setForm({ contrasena_actual: '', contrasena: '', contrasena_confirmacion: '' });
                setOpen(false);
                setSaved(true);
              })
            }
          />
          <Button
            title="Cancelar"
            variant="secondary"
            disabled={action.busy}
            onPress={() => {
              setOpen(false);
              setForm({ contrasena_actual: '', contrasena: '', contrasena_confirmacion: '' });
            }}
          />
        </>
      ) : (
        <Button
          title="Cambiar contraseña"
          variant="secondary"
          onPress={() => {
            setSaved(false);
            setOpen(true);
          }}
        />
      )}
    </Card>
  );
}

export default function EditProfile() {
  const { profile } = useAuth();
  return (
    <Screen back title="Cuidamos de ti." eyebrow="Mis datos">
      <AuthGate>
        {profile && (
          <>
            <Editor key={profile.id} initial={profile} />
            <PasswordCard />
          </>
        )}
      </AuthGate>
    </Screen>
  );
}
