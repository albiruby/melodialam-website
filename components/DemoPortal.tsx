"use client";

import { upload } from "@vercel/blob/client";
import { useEffect, useRef, useState } from "react";
import {
  DEMO_AUDIO_EXTENSIONS,
  DEMO_AUDIO_MAX_BYTES,
  DEMO_AUDIO_TYPES,
  DEMO_GENRES,
  DEMO_PROGRAMS,
} from "@/lib/content-fallback";

interface DemoApiResponse {
  error?: string;
  errors?: Record<string, string>;
  /**
   * F04/F05: present only when the server claimed an audio object for this
   * submission. `pathname` is the one key the upload token will ever be
   * minted for — a key the server chose, not one the browser sent.
   */
  upload?: { pathname: string };
}

/**
 * A fresh key for one submission.
 *
 * `crypto.randomUUID` needs a secure context, which the site is (https, or
 * localhost in development). If it is missing, the key falls back to a
 * timestamp and a random suffix — weaker, but it still separates one attempt
 * from the next.
 */
function newIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `demo-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function DemoPortal() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [bannerIsError, setBannerIsError] = useState(false);
  const [pending, setPending] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const audioUrl = useRef<string | null>(null);

  /**
   * The key that makes one submission one submission.
   *
   * It stays the same across retries of the same attempt and changes only
   * after a submission succeeds. It is made on the first send rather than
   * while rendering, because a random value produced during the server
   * render would be baked into the page.
   */
  const idempotencyKey = useRef<string | null>(null);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [audioName, setAudioName] = useState<string | null>(null);
  const [audioSize, setAudioSize] = useState(0);
  const [audioSrc, setAudioSrc] = useState<string | null>(null);
  const [audioError, setAudioError] = useState<string | null>(null);

  /**
   * Only one object URL exists at a time, and it is revoked both when a new file
   * replaces it and when the component goes away. Leaving it alive would keep
   * the picked file readable for the life of the document.
   */
  useEffect(
    () => () => {
      if (audioUrl.current) URL.revokeObjectURL(audioUrl.current);
    },
    [],
  );

  function clearAudio() {
    if (audioUrl.current) URL.revokeObjectURL(audioUrl.current);
    audioUrl.current = null;
    setAudioFile(null);
    setAudioName(null);
    setAudioSize(0);
    setAudioSrc(null);
  }

  /** BR-001 — the browser is the first of the two places this rule is enforced. */
  function onPickAudio(input: HTMLInputElement) {
    const file = input.files?.[0];
    setAudioError(null);

    if (!file) {
      clearAudio();
      return;
    }

    const lower = file.name.toLowerCase();
    const extensionOk = DEMO_AUDIO_EXTENSIONS.some((ext) => lower.endsWith(ext));
    // Some browsers report an empty MIME type for WAV, so an empty type is not
    // treated as a failure; the extension is the reliable signal there.
    const typeOk = !file.type || (DEMO_AUDIO_TYPES as readonly string[]).includes(file.type);

    const reject = (message: string) => {
      setAudioError(message);
      // Clear the input too, so an invalid pick cannot be submitted by a
      // subsequent submit of the otherwise-valid form.
      input.value = "";
      clearAudio();
    };

    if (!extensionOk || !typeOk) {
      reject(`Format berkas harus ${DEMO_AUDIO_EXTENSIONS.join(", ")}.`);
      return;
    }
    if (file.size > DEMO_AUDIO_MAX_BYTES) {
      reject("Ukuran berkas melebihi batas 25 MB.");
      return;
    }

    if (audioUrl.current) URL.revokeObjectURL(audioUrl.current);
    const url = URL.createObjectURL(file);
    audioUrl.current = url;
    setAudioFile(file);
    setAudioName(file.name);
    setAudioSize(file.size);
    setAudioSrc(url);
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setErrors({});
    setBanner(null);

    const form = new FormData(event.currentTarget);
    // The audio size is a number, not a string: the server reads it as a byte
    // count, and a size that arrives as "26214400" instead of 26214400 would
    // never be compared against the 25 MB limit.
    const payload: Record<string, string | number> = Object.fromEntries(
      [...form.entries()].filter(([, value]) => typeof value === "string"),
    ) as Record<string, string | number>;

    // F04/F05: the submission goes first. The server claims one audio object
    // for this demo (a key it chose) and answers with its pathname; only then
    // does the browser upload straight to Vercel Blob — a 25 MB body would
    // never clear the function's limit.
    if (audioFile) {
      payload.audioName = audioFile.name;
      payload.audioSize = audioFile.size;
    }

    try {
      const res = await fetch("/api/demos", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          // The same key for every attempt at this one submission, so a double
          // click or a retry after a dropped connection cannot become two rows
          // in the queue. A new key is made only after a submission succeeds.
          "Idempotency-Key": (idempotencyKey.current ??= newIdempotencyKey()),
        },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as DemoApiResponse;

      if (!res.ok) {
        const fieldErrors = data.errors ?? {};
        setErrors(fieldErrors);
        setBannerIsError(true);
        setBanner(data.error ?? "Pengiriman gagal. Coba lagi sebentar.");

        // Put the caret on the first field that needs attention, so a keyboard
        // user is not left hunting for it.
        const first = Object.keys(fieldErrors)[0];
        if (first) {
          formRef.current
            ?.querySelector<HTMLElement>(`[name="${CSS.escape(first)}"]`)
            ?.focus();
        }
        return;
      }

      // From here the row exists and cannot be un-sent. The claim survives a
      // failed upload: pressing Kirim again replays the same idempotent
      // submission and re-uploads to the same pathname, so a retry never
      // becomes a second row.
      const claimedPathname = data.upload?.pathname;

      if (audioFile && claimedPathname) {
        try {
          await upload(claimedPathname, audioFile, {
            access: "public",
            handleUploadUrl: "/api/demo-audio",
          });
          setBannerIsError(false);
          setBanner("Demo berhasil dikirim dan sudah masuk antrean tinjauan kurator.");
        } catch {
          setBannerIsError(true);
          setBanner(
            "Demo sudah terkirim, tetapi audio gagal diunggah. Tekan Kirim sekali lagi untuk mengunggah ulang berkasnya.",
          );
          return;
        }
      } else if (audioFile && !claimedPathname) {
        // The demo is in; the audio service is not connected to this
        // deployment. Told honestly instead of silently dropped.
        setBannerIsError(true);
        setBanner(
          "Demo berhasil dikirim, tetapi layanan unggah audio belum tersedia — kiriman masuk tanpa berkas audio.",
        );
      } else {
        setBannerIsError(false);
        setBanner("Demo berhasil dikirim dan sudah masuk antrean tinjauan kurator.");
      }

      formRef.current?.reset();
      clearAudio();
      // The submission went through, so the next one is a different one and
      // needs a different key.
      idempotencyKey.current = null;
    } catch {
      setBannerIsError(true);
      setBanner("Tidak bisa menghubungi server. Periksa koneksi Anda lalu coba lagi.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div>
      <form
        ref={formRef}
        onSubmit={onSubmit}
        noValidate
        aria-label="Formulir kirim demo"
        className="grid content-start gap-x-6 gap-y-5 sm:grid-cols-2"
      >
          <Field label="Nama band atau solois" htmlFor="demo-artist" error={errors.artist}>
            <input
              id="demo-artist"
              name="artist"
              required
              autoComplete="organization"
              placeholder="Contoh: Shroomeater / Skyline"
              className={inputClass}
            />
          </Field>

          <Field label="Kota asal" htmlFor="demo-city" error={errors.city}>
            <input
              id="demo-city"
              name="city"
              required
              autoComplete="address-level2"
              placeholder="Contoh: Bogor / Bandung / Malang"
              className={inputClass}
            />
          </Field>

          <Field label="Judul lagu atau EP" htmlFor="demo-title" error={errors.title}>
            <input
              id="demo-title"
              name="title"
              required
              autoComplete="off"
              placeholder="Judul rilisan…"
              className={inputClass}
            />
          </Field>

          <Field label="Genre utama" htmlFor="demo-genre" error={errors.genre}>
            <select
              id="demo-genre"
              name="genre"
              defaultValue={DEMO_GENRES[0]}
              className={inputClass}
            >
              {DEMO_GENRES.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Tujuan submit" htmlFor="demo-program" error={errors.program}>
            <select
              id="demo-program"
              name="program"
              defaultValue={DEMO_PROGRAMS[0]}
              className={inputClass}
            >
              {DEMO_PROGRAMS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Link streaming atau EPK" htmlFor="demo-link" error={errors.link}>
            <input
              id="demo-link"
              name="link"
              type="url"
              required
              autoComplete="url"
              spellCheck={false}
              placeholder="https://open.spotify.com/…"
              className={inputClass}
            />
          </Field>

          <Field
            wide
            label="Kontak WhatsApp atau email manajer"
            htmlFor="demo-contact"
            error={errors.contact}
          >
            <input
              id="demo-contact"
              name="contact"
              required
              autoComplete="off"
              spellCheck={false}
              placeholder="0812xxxx atau management@band.id"
              className={inputClass}
            />
            <p className="mt-1.5 text-sm text-neutral-600">
              Hanya dibaca kurator Melodi Alam. Tidak pernah ditampilkan di antrean publik.
            </p>
          </Field>

          {/*
            The audio picker is not wrapped in <Field>. The file input's own <label> is the
            dropzone, so a Field label here would nest one label inside another,
            which is invalid. The heading is a plain span instead.
          */}
          <div className="sm:col-span-2">
            <span className="mb-1.5 block text-[15px] font-bold">
              File audio (opsional, MP3 / WAV / OGG, maks 25 MB)
            </span>
            <label
              htmlFor="demo-audio"
              className="editorial-paper flex min-h-20 cursor-pointer flex-col items-center justify-center border border-dashed border-ink p-4 text-center transition-colors hover:bg-white focus-within:bg-white focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-forest"
            >
              <span className="font-bold">
                {audioName ? `File dipilih: ${audioName}` : "Pilih file audio dari perangkat ini"}
              </span>
              <span className="mt-1 text-sm text-neutral-600">
                Berkas ini ikut terkirim ke redaksi dan hanya dibaca kurator.
              </span>
              <input
                id="demo-audio"
                type="file"
                accept=".mp3,.wav,.ogg,audio/mpeg,audio/wav,audio/ogg"
                className="sr-only"
                onChange={(e) => onPickAudio(e.currentTarget)}
              />
            </label>

            {audioError ? (
              <p role="alert" className="mt-1.5 text-sm text-red-700">
                {audioError}
              </p>
            ) : null}

            {audioSrc ? (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border border-ink bg-paper p-3">
                <span className="min-w-0 truncate text-sm">
                  {audioName} · {(audioSize / 1024 / 1024).toFixed(1)} MB
                </span>
                <audio src={audioSrc} controls className="h-10 w-60 max-w-full" />
              </div>
            ) : null}
          </div>

          <Field wide label="Cerita singkat di balik lagu atau press release" htmlFor="demo-story" error={errors.story}>
            <textarea
              id="demo-story"
              name="story"
              rows={3}
              required
              placeholder="Ceritakan latar belakang lagu, proses rekaman, atau pesan yang ingin disampaikan…"
              className={`${inputClass} h-auto py-3`}
            />
          </Field>

          {/*
            The honeypot. A visitor never sees this field and never fills it;
            a script that fills everything it finds does, and the server drops
            that submission without telling it. It is off screen rather than
            `display:none`, and it is not part of the accessibility tree, so
            it cannot be reached with a keyboard either.
          */}
          <div aria-hidden="true" className="absolute left-[-9999px] top-auto h-0 w-0 overflow-hidden">
            <label htmlFor="demo-company-registration">Company registration</label>
            <input
              id="demo-company-registration"
              name="companyRegistration"
              type="text"
              tabIndex={-1}
              autoComplete="off"
            />
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 sm:col-span-2">
            <button
              type="submit"
              disabled={pending}
              className="min-h-12 bg-ink px-8 font-bold text-white transition-colors hover:bg-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:opacity-50"
            >
              {pending ? "Mengirim…" : "Kirim demo"}
            </button>
            <p className="text-sm text-neutral-600">Semua kolom wajib diisi kecuali file audio.</p>
          </div>
        </form>

        {banner ? (
          <div
            role={bannerIsError ? "alert" : "status"}
            className={`stagger-item mt-6 border-2 p-4 ${
              bannerIsError
                ? "border-red-700 bg-red-50 text-red-800"
                : "border-forest bg-green-50 text-forest"
            }`}
          >
            {banner}
          </div>
        ) : null}
    </div>
  );
}

/**
 * An explicit `htmlFor` plus a matching `id` on the control, rather than a
 * wrapping label. Wrapping works too, but it cannot be nested — and one of these
 * fields used to wrap a file input that had its own label inside it, which is
 * invalid HTML.
 */
const inputClass =
  "min-h-12 w-full border border-ink bg-white px-3 py-2.5 text-base text-ink transition-colors focus:bg-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest";

function Field({
  label,
  htmlFor,
  error,
  children,
  wide = false,
}: {
  /** Spans both columns of the form. */
  wide?: boolean;
  label: string;
  htmlFor: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <label htmlFor={htmlFor} className="mb-1.5 block text-[15px] font-bold">
        {label}
      </label>
      {children}
      {error ? (
        <p role="alert" className="mt-1 text-sm text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}
