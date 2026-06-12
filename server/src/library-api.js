const BASE_URL = "https://seat.induk.ac.kr/Clicker";
const REFERER = "https://seat.induk.ac.kr/clicker/UserSeat/";
const X_REQUESTED_WITH = "XMLHttpRequest";
const DEFAULT_USER_PASS = "1";
const DEFAULT_DEVICE_NAME = "desktop";
const DEFAULT_KIOSK = "false";
const DEFAULT_TOGGLE_ACTION = "toggle";

const reservedSeats = new Map();

const seatIdMap = {
  164: "20240206144904761",
  24: "20240130114129770",
};

export async function toggleSeatReservation({ seatId, studentId }) {
  const action = process.env.LIBRARY_TOGGLE_ACTION || DEFAULT_TOGGLE_ACTION;

  if (action === "release") {
    return releaseReadingSeat({ seatId, studentId });
  }

  if (action === "reserve") {
    return reserveReadingSeat({ seatId, studentId });
  }

  if (reservedSeats.get(seatId) === studentId) {
    const result = await releaseReadingSeat({ seatId, studentId });

    if (result.ok) {
      reservedSeats.delete(seatId);
    }

    return result;
  }

  const result = await reserveReadingSeat({ seatId, studentId });

  if (result.ok) {
    reservedSeats.set(seatId, studentId);
  }

  return result;
}

export async function reserveReadingSeat({ seatId, studentId }) {
  const apiSeatId = resolveApiSeatId(seatId);
  const sessionId = process.env.LIBRARY_SESSION_ID;

  if (!sessionId) {
    return {
      ok: false,
      action: "RESERVE",
      error: "LIBRARY_SESSION_ID_REQUIRED",
      message:
        "Set LIBRARY_SESSION_ID before calling the real reservation API.",
    };
  }

  const url = buildUrl("/ReadingRoomAction", {
    ActionCode: "0",
    SeatId: apiSeatId,
    UserId: studentId,
    UserPass: DEFAULT_USER_PASS,
    DeviceName: DEFAULT_DEVICE_NAME,
    Kiosk: DEFAULT_KIOSK,
    Guid: sessionId,
  });

  return requestLibraryApi({
    action: "RESERVE",
    displaySeatId: seatId,
    apiSeatId,
    studentId,
    url,
    sessionId,
  });
}

export async function releaseReadingSeat({ seatId, studentId }) {
  const apiSeatId = resolveApiSeatId(seatId);
  const sessionId = process.env.LIBRARY_SESSION_ID;

  if (!sessionId) {
    return {
      ok: false,
      action: "RELEASE",
      error: "LIBRARY_SESSION_ID_REQUIRED",
      message: "Set LIBRARY_SESSION_ID before calling the real release API.",
    };
  }

  const url = buildUrl("/ReleaseReadingSeat", {
    SeatId: apiSeatId,
    UserId: studentId,
    UserPass: DEFAULT_USER_PASS,
    DeviceName: DEFAULT_DEVICE_NAME,
    Kiosk: DEFAULT_KIOSK,
  });

  return requestLibraryApi({
    action: "RELEASE",
    displaySeatId: seatId,
    apiSeatId,
    studentId,
    url,
    sessionId,
  });
}

function resolveApiSeatId(displaySeatId) {
  return seatIdMap[displaySeatId] || displaySeatId;
}

function buildUrl(path, query) {
  const url = new URL(`${BASE_URL}${path}`);

  for (const [key, value] of Object.entries(query)) {
    url.searchParams.set(key, value);
  }

  return url;
}

async function requestLibraryApi({
  action,
  displaySeatId,
  apiSeatId,
  studentId,
  url,
  sessionId,
}) {
  try {
    const response = await fetch(url, {
      method: "GET",
      headers: {
        Accept: "*/*",
        Cookie: `ASP.NET_SessionId=${sessionId}; NetFunnel_ID=`,
        Referer: REFERER,
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36",
        "X-Requested-With": X_REQUESTED_WITH,
      },
    });

    const body = await response.text();

    return {
      ok: response.ok,
      action,
      displaySeatId,
      apiSeatId,
      studentId,
      status: response.status,
      body,
    };
  } catch (error) {
    return {
      ok: false,
      action,
      displaySeatId,
      apiSeatId,
      studentId,
      error: "LIBRARY_API_REQUEST_FAILED",
      message: error.message,
    };
  }
}
