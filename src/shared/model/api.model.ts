/** DTOs del contrato de `portfolio-blog-api` (fuente única para CMS y Blog Dev). */

export type ApiEstadoPublicacion = 'BORRADOR' | 'PUBLICADO';

export interface ApiBloque {
  type: string;
  tono?: string | null;
  titulo?: string | null;
  texto?: string | null;
  lenguaje?: string | null;
  codigo?: string | null;
  src?: string | null;
  alt?: string | null;
  pie?: string | null;
}

export interface ApiPost {
  slug: string;
  titulo: string;
  resumen: string;
  categoria: string;
  fecha: string;
  lectura_minutos: number;
  tags: string[];
  bloques: ApiBloque[];
  estado: ApiEstadoPublicacion;
}

export interface ApiPostPayload {
  titulo: string;
  slug: string;
  categoria: string;
  resumen: string;
  lectura_minutos: number;
  estado: ApiEstadoPublicacion;
  bloques: ApiBloque[];
  fecha?: string;
  tags?: string[];
}

export interface ApiDashboardResumen {
  visitas_totales: number;
  visitantes_unicos: number;
  retencion_promedio: number;
  articulos_activos: number;
}

export interface ApiMetricaCategoria {
  categoria: string;
  articulos: number;
  visitas: number;
  visitantes_unicos: number;
  retencion_promedio: number;
}

export interface ApiMetricaSitio {
  sitio: string;
  articulos: number;
  visitas: number;
  visitantes_unicos: number;
  retencion_promedio: number;
}

export interface ApiArticuloRanking {
  slug: string;
  titulo: string;
  categoria: string;
  estado: ApiEstadoPublicacion;
  visitas: number;
  visitantes_unicos: number;
  retencion_promedio: number;
}

export interface ApiDashboardMetrics {
  resumen: ApiDashboardResumen;
  por_categoria: ApiMetricaCategoria[];
  por_sitio: ApiMetricaSitio[];
  top_articulos: ApiArticuloRanking[];
}
