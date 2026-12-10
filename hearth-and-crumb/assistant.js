'use strict';

// Answers use the same bilingual catalog as the shop and its management panel.
(() => {
  const dialog = one('#assistant');
  const log = one('#assistant-log');
  const field = one('#assistant-input');
  const topics = one('#assistant-topics');
  const aliases = [
    ['chocolate clasico', 'classic chocolate'], ['red velvet'], ['zanahoria', 'carrot cake'],
    ['cheesecake de frutos rojos', 'berry cheesecake', 'mixed berry cheesecake'],
    ['cheesecake de mango', 'mango cheesecake'], ['chocolate y avellanas', 'chocolate and hazelnut'],
    ['dulce de leche'], ['tiramisu'], ['milhojas', 'mille feuille'], ['chocolate y dulce de leche', 'chocolate and dulce de leche'],
    ['croissant'], ['pan artesanal', 'artisan bread', 'sourdough'], ['brioche'], ['panecillo con semillas', 'seeded roll'],
    ['laminado de chocolate', 'chocolate pastry'], ['alfajores'], ['galleta de jengibre', 'gingerbread'],
    ['chocolate y caramelo', 'chocolate caramel'], ['macarons'], ['brownies', 'brownie'], ['galletas red velvet', 'red velvet cookies'],
    ['galletas artesanales', 'artisan cookies'], ['caja de macarons', 'macaron gift box'],
    ['caja de dulces', 'pastry gift box'], ['caja navidena', 'holiday gift box']
  ];
  const family = (item) => item.id.split('-')[0];
  const words = (value) => normalized(value).replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  const catalog = new Map();
  for (const item of menu) {
    const id = family(item);
    const variants = catalog.get(id) ?? [];
    variants.push(item);
    catalog.set(id, variants);
  }

  function answer(raw) {
    const question = words(raw);
    const allergen = /alerg|allerg|gluten|trigo|wheat|leche|milk|dairy|huevo|egg|nuez|nuts|soy|soja|celiac|vegan/.test(question);
    const matches = [...catalog.entries()].flatMap(([id, rows]) =>
      [words(rows[0].name), ...(aliases[id] || [])]
        .filter((name) => ` ${question} `.includes(` ${name} `))
        .map((name) => ({ length: name.length, rows }))
    ).sort((a, b) => b.length - a.length);
    const product = matches[0]?.rows;
    const allergyNote = t('Datos de muestra. Confirma los ingredientes y el riesgo de contaminación cruzada con la pastelería.', 'Sample data. Check ingredients and possible cross-contact with the bakery.');
    if (product) {
      const variant = /\b(porcion|slice)\b/.test(question) ? /porcion|slice/ :
        /\b(petit|mini)\b/.test(question) ? /petit/ : /\b(entera|whole)\b/.test(question) ? /entera|whole/ : null;
      const filtered = variant ? product.filter((item) => variant.test(words(item.label))) : product;
      const rows = filtered.length ? filtered : product;
      const lines = rows.map((item) => allergen
        ? `${item.label}: ${item.allergens}`
        : `${item.label} · ${money.format(item.price)} · ${t('mínimo', 'minimum')} ${item.min} · ${item.lead ? `${item.lead} h` : t('en el día', 'same day')}`);
      return [rows[0].name, ...lines, allergen ? allergyNote : t('Precios y plazos de muestra.', 'Sample prices and lead times.')].join('\n');
    }
    if (allergen) return t('Pregúntame por un producto concreto para ver sus alérgenos de muestra.', 'Ask about a specific product for sample allergen information.') + ' ' + allergyNote;
    if (/horario|hours|open|close|abre|cierra/.test(question)) {
      return `${copy.visit.hoursTitle}\n${copy.footer.hoursWeek}\n${copy.footer.hoursSun}`;
    }
    if (/ubicacion|direccion|location|address|donde|where|whatsapp|contact/.test(question)) {
      return `${copy.visit.addressTitle}: ${copy.visit.address}\n${t('Consulta la sección Visítanos.', 'See the Visit Us section.')}`;
    }
    if (/retiro|pickup|recoger|pedido|comprar|order|delivery|entrega|envio|pago|payment/.test(question)) return t('Elige un producto en el catálogo, añádelo a la bolsa y selecciona una fecha de retiro. El pedido se simula sin cobros ni envíos.', 'Choose an item, add it to your bag and pick a pickup date. The order is simulated, with no payment or delivery.');
    if (/tiempo|prepara|anticip|lead|how long/.test(question)) return t('El tiempo de preparación aparece en la ficha de cada producto. La bolsa calcula la primera fecha disponible.', 'Lead times appear on each product page. The bag calculates the earliest available date.');
    return t('Puedo ayudarte con productos, precios, horarios y retiro. Prueba «Precio del croissant» o «¿Cómo retiro mi pedido?».', 'I can help with products, prices, hours and pickup. Try “Croissant price” or “How do I pick up my order?”');
  }

  function line(text, sender) {
    const entry = document.createElement('p');
    entry.className = `assistant-${sender}`;
    entry.textContent = text;
    log.append(entry);
    while (log.children.length > 16) log.firstElementChild.remove();
    log.scrollTop = log.scrollHeight;
  }

  function ask(raw) {
    const question = raw.trim();
    if (!question) return;
    line(question, 'you');
    line(answer(question), 'reply');
  }

  for (const prompt of t(['Precio del croissant', 'Porción Red Velvet', 'Horario', 'Retiro'], ['Croissant price', 'Red Velvet slice', 'Hours', 'Pickup'])) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'button button-outline';
    button.textContent = prompt;
    button.addEventListener('click', () => ask(prompt));
    topics.append(button);
  }

  for (const trigger of document.querySelectorAll('[data-assistant-open]')) {
    trigger.addEventListener('click', () => {
      dialog.showModal();
      dialog.querySelector('[data-close]').focus();
    });
  }
  one('#assistant-form').addEventListener('submit', (event) => {
    event.preventDefault();
    ask(field.value);
    field.value = '';
    field.focus();
  });
  line(t('¡Hola! Puedo ayudarte con el catálogo, el horario o los pedidos para retirar.', 'Hi! Ask me about the menu, our hours or pickup orders.'), 'reply');
})();
