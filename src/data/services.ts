export interface ServiceItem {
  id: string;
  title: string;
  summary: string;
  details: string;
  outcomes: string[];
}

export const services: ServiceItem[] = [
  {
    id: 'transformacion-digital',
    title: 'Transformacion Digital e Innovacion',
    summary: 'Diagnostico, roadmap y priorizacion para convertir estrategia en ejecucion medible.',
    details:
      'Trabajo con foco en valor de negocio: detecto brechas, ordeno iniciativas y defino un plan por etapas para minimizar riesgo y acelerar resultados.',
    outcomes: [
      'Roadmap priorizado por impacto y esfuerzo',
      'Backlog de iniciativas ejecutables',
      'Modelo de seguimiento por hitos',
    ],
  },
  {
    id: 'plataforma-datos',
    title: 'Plataforma de Datos (Lake, Warehouse, Marts)',
    summary: 'Arquitectura de datos moderna para analitica confiable y escalable.',
    details:
      'Diseno e implemento modelos de ingestion, transformacion y consumo con criterios de gobierno, calidad y trazabilidad.',
    outcomes: [
      'Pipeline de datos automatizado',
      'Modelo semantico de negocio',
      'Base robusta para BI y analitica avanzada',
    ],
  },
  {
    id: 'integracion-datos',
    title: 'Integracion de Sistemas y Datos',
    summary: 'Integracion API + ETL/ELT + automatizacion para eliminar silos operacionales.',
    details:
      'Conecto sistemas internos y externos con flujos auditables, orientados a continuidad operativa y menor friccion entre areas.',
    outcomes: [
      'Menos reprocesos manuales',
      'Datos sincronizados en menor tiempo',
      'Mayor consistencia entre plataformas',
    ],
  },
  {
    id: 'analitica-bi',
    title: 'Analitica y BI con Power BI',
    summary: 'Modelos y tableros orientados a decisiones ejecutivas y operativas.',
    details:
      'Defino KPIs, modelo de datos y visualizaciones para convertir informacion dispersa en decisiones concretas.',
    outcomes: [
      'Dashboards por nivel de decision',
      'KPIs estandarizados',
      'Mejor visibilidad de desviaciones y oportunidades',
    ],
  },
  {
    id: 'm365-power-platform',
    title: 'Microsoft 365 y Power Platform',
    summary: 'Soluciones low-code para digitalizar procesos y aumentar productividad.',
    details:
      'Construyo apps y flujos con Power Apps, Power Automate y SharePoint para resolver cuellos de botella con rapidez.',
    outcomes: [
      'Procesos digitalizados',
      'Automatizacion de tareas repetitivas',
      'Integracion natural con ecosistema Microsoft',
    ],
  },
  {
    id: 'gis-territorial',
    title: 'GIS e Inteligencia Territorial',
    summary: 'Analisis geoespacial para decisiones donde el territorio es clave.',
    details:
      'Integro capas territoriales y datos operacionales para priorizar cobertura, focalizar recursos y medir impacto territorial.',
    outcomes: [
      'Mapas analiticos con contexto de negocio',
      'Priorizacion territorial basada en evidencia',
      'Mejor visualizacion de brechas geograficas',
    ],
  },
  {
    id: 'infra-operacion',
    title: 'Infraestructura y Operacion',
    summary: 'Docker, self-hosting y despliegues con foco en continuidad y estabilidad.',
    details:
      'Estandarizo ambientes y despliegues para reducir friccion operativa y aumentar resiliencia de soluciones.',
    outcomes: [
      'Ambientes reproducibles',
      'Despliegues controlados',
      'Operacion mas predecible',
    ],
  },
  {
    id: 'desarrollo-web',
    title: 'Desarrollo Web y Portales',
    summary: 'Sitios y portales en Cloudflare Pages/Workers con performance y SEO tecnico.',
    details:
      'Diseno e implemento sitios optimizados para velocidad, mantenibilidad y conversion orientada a negocio.',
    outcomes: [
      'Carga rapida y buen rendimiento',
      'Arquitectura simple de operar',
      'Fundamentos SEO listos para escalar',
    ],
  },
];
