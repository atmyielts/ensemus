'use client';

import { useState, type FormEvent } from 'react';
import type { MarketingCopy } from '@/lib/marketing/copy';
import { contactMailto, type ContactRequest } from '@/lib/marketing/helpers';

const text = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === 'string' ? value : '';
};

/**
 * Opens the visitor's own mail program with the request filled in. Nothing is sent to or stored by
 * Ensemus: there is no server action and no third-party form service behind this.
 */
export function ContactForm({ to, copy }: { to: string; copy: MarketingCopy['contact'] }) {
  const [opened, setOpened] = useState(false);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const topic = text(form, 'topic');
    const request: ContactRequest = {
      name: text(form, 'name'),
      company: text(form, 'company'),
      email: text(form, 'email'),
      topic: topic === 'question' || topic === 'partnership' ? topic : 'demo',
      message: text(form, 'message'),
    };
    const link = contactMailto(to, request);
    if (!link) return;
    window.location.href = link;
    setOpened(true);
  }
  return (
    <form className="fields form-width" onSubmit={submit}>
      <label>
        {copy.name}
        <input name="name" autoComplete="name" required maxLength={120} />
      </label>
      <label>
        {copy.company}
        <input name="company" autoComplete="organization" maxLength={120} />
      </label>
      <label>
        {copy.email}
        <input name="email" type="email" autoComplete="email" required maxLength={254} />
      </label>
      <label>
        {copy.topic}
        <select name="topic" defaultValue="demo">
          <option value="demo">{copy.topics.demo}</option>
          <option value="question">{copy.topics.question}</option>
          <option value="partnership">{copy.topics.partnership}</option>
        </select>
      </label>
      <label>
        {copy.message}
        <textarea name="message" rows={5} maxLength={4000} />
      </label>
      <p className="muted">{copy.privacy}</p>
      <div>
        <button type="submit">{copy.submit}</button>
      </div>
      {opened && (
        <p role="status" className="muted">
          {copy.opened}
        </p>
      )}
    </form>
  );
}
