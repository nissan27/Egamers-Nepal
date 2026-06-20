const G2BULK_BASE_URL =
  process.env.G2BULK_BASE_URL || "https://api.g2bulk.com/v1";

function getHeaders(idempotencyKey) {
  const headers = {
    "Content-Type": "application/json",
    "X-API-Key": process.env.G2BULK_API_KEY,
  };

  if (idempotencyKey) {
    headers["X-Idempotency-Key"] = idempotencyKey;
  }

  return headers;
}

async function fetchG2Bulk(path, options = {}) {
  if (!process.env.G2BULK_API_KEY) {
    throw new Error("G2BULK_API_KEY is missing in .env");
  }

  const url = `${G2BULK_BASE_URL}${path}`;

  console.log("G2Bulk request URL:", url);
  console.log("G2Bulk request options:", {
    method: options.method,
    headers: {
      ...options.headers,
      "X-API-Key": options.headers?.["X-API-Key"] ? "HIDDEN" : undefined,
    },
    body: options.body,
  });

  const res = await fetch(url, options);
  const rawText = await res.text();

  let data = {};
  try {
    data = rawText ? JSON.parse(rawText) : {};
  } catch {
    data = { rawText };
  }

  console.log("G2Bulk status:", res.status);
  console.log("G2Bulk raw response:", rawText);
  console.log("G2Bulk parsed response:", data);

  if (!res.ok) {
    throw new Error(
      data.message ||
        data.error ||
        data.detail ||
        rawText ||
        `G2Bulk API request failed with status ${res.status}`
    );
  }

  return data;
}

async function getGameCatalogue(gameCode) {
  return fetchG2Bulk(`/games/${gameCode}/catalogue`, {
    method: "GET",
    headers: getHeaders(),
  });
}

async function createGameTopupOrder({
  gameCode,
  catalogueName,
  playerId,
  serverId,
  charname,
  remark,
  callbackUrl,
  idempotencyKey,
}) {
  const payload = {
    catalogue_name: catalogueName,
    player_id: playerId,
    remark: remark || "",
  };

  if (serverId) payload.server_id = serverId;
  if (charname) payload.charname = charname;
  if (callbackUrl) payload.callback_url = callbackUrl;

  return fetchG2Bulk(`/games/${gameCode}/order`, {
    method: "POST",
    headers: getHeaders(idempotencyKey),
    body: JSON.stringify(payload),
  });
}

module.exports = {
  getGameCatalogue,
  createGameTopupOrder,
};
