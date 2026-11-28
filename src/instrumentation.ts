export async function register() {
  if (process.env["NEXT_RUNTIME"] === "nodejs") {
    const { loadGeminiApiKey } = await import("@/lib/gemini-key");
    await loadGeminiApiKey();
  }
}
