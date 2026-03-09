# canopy/server-sent-events

Server-Sent Events (SSE) client for Canopy with typed messages, named event support, and automatic reconnection.

## Overview

Server-Sent Events provide a simple, efficient mechanism for servers to push data to clients over HTTP. Unlike WebSocket, SSE is unidirectional (server to client only), works over standard HTTP, and the browser handles reconnection and resume (via Last-Event-ID) automatically.

## Installation

```
canopy install canopy/server-sent-events
```

## Quick Start

```canopy
import Sse
import Sse.Status as Status exposing (Status(..))

type Msg
    = SseMessage Sse.Message
    | SseStatus Status

subscriptions : Model -> Sub Msg
subscriptions _ =
    Sse.listen
        { url = "/api/events"
        , withCredentials = False
        , onMessage = SseMessage
        , onStatus = SseStatus
        }
```

## Named Events

SSE supports typed events via the `event:` field. Use `listenNamed` to handle multiple event types:

```canopy
subscriptions : Model -> Sub Msg
subscriptions _ =
    Sse.listenNamed
        { url = "/api/dashboard/stream"
        , withCredentials = False
        , events =
            [ Sse.on "notification" NotificationReceived
            , Sse.on "metric" MetricUpdated
            , Sse.onJson "alert" alertDecoder
                { onOk = AlertParsed
                , onErr = ParseError
                }
            ]
        , onMessage = GenericMessage
        , onStatus = SseStatus
        }
```

## JSON Decoding

Decode the `data` field of an SSE message as JSON:

```canopy
handleMessage : Sse.Message -> Msg
handleMessage message =
    case Sse.decodeData myDecoder message of
        Ok value ->
            ValueReceived value

        Err reason ->
            ParseError reason
```

## Modules

- **Sse** - Main API: `listen`, `listenNamed`, `close`, `decodeData`, `on`, `onJson`
- **Sse.Status** - Connection status type with `isOpen`, `isClosed`, `isConnecting` helpers

## SSE vs WebSocket

| Feature | SSE | WebSocket |
|---|---|---|
| Direction | Server to Client | Bidirectional |
| Reconnection | Automatic (browser) | Manual |
| Resume | Built-in (Last-Event-ID) | Manual |
| Proxy support | Excellent | Poor |

Use SSE when data flows one way. Use WebSocket when you need bidirectional communication.
