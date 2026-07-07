# Soldado Raso

## Información general

- ID: `soldado_raso`
- Tipo: Unidad
- Subtipo: Humano, Soldado
- Rareza: Común
- Nivel: ★ (1)
- Facción: Pendiente de definir
- Elemento: Pendiente de definir

## Estadísticas

- Fuerza: 2
- Resistencia: 3

## Descripción

Un soldado de infantería básico. Sin habilidades especiales.

## Habilidades

Ninguna.

## Costos

Invocación gratuita (unidad de nivel 1).

## Eventos

Ninguno.

## Efectos

Ninguno.

## Notas de implementación

- Carta de prueba básica para validar invocación, combate, daño, bloqueo y cementerio.
- Sin efectos ni triggers asociados.
- Al llegar a 0 de Resistencia, se destruye y va al cementerio del propietario.
- Al inicio del turno del propietario, su Resistencia se restaura a 3.

## Estado

Aprobada

---

# Ingeniero Mecánico

## Información general

- ID: `ingeniero_mecanico`
- Tipo: Unidad
- Subtipo: Humano, Máquina
- Rareza: Común
- Nivel: ★★ (2)
- Facción: Pendiente de definir
- Elemento: Pendiente de definir

## Estadísticas

- Fuerza: 3
- Resistencia: 4

## Descripción

Al ser invocado, roba 1 carta.

## Habilidades

- **Robo de emergencia**: Cuando esta carta es invocada al campo, su propietario roba 1 carta de su mazo.

## Costos

- **Invocación gratuita**: requiere una unidad Aliada Activa de nivel 2 o superior. Si no se cumple, se puede pagar volviendo Inactiva una unidad aliada Activa de nivel 1.

## Eventos

- `onSummon`: se activa inmediatamente después de que la carta entra al campo de unidades.

## Efectos

1. El propietario roba 1 carta desde la parte superior de su mazo y la añade a su mano.

## Notas de implementación

- Efecto estructurado simple: `{ trigger: "onSummon", effectType: "drawCards", params: { amount: 1 } }`.
- La carta se roba después de que la invocación se haya completado exitosamente.
- Si el mazo está vacío al momento del efecto, simplemente no se roba ninguna carta (sin penalización).

## Estado

Aprobada

---

# Gólem Guardián

## Información general

- ID: `golem_guardian`
- Tipo: Unidad
- Subtipo: Máquina, Gólem
- Rareza: Rara
- Nivel: ★★★ (3)
- Facción: Pendiente de definir
- Elemento: Pendiente de definir

## Estadísticas

- Fuerza: 5
- Resistencia: 8

## Descripción

Mientras permanezca en el campo, las demás unidades Máquina aliadas obtienen +1 de Fuerza.

## Habilidades

- **Campo de fuerza mecánico** (efecto continuo): mientras esta unidad esté en el campo de unidades, todas las demás unidades del subtipo Máquina controladas por el mismo jugador ganan +1 de Fuerza.

## Costos

- **Invocación gratuita**: requiere una unidad Aliada Activa de nivel 3 o superior. Si no se cumple, se puede pagar volviendo Inactiva una unidad aliada Activa de nivel 2.

## Eventos

- `continuous`: el efecto está activo mientras la carta permanezca en la zona de unidades.

## Efectos

1. Aplica un modificador de +1 de Fuerza a todas las unidades aliadas (excluyéndose a sí misma) que tengan el subtipo `Máquina`.
2. El modificador se elimina automáticamente cuando esta carta sale del campo de unidades (por destrucción, retorno a mano, etc.).

## Notas de implementación

- Es el primer ejemplo de un **efecto continuo tipo aura**.
- El motor debe recalcular los modificadores al entrar y al salir del campo.
- El efecto se aplica a todas las unidades existentes al momento de la invocación y también a cualquier unidad Máquina que se invoque después mientras Gólem Guardián siga en juego.
- El modificador **no es acumulable** consigo mismo (dos Gólem Guardianes no dan +2 a menos que se decida explícitamente lo contrario).
- `params: { target: "allied", subtype: "Máquina", excludeSelf: true, strength: 1, resistance: 0, duration: "permanent" }`.

## Estado

Aprobada

---

# Reparación de Emergencia

## Información general

- ID: `reparacion_emergencia`
- Tipo: Apoyo — Instantáneo
- Subtipo: Táctica
- Rareza: Común
- Nivel: No aplica
- Facción: Pendiente de definir
- Elemento: Pendiente de definir

