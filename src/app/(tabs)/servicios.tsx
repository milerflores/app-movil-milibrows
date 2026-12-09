import { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import type { Envelope } from '@/lib/api';
import type { Service, ServiceCategory } from '@/lib/types';
import { useResource } from '@/lib/use-resource';
import { ServiceCard } from '@/ui/cards';
import { Chip, Empty, Feedback, Field, Screen, SectionTitle, T } from '@/ui/components';

type CatalogResponse = Envelope<Service[]> & { categorias?: ServiceCategory[] };

const OTHERS = 'otros';

export default function Catalog() {
  const catalog = useResource<CatalogResponse>('/servicios', false, true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');

  const { groups, filters, shown } = useMemo(() => {
    const services = catalog.data?.datos || [];
    const categories = catalog.data?.categorias || [];
    const known = new Set(categories.map((c) => c.id));
    const groupOf = (s: Service) =>
      s.id_categoria && known.has(s.id_categoria) ? String(s.id_categoria) : OTHERS;
    const query = search.toLocaleLowerCase().trim();
    const shown = services.filter(
      (s) =>
        (!query || `${s.nombre} ${s.descripcion || ''}`.toLocaleLowerCase().includes(query)) &&
        (!category || groupOf(s) === category),
    );
    const sections = [
      ...categories.map((c) => ({ key: String(c.id), title: c.nombre })),
      { key: OTHERS, title: categories.length ? 'Otros servicios' : 'Servicios' },
    ];
    return {
      shown,
      // Solo se ofrecen como filtro las categorías que tienen servicios activos.
      filters: sections.filter((g) => services.some((s) => groupOf(s) === g.key)),
      groups: sections
        .map((g) => ({ ...g, items: shown.filter((s) => groupOf(s) === g.key) }))
        .filter((g) => g.items.length),
    };
  }, [catalog.data, search, category]);

  return (
    <Screen onRefresh={catalog.reload} refreshing={catalog.loading && !!catalog.data}>
      <View className="pt-1">
        <T variant="hero" tone="ivory">
          Catálogo
        </T>
      </View>

      <Field
        leadingIcon="search-outline"
        placeholder="Buscar cejas, pestañas, laminado…"
        value={search}
        onChangeText={setSearch}
      />

      {filters.length > 1 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8, paddingRight: 4 }}
        >
          <Chip title="Todos" selected={!category} onPress={() => setCategory('')} />
          {filters.map((g) => (
            <Chip
              key={g.key}
              title={g.title}
              selected={category === g.key}
              onPress={() => setCategory(category === g.key ? '' : g.key)}
            />
          ))}
        </ScrollView>
      )}

      <Feedback
        loading={catalog.loading && !catalog.data}
        error={catalog.error}
        onRetry={catalog.reload}
      />
      {groups.map((g) => (
        <View key={g.key} className="gap-3.5">
          {groups.length > 1 && <SectionTitle title={g.title} />}
          {g.items.map((s) => (
            <ServiceCard key={s.id} service={s} />
          ))}
        </View>
      ))}
      {!catalog.loading && !catalog.error && !shown.length && (
        <Empty
          icon="flower-outline"
          title="Sin resultados por ahora"
          message={
            search || category
              ? 'Prueba con otra búsqueda o categoría.'
              : 'Pronto encontrarás nuestros servicios aquí.'
          }
        />
      )}
    </Screen>
  );
}
