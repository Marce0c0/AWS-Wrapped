"""
Motor de historias del Wrapped: arma el copy, la predicción y el caption del meme
con piezas que dependen de los datos reales de cada persona.

Cómo funciona:
  - Cada arquetipo tiene piezas en 3 ranuras: apertura, detalle y cierre.
  - Cada pieza puede tener una condición (`when`). Solo se usa si la condición se cumple,
    así ninguna frase contradice los números (por ejemplo, "cero caídas" solo sale si no faltó).
  - La combinación se elige de forma determinística con el hash del correo (mismo input,
    mismo texto) y se evita repetir el copy exacto entre dos personas del mismo arquetipo.

Para adaptar el tono a tu comunidad, edita solo los diccionarios de piezas.
Reglas de tono: docs/01_ARQUETIPOS_MEMES_Y_VARIABLES.md (Sección 1).
"""
from __future__ import annotations

import hashlib
from dataclasses import dataclass, field
from typing import Callable

# Si el copy de apertura + detalle es más corto que esto, se agrega una frase de cierre.
# Mantiene el texto dentro de la Carta de Poder en pantallas de 360 px.
CLOSER_MAX_BASE_LEN = 120
# Largo a partir del cual una combinación solo se usa si no queda otra (la carta del Slide 3
# tiene que caber en 360 px de ancho).
COPY_SOFT_MAX_LEN = 170


@dataclass
class Facts:
    """Datos de una persona, ya calculados, que las piezas pueden usar."""

    attended: int
    total: int
    rsvp: int
    days: int
    city: str
    year: int
    next_year: int
    global_sig: str            # evento insignia de la comunidad
    went_sig: bool             # asistió al evento insignia
    sig_ev: str                # su evento más concurrido ("" si no fue a ninguno)
    first_ev: str = ""
    first_month: str = ""
    last_ev: str = ""
    last_month: str = ""
    peak: str = ""
    streak: int = 0            # racha de eventos seguidos (0 si el calendario está incompleto)
    missed_names: list[str] = field(default_factory=list)  # solo si el calendario está completo

    @property
    def noshow(self) -> int:
        return max(0, self.rsvp - self.attended)

    @property
    def missed(self) -> int:
        return max(0, self.total - self.attended)

    @property
    def pct(self) -> int:
        return round(100 * self.attended / max(1, self.total))


# ----------------------------------------------------------------------------------------------
# Ayudantes de redacción
# ----------------------------------------------------------------------------------------------


def veces(n: int) -> str:
    return "1 vez" if n == 1 else f"{n} veces"


def eventos(n: int) -> str:
    return "1 evento" if n == 1 else f"{n} eventos"


def llegadas(n: int) -> str:
    return "1 llegada real" if n == 1 else f"{n} llegadas reales"


Piece = tuple[Callable[[Facts], bool], Callable[[Facts], str]]
ALWAYS: Callable[[Facts], bool] = lambda f: True


def p(text: Callable[[Facts], str] | str, when: Callable[[Facts], bool] = ALWAYS) -> Piece:
    render = text if callable(text) else (lambda f, t=text: t)
    return (when, render)


# ----------------------------------------------------------------------------------------------
# Piezas por arquetipo
# ----------------------------------------------------------------------------------------------

