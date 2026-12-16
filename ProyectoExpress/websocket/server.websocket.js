// ======================================================
// SERVIDOR WEBSOCKET AUTENTICADO CON JWT
// ======================================================

const { WebSocketServer } = require("ws");
const jwt = require("jsonwebtoken");
const websocketService = require("../services/websocket.service");


function createWebSocketServer(server) {

    const wss = new WebSocketServer({
        noServer: true
    });


    server.on("upgrade", (request, socket, head) => {

        try {

            const url = new URL(
                request.url,
                `http://${request.headers.host}`
            );

            const token = url.searchParams.get("token");

            if (!token) {
                socket.write("HTTP/1.1 401 Unauthorized\r\n\r\n");
                socket.destroy();
                return;
            }

            const decoded = jwt.verify(
                token,
                process.env.JWT_SECRET,
                { algorithms: ["HS256"] }
            );

            request.userId = Number(decoded.sub);

            wss.handleUpgrade(request, socket, head, (ws) => {
                wss.emit("connection", ws, request);
            });

        } catch (error) {

            socket.write("HTTP/1.1 401 Unauthorized\r\n\r\n");
            socket.destroy();

        }

    });


    wss.on("connection", (ws, request) => {

        const userId = request.userId;

        websocketService.registerConnection(ws, userId, null);

        console.log(`Cliente conectado al WebSocket - Usuario: ${userId}`);

        ws.on("close", () => {

            websocketService.removeConnection(ws);

            console.log(`Cliente desconectado del WebSocket - Usuario: ${userId}`);

        });

    });


    return wss;

}


module.exports = {
    createWebSocketServer
};
