"use client";

import { useEffect, useState } from "react";

type Category = { id: number; slug: string; title: string };

export default function AdminGalleryPage() {
  const [password, setPassword] = useState("");
  const [signedIn, setSignedIn] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryId, setCategoryId] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function loadCategories() {
    const response = await fetch("/api/admin/gallery/upload");
    if (!response.ok) throw new Error("Could not load gallery categories");
    const data = await response.json() as { categories: Category[] };
    setCategories(data.categories);
    if (data.categories.length) setCategoryId(String(data.categories[0]!.id));
  }

  useEffect(() => {
    fetch("/api/admin/session").then((response) => response.json()).then(async (data: { authenticated: boolean }) => {
      if (data.authenticated) {
        setSignedIn(true);
        await loadCategories();
      }
    }).catch(() => undefined);
  }, []);

  async function signIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/admin/session", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }),
      });
      if (!response.ok) throw new Error("Sign-in failed. Check the password and server configuration.");
      setSignedIn(true);
      await loadCategories();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Sign-in failed");
    } finally { setBusy(false); }
  }

  const fileIsVideo = file?.type.startsWith("video/") ?? false;

  async function upload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file || (fileIsVideo === false && !categoryId)) return;
    setBusy(true);
    setMessage("");
    const form = new FormData();
    form.set("file", file);
    form.set("categoryId", categoryId);
    form.set("description", description);
    try {
      const response = await fetch("/api/admin/gallery/upload", { method: "POST", body: form });
      const data = await response.json() as { error?: string; url?: string; mediaType?: string; category?: string };
      if (!response.ok) throw new Error(data.error || "Upload failed");
      setMessage(`${data.mediaType} uploaded to ${data.category} and added to Turso. ${data.url}`);
      setFile(null);
      setDescription("");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Upload failed");
    } finally { setBusy(false); }
  }

  return (
    <main className="mx-auto min-h-[70vh] max-w-2xl px-5 py-12">
      <h1 className="font-serif text-3xl font-bold text-primary">Gallery uploads</h1>
      <p className="mt-2 text-muted-foreground">Choose a category for images. Videos have no category and are uploaded to the videos folder. The file goes to Cloudflare and its URL is added to Turso.</p>
      {!signedIn ? (
        <form onSubmit={signIn} className="mt-8 grid gap-4 rounded-xl border border-border bg-card p-6">
          <label className="grid gap-2 text-sm">Admin password<input className="rounded-md border border-border bg-background p-3" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
          <button disabled={busy} className="rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground disabled:opacity-50">{busy ? "Signing in…" : "Sign in"}</button>
        </form>
      ) : (
        <form onSubmit={upload} className="mt-8 grid gap-5 rounded-xl border border-border bg-card p-6">
          <label className="grid gap-2 text-sm">Category (images only)<select disabled={fileIsVideo} className="rounded-md border border-border bg-background p-3" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required={!fileIsVideo}>{categories.map((category) => <option key={category.id} value={category.id}>{category.title} ({category.slug})</option>)}</select></label>
          <label className="grid gap-2 text-sm">Image or video<input className="rounded-md border border-border bg-background p-3" type="file" accept="image/*,video/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} required /></label>
          <label className="grid gap-2 text-sm">Alternative text or video title<input className="rounded-md border border-border bg-background p-3" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Defaults to the filename" /></label>
          <button disabled={busy || !file || (fileIsVideo === false && !categoryId)} className="rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground disabled:opacity-50">{busy ? "Uploading…" : "Upload and add to gallery"}</button>
        </form>
      )}
      {message && <p role="status" className="mt-5 break-words rounded-lg bg-muted p-4 text-sm">{message}</p>}
    </main>
  );
}
