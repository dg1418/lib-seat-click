import { toggleSeatReservation } from "./library-api.js";

export async function handleArduinoCommand(command) {
  const parts = command.split(":");
  const [type, seatId, studentId] = parts;

  if (type !== "TOGGLE") {
    return {
      ok: false,
      error: "UNSUPPORTED_COMMAND",
      command,
    };
  }

  if (!seatId || !studentId) {
    return {
      ok: false,
      error: "INVALID_TOGGLE_COMMAND",
      expected: "TOGGLE:<seatId>:<studentId>",
    };
  }

  return toggleSeatReservation({
    seatId,
    studentId,
  });
}
