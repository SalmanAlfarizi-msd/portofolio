"use client";

import Image from "next/image";
import { useRef, useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  ArrowUpRight,
  ImagePlus,
  Loader2,
  Mail,
  MessageSquare,
  Send,
  User,
  X,
} from "lucide-react";
import { useI18n } from "../I18nProvider";
import { useSound } from "../SoundProvider";
import { GlitchTitle } from "../ui/GlitchTitle";
import { Reveal } from "../ui/Reveal";
import { SocialIcon } from "../ui/SocialIcon";
import { Turnstile, type TurnstileHandle } from "../ui/Turnstile";
import { sendContact } from "@/actions/contact";
import { postComment } from "@/actions/comments";
import {
  AVATAR_TYPES,
  MAX_AVATAR_BYTES,
  commentSchema,
  contactSchema,
  type ActionResult,
  type CommentInput,
  type ContactInput,
} from "@/lib/validations";
import type { PublicComment } from "@/lib/comments";
import { socials } from "@/data/profile";
import { cn, timeAgo } from "@/lib/utils";

const inputCls =
  "w-full rounded-xl bg-white/[0.04] px-4 py-3 pl-10 text-base text-white sm:text-sm placeholder:text-white/30 ring-1 ring-white/10 outline-none transition focus:bg-white/[0.06] focus:ring-2 focus:ring-primary focus:shadow-[0_0_0_6px_rgba(47,107,255,0.12)]";

export function Contact({
  nonce,
  initialComments,
}: {
  nonce?: string;
  initialComments: PublicComment[];
}) {
  const { t } = useI18n();
  return (
    <section id="contact" className="section">
      <div className="mx-auto max-w-6xl px-5">
        <GlitchTitle text={t.contact.title} />
        <p className="mx-auto mt-4 max-w-xl text-center text-muted">
          {t.contact.subtitle}
        </p>

        <div className="mt-12 grid gap-6 lg:grid-cols-[1fr_1.4fr]">
          <div className="space-y-6">
            <Reveal>
              <ContactForm nonce={nonce} />
            </Reveal>
            <Reveal delay={0.1}>
              <FindMe />
            </Reveal>
          </div>
          <Reveal delay={0.15}>
            <Comments nonce={nonce} initial={initialComments} />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function useResultToast() {
  const { t } = useI18n();
  return (res: ActionResult<unknown>, okMsg: string) => {
    if (res.ok) toast.success(okMsg);
    else toast.error(t.result[res.error]);
  };
}

function FieldError({ msg }: { msg?: string }) {
  const { t } = useI18n();
  if (!msg) return null;
  const text = t.validation[msg as keyof typeof t.validation] ?? msg;
  return (
    <p role="alert" className="mt-1 text-xs text-rose-400">
      {text}
    </p>
  );
}

function ContactForm({ nonce }: { nonce?: string }) {
  const { t, locale } = useI18n();
  const { blip } = useSound();
  const showResult = useResultToast();
  const [token, setToken] = useState<string | null>(null);
  const captcha = useRef<TurnstileHandle>(null);
  const [pending, start] = useTransition();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<ContactInput>({ resolver: zodResolver(contactSchema) as never });

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) =>
    handleSubmit((values) => {
      if (!token) return toast.error(t.result.captcha);
      start(async () => {
        const fd = new FormData();
        fd.set("name", values.name);
        fd.set("email", values.email);
        fd.set("message", values.message);
        fd.set("website", values.website ?? "");
        fd.set("cf-turnstile-response", token);
        const res = await sendContact(fd);
        showResult(res, t.result.contactOk);
        if (res.ok) {
          blip(1046);
          reset();
        } else if (res.fields)
          Object.entries(res.fields).forEach(([k, v]) =>
            setError(k as keyof ContactInput, { message: v }),
          );
        captcha.current?.reset();
      });
    })(e);

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="glass spotlight space-y-4 rounded-2xl p-6"
    >
      <h3 className="text-lg font-bold">{t.contact.formTitle}</h3>
      {/* honeypot (disembunyikan dari manusia) */}
      <input
        {...register("website")}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden
        className="absolute left-[-9999px] h-0 w-0 opacity-0"
      />
      <div>
        <label
          htmlFor="c-name"
          className="mb-1.5 block text-xs font-semibold text-white/70"
        >
          {t.contact.name}
        </label>
        <div className="relative">
          <User
            className="absolute left-3.5 top-3.5 h-4 w-4 text-white/30"
            aria-hidden
          />
          <input
            id="c-name"
            {...register("name")}
            placeholder={t.contact.namePh}
            autoComplete="name"
            className={inputCls}
          />
        </div>
        <FieldError msg={errors.name?.message} />
      </div>
      <div>
        <label
          htmlFor="c-email"
          className="mb-1.5 block text-xs font-semibold text-white/70"
        >
          {t.contact.email}
        </label>
        <div className="relative">
          <Mail
            className="absolute left-3.5 top-3.5 h-4 w-4 text-white/30"
            aria-hidden
          />
          <input
            id="c-email"
            type="email"
            {...register("email")}
            placeholder={t.contact.emailPh}
            autoComplete="email"
            className={inputCls}
          />
        </div>
        <FieldError msg={errors.email?.message} />
      </div>
      <div>
        <label
          htmlFor="c-message"
          className="mb-1.5 block text-xs font-semibold text-white/70"
        >
          {t.contact.message}
        </label>
        <div className="relative">
          <MessageSquare
            className="absolute left-3.5 top-3.5 h-4 w-4 text-white/30"
            aria-hidden
          />
          <textarea
            id="c-message"
            rows={5}
            {...register("message")}
            placeholder={t.contact.messagePh}
            className={cn(inputCls, "resize-y")}
          />
        </div>
        <FieldError msg={errors.message?.message} />
      </div>
      <Turnstile
        ref={captcha}
        nonce={nonce}
        onToken={setToken}
        locale={locale}
      />
      <button
        type="submit"
        disabled={pending}
        className="shine press flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-semibold transition-[background-color,box-shadow] duration-300 hover:bg-blue-500 hover:shadow-lg hover:shadow-primary/30 disabled:opacity-60"
      >
        {pending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Send className="h-4 w-4" />
        )}
        {pending ? t.contact.sending : t.contact.send}
      </button>
    </form>
  );
}