STORIES: dict[str, dict[str, list[Piece]]] = {
    "root_account": {
        "open": [
            p("Mientras todos aprendían de la nube, tú buscabas una extensión que llegara al proyector."),
            p("Si algo fallaba en el evento, todas las miradas iban directo a ti."),
            p("Tienes permisos de administrador y también la llave del cuarto de las sillas."),
            p("Llegaste primero, te fuiste último y te tocó la última porción de pizza, ya fría."),
        ],
        "detail": [
            p(lambda f: f"Estuviste en los {f.total} eventos del año. Ni con gripe faltaste.",
              lambda f: f.attended >= f.total),
            p(lambda f: f"{f.attended} de {f.total} eventos con la credencial de staff colgada del cuello.",
              lambda f: f.total * 0.7 <= f.attended < f.total),
            p(lambda f: f"{eventos(f.attended)} sacado{'s' if f.attended != 1 else ''} adelante, aunque las charlas las viste desde la puerta.",
              lambda f: 0 < f.attended < f.total * 0.7),
            p(lambda f: f"En el {f.global_sig} llegaste de los primeros y desconectaste el proyector al final.",
              lambda f: f.went_sig),
            p(lambda f: f"Racha de {f.streak} eventos seguidos sin pedir reemplazo.",
              lambda f: f.streak >= 3),
            p("Trabajaste tanto detrás de escena que ni tiempo tuviste de hacer check-in.",
              lambda f: f.attended == 0),
        ],
        "close": [
            p("Héroe sin capa."),
            p("La comunidad sigue en pie gracias a ti (y a la cinta adhesiva)."),
            p("Gracias. En serio."),
        ],
        "forecast": [
            p("Por fin escuchas una charla de principio a fin, sin mirar el celular."),
            p("Llevas un adaptador HDMI y funciona al primer intento. Histórico."),
            p("El grupo duplica asistentes y por fin alguien más se encarga de las credenciales."),
            p("Alguien más se aprende la clave del Wi-Fi y tú descansas un evento entero."),
            p(lambda f: f"El próximo {f.global_sig} sale tan bien que te piden organizar dos.",
              lambda f: f.went_sig),
        ],
        "meme": [
            p(lambda f: f"0 charlas escuchadas en paz. {eventos(f.attended)} sacado{'s' if f.attended != 1 else ''} adelante a puro corazón.",
              lambda f: f.attended >= 1),
            p(lambda f: f"{f.attended} de {f.total} eventos con credencial de staff y cero charlas completas.",
              lambda f: f.attended >= 2),
            p("0 check-ins y 100% logística. Organizaste desde las sombras.",
              lambda f: f.attended == 0),
        ],
    },
    "ec2_reserved": {
        "open": [
            p("Fuiste a casi todo: el guardia del edificio ya piensa que trabajas ahí.",
              lambda f: f.missed >= 1),
            p("Fuiste a todo: el guardia del edificio ya te saluda por tu nombre.",
              lambda f: f.missed == 0),
            p("Si el grupo vendiera acciones, ya serías socio mayoritario."),
            p("Tu silla de primera fila ya tiene la forma de tu espalda."),
            p("Te reservaste el año para la comunidad, como quien paga el gimnasio y sí va."),
        ],
        "detail": [
            p(lambda f: f"{f.total} de {f.total} eventos. Cero faltas, cero excusas.", lambda f: f.missed == 0),
            p(lambda f: f"{f.attended} de {f.total}: solo se te escapó {f.missed_names[0]}. Te lo perdonamos.",
              lambda f: f.missed == 1 and len(f.missed_names) == 1),
            p(lambda f: f"{f.attended} de {f.total}: una sola falta, y seguro fue por una buena razón.",
              lambda f: f.missed == 1),
            p(lambda f: f"{f.attended} de {f.total} eventos; las {f.missed} faltas cuentan como vacaciones.",
              lambda f: f.missed >= 2),
            p(lambda f: f"Hiciste una racha de {f.streak} eventos seguidos. Ni Netflix te detuvo.",
              lambda f: f.streak >= 4),
            p(lambda f: f"{f.pct}% de asistencia: más constante que el Wi-Fi del auditorio."),
            p(lambda f: f"Abriste el año en {f.first_ev} y lo cerraste en {f.last_ev}.",
              lambda f: bool(f.first_ev) and f.first_ev != f.last_ev),
        ],
        "close": [
            p("Ya sabes qué enchufe del auditorio sí funciona."),
            p("El siguiente paso es subir al escenario."),
            p("Tu nombre ya debería estar escrito en una silla."),
        ],
        "forecast": [
            p("Pasas de la primera fila al escenario: tu primera charla relámpago de 10 minutos."),
            p("Sacas una certificación de AWS antes de mitad de año y la presumes en LinkedIn."),
            p("Te vuelven co-organizador por accidente después de ayudar a acomodar sillas una vez."),
            p(lambda f: f"Esta vez vas a los {f.total} eventos, sin faltar a ninguno.", lambda f: f.missed >= 1),
            p("Repites el 100% y te piden que guardes la llave del auditorio.", lambda f: f.missed == 0),
        ],
        "meme": [
            p(lambda f: f"{f.attended} de {f.total} eventos. Ya mereces llave propia del auditorio.",
              lambda f: f.missed >= 1),
            p(lambda f: f"{f.total} de {f.total}. El auditorio ya te debería cobrar alquiler.", lambda f: f.missed == 0),
            p(lambda f: f"Racha de {f.streak} eventos seguidos. Asistencia reservada, cero interrupciones.",
              lambda f: f.streak >= 3),
        ],
    },
    "lambda_cold_start": {
        "open": [
            p("Le diste 'Asistiré' con toda la fe del lunes. El jueves fue otra historia."),
            p("No faltaste por falta de ganas: el tráfico de las 6:30 PM jugó en tu contra."),
            p("Tu dedo confirma en 0.2 segundos. Tus pies tardan un poquito más."),
            p("'Ya voy saliendo', dijiste desde la cama. Te creemos."),
        ],
        "detail": [
            p(lambda f: f"Dijiste que ibas {veces(f.rsvp)} y llegaste cero veces. Todavía.",
              lambda f: f.attended == 0),
            p(lambda f: f"Dijiste que ibas {veces(f.rsvp)} y fuiste {veces(f.attended)}.",
              lambda f: f.attended >= 1),
            p(lambda f: f"La vez que sí llegaste fue a {f.first_ev}, y valió la pena.",
              lambda f: f.attended == 1 and bool(f.first_ev)),
            p(lambda f: f"{f.noshow} 'Asistiré' sin llegada. En AWS a eso le dicen arranque en frío.",
              lambda f: f.noshow >= 4),
        ],
        "close": [
            p("Sin culpa: hasta los servidores de AWS tardan en arrancar a veces."),
            p("Tu silla te sigue esperando, sin rencores."),
            p("Para el próximo año: alarma 30 minutos antes."),
        ],
        "forecast": [
            p("Tu primer 'Asistiré' que termina en foto dentro del auditorio.", lambda f: f.attended == 0),
            p("Le ganas al tráfico de las 6:30 y vas a 3 eventos seguidos."),
            p("Pones alarma, sales a tiempo y llegas ANTES de que empiece la primera charla."),
            p("La mitad de tus 'Asistiré' se vuelven llegadas de verdad.", lambda f: f.attended >= 1),
        ],
        "meme": [
            p(lambda f: f"{veces(f.rsvp)} 'Asistiré'. {llegadas(f.attended).capitalize()}. Leyenda del arranque en frío."),
            p(lambda f: f"{f.noshow} 'ya voy' y {llegadas(f.attended)}. Las ganas estaban; el trufi, no.",
              lambda f: f.noshow >= 3),
        ],
    },
    "s3_glacier": {
        "open": [
            p("Costó sacarte del congelador, pero cuando apareciste valió la espera."),
            p("No vas a cualquier reunión: esperas a que suene la alarma del evento grande.",
              lambda f: f.went_sig),
            p("No vas a cualquier reunión: esperas a que aparezca la charla correcta.",
              lambda f: not f.went_sig),
            p("Apareces una vez al año, como los cometas o el tío que vive afuera."),
        ],
        "detail": [
            p(lambda f: f"{f.days} días en el grupo y una sola aparición: {f.sig_ev}.", lambda f: bool(f.sig_ev)),
            p(lambda f: f"Te descongelaste justo a tiempo para {f.global_sig}.", lambda f: f.went_sig),
            p(lambda f: f"Tu gran aparición del año fue en {f.first_month}.", lambda f: bool(f.first_month)),
        ],
        "close": [
            p("El próximo año te queremos un poquito menos en el congelador."),
            p("Una vez al año no hace daño, pero dos sería genial."),
            p("Tu lugar te espera, guardado en frío."),
        ],
        "forecast": [
            p("Pasas del congelador a la refri: el doble de apariciones."),
            p(lambda f: f"Vuelves al próximo {f.global_sig} y esta vez te quedas también a los talleres.",
              lambda f: f.went_sig),
            p("Dejas de esperar meses entre eventos y llevas a un amigo de la U o del trabajo."),
            p("Reapareces justo el día que sortean el mejor premio. Puro instinto."),
        ],
        "meme": [
            p(lambda f: f"{f.days} días en el grupo. Te descongelaste justo a tiempo para {f.sig_ev}.", lambda f: bool(f.sig_ev)),
            p(lambda f: f"Rescate del congelador: 1 aparición en {f.days} días."),
        ],
    },
    "spot_instance": {
        "open": [
            p("Nadie sabía si venías hasta que te vimos sacándole foto a las diapositivas."),
            p("Cuando tu agenda tiene un huequito, apareces. Y lo aprovechas al máximo."),
            p("Llegas, te sientas atrás, absorbes la charla y te vas antes del sorteo."),
            p("Tu agenda decide con 2 minutos de aviso. Cuando dice que sí, apareces."),
        ],
        "detail": [
            p(lambda f: f"Dos apariciones: {f.first_ev} y {f.last_ev}.",
              lambda f: f.attended == 2 and bool(f.first_ev) and f.first_ev != f.last_ev),
            p(lambda f: f"{f.attended} apariciones, la primera en {f.first_ev}.",
              lambda f: f.attended >= 3 and bool(f.first_ev)),
            p(lambda f: f"Una aparición en {f.first_ev} y luego... humo.",
              lambda f: f.attended == 1 and bool(f.first_ev)),
            p(lambda f: f"Entre {f.first_month} y {f.last_month} te vimos {veces(f.attended)}.",
              lambda f: f.attended >= 2 and bool(f.first_month) and f.first_month != f.last_month),
            p(lambda f: f"{veces(f.attended).capitalize()} en el radar este año, siempre sin aviso previo."),
        ],
        "close": [
            p("Entraste, aprendiste y te fuiste con los stickers."),
            p("Nadie te vio irte. Nadie."),
            p("El networking te sigue esperando."),
        ],
        "forecast": [
            p("Pasas de apariciones relámpago a armar equipo en el próximo hackathon."),
            p("Vas dos meses seguidos y sorprendes a la mesa de registro."),
            p("Ganas la trivia sin haber estudiado nada."),
            p("Esta vez te quedas al networking. Aunque sea 10 minutos."),
        ],
        "meme": [
            p(lambda f: f"Apareciste en {eventos(f.attended)}, agarraste lo bueno y desapareciste."),
            p(lambda f: f"{veces(f.attended).capitalize()} en el radar y cero aviso previo. Modo ninja certificado."),
        ],
    },
    "cloudfront_edge": {
        "open": [
            p("Supiste exactamente qué fechas marcar en el calendario."),
            p("No vas a todos, pero nunca te pierdes el que importa."),
            p("Llegas justo donde está la gente, como si tuvieras radar."),
            p("Tu calendario tiene un solo filtro: que el evento valga la pena."),
        ],
        "detail": [
            p(lambda f: f"Estuviste en {f.global_sig}, el evento más lleno del año."),
            p(lambda f: f"{eventos(f.attended)}, y el más grande del año en la lista."),
            p(lambda f: f"De {f.total} eventos elegiste {f.attended}, y el más grande estaba incluido."),
            p(lambda f: f"De {f.first_ev} a {f.last_ev}, siempre en el lugar correcto.",
              lambda f: f.attended >= 3 and bool(f.first_ev) and f.first_ev != f.last_ev),
        ],
        "close": [
            p("Cero lag, pura presencia."),
            p("Seguro saliste en la foto grupal."),
            p("El próximo año, también los meetups chiquitos."),
        ],
        "forecast": [
            p("Llegas temprano al próximo evento grande y agarras el sticker edición limitada."),
            p("Pasas de los eventos grandes a ir también a los talleres chiquitos."),
            p("Tu foto sale en el resumen oficial de la comunidad en LinkedIn."),
        ],
        "meme": [
            p(lambda f: f"Estuviste en {f.global_sig}. Donde estuvo toda la comunidad, ahí estabas tú."),
            p(lambda f: f"{eventos(f.attended)} y el más lleno del año incluido. Ojo clínico."),
        ],
    },
    "fresh_iam": {
        "open": [
            p("Llegaste hace poco y ya pisaste tu primer evento. Así se empieza."),
            p("Entraste al grupo en la recta final del año y no te quedaste mirando desde afuera."),
            p("Todavía sin permisos de administrador, pero ya con tu primer check-in."),
            p("Recién llegas al grupo y ya sabes dónde está el baño del auditorio. Eso es avance."),
        ],
        "detail": [
            p(lambda f: f"Llevas {f.days} días en el grupo y ya sumaste {eventos(f.attended)}."),
            p(lambda f: f"Tu primer meetup fue {f.first_ev}. Gran elección.", lambda f: bool(f.first_ev)),
            p(lambda f: f"{f.days} días en el grupo y ya {f.attended} eventos. Eso es crecer rápido.",
              lambda f: f.attended >= 2),
        ],
        "close": [
            p("Ahora toca subir de nivel."),
            p("El próximo año va a ser tuyo."),
            p("Pregunta sin miedo: aquí todos empezamos igual."),
        ],
        "forecast": [
            p("Pasas de solo mirar a construir algo en el próximo hackathon."),
            p("Armas tu primer proyecto en la nube y sobrevive más de un fin de semana."),
            p("En el próximo Wrapped ya estás en el Top 15% de la comunidad."),
        ],
        "meme": [
            p(lambda f: f"Llevas {f.days} días en la nube de {f.city} y ya sumaste tu primer check-in.",
              lambda f: f.attended == 1),
            p(lambda f: f"{f.days} días en el grupo, {eventos(f.attended)}. Subiendo de nivel.",
              lambda f: f.attended >= 2),
            p(lambda f: f"Recién llegas: {f.days} días en el grupo y el primer logro desbloqueado."),
        ],
    },
    "auto_scaling": {
        "open": [
            p("Ni ausencia total ni modo intenso: aparecías cada vez que el tema era bueno."),
            p("Sabes medir tu energía: cuando el calendario se pone bueno, apareces."),
            p("Equilibrio entre la U o el trabajo y la comunidad. Muy bien calibrado."),
        ],
        "detail": [
            p(lambda f: f"{f.attended} de {f.total} eventos, sin quemarte."),
            p(lambda f: f"{eventos(f.attended)} en el año: ni uno de más, ni uno de menos."),
            p(lambda f: f"Llegaste a una racha de {f.streak} eventos seguidos.", lambda f: f.streak >= 3),
            p(lambda f: f"El más lleno al que fuiste: {f.sig_ev}.", lambda f: bool(f.sig_ev)),
            p(lambda f: f"Abriste el año en {f.first_ev} y lo cerraste en {f.last_ev}.",
              lambda f: bool(f.first_ev) and f.first_ev != f.last_ev),
        ],
        "close": [
            p("Constancia sin drama."),
            p("Balance perfecto, sin apagarte."),
            p("Un par más el próximo año y llegas a la primera fila."),
        ],
        "forecast": [
            p(lambda f: f"Rompes tu propio récord de {eventos(f.attended)} y subes un nivel."),
            p("Terminas el curso que siempre dejas al 34%."),
            p("Convences a tus compañeros de la U o del trabajo de ir al próximo meetup."),
        ],
        "meme": [
            p(lambda f: f"{f.pct}% de asistencia. Balance perfecto sin quemarte."),
            p(lambda f: f"{f.attended} de {f.total}. Apareciste justo cuando el tema lo valía."),
        ],
    },
    "cloudwatch_lurker": {
        "open": [
            p("Estuviste pendiente de todo el año desde el grupo de WhatsApp."),
            p("Leíste todos los anuncios. Ninguno logró sacarte del sillón. Todavía."),
            p("Modo espectador: viste todo, sin que nadie te viera a ti."),
        ],
        "detail": [
            p("Una vez dijiste 'Asistiré'. Eso ya es más que cero.", lambda f: f.rsvp == 1),
            p(lambda f: f"Dijiste 'Asistiré' {veces(f.rsvp)}. Las ganas están.", lambda f: f.rsvp >= 2),
            p("0 visitas al auditorio, 100% enterado de todo.", lambda f: f.rsvp == 0),
            p(lambda f: f"{f.days} días en el grupo sin pisar el auditorio."),
        ],
        "close": [
            p("Te guardamos silla para el próximo."),
            p("El primer meetup es el más difícil. Después es costumbre."),
            p("Tranqui: aquí nadie muerde. Solo la pizza."),
        ],
        "forecast": [
            p("Sales del modo espectador y haces tu primer check-in antes de abril."),
            p("Te sientas en la fila del medio y sales con 3 contactos nuevos."),
            p("En el próximo Wrapped ya no eres espectador."),
        ],
        "meme": [
            p("Viendo el meetup desde las sombras. El próximo año, en primera fila."),
            p(lambda f: f"{f.days} días observando el grupo. Siguiente paso: tu primer check-in."),
        ],
    },
}




