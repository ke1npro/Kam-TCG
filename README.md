# Kam TCG

Juego de cartas coleccionables (TCG) estratégico sin maná.

## Requisitos

- Node.js 18+ (recomendado 20+)
- npm 9+
- Git (opcional)

## Instalación

```bash
# Clonar (si usas git)
git clone <url>
cd kam-tcg

# Instalar dependencias
npm install

# Compilar todos los paquetes
npm run build
```

## Cómo iniciar

El servidor sirve **todo en un solo puerto**: el frontend (React compilado) + WebSocket.

### Opción 1 — Producción (recomendado para jugar)

```bash
# Compila todo e inicia el servidor en http://localhost:3000
npm run start
```

Luego abres **http://localhost:3000** en el navegador. Tú y tu amigo usan la misma URL.

### Opción 2 — Desarrollo (hot reload)

```bash
# Terminal 1: Servidor WebSocket
npm run dev:server

# Terminal 2: Cliente React (hot reload)
npm run dev:client
```

El cliente estará en **http://localhost:5173**, el servidor en **ws://localhost:3000**.

## Cómo jugar

1. **Abrir el juego**: http://localhost:3000 (tú y tu amigo)
2. **Jugador 1**: Clic en "Crear Sala"
3. **Jugador 2**: Clic en "Unirse a Sala" e ingresa el ID de sala
4. **Voto inicial**: Ambos jugadores votan quién empieza
5. **Mulligan**: Cada jugador puede devolver cartas al mazo (1 carta por mulligan)
6. **Jugar**: Invoca unidades, juega apoyos, ataca, bloquea

## Exponer para jugar con un amigo (sin que instale nada)

Tu amigo solo necesita un navegador. Tú ejecutas:

```bash
# Compila todo e inicia servidor
npm run start
```

Luego usas **playit.gg** o **Cloudflare Tunnel** para exponer el puerto 3000.

### Con playit.gg (recomendado, gratuito)

```powershell
# Instalar playit
winget install playit

# Iniciar tunnel (en otra terminal, con el servidor corriendo)
.\scripts\start-tunnel.ps1
```

1. Se abre una página web. Creas una cuenta gratis.
2. Agregas un **TCP Tunnel** → `127.0.0.1:3000`
3. Playit te da una IP/puerto público: `123.cliente.playit.gg:45678`
4. Tu amigo abre `http://123.cliente.playit.gg:45678` en su navegador — **sin instalar nada**

### Con Cloudflare Tunnel

### Instalar cloudflared

```bash
# Descargar e instalar cloudflared:
# https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/

# Iniciar sesión
cloudflared tunnel login

# Crear un tunnel
cloudflared tunnel create kam-tcg

# Editar cloudflare/config.yml con el ID del tunnel
```

### Iniciar el tunnel

```powershell
.\cloudflare\tunnel.ps1
```

Esto expone:
- `ws://localhost:3000` → WebSocket del juego
- `http://localhost:5173` → Frontend React

Los clientes remotos se conectan al servidor WebSocket a través del dominio de Cloudflare.

## Estructura del proyecto

```
kam-tcg/
├── packages/
│   ├── shared/        # Tipos, enums, interfaces compartidas
│   ├── engine/        # Motor del juego (puro, sin dependencias)
│   ├── card-data/     # Definiciones de cartas
│   ├── server/        # Backend Node.js + WebSocket
│   └── client/        # Frontend React + Vite
├── cloudflare/        # Configuración de Cloudflare Tunnel
├── scripts/           # Scripts de inicio
├── cards.md           # Documento de diseño de cartas
└── manual-del-jugador.md  # Reglamento del juego
```

## Paquetes

| Paquete | Descripción |
|---|---|
| `@kam-tcg/shared` | Tipos, enums, eventos, constantes |
| `@kam-tcg/engine` | Motor de juego autoritativo |
| `@kam-tcg/card-data` | Registro y definiciones de cartas |
| `@kam-tcg/server` | Servidor WebSocket (Node.js) |
| `@kam-tcg/client` | Cliente React (Vite) |
