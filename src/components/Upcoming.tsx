import { ContactChannels } from "./ContactChannels";

/** Signale honnêtement qu'un outil en ligne n'est pas encore ouvert, et propose les canaux réels. */
export function Upcoming({ title, text, whatsappMessage }: { title: string; text: string; whatsappMessage: string }) {
  return (
    <div className="rounded-[1.75rem] border border-trait bg-brume p-7 sm:p-10">
      <p className="text-xl font-semibold tracking-tight">{title}</p>
      <p className="measure mt-2 text-ardoise">{text}</p>
      <div className="mt-8"><ContactChannels whatsappMessage={whatsappMessage} /></div>
    </div>
  );
}
