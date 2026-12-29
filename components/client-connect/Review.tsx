"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "@/components/ui/Toaster";
import { channels } from "@/lib/channels";
import { buildBrief, DISCLAIMER } from "@/lib/client-connect/brief";
import { drawBrief, type Picture } from "@/lib/client-connect/image";
import { briefText, emailLink, whatsappLink } from "@/lib/client-connect/message";
import { canShare, download, shareFile } from "@/lib/client-connect/share";
import type { Catalogue, Enquiry } from "@/lib/client-connect/types";
import styles from "./Review.module.css";

type Props = { e: Enquiry; catalogue: Catalogue; code: string; flies: boolean; onEdit: () => void; onAgain: () => void };

/**
 * The finished brief, and the ways to hand it over. This page can't know whether anything was sent, so it never says that it was:
 * the visitor presses Send, in their own app.
 */
export function Review({ e, catalogue, code, flies, onEdit, onAgain }: Props) {
  const [brief] = useState(() => buildBrief(e, catalogue, code));
  const [picture, setPicture] = useState<(Picture & { url: string; shares: boolean }) | "drawing" | "failed">("drawing");
  const [said, setSaid] = useState("");
  const [making, setMaking] = useState(false);
  const title = useRef<HTMLHeadingElement>(null), large = useRef<HTMLDialogElement>(null);

  useEffect(() => { title.current?.focus({ preventScroll: true }); }, []);
  // drawn before anybody can press Share: the share sheet only opens straight from a click
  useEffect(() => {
    let off = false, url = "";
    drawBrief(brief).then((p) => {
      if (off) return;
      url = URL.createObjectURL(p.file);
      setPicture({ ...p, url, shares: canShare(p.file) });
    }, () => { if (!off) { setPicture("failed"); setSaid("The picture could not be made in this browser. Your brief is here as text."); } });
    return () => { off = true; if (url) URL.revokeObjectURL(url); };
  }, [brief]);

  const ready = typeof picture === "object" ? picture : null, whatsapp = whatsappLink(brief), email = emailLink(brief), text = briefText(brief, "plain");
  const share = async () => {
    const end = await shareFile(ready!.file, "VandLabs Project Brief");
    setSaid(end === "handed" ? "Handed over to the app you chose. It is on its way once you have pressed Send there." : end === "cancelled" ? "Sharing was closed. Your brief is still here." : "Sharing did not work here. Download the picture and attach it in your app.");
  };
  const pdf = async () => {
    setMaking(true);
    try { download(await (await import("@/lib/client-connect/pdf")).makePdf(brief)); setSaid("The PDF was handed to your browser as a download."); } catch { setSaid("The PDF could not be made. The picture and the text have everything we need."); }
    setMaking(false);
  };
  const copy = async (words: string, what: string) => {
    try { await navigator.clipboard.writeText(words); toast(`${what} copied`); } catch { setSaid("Copying is blocked in this browser. Open “Read it as text” below and select it there."); }
  };

  return (
    <section className={styles.review} data-flies={flies ? "" : undefined} aria-labelledby="brief-ready" data-brief>
      <header>
        <h2 ref={title} id="brief-ready" tabIndex={-1} className="t-section">Your project brief is ready.</h2>
        <p className="t-lead">Nothing has been sent. Look it over, then choose how to connect with our team.</p>
      </header>

      <p role="status" className="sr-only">{ready ? "The picture of your project brief is ready to share." : ""}</p>
      <figure className={styles.sheet} data-state={ready ? "ready" : picture as string} aria-busy={picture === "drawing"}>
        {ready ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element -- made in this browser a moment ago */}
            <button type="button" className={styles.open} onClick={() => large.current?.showModal()} aria-label="Enlarge your project brief"><img src={ready.url} width={ready.width} height={ready.height} alt="" /><span aria-hidden>Enlarge</span></button>
            <dialog ref={large} className={styles.large} aria-label="Your project brief" data-lenis-prevent onClick={(ev) => { if (ev.target === ev.currentTarget) ev.currentTarget.close(); }}>
              <button type="button" className="btn btn-primary" onClick={() => large.current?.close()}>Close</button>
              {/* eslint-disable-next-line @next/next/no-img-element -- as above */}
              <img src={ready.url} width={ready.width} height={ready.height} alt="Your project brief as a picture. The same content is below it on the page, as text." />
            </dialog>
          </>
        ) : <p>{picture === "drawing" ? "Drawing your brief" : "No picture this time. Everything is in the text below."}</p>}
        <figcaption>{brief.reference}. Generated privately on your device.{ready?.cut ? " Long answers are shortened in the picture; the PDF and the text have all of it." : ""}</figcaption>
      </figure>

      <div className={styles.ways}>
        <div className={styles.first}>
          {!ready || ready.shares ? <button type="button" className="btn btn-primary" disabled={!ready} onClick={share}>Share project brief</button> : null}
          <a className={`btn ${ready && !ready.shares ? "btn-primary" : "btn-ghost"}`} href={whatsapp.href} target="_blank" rel="noopener noreferrer">Continue to WhatsApp</a>
          <p>
            {ready?.shares ? "Share hands over the picture: choose WhatsApp, then the VandLabs chat, and press Send. The other button opens " : "Opens "}
            {channels.whatsapp ? "our chat with your brief as text. You press Send." : "WhatsApp with your brief as text. Choose the chat, then press Send."}
            {whatsapp.whole ? "" : " Your text is long, so the link carries a shorter version. Copy the message to send all of it."}
          </p>
          {ready && !ready.shares ? <p>To add the picture here, download it, then attach it in the chat with the paperclip.</p> : null}
        </div>
        <p role="status" className={styles.said}>{said}</p>
        <ul className={styles.more}>
          <li><button type="button" disabled={!ready} onClick={() => { download(ready!.file); setSaid("The picture was handed to your browser as a download."); }}>Download PNG</button></li>
          <li><button type="button" disabled={making} onClick={pdf}>{making ? "Making the PDF" : "Download PDF"}</button></li>
          <li><a href={email.href}>Email enquiry</a><small>Opens your mail app. Attach the picture or the PDF yourself.{email.whole ? "" : " The text is shortened to fit."}</small></li>
          <li><button type="button" onClick={() => copy(text, "Email text")}>Copy email text</button><small>For mail in the browser. Send it to {channels.email}.</small></li>
          <li><button type="button" onClick={() => copy(briefText(brief, "whatsapp"), "Message")}>Copy WhatsApp message</button></li>
          <li><a href={`tel:${channels.phone.tel}`}>Call {channels.phone.shown}</a></li>
        </ul>
        <div className={styles.back}>
          <button type="button" className="btn btn-ghost btn-down" onClick={onEdit}>Edit details</button>
          <button type="button" className={styles.again} onClick={onAgain}>Start a new enquiry</button>
        </div>
        <p className={styles.fine}>Your project brief is generated privately on your device. Information is shared only when you choose a communication method. From then on, WhatsApp or your mail provider handles it under their own terms, and whoever has the file can pass it on.</p>
      </div>

      <details className={styles.text}>
        <summary>Read it as text</summary>
        <p>This is exactly what the message contains.</p>
        <pre tabIndex={0} data-lenis-prevent>{text}</pre>
      </details>
      <p className="sr-only">{DISCLAIMER}</p>
    </section>
  );
}
