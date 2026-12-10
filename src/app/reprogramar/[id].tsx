import { useLocalSearchParams } from 'expo-router';
import { RescheduleForm } from '@/features/reschedule';
import { useAuth } from '@/lib/auth';
import { canClientChange, canManage, hoursLabel } from '@/lib/dates';
import { useStudioRules } from '@/lib/studio-rules';
import type { Appointment } from '@/lib/types';
import { useResource } from '@/lib/use-resource';
import { AuthGate, Empty, Feedback, Screen } from '@/ui/components';
export default function Reschedule() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { profile } = useAuth();
  const { minHoursToChange } = useStudioRules();
  const a = useResource<Appointment>(profile && /^\d+$/.test(id || '') ? `/citas/${id}` : null);
  return (
    <Screen back title="Hagamos espacio para ti." eyebrow="Reprograma tu cita">
      <AuthGate>
        <Feedback loading={a.loading} error={a.error} onRetry={a.reload} />
        {a.data &&
          (canClientChange(a.data, minHoursToChange) ? (
            <RescheduleForm key={a.data.id} appointment={a.data} />
          ) : canManage(a.data) ? (
            <Empty
              title="Esta cita ya no puede cambiarse"
              message={`Solo puedes reprogramar hasta ${hoursLabel(minHoursToChange)} antes de tu cita. Para cualquier cambio, comunícate con el estudio.`}
            />
          ) : (
            <Empty
              title="Esta cita ya no puede cambiarse"
              message="Solo puedes reprogramar citas confirmadas que todavía no han comenzado."
            />
          ))}
      </AuthGate>
    </Screen>
  );
}
