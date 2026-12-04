'use client';
import { useRef, useState, type FormEvent } from 'react';
import { contactSchema } from '@/lib/domain';
export function ContactForm({ available = false }: { available?: boolean }) {
  const [status, setStatus] = useState('');
  const [pending, setPending] = useState(false);
  const sending = useRef(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // Lock immediately, before React renders the disabled submit button.
    if (sending.current) return;
    const form = e.currentTarget;
    const data = new FormData(e.currentTarget);
    const parsed = contactSchema.safeParse({name: data.get('name'), email: data.get('email'), message: data.get('message'), privacy: data.get('privacy') === 'on', website: data.get('website')});
    if (!parsed.success) { setStatus('Bitte prüfen Sie Ihre Angaben und den Datenschutzhinweis.'); return; }
    sending.current = true;
    setStatus('');
    setPending(true);
    try {
      const result = await fetch('/api/kontakt', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(parsed.data)});
      if (result.ok && (await result.json()).status === 'accepted') {
        setStatus('Ihre Nachricht wurde zum Versand angenommen. Vielen Dank!'); form.reset();
      } else setStatus(result.status === 429 ? 'Zu viele Anfragen. Bitte versuchen Sie es später erneut.' : result.status === 400 ? 'Bitte prüfen Sie Ihre Angaben.' : 'Der Nachrichtenversand ist derzeit nicht verfügbar. Bitte versuchen Sie es später erneut.');
    } catch {
      // A lost response does not prove that the server rejected the message.
      setStatus('Der Versand konnte nicht bestätigt werden. Ihre Eingaben bleiben erhalten. Bitte warten Sie einen Moment, bevor Sie es erneut versuchen.');
    }
    finally { sending.current = false; setPending(false); }
  }
  return <form className="contact-form" onSubmit={submit} aria-busy={pending}>{!available && <p className="form-note">Vorschau: Der Versand ist noch nicht eingerichtet. Bitte keine persönlichen Daten eingeben.</p>}<div className="form-grid"><label>Name<input name="name" autoComplete="name" required minLength={2} maxLength={100} disabled={pending}/></label><label>E-Mail<input name="email" type="email" autoComplete="email" required maxLength={254} disabled={pending}/></label></div><label>Nachricht<textarea name="message" required minLength={10} maxLength={5000} rows={5} disabled={pending}/></label><div className="trap" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" defaultValue="" disabled={pending}/></label></div><label className="consent"><input name="privacy" type="checkbox" required disabled={pending}/>Ich habe den Datenschutzhinweis gelesen.</label><button disabled={pending}>{pending ? 'Wird gesendet …' : 'Nachricht senden'}</button><p role="status">{status}</p></form>;
}
