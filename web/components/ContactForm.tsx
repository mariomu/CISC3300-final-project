'use client';

import { useState } from 'react';

export function ContactForm() {
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState<{
    kind: 'success' | 'error';
    text: string;
  } | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFeedback(null);
    setPending(true);

    const form = e.currentTarget;
    const fd = new FormData(form);
    const payload = {
      name: String(fd.get('name') ?? '').trim(),
      email: String(fd.get('email') ?? '').trim(),
      description: String(fd.get('description') ?? '').trim(),
    };

    try {
      const res = await fetch('/api/commission', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as { error?: string };

      if (!res.ok) {
        setFeedback({
          kind: 'error',
          text:
            data.error ??
            'An error occurred while processing your request.',
        });
        return;
      }

      setFeedback({
        kind: 'success',
        text: 'Thank you for your commission request! I will get back to you soon.',
      });
      form.reset();
    } catch {
      setFeedback({
        kind: 'error',
        text: 'Unable to reach the server. Please try again.',
      });
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      {feedback && (
        <div
          className={
            feedback.kind === 'success' ? 'alert alert-success' : 'alert alert-danger'
          }
          role="alert"
        >
          {feedback.text}
        </div>
      )}

      <form onSubmit={onSubmit}>
        <div className="mb-3">
          <label className="form-label" htmlFor="name">
            Name
          </label>
          <input
            className="form-control"
            id="name"
            name="name"
            type="text"
            required
            disabled={pending}
          />
        </div>

        <div className="mb-3">
          <label className="form-label" htmlFor="email">
            Email
          </label>
          <input
            className="form-control"
            id="email"
            name="email"
            type="email"
            required
            disabled={pending}
          />
        </div>

        <div className="mb-3">
          <label className="form-label" htmlFor="description">
            Description of Commission
          </label>
          <textarea
            className="form-control"
            id="description"
            name="description"
            rows={5}
            required
            disabled={pending}
          />
          <small className="form-text text-muted">
            Please describe what you&apos;re looking for in as much detail as
            possible.
          </small>
        </div>

        <button type="submit" className="btn" disabled={pending}>
          {pending ? 'Submitting…' : 'Submit Request'}
        </button>
      </form>
    </>
  );
}