function FindMe() {
  const { t } = useI18n();
  return (
    <div>
      <h3 className="mb-3 text-lg font-bold">{t.contact.findMe}</h3>
      <ul className="space-y-3">
        {socials.map((s) => (
          <li key={s.key}>
            <a
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="glass spotlight group flex items-center gap-4 rounded-xl p-4 transition-[translate,border-color] duration-500 hover:translate-x-1.5 hover:border-primary/40"
            >
              <span className="grid h-10 w-10 place-items-center rounded-lg bg-white/5 ring-1 ring-white/10">
                <SocialIcon name={s.key} className="h-5 w-5" />
              </span>
              <span className="flex-1">
                <span className="block text-sm font-semibold">{s.label}</span>
                <span className="block text-xs text-muted">{s.handle}</span>
              </span>
              <ArrowUpRight className="h-4 w-4 text-white/40 transition duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Kecilkan foto di browser dulu (≤512px WebP) agar upload cepat & di bawah batas server. */
async function compressImage(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 512 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("compress"))),
      "image/webp",
      0.85,
    ),
  );
}

function Comments({
  nonce,
  initial,
}: {
  nonce?: string;
  initial: PublicComment[];
}) {
  const { t, locale } = useI18n();
  const { blip } = useSound();
  const showResult = useResultToast();
  const [list, setList] = useState(initial);
  const [token, setToken] = useState<string | null>(null);
  const [avatar, setAvatar] = useState<{ blob: Blob; url: string } | null>(
    null,
  );
  const [fileError, setFileError] = useState<string>();
  const fileInput = useRef<HTMLInputElement>(null);
  const captcha = useRef<TurnstileHandle>(null);
  const [pending, start] = useTransition();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<CommentInput>({ resolver: zodResolver(commentSchema) as never });

  const pickFile = async (file?: File) => {
    setFileError(undefined);
    if (!file) return;
    if (!(AVATAR_TYPES as readonly string[]).includes(file.type))
      return setFileError("fileType");
    if (file.size > MAX_AVATAR_BYTES) return setFileError("fileTooBig");
    try {
      const blob = await compressImage(file);
      if (avatar) URL.revokeObjectURL(avatar.url);
      setAvatar({ blob, url: URL.createObjectURL(blob) });
    } catch {
      setFileError("fileType");
    }
  };

  const clearFile = () => {
    if (avatar) URL.revokeObjectURL(avatar.url);
    setAvatar(null);
    if (fileInput.current) fileInput.current.value = "";
  };

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) =>
    handleSubmit((values) => {
      if (!token) return toast.error(t.result.captcha);
      start(async () => {
        const fd = new FormData();
        fd.set("name", values.name);
        fd.set("content", values.content);
        fd.set("website", values.website ?? "");
        fd.set("cf-turnstile-response", token);
        if (avatar)
          fd.set(
            "avatar",
            new File([avatar.blob], "avatar.webp", { type: "image/webp" }),
          );
        const res = await postComment(fd);
        showResult(res, t.result.commentOk);
        if (res.ok && res.data) {
          blip(1046);
          setList((l) => [res.data!, ...l]);
          reset();
          clearFile();
        } else if (!res.ok && res.fields)
          Object.entries(res.fields).forEach(([k, v]) =>
            setError(k as keyof CommentInput, { message: v }),
          );
        captcha.current?.reset();
      });
    })(e);

  return (
    <div className="glass spotlight flex h-full flex-col rounded-2xl p-6">
      <h3 className="flex items-center gap-2 text-lg font-bold">
        <MessageSquare className="h-5 w-5 text-primary-light" />{" "}
        {t.comments.title}
        <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs font-semibold">
          {list.length}
        </span>
      </h3>

      <form onSubmit={onSubmit} noValidate className="mt-5 space-y-4">
        <input
          {...register("website")}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden
          className="absolute left-[-9999px] h-0 w-0 opacity-0"
        />
        <div>
          <label
            htmlFor="cm-name"
            className="mb-1.5 block text-xs font-semibold text-white/70"
          >
            {t.comments.name}
          </label>
          <div className="relative">
            <User
              className="absolute left-3.5 top-3.5 h-4 w-4 text-white/30"
              aria-hidden
            />
            <input
              id="cm-name"
              {...register("name")}
              placeholder={t.comments.namePh}
              className={inputCls}
            />
          </div>
          <FieldError msg={errors.name?.message} />
        </div>
        <div>
          <label
            htmlFor="cm-content"
            className="mb-1.5 block text-xs font-semibold text-white/70"
          >
            {t.comments.comment}
          </label>
          <div className="relative">
            <MessageSquare
              className="absolute left-3.5 top-3.5 h-4 w-4 text-white/30"
              aria-hidden
            />
            <textarea
              id="cm-content"
              rows={3}
              maxLength={500}
              {...register("content")}
              placeholder={t.comments.commentPh}
              className={cn(inputCls, "resize-y")}
            />
          </div>
          <FieldError msg={errors.content?.message} />
        </div>
        <div>
          <span className="mb-1.5 block text-xs font-semibold text-white/70">
            {t.comments.photo}
          </span>
          <div className="flex items-center gap-3">
            <label className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-white/[0.04] py-3 text-sm text-white/70 ring-1 ring-dashed ring-white/15 transition hover:bg-white/[0.07]">
              <ImagePlus className="h-4 w-4" /> {t.comments.pickPhoto}
              <input
                ref={fileInput}
                type="file"
                accept={AVATAR_TYPES.join(",")}
                className="sr-only"
                onChange={(e) => pickFile(e.target.files?.[0])}
              />
            </label>
            {avatar && (
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={avatar.url}
                  alt=""
                  className="h-12 w-12 rounded-full object-cover ring-2 ring-primary"
                />
                <button
                  type="button"
                  onClick={clearFile}
                  aria-label={t.comments.removePhoto}
                  className="absolute -right-1 -top-1 rounded-full bg-rose-500 p-0.5"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            )}
          </div>
          <p className="mt-1 text-center text-[11px] text-white/40">
            {t.comments.photoHint}
          </p>
          <FieldError msg={fileError} />
        </div>
        <Turnstile
          ref={captcha}
          nonce={nonce}
          onToken={setToken}
          locale={locale}
        />
        <button
          type="submit"
          disabled={pending}
          className="shine press flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-semibold transition-[background-color,box-shadow] duration-300 hover:bg-blue-500 hover:shadow-lg hover:shadow-primary/30 disabled:opacity-60"
        >
          {pending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
          {pending ? t.comments.sending : t.comments.send}
        </button>
      </form>

      <ul
        className="mt-6 max-h-[420px] space-y-3 overflow-y-auto pr-1"
        data-lenis-prevent
      >
        {list.length === 0 && (
          <li className="py-8 text-center text-sm text-muted">
            {t.comments.empty}
          </li>
        )}
        {list.map((c) => (
          <li
            key={c.id}
            className="flex gap-3 rounded-xl bg-white/[0.03] p-3 ring-1 ring-white/5"
          >
            {c.avatarUrl ? (
              c.avatarUrl.startsWith("data:") ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={c.avatarUrl}
                  alt=""
                  className="h-9 w-9 shrink-0 rounded-full object-cover"
                />
              ) : (
                <Image
                  src={c.avatarUrl}
                  alt=""
                  width={36}
                  height={36}
                  className="h-9 w-9 shrink-0 rounded-full object-cover"
                />
              )
            ) : (
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/20 text-sm font-bold text-primary-light">
                {c.name.charAt(0).toUpperCase()}
              </span>
            )}
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <p className="truncate text-sm font-semibold">{c.name}</p>
                <time
                  dateTime={c.createdAt}
                  className="shrink-0 text-[11px] text-white/40"
                  suppressHydrationWarning
                >
                  {timeAgo(c.createdAt, locale)}
                </time>
              </div>
              {/* teks biasa (React meng-escape otomatis) → aman dari XSS */}
              <p className="mt-0.5 whitespace-pre-line break-words text-sm text-white/80">
                {c.content}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
