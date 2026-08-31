import { getStore } from "@netlify/blobs";

// One current mood is all we keep for now — no history yet.
const STORE_NAME = "moods";
const KEY = "current";

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

export default async (req) => {
  const store = getStore(STORE_NAME);

  if (req.method === "GET") {
    const record = await store.get(KEY, { type: "json" });
    // Empty object when nothing has been saved yet.
    return json(record || {});
  }

  if (req.method === "POST") {
    let body;
    try {
      body = await req.json();
    } catch {
      return json({ error: "Body must be JSON like { \"mood\": \"Happy\" }." }, 400);
    }

    const mood = typeof body?.mood === "string" ? body.mood.trim().slice(0, 40) : "";
    if (!mood) return json({ error: "A non-empty \"mood\" string is required." }, 400);

    const record = { mood, timestamp: new Date().toISOString() };
    await store.setJSON(KEY, record);
    return json(record);
  }

  if (req.method === "DELETE") {
    await store.delete(KEY);
    return json({ ok: true });
  }

  return json({ error: "Use GET to read, POST to save, or DELETE to clear the mood." }, 405);
};

export const config = {
  path: "/api/mood",
};
