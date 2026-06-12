import { SerialPort } from "serialport";
import { ReadlineParser } from "@serialport/parser-readline";
import { handleArduinoCommand } from "./command-handler.js";

let latestArduinoMessage = null;

export function startSerialListener() {
  const path = process.env.SERIAL_PORT_PATH;
  const baudRate = Number(process.env.SERIAL_BAUD_RATE || 9600);

  if (!path) {
    console.log("Serial listener skipped. Set SERIAL_PORT_PATH to enable Arduino serial communication.");
    return null;
  }

  const serialPort = new SerialPort({
    path,
    baudRate
  });

  const parser = serialPort.pipe(new ReadlineParser({ delimiter: "\n" }));

  serialPort.on("open", () => {
    console.log(`Serial port opened: ${path} (${baudRate})`);
  });

  serialPort.on("error", (error) => {
    console.error("Serial port error:", error.message);
  });

  parser.on("data", async (data) => {
    const command = data.trim();

    if (!command) {
      return;
    }

    latestArduinoMessage = command;
    console.log("Arduino:", command);

    if (!command.startsWith("TOGGLE:")) {
      return;
    }

    const result = await handleArduinoCommand(command);
    console.log("Command result:", result);

    sendRelayCommand(serialPort, result);
  });

  return serialPort;
}

export function getLatestArduinoMessage() {
  return latestArduinoMessage;
}

function sendRelayCommand(serialPort, result) {
  if (!result.ok) {
    return;
  }

  const relayCommand = getRelayCommandForAction(result.action);

  if (!relayCommand) {
    return;
  }

  serialPort.write(`${relayCommand}\n`, (error) => {
    if (error) {
      console.error("Relay command write failed:", error.message);
      return;
    }

    console.log("Arduino command:", relayCommand);
  });
}

function getRelayCommandForAction(action) {
  if (action === "RESERVE") {
    return "RELAY:ON";
  }

  if (action === "RELEASE") {
    return "RELAY:OFF";
  }

  return null;
}
