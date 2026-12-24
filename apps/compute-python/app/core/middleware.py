import json

from app.core.config import settings


class PayloadSizeLimitMiddleware:
    def __init__(self, app):
        self.app = app
        self.max_payload_size = settings.MAX_PAYLOAD_SIZE

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        headers = dict(scope.get("headers", []))
        content_length = headers.get(b"content-length")

        if content_length:
            try:
                if int(content_length) > self.max_payload_size:
                    await self._send_error(send)
                    return
            except ValueError:
                pass

        messages = []
        total_size = 0

        while True:
            message = await receive()
            messages.append(message)

            if message["type"] == "http.request":
                total_size += len(message.get("body", b""))

                if total_size > self.max_payload_size:
                    await self._send_error(send)
                    return

                if not message.get("more_body", False):
                    break

            elif message["type"] == "http.disconnect":
                break

        message_index = 0

        async def replay_receive():
            nonlocal message_index

            if message_index < len(messages):
                message = messages[message_index]
                message_index += 1
                return message

            return {
                "type": "http.request",
                "body": b"",
                "more_body": False,
            }

        await self.app(scope, replay_receive, send)

    async def _send_error(self, send):
        body = json.dumps(
            {
                "success": False,
                "error": {
                    "code": "PAYLOAD_TOO_LARGE",
                    "message": (
                        "Request payload exceeds the maximum allowed size."
                    ),
                },
            }
        ).encode("utf-8")

        await send({
            "type": "http.response.start",
            "status": 413,
            "headers": [
                (b"content-type", b"application/json"),
                (b"content-length", str(len(body)).encode("ascii")),
            ],
        })

        await send({
            "type": "http.response.body",
            "body": body,
        })