## Descripción

Una unidad aliada recupera toda su Resistencia.

## Habilidades

- **Reparación de emergencia**: al jugar esta carta, selecciona una unidad aliada. Dicha unidad restaura su Resistencia a su valor máximo.

## Costos

- **Coste de activación**: descarta 1 carta de tu mano (cualquier carta).

## Eventos

- `onPlay`: cuando la carta se juega desde la mano durante la fase principal.

## Efectos

1. El jugador debe seleccionar 1 unidad aliada como objetivo.
2. La Resistencia actual de la unidad objetivo se establece igual a su Resistencia máxima (se cura por completo).

## Notas de implementación

- Primer ejemplo de carta con **coste de descarte** y **selección de objetivo**.
- El descarte debe ocurrir antes de que el efecto se resuelva (como parte del pago).
- Si no hay cartas en mano para descartar, la carta no puede jugarse.
- Si no hay unidades aliadas en el campo en el momento de resolver el efecto, el efecto se disipa sin impacto.
- `costs: [{ type: "discardCards", params: { amount: 1 } }]`.
- `effects: [{ trigger: "onPlay", effectType: "healUnit", params: { fullHeal: true } }]`.

## Estado

Aprobada

---

# Torre de Vigilancia

## Información general

- ID: `torre_vigilancia`
- Tipo: Apoyo — Permanente
- Subtipo: Estructura
- Rareza: Común
- Nivel: No aplica
- Facción: Pendiente de definir
- Elemento: Pendiente de definir

## Descripción

Tus unidades obtienen +1 de Resistencia mientras permanezca en juego.

## Habilidades

- **Muralla defensiva** (efecto continuo): mientras esta carta esté en la zona de apoyo, todas las unidades del propietario ganan +1 de Resistencia.

## Costos

Ninguno. Se juega directamente durante la fase principal.

## Eventos

- `continuous`: el efecto está activo mientras la carta permanezca en la zona de apoyo.

## Efectos

1. Aplica un modificador de +1 de Resistencia a todas las unidades del propietario.
2. El modificador se elimina automáticamente cuando esta carta abandona la zona de apoyo (por destrucción, descarte, etc.).

## Notas de implementación

- Es el primer ejemplo de un **Apoyo Permanente** con efecto continuo que afecta a todas las unidades aliadas.
- Similar al Gólem Guardián, pero desde la zona de apoyo y sin restricción de subtipo.
- `params: { target: "allied", strength: 0, resistance: 1, duration: "untilRemoved" }`.
- Puede haber múltiples Torres de Vigilancia en juego; sus efectos se acumulan.

## Estado

Aprobada

---

# Espada de Acero

## Información general

- ID: `espada_acero`
- Tipo: Apoyo — Equipo
- Subtipo: Arma
- Rareza: Común
- Nivel: No aplica
- Facción: Pendiente de definir
- Elemento: Pendiente de definir

## Descripción

La unidad equipada obtiene +2 de Fuerza. Puede cambiarse de objetivo durante la Fase Principal. Se destruye si la unidad equipada es destruida.

## Habilidades

- **Empuñadura reforzada** (efecto continuo): la unidad a la que está equipada esta carta gana +2 de Fuerza.
- **Reasignación**: durante tu Fase Principal, puedes mover esta carta de una unidad a otra distinta.

## Costos

Ninguno. Se juega directamente durante la fase principal seleccionando una unidad aliada como objetivo.

## Eventos

- `onEquip`: cuando se equipa a una unidad.
- `continuous`: el efecto permanece mientras esté equipada.

## Efectos

1. La unidad que recibe el equipo gana +2 de Fuerza mientras la Espada de Acero esté asignada a ella.
2. Si la unidad equipada es destruida, la Espada de Acero también va al cementerio.
3. El propietario puede cambiar la carta a otra unidad aliada durante su Fase Principal (esto cuenta como jugar una carta de apoyo de equipo nuevamente).

## Notas de implementación

- Es el primer ejemplo de una carta de **Apoyo de Equipo**.
- La carta vive en la zona de apoyo pero tiene una referencia a la unidad que equipa (`targetId`).
- Al cambiar de objetivo durante la Fase Principal, se debe remover el modificador de la unidad anterior y aplicarlo a la nueva.
- La destrucción de la unidad equipada debe triggerar la destrucción automática de esta carta.
- `params: { target: "equipped", strength: 2, resistance: 0, duration: "untilRemoved" }`.

## Estado

Aprobada
