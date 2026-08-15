/**
 * Casos ficticios con su etiqueta esperada.
 *
 * Este archivo se escribió **antes** que `classify.ts`, y ese orden es la única
 * razón por la que el criterio de precisión significa algo. Las etiquetas son el
 * juicio de un operador humano sobre qué es cada caso y qué tan urgente es, no
 * una transcripción de lo que las reglas hacen.
 *
 * El set incluye casos difíciles a propósito: mensajes que mezclan idiomas,
 * quejas pasivo-agresivas sin una sola palabra urgente, y trampas donde la
 * palabra más visible apunta a la categoría equivocada (un aire acondicionado
 * que hace "ruido" es mantenimiento, no un vecino ruidoso). Si el clasificador
 * acertara el 100%, la conclusión correcta sería que los casos quedaron fáciles.
 */

import type { GuestCase } from "./types";

/**
 * Minutos que consume atender un caso. El tablero los usa para que el orden en
 * que el agente trabaja la bandeja tenga consecuencias sobre el SLA: dejar un
 * P1 para el final cuesta, y el número lo muestra.
 */
export const HANDLING_MINUTES = 4;

export const SEED_CASES: GuestCase[] = [
  {
    id: "c-01",
    building: "Provenza 7",
    unit: "802",
    guest: "Mariana Ruiz",
    channel: "whatsapp",
    message: {
      es: "Buenas, desde anoche no sale agua caliente en la ducha. El resto del apartamento está bien.",
      en: "Hi, there's been no hot water in the shower since last night. Everything else in the apartment is fine.",
    },
    waitingMinutes: 35,
    hoursToCheckIn: null,
    bookingValue: 420,
    priorIncidents: 0,
    expected: {
      category: "mantenimiento",
      urgency: "alta",
      rationale: {
        es: "Falla de equipo con el huésped adentro. No es crítica porque hay servicio de agua; es alta porque afecta el uso diario.",
        en: "Equipment failure with the guest inside. Not critical because there is running water; high because it affects daily use.",
      },
    },
  },
  {
    id: "c-02",
    building: "Poblado 45",
    unit: "1203",
    guest: "Andrés Gómez",
    channel: "llamada",
    message: {
      es: "El código de la puerta no funciona. Estoy afuera del edificio con las maletas y son las 11 de la noche.",
      en: "The door code isn't working. I'm outside the building with my luggage and it's 11pm.",
    },
    waitingMinutes: 12,
    hoursToCheckIn: 0,
    bookingValue: 610,
    priorIncidents: 1,
    expected: {
      category: "acceso",
      urgency: "critica",
      rationale: {
        es: "Huésped en la calle de noche sin poder entrar. No hay nada más urgente en esta operación.",
        en: "Guest locked out on the street at night. Nothing in this operation is more urgent.",
      },
    },
  },
  {
    id: "c-03",
    building: "Laureles 12",
    unit: "401",
    guest: "Sofía Betancur",
    channel: "airbnb",
    message: {
      es: "Acabamos de llegar y el apartamento no estaba limpio. Hay pelos en el baño y el piso de la cocina está pegajoso.",
      en: "We just arrived and the apartment wasn't clean. There's hair in the bathroom and the kitchen floor is sticky.",
    },
    waitingMinutes: 20,
    hoursToCheckIn: null,
    bookingValue: 380,
    priorIncidents: 0,
    expected: {
      category: "limpieza",
      urgency: "alta",
      rationale: {
        es: "Falla de estándar en el primer contacto con la unidad. Define toda la estancia y la reseña.",
        en: "Standard failure at the first contact with the unit. It shapes the whole stay and the review.",
      },
    },
  },
  {
    id: "c-04",
    building: "Chicó 88",
    unit: "302",
    guest: "Daniel Ortiz",
    channel: "whatsapp",
    message: {
      es: "Los vecinos del 304 llevan con música a todo volumen desde las 2 de la mañana. No podemos dormir.",
      en: "The neighbors in 304 have had music blasting since 2am. We can't sleep.",
    },
    waitingMinutes: 18,
    hoursToCheckIn: null,
    bookingValue: 290,
    priorIncidents: 2,
    expected: {
      category: "ruido",
      urgency: "alta",
      rationale: {
        es: "Convivencia con un tercero, de madrugada. Se resuelve con el edificio, no con un técnico.",
        en: "A neighbor dispute in the middle of the night. It is resolved with the building, not a technician.",
      },
    },
  },
  {
    id: "c-05",
    building: "Envigado 21",
    unit: "705",
    guest: "Laura Pérez",
    channel: "email",
    message: {
      es: "Me cobraron dos veces la misma reserva en la tarjeta. Necesito que reversen uno de los cobros.",
      en: "I was charged twice for the same booking on my card. I need one of the charges reversed.",
    },
    waitingMinutes: 90,
    hoursToCheckIn: 48,
    bookingValue: 540,
    priorIncidents: 0,
    expected: {
      category: "facturacion",
      urgency: "alta",
      rationale: {
        es: "Dinero del huésped retenido por un error nuestro. Alta, no crítica, porque no bloquea la estancia.",
        en: "Guest money held because of our error. High, not critical, since it doesn't block the stay.",
      },
    },
  },
  {
    id: "c-06",
    building: "Provenza 7",
    unit: "506",
    guest: "Tomás Herrera",
    channel: "whatsapp",
    message: {
      es: "El wifi va muy lento, se me cae en las videollamadas. Vine a trabajar desde acá.",
      en: "The wifi is very slow and drops during video calls. I came here to work.",
    },
    waitingMinutes: 45,
    hoursToCheckIn: null,
    bookingValue: 900,
    priorIncidents: 1,
    expected: {
      category: "conectividad",
      urgency: "media",
      rationale: {
        es: "Afecta el motivo del viaje, pero el huésped puede seguir en la unidad mientras se resuelve.",
        en: "It affects the purpose of the trip, but the guest can stay in the unit while it's fixed.",
      },
    },
  },
  {
    id: "c-07",
    building: "Laureles 12",
    unit: "203",
    guest: "Camila Restrepo",
    channel: "airbnb",
    message: {
      es: "¿Sería posible hacer late checkout hasta las 3 de la tarde el domingo?",
      en: "Would it be possible to do a late checkout until 3pm on Sunday?",
    },
    waitingMinutes: 120,
    hoursToCheckIn: null,
    bookingValue: 260,
    priorIncidents: 0,
    expected: {
      category: "solicitud",
      urgency: "baja",
      rationale: {
        es: "Petición planificada, sin nada roto. Merece respuesta, no prisa.",
        en: "A planned request with nothing broken. It deserves an answer, not a rush.",
      },
    },
  },
  {
    id: "c-08",
    building: "Poblado 45",
    unit: "904",
    guest: "Ricardo Salas",
    channel: "whatsapp",
    message: {
      es: "Llevo dos días sin aire acondicionado y nadie me responde. Voy a dejar una reseña de una estrella.",
      en: "I've had no air conditioning for two days and nobody replies. I'm going to leave a one-star review.",
    },
    waitingMinutes: 150,
    hoursToCheckIn: null,
    bookingValue: 720,
    priorIncidents: 2,
    expected: {
      category: "mantenimiento",
      urgency: "critica",
      rationale: {
        es: "Caso difícil a propósito: la reseña es la consecuencia, no el problema. Clasificarlo como reputación llevaría a responder la amenaza y dejar el aire dañado.",
        en: "Deliberately hard: the review is the consequence, not the problem. Filing it under reputation would answer the threat and leave the AC broken.",
      },
    },
  },
  {
    id: "c-09",
    building: "Chicó 88",
    unit: "601",
    guest: "Valentina Cruz",
    channel: "llamada",
    message: {
      es: "Se fue la luz en todo el apartamento, no hay energía en ningún tomacorriente.",
      en: "The power is out in the whole apartment, there's no electricity in any outlet.",
    },
    waitingMinutes: 8,
    hoursToCheckIn: null,
    bookingValue: 350,
    priorIncidents: 0,
    expected: {
      category: "mantenimiento",
      urgency: "critica",
      rationale: {
        es: "Sin servicio básico, la unidad es inhabitable. Crítica por definición.",
        en: "Without a basic utility the unit is uninhabitable. Critical by definition.",
      },
    },
  },
  {
    id: "c-10",
    building: "Envigado 21",
    unit: "310",
    guest: "Peter Novak",
    channel: "whatsapp",
    message: {
      es: "Hola, the shower is leaking y hay agua en el piso del baño, please send someone.",
      en: "Hola, the shower is leaking and there's water on the bathroom floor, please send someone.",
    },
    waitingMinutes: 25,
    hoursToCheckIn: null,
    bookingValue: 470,
    priorIncidents: 0,
    expected: {
      category: "mantenimiento",
      urgency: "alta",
      rationale: {
        es: "Caso difícil: mezcla español e inglés en la misma frase. Fuga activa con riesgo de daño, pero la unidad sigue siendo habitable.",
        en: "Deliberately hard: it mixes Spanish and English in one sentence. Active leak with risk of damage, but the unit is still usable.",
      },
    },
  },
  {
    id: "c-11",
    building: "Laureles 12",
    unit: "808",
    guest: "Juliana Mesa",
    channel: "whatsapp",
    message: {
      es: "Todo muy lindo el apartamento. Solo que llevo tres días pidiendo toallas limpias, pero bueno, ya me acostumbré.",
      en: "The apartment is lovely. It's just that I've been asking for clean towels for three days, but hey, I've gotten used to it.",
    },
    waitingMinutes: 240,
    hoursToCheckIn: null,
    bookingValue: 310,
    priorIncidents: 1,
    expected: {
      category: "limpieza",
      urgency: "media",
      rationale: {
        es: "Caso difícil: ni una palabra urgente y el tono es amable. Tres días de una petición sin resolver es exactamente el caso que termina en reseña tibia sin que nadie lo vea venir.",
        en: "Deliberately hard: not a single urgent word and the tone is friendly. Three days of an unresolved request is exactly the case that ends in a lukewarm review nobody saw coming.",
      },
    },
  },
  {
    id: "c-12",
    building: "Provenza 7",
    unit: "1001",
    guest: "Felipe Arango",
    channel: "whatsapp",
    message: {
      es: "El aire acondicionado hace un ruido horrible toda la noche, es imposible dormir con eso prendido.",
      en: "The air conditioning makes a horrible noise all night, it's impossible to sleep with it on.",
    },
    waitingMinutes: 60,
    hoursToCheckIn: null,
    bookingValue: 430,
    priorIncidents: 0,
    expected: {
      category: "mantenimiento",
      urgency: "alta",
      rationale: {
        es: "Caso difícil: la palabra más visible es 'ruido', pero el ruido lo hace un equipo nuestro. Mandarlo a convivencia sería hablar con un vecino que no existe.",
        en: "Deliberately hard: the most visible word is 'noise', but our own equipment is making it. Routing it to neighbor mediation would mean calling a neighbor who doesn't exist.",
      },
    },
  },
  {
    id: "c-13",
    building: "Chicó 88",
    unit: "205",
    guest: "Empresa Nodo SAS",
    channel: "email",
    message: {
      es: "Necesitamos la factura de la estadía con el NIT de la empresa para poder legalizar el gasto.",
      en: "We need the invoice for the stay with our company tax ID so we can file the expense.",
    },
    waitingMinutes: 300,
    hoursToCheckIn: null,
    bookingValue: 1200,
    priorIncidents: 0,
    expected: {
      category: "facturacion",
      urgency: "baja",
      rationale: {
        es: "Trámite administrativo sin impacto en la estancia. Importa que se haga, no que se haga ya.",
        en: "Administrative paperwork with no impact on the stay. It matters that it gets done, not that it gets done now.",
      },
    },
  },
  {
    id: "c-14",
    building: "Poblado 45",
    unit: "507",
    guest: "Natalia Cano",
    channel: "airbnb",
    message: {
      es: "Llego en una hora y todavía no me han enviado las instrucciones de ingreso ni el código.",
      en: "I arrive in an hour and I still haven't received the check-in instructions or the code.",
    },
    waitingMinutes: 22,
    hoursToCheckIn: 1,
    bookingValue: 500,
    priorIncidents: 0,
    expected: {
      category: "acceso",
      urgency: "critica",
      rationale: {
        es: "Llegada inminente sin acceso. Si no se resuelve ahora, en una hora es un huésped en la calle.",
        en: "Imminent arrival with no access. If it isn't solved now, in an hour it's a guest on the street.",
      },
    },
  },
  {
    id: "c-15",
    building: "Envigado 21",
    unit: "102",
    guest: "Gabriel Mora",
    channel: "llamada",
    message: {
      es: "Hay olor a gas en la cocina, bastante fuerte. Salimos del apartamento por si acaso.",
      en: "There's a strong smell of gas in the kitchen. We left the apartment just in case.",
    },
    waitingMinutes: 5,
    hoursToCheckIn: null,
    bookingValue: 390,
    priorIncidents: 0,
    expected: {
      category: "mantenimiento",
      urgency: "critica",
      rationale: {
        es: "Riesgo de seguridad física. Es el caso donde el sistema jamás debe dejar la decisión sola en manos de una plantilla.",
        en: "A physical safety risk. This is the case where the system must never leave the decision to a template alone.",
      },
    },
  },
  {
    id: "c-16",
    building: "Laureles 12",
    unit: "604",
    guest: "Isabela Ruiz",
    channel: "airbnb",
    message: {
      es: "La piscina del edificio está cerrada por mantenimiento y el anuncio no lo decía. Quiero que me devuelvan parte de lo que pagué.",
      en: "The building pool is closed for maintenance and the listing didn't say so. I want part of my money back.",
    },
    waitingMinutes: 75,
    hoursToCheckIn: null,
    bookingValue: 560,
    priorIncidents: 0,
    expected: {
      category: "facturacion",
      urgency: "alta",
      rationale: {
        es: "Caso difícil: habla de mantenimiento y de una amenidad, pero lo que se decide es dinero. La categoría la marca la acción que toca tomar, no el sustantivo más largo.",
        en: "Deliberately hard: it mentions maintenance and an amenity, but what gets decided is money. The category follows the action to take, not the longest noun.",
      },
    },
  },
  {
    id: "c-17",
    building: "Provenza 7",
    unit: "204",
    guest: "Martín Vélez",
    channel: "whatsapp",
    message: {
      es: "El televisor no conecta a Netflix, dice que no hay red disponible.",
      en: "The TV won't connect to Netflix, it says there's no network available.",
    },
    waitingMinutes: 110,
    hoursToCheckIn: null,
    bookingValue: 240,
    priorIncidents: 0,
    expected: {
      category: "conectividad",
      urgency: "baja",
      rationale: {
        es: "Amenidad secundaria. Molesta, pero no toca ni el descanso ni el trabajo del huésped.",
        en: "A secondary amenity. Annoying, but it touches neither the guest's rest nor their work.",
      },
    },
  },
  {
    id: "c-18",
    building: "Chicó 88",
    unit: "409",
    guest: "Ana Lucía Pardo",
    channel: "llamada",
    message: {
      es: "Alguien intentó abrir la puerta de mi apartamento a las 3 de la mañana. Estoy sola y asustada.",
      en: "Someone tried to open my apartment door at 3am. I'm alone and scared.",
    },
    waitingMinutes: 4,
    hoursToCheckIn: null,
    bookingValue: 480,
    priorIncidents: 0,
    expected: {
      category: "acceso",
      urgency: "critica",
      rationale: {
        es: "Seguridad de una persona. Va a acceso porque lo que se revisa es la cerradura y el control del edificio.",
        en: "A person's safety. It goes to access because what gets checked is the lock and the building's control.",
      },
    },
  },
  {
    id: "c-19",
    building: "Poblado 45",
    unit: "301",
    guest: "Sarah Whitman",
    channel: "airbnb",
    message: {
      es: "¿Puedo hacer early check-in a las 10 de la mañana? Mi vuelo aterriza a las 8.",
      en: "Can I do an early check-in at 10am? My flight lands at 8.",
    },
    waitingMinutes: 200,
    hoursToCheckIn: 20,
    bookingValue: 640,
    priorIncidents: 0,
    expected: {
      category: "solicitud",
      urgency: "baja",
      rationale: {
        es: "Petición con margen de tiempo. Depende de la limpieza, así que se contesta con una condición, no con un sí.",
        en: "A request with time to spare. It depends on housekeeping, so it gets a conditional answer, not a yes.",
      },
    },
  },
  {
    id: "c-20",
    building: "Envigado 21",
    unit: "902",
    guest: "James Carter",
    channel: "whatsapp",
    message: {
      es: "El apartamento huele a cigarrillo y las sábanas tienen manchas. No pensamos dormir así.",
      en: "The apartment smells like smoke and the sheets are stained. We're not sleeping like this.",
    },
    waitingMinutes: 15,
    hoursToCheckIn: null,
    bookingValue: 520,
    priorIncidents: 1,
    expected: {
      category: "limpieza",
      urgency: "alta",
      rationale: {
        es: "Ropa de cama inutilizable en la noche de llegada. Sin cambio esta noche, no hay estancia.",
        en: "Unusable bedding on arrival night. Without a change tonight, there is no stay.",
      },
    },
  },
  {
    id: "c-21",
    building: "Laureles 12",
    unit: "401",
    guest: "Óscar Jaramillo",
    channel: "whatsapp",
    message: {
      es: "Otra vez se dañó la ducha en este apartamento. Es la tercera vez este mes que reporto lo mismo.",
      en: "The shower broke again in this apartment. It's the third time this month I report the same thing.",
    },
    waitingMinutes: 40,
    hoursToCheckIn: null,
    bookingValue: 360,
    priorIncidents: 3,
    expected: {
      category: "mantenimiento",
      urgency: "critica",
      rationale: {
        es: "La falla repetida es lo que la vuelve crítica: no es una ducha dañada, es una unidad que se está vendiendo rota.",
        en: "Repetition is what makes it critical: this isn't a broken shower, it's a unit being sold broken.",
      },
    },
  },
  {
    id: "c-22",
    building: "Provenza 7",
    unit: "705",
    guest: "Elena Duarte",
    channel: "whatsapp",
    message: {
      es: "Hola, buenas tardes. Tengo un problema con el apartamento, ¿me pueden llamar?",
      en: "Hi, good afternoon. I have a problem with the apartment, can you call me?",
    },
    waitingMinutes: 30,
    hoursToCheckIn: null,
    bookingValue: 400,
    priorIncidents: 0,
    expected: {
      category: "solicitud",
      urgency: "media",
      rationale: {
        es: "Caso difícil: no hay información. Lo correcto no es adivinar la categoría sino devolver la llamada, y el sistema debe declarar confianza baja en vez de fingir certeza.",
        en: "Deliberately hard: there is no information. The right move isn't guessing the category but calling back, and the system should declare low confidence instead of faking certainty.",
      },
    },
  },
  {
    id: "c-23",
    building: "Poblado 45",
    unit: "1203",
    guest: "Héctor Lozano",
    channel: "airbnb",
    message: {
      es: "Ya publiqué mi reseña de dos estrellas contando lo que pasó con el check-in. Si quieren responder públicamente, están a tiempo.",
      en: "I already published my two-star review about what happened at check-in. If you want to respond publicly, you still have time.",
    },
    waitingMinutes: 55,
    hoursToCheckIn: null,
    bookingValue: 610,
    priorIncidents: 1,
    expected: {
      category: "resena",
      urgency: "alta",
      rationale: {
        es: "El contraste con c-08: aquí la reseña ya existe y es pública, así que el problema sí es reputación. Lo que se decide es un texto que van a leer los próximos huéspedes.",
        en: "The contrast with c-08: here the review already exists and is public, so reputation really is the problem. What gets decided is a text future guests will read.",
      },
    },
  },
  {
    id: "c-24",
    building: "Laureles 12",
    unit: "401",
    guest: "Diana Escobar",
    channel: "whatsapp",
    message: {
      es: "Acabamos de llegar y el apartamento no está aseado: hay platos sucios en la cocina del huésped anterior.",
      en: "We just arrived and the apartment isn't cleaned: there are dirty dishes in the kitchen from the previous guest.",
    },
    waitingMinutes: 28,
    hoursToCheckIn: null,
    bookingValue: 340,
    priorIncidents: 1,
    expected: {
      category: "limpieza",
      urgency: "alta",
      rationale: {
        es: "Misma unidad y misma falla que c-03. Por separado son dos casos razonables; juntos son una unidad que se está entregando sucia, y eso es lo que la métrica de recurrencia tiene que hacer visible.",
        en: "Same unit and same failure as c-03. Separately they're two reasonable cases; together they're a unit being handed over dirty, and that's what the recurrence metric has to surface.",
      },
    },
  },
];
