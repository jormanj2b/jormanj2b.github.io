const products = [
  {
    slug: 'cacao-y-sal',
    theme: 'cacao',
    lead: 'Cacao oscuro',
    name: 'y sal marina',
    short: 'Masa de cacao, trozos de chocolate oscuro y un toque de sal marina.',
    description: 'El chocolate se funde en el centro al hornear. Una pizca de sal marina realza el cacao en cada bocado.',
    time: 11,
    texture: 'Centro fundente',
    packAlt: 'Bolsa lila de masa Reborde junto a galletas de cacao con escamas de sal'
  },
  {
    slug: 'toffee-y-avellana',
    theme: 'toffee',
    lead: 'Toffee',
    name: 'y avellana',
    short: 'Caramelo tostado, avellanas crujientes y una masa dorada de mantequilla.',
    description: 'El toffee se derrite al calor y deja vetas de caramelo. Las avellanas aportan un toque tostado y una textura crujiente.',
    time: 12,
    texture: 'Borde crujiente',
    packAlt: 'Bolsa naranja de masa Reborde junto a galletas de toffee y avellana'
  }
];

const recipes = [
  {
    asset: 'rellenas', slug: 'galletas-rellenas', lead: 'Cacao oscuro', name: 'Galletas rellenas', time: 12,
    alt: 'Galletas de cacao partidas con chocolate fundido en el centro',
    intro: 'Un cuadrado de chocolate convierte cada galleta de cacao en un pequeño volcán.',
    ingredients: ['300 g de masa de cacao y sal', '6 cuadrados de chocolate oscuro', 'Sal en escamas'],
    method: ['Divide la masa en seis porciones. Aplana cada una, pon un cuadrado de chocolate en el centro y ciérrala.', 'Coloca las porciones en una bandeja con papel de hornear y deja espacio entre ellas. Hornea 12 minutos a 175 °C.', 'Deja reposar cinco minutos y termina con unas escamas de sal.']
  },
  {
    asset: 'sarten', slug: 'galleta-en-sarten', lead: 'Con helado', name: 'Galleta en sartén', time: 18,
    alt: 'Galleta de toffee en una sartén de hierro con helado de vainilla',
    intro: 'Una galleta grande para llevar a la mesa y compartir a cucharadas.',
    ingredients: ['300 g de masa de toffee y avellana', 'Helado de vainilla', 'Mantequilla para la sartén'],
    method: ['Engrasa una sartén apta para horno de unos 16 cm. Distribuye la masa en una capa uniforme.', 'Hornea 18 minutos a 175 °C, hasta que el borde esté dorado y el centro haya cuajado.', 'Deja reposar cinco minutos y añade el helado justo antes de servir.']
  },
  {
    asset: 'barritas', slug: 'barritas-de-toffee', lead: 'Caramelo tostado', name: 'Barritas de toffee', time: 20,
    alt: 'Barritas de galleta apiladas con vetas de caramelo y trocitos de avellana',
    intro: 'Barritas doradas, fáciles de cortar y llevar.',
    ingredients: ['300 g de masa de toffee y avellana', '40 g de chocolate oscuro picado', '25 g de avellanas tostadas'],
    method: ['Forra un molde pequeño con papel de hornear. Presiona la masa en el fondo y esparce el chocolate y las avellanas.', 'Hornea 20 minutos a 175 °C hasta que los bordes estén dorados.', 'Deja enfriar por completo antes de desmoldar y cortar en barras.']
  },
  {
    asset: 'sandwich', slug: 'sandwich-helado', lead: 'Vainilla y chocolate', name: 'Sándwich helado', time: 11,
    alt: 'Sándwich de helado de vainilla entre dos galletas con chocolate',
    intro: 'Galletas de cacao y una capa gruesa de helado con trocitos de chocolate.',
    ingredients: ['300 g de masa de cacao y sal', 'Helado de vainilla', 'Chocolate oscuro picado'],
    method: ['Forma ocho discos de masa de tamaño similar. Hornéalos 11 minutos a 175 °C y deja enfriar.', 'Pon una bola pequeña de helado entre dos galletas y presiona suavemente.', 'Pasa los bordes por el chocolate picado y congela 15 minutos para que el relleno se asiente.']
  },
  {
    asset: 'crumble', slug: 'crumble-de-frambuesa', lead: 'Fruta y avellana', name: 'Crumble de frambuesa', time: 22,
    alt: 'Crumble dorado en un ramequín con frambuesas asomando bajo la masa',
    intro: 'Frambuesas ácidas bajo una cubierta de toffee y avellana.',
    ingredients: ['150 g de masa de toffee y avellana', '200 g de frambuesas', '1 cucharadita de maicena'],
    method: ['Mezcla las frambuesas con la maicena y repártelas en dos moldes pequeños aptos para horno.', 'Desmenuza la masa fría sobre la fruta para dejar una cubierta irregular.', 'Hornea 22 minutos a 175 °C, hasta que la fruta burbujee y la cubierta esté dorada.']
  },
  {
    asset: 'bocados', slug: 'bocados-de-chocolate', lead: 'Con sal marina', name: 'Bocados de chocolate', time: 10,
    alt: 'Pequeños bocados de galleta bañados en chocolate y sal en escamas',
    intro: 'Mini galletas con una capa fina de chocolate y un toque de sal.',
    ingredients: ['300 g de masa de toffee y avellana', '80 g de chocolate oscuro', 'Sal en escamas'],
    method: ['Divide la masa en doce bolitas. Colócalas en una bandeja y hornea 10 minutos a 175 °C.', 'Deja enfriar y sumerge la mitad de cada bocado en chocolate fundido.', 'Añade sal y déjalos sobre papel de hornear hasta que el chocolate se endurezca.']
  }
];

const stockists = [
  { image: 'semilla', name: 'Mercado Semilla', kind: 'Despensa y mercado local', slug: 'semilla' },
  { image: 'mesa', name: 'Mesa de Barrio', kind: 'Comercio de barrio', slug: 'mesa' },
  { image: 'alacena', name: 'Alacena 21', kind: 'Tienda de especialidad', slug: 'alacena' }
];
