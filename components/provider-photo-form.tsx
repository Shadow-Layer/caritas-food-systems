"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

type Photo = { id: string; status: string };

export default function ProviderPhotoForm({
  listingId,
  photos,
}: {
  listingId: string;
  photos: Photo[];
}) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setPending(true);
    setMessage("");
    try {
      const response = await fetch(
        `/api/provider/listings/${encodeURIComponent(listingId)}/photos`,
        { method: "POST", body: new FormData(form) },
      );
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setMessage(result.error ?? "Unable to upload this photo.");
        return;
      }
      form.reset();
      setMessage("Photo uploaded and awaiting staff review.");
      router.refresh();
    } catch {
      setMessage("Upload failed. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section aria-labelledby="listing-photos-heading">
      <h2 id="listing-photos-heading">Listing photos</h2>
      <p>JPEG or PNG, up to 5 MB. Photos stay private until staff approval.</p>
      <form onSubmit={submit}>
        <label htmlFor="listing-photo">Listing photo</label>
        <input id="listing-photo" name="photo" type="file" accept="image/jpeg,image/png" required />
        <button type="submit" disabled={pending}>{pending ? "Uploading…" : "Upload photo"}</button>
      </form>
      {message && <p role="status">{message}</p>}
      {photos.length === 0 ? <p>No photos uploaded.</p> : (
        <ul>
          {photos.map((photo) => <li key={photo.id}>Photo {photo.id}: {photo.status}</li>)}
        </ul>
      )}
    </section>
  );
}
