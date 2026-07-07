// Palabras clave del juego
// Cada keyword define un comportamiento mecánico reutilizable.
// Cuando una carta incluye una keyword, el motor debe aplicar el efecto correspondiente.
//
// Formato:
//   nombre: descripción del comportamiento mecánico

export const KEYWORDS: Record<string, string> = {
  // Vacío por ahora — se añadirán según se diseñen
}

// Lista completa de keywords válidas (para validación de cartas)
export const VALID_KEYWORDS: string[] = Object.keys(KEYWORDS)