# ----------------------------------------------------------------------------------------------
# Selección determinística sin repetir
# ----------------------------------------------------------------------------------------------


def _usable(pieces: list[Piece], f: Facts) -> list[str]:
    return [render(f) for when, render in pieces if when(f)]


def _seed(key: str, slot: str) -> int:
    return int(hashlib.sha256(f"{key}:{slot}".encode("utf-8")).hexdigest()[:12], 16)


class StoryWriter:
    """Escribe historias evitando que dos personas del mismo arquetipo reciban el mismo texto."""

    def __init__(self) -> None:
        self._used_copy: dict[str, set[str]] = {}
        self._used_forecast: dict[str, set[str]] = {}

    def write(self, archetype_id: str, f: Facts, key: str) -> dict[str, str]:
        parts = STORIES[archetype_id]
        opens = _usable(parts["open"], f)
        details = _usable(parts["detail"], f)
        closes = _usable(parts["close"], f)
        if not opens or not details:
            raise ValueError(f"Sin piezas aplicables para {archetype_id}; revisa las condiciones.")

        used = self._used_copy.setdefault(archetype_id, set())
        o0, d0, c0 = (_seed(key, s) for s in ("open", "detail", "close"))

        # Recorre las combinaciones en un orden propio de cada persona y se queda con la que
        # reutiliza menos frases ya entregadas a otros del mismo arquetipo.
        best: tuple[int, int, str, list[str]] | None = None
        rank = 0
        for oi in range(len(opens)):
            for di in range(len(details)):
                for ci in range(max(1, len(closes))):
                    o = opens[(o0 + oi) % len(opens)]
                    d = details[(d0 + di) % len(details)]
                    chosen = [o, d]
                    if closes and len(f"{o} {d}") < CLOSER_MAX_BASE_LEN:
                        chosen.append(closes[(c0 + ci) % len(closes)])
                    text = " ".join(chosen)
                    penalty = (
                        sum(piece in used for piece in chosen)
                        + (100 if text in used else 0)
                        + (3 if len(text) > COPY_SOFT_MAX_LEN else 0)
                    )
                    if best is None or (penalty, rank) < (best[0], best[1]):
                        best = (penalty, rank, text, chosen)
                    rank += 1
        assert best is not None
        copy = best[2]
        used.add(copy)
        used.update(best[3])

        forecasts = _usable(parts["forecast"], f)
        used_fc = self._used_forecast.setdefault(archetype_id, set())
        f0 = _seed(key, "forecast")
        forecast = next(
            (forecasts[(f0 + i) % len(forecasts)] for i in range(len(forecasts))
             if forecasts[(f0 + i) % len(forecasts)] not in used_fc),
            forecasts[f0 % len(forecasts)],
        )
        used_fc.add(forecast)

        memes = _usable(parts["meme"], f)
        caption = memes[_seed(key, "meme") % len(memes)]

        return {"copy": copy, "forecast": forecast, "memeCaption": caption}
