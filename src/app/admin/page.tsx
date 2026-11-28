import Link from "next/link";

export default function AdminHome() {
  return (
    <div className="mx-auto min-h-[70vh] max-w-4xl px-5 py-16">
      <h1 className="font-serif text-3xl font-bold text-primary">Crazy Cakes Admin</h1>
      <p className="mt-3 text-muted-foreground">Moderate reviews and add gallery media for all apps.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Link href="/admin/reviews" className="rounded-xl border border-border bg-card p-6 hover:border-primary">
          <h2 className="text-xl font-semibold">Review moderation</h2>
          <p className="mt-2 text-sm text-muted-foreground">Approve or remove submitted reviews.</p>
        </Link>
        <Link href="/admin/gallery" className="rounded-xl border border-border bg-card p-6 hover:border-primary">
          <h2 className="text-xl font-semibold">Gallery uploads</h2>
          <p className="mt-2 text-sm text-muted-foreground">Upload images and videos to a gallery category.</p>
        </Link>
      </div>
    </div>
  );
}
