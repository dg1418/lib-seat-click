import "dotenv/config";
import express from "express";
import { getLatestArduinoMessage, startSerialListener } from "./serial.js";

const app = express();
const port = process.env.PORT || 3000;
const host = process.env.HOST || "127.0.0.1";

app.get("/health", (req, res) => {
  res.json({
    ok: true,
    service: "lib-seat-click-server",
    latestArduinoMessage: getLatestArduinoMessage()
  });
});

app.listen(port, host, () => {
  console.log(`lib-seat-click server listening on http://${host}:${port}`);
});

startSerialListener();
