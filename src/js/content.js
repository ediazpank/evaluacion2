// Contenido de la landing. Separado del DOM para poder probarlo.

export const services = [
  {
    icon: '📰',
    title: 'Noticias al minuto',
    description: 'Cobertura de último minuto de Chile y el mundo, actualizada todo el día.',
  },
  {
    icon: '📬',
    title: 'Boletín de la mañana',
    description: 'Las cinco noticias clave del día en tu correo antes de las 7:00.',
  },
  {
    icon: '🔎',
    title: 'Reportajes de investigación',
    description: 'Periodismo de datos y reportajes en profundidad sobre lo que importa.',
  },
  {
    icon: '🎙️',
    title: 'Podcast y video',
    description: 'Entrevistas y análisis en formato audiovisual, disponibles a pedido.',
  },
];

export const stats = [
  { value: '1 M', label: 'visitas al mes' },
  { value: '90 %', label: 'de lecturas servidas desde la caché del CDN' },
  { value: '99,9 %', label: 'de disponibilidad objetivo' },
  { value: '×10', label: 'peak de visitas soportado' },
];

// Noticias de ejemplo para la demostración (contenido ficticio del diario).
export const news = [
  {
    id: 'peak-visitas',
    category: 'El Faro por dentro',
    title: 'Así resistimos una noticia viral con diez veces más lectores',
    summary: 'La caché del CDN sirvió la mayoría de las lecturas y el sitio siguió en línea durante el peak.',
    body: [
      'Cuando una noticia de último minuto se vuelve viral, las visitas pueden multiplicarse por diez en pocos minutos. Para un diario en línea, ese es el momento en que más importa no caerse.',
      'Nuestra plataforma sirve las páginas desde la red de distribución de contenido (CDN), en el punto más cercano a cada lector. Así, la mayoría de las lecturas nunca llega a nuestros servidores de origen.',
      'Solo las páginas que no están en caché pasan al origen, que puede crecer automáticamente cuando aumenta la demanda.',
    ],
  },
  {
    id: 'boletin',
    category: 'Novedades',
    title: 'Llega el boletín de la mañana',
    summary: 'Las cinco noticias clave del día, en tu correo antes de las 7:00.',
    body: [
      'El Faro Digital estrena su boletín de la mañana: un resumen con las cinco noticias que necesitas para empezar el día.',
      'Para recibirlo, basta con dejar tu correo en la sección de contacto de esta página. Es gratis y puedes darte de baja cuando quieras.',
    ],
  },
  {
    id: 'datos',
    category: 'Investigación',
    title: 'Nace nuestra unidad de periodismo de datos',
    summary: 'Un equipo dedicado a reportajes que se apoyan en datos abiertos y verificables.',
    body: [
      'Creamos una unidad dedicada al periodismo de datos, que trabajará con fuentes abiertas para explicar con números lo que pasa en el país.',
      'Cada reportaje publicará sus fuentes, para que cualquier lector pueda revisar de dónde vienen las cifras.',
    ],
  },
  {
    id: 'podcast',
    category: 'Podcast',
    title: 'Estrenamos nuestro podcast semanal',
    summary: 'Entrevistas y análisis de la semana, disponibles a pedido.',
    body: [
      'Cada semana, el equipo de El Faro Digital conversa sobre los temas que marcaron la agenda, con invitados y análisis.',
      'Los episodios quedan disponibles a pedido, para escucharlos cuando quieras.',
    ],
  },
];
