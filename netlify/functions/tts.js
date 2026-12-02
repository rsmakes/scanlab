export async function handler(event) {
  const params = event.queryStringParameters || {};
  const tl = (params.tl || "en").replace(/[^a-zA-Z-]/g, "");
  const q = (params.q || "").slice(0, 200).trim();
  if (!q) {
    return { statusCode: 400, body: "Missing q parameter" };
  }
  const clients = ["tw-ob", "gtx"];
  for (const client of clients) {
    try {
      const url = `https://translate.google.com/translate_tts?ie=UTF-8&client=${client}&tl=${encodeURIComponent(tl)}&q=${encodeURIComponent(q)}`;
      const res = await fetch(url, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36",
          "Referer": "https://translate.google.com/"
        }
      });
      if (res.ok) {
        const buf = Buffer.from(await res.arrayBuffer());
        if (buf.length > 200) {
          return {
            statusCode: 200,
            headers: {
              "Content-Type": "audio/mpeg",
              "Cache-Control": "public, max-age=86400"
            },
            body: buf.toString("base64"),
            isBase64Encoded: true
          };
        }
      }
    } catch (e) {}
  }
  return { statusCode: 502, body: "TTS upstream unavailable" };
}
