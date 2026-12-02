import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { request } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useAppTheme } from '@/lib/theme';
import type { DocumentType } from '@/lib/types';
import { useAction } from '@/lib/use-action';
import { useResource } from '@/lib/use-resource';
import { destination, validateEmail, validatePassword } from '@/lib/validation';
import { Button, Card, Feedback, Field, Icon, Screen, T } from '@/ui/components';

export default function Register() {
  const { palette } = useAppTheme();
  const { next } = useLocalSearchParams<{ next?: string }>();
  const auth = useAuth();
  const action = useAction();
  const docTypes = useResource<DocumentType[]>('/tipos-documento');
  const [selectedDocTypeId, setSelectedDocTypeId] = useState<number | null>(null);
  const [form, setForm] = useState({
    nombre: '',
    apellido_paterno: '',
    apellido_materno: '',
    numero_documento: '',
    telefono: '',
    correo: '',
    contrasena: '',
    contrasena_confirmacion: '',
  });
  const [created, setCreated] = useState(false);
  const change = (key: keyof typeof form) => (value: string) =>
    setForm((old) => ({ ...old, [key]: value }));

  const activeDocTypes = (docTypes.data ?? []).filter((d) => d.activo);
  const currentDocType =
    activeDocTypes.find((d) => d.id === selectedDocTypeId) ??
    activeDocTypes.find((d) => d.codigo === 'DNI') ??
    activeDocTypes[0] ??
    null;
  const isDni = !currentDocType || currentDocType.codigo === 'DNI';

  if (auth.profile) return <Redirect href={destination(next)} />;

  async function submit() {
    await action.run(async () => {
      if (!form.nombre.trim()) throw new Error('Ingresa tu nombre.');
      if (!form.apellido_paterno.trim()) throw new Error('Ingresa tu apellido paterno.');
      if (!currentDocType) throw new Error('No se pudieron cargar los tipos de documento.');
      const docNumber = form.numero_documento.trim().toUpperCase();
      if (isDni) {
        if (!/^\d{8}$/.test(docNumber)) throw new Error('El DNI debe contener 8 dígitos.');
      } else if (!/^[A-Z0-9-]{6,20}$/.test(docNumber)) {
        throw new Error('Ingresa un número de documento válido (6 a 20 caracteres).');
      }
      validateEmail(form.correo);
      validatePassword(form.contrasena, form.contrasena_confirmacion);
      await request('/acceso/registro', {
        method: 'POST',
        anonymous: true,
        body: {
          nombre: form.nombre.trim(),
          apellido_paterno: form.apellido_paterno.trim(),
          apellido_materno: form.apellido_materno.trim() || null,
          id_tipo_documento: currentDocType.id,
          numero_documento: docNumber,
          telefono: form.telefono.trim() || null,
          correo: form.correo.trim().toLowerCase(),
          contrasena: form.contrasena,
          contrasena_confirmacion: form.contrasena_confirmacion,
        },
      });
      setCreated(true);
      try {
        await auth.signIn(form.correo, form.contrasena);
        setForm((old) => ({ ...old, contrasena: '', contrasena_confirmacion: '' }));
        router.replace(destination(next));
      } catch {
        setForm((old) => ({ ...old, contrasena: '', contrasena_confirmacion: '' }));
      }
    });
  }

  return (
    <Screen back title="Tu espacio de belleza." eyebrow="Bienvenida a MiliBrows">
      <T tone="stone">Crea tu cuenta y lleva tus citas, pagos y puntos contigo.</T>
      {created ? (
        <Card>
          <Feedback notice="Tu cuenta ya está creada. Inicia sesión para continuar." />
          <Button
            title="Ir a iniciar sesión"
            onPress={() =>
              router.replace({ pathname: '/acceso', params: { correo: form.correo, next } })
            }
          />
        </Card>
      ) : (
        <Card>
          <Field
            label="Nombre"
            autoComplete="given-name"
            value={form.nombre}
            onChangeText={change('nombre')}
            maxLength={100}
            editable={!action.busy}
            placeholder="Ej. María"
          />
          <Field
            label="Apellido paterno"
            autoComplete="family-name"
            value={form.apellido_paterno}
            onChangeText={change('apellido_paterno')}
            maxLength={100}
            editable={!action.busy}
            placeholder="Ej. Torres"
          />
          <Field
            label="Apellido materno (opcional)"
            value={form.apellido_materno}
            onChangeText={change('apellido_materno')}
            maxLength={100}
            editable={!action.busy}
            placeholder="Ej. Quispe"
          />
          {activeDocTypes.length > 0 && (
            <View className="gap-2">
              <T variant="label" tone="sand" style={{ fontSize: 13 }}>
                Tipo de documento
              </T>
              <View className="flex-row flex-wrap gap-2">
                {activeDocTypes.map((doc) => {
                  const selected = currentDocType?.id === doc.id;
                  return (
                    <Pressable
                      key={doc.id}
                      accessibilityRole="button"
                      disabled={action.busy}
                      onPress={() => setSelectedDocTypeId(doc.id)}
                      className={`rounded-full px-3.5 py-2 border ${
                        selected ? 'bg-primaryBg border-primaryBg' : 'bg-graphite border-line'
                      }`}
                      style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
                    >
                      <T
                        variant="label"
                        tone={selected ? 'black' : 'stone'}
                        style={{ fontSize: 12 }}
                      >
                        {doc.codigo}
                      </T>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          )}
          <Field
            label={currentDocType ? currentDocType.nombre : 'Documento de identidad'}
            keyboardType={isDni ? 'number-pad' : 'default'}
            autoCapitalize={isDni ? 'none' : 'characters'}
            value={form.numero_documento}
            onChangeText={change('numero_documento')}
            maxLength={isDni ? 8 : 20}
            editable={!action.busy}
            hint="Si ya nos visitaste, vincularemos tu historial con este documento."
          />
          <Field
            label="Teléfono (opcional)"
            keyboardType="phone-pad"
            value={form.telefono}
            onChangeText={change('telefono')}
            maxLength={30}
            editable={!action.busy}
          />
          <Field
            label="Correo electrónico"
            keyboardType="email-address"
            autoComplete="email"
            autoCapitalize="none"
            value={form.correo}
            onChangeText={change('correo')}
            maxLength={255}
            editable={!action.busy}
          />
          <Field
            label="Contraseña"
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
            label="Confirmar contraseña"
            password
            autoComplete="new-password"
            autoCapitalize="none"
            value={form.contrasena_confirmacion}
            onChangeText={change('contrasena_confirmacion')}
            editable={!action.busy}
          />
          {form.contrasena_confirmacion.length > 0 && (
            <T
              variant="small"
              tone={
                form.contrasena === form.contrasena_confirmacion ? 'sageLight' : 'danger'
              }
            >
              {form.contrasena === form.contrasena_confirmacion
                ? 'Las contraseñas coinciden.'
                : 'Las contraseñas todavía no coinciden.'}
            </T>
          )}
          <Feedback error={action.error} />
          <Button title="Crear mi cuenta" busy={action.busy} onPress={submit} />
        </Card>
      )}
      <Button
        title="Ya tengo una cuenta"
        variant="secondary"
        disabled={action.busy}
        onPress={() => router.replace({ pathname: '/acceso', params: { next } })}
      />
    </Screen>
  );
}
