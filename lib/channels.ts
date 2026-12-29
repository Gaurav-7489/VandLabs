/**
 * How VandLabs can be reached: the only place where an address or a number is written down.
 * lib/content.ts, every link and every message made by Client Connect read it from here.
 */
const digits = (n: string | undefined) => (n ?? "").replace(/\D/g, "");

export const channels = {
  email: "hello@vandlabs.com",
  /** as it is shown, and as tel: needs it */
  phone: { shown: "+91 79073 80419", tel: "+917907380419" },
  /**
   * The WhatsApp number, digits only, country code first. It is empty until somebody has confirmed it: the old site showed one
   * number and linked to another (docs/CONTENT-AUDIT.md), and an enquiry must never reach a stranger. While it is empty,
   * WhatsApp opens with the message and the visitor chooses the chat. Set NEXT_PUBLIC_WHATSAPP_NUMBER to open ours.
   */
  whatsapp: digits(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER),
  /** what a brief gives as its source */
  site: "vandlabs.com",
};
