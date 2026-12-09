import { useEffect, useRef, useState } from 'react';
import { useAdminItems } from '../../hooks/useAdminItems';
import { formatDate, formatEventDate, fromLocalInput, toLocalInput } from '../../lib/dates';

// Same rule as the check constraints in 05_events.sql / 06_news.sql / 07_partners.sql: only http(s) links,
// so nobody can store a javascript: URL that the public page would render as a link.
const URL_RE = /^https?:\/\/\S+$/i;
const URL_MAX = 500;

// The maxLength values match the char_length checks in the SQL files.
export const CONTENT_CONFIG = {
  events: {
    table: 'events',
    columns: 'id, title, starts_at, ends_at, location, description, link_url, image_url, is_published',
    orderBy: 'starts_at',
    title: 'Evenementen',
    newLabel: 'Nieuw evenement',
    empty: 'Nog geen evenementen.',
    fields: [
      { name: 'title', label: 'Titel', type: 'text', required: true, maxLength: 120 },
      { name: 'starts_at', label: 'Begint op', type: 'datetime', required: true },
      { name: 'ends_at', label: 'Eindigt op', type: 'datetime', hint: 'Leeg laten als het geen vast einde heeft.' },
      { name: 'location', label: 'Locatie', type: 'text', maxLength: 160 },
      { name: 'description', label: 'Beschrijving', type: 'textarea', maxLength: 2000 },
      { name: 'link_url', label: 'Link', type: 'url', hint: 'Bijvoorbeeld tickets of een Facebook-evenement. Begint met https://' },
      { name: 'image_url', label: 'Afbeelding (URL)', type: 'url', hint: 'Begint met https://' },
      { name: 'is_published', label: 'Tonen op de site', type: 'checkbox' },
    ],
    defaults: () => ({ is_published: true }),
    describe: (item) => [formatEventDate(item.starts_at), item.location].filter(Boolean).join(' · '),
    validate: (values) =>
      values.ends_at && values.starts_at && values.ends_at < values.starts_at
        ? { ends_at: 'Het einde moet na het begin liggen.' }
        : {},
  },
  news: {
    table: 'news',
    columns: 'id, title, body, image_url, published_at, is_published',
    orderBy: 'published_at',
    title: 'Nieuws',
    newLabel: 'Nieuw bericht',
    empty: 'Nog geen nieuwsberichten.',
    fields: [
      { name: 'title', label: 'Titel', type: 'text', required: true, maxLength: 160 },
      { name: 'published_at', label: 'Datum', type: 'datetime', required: true, hint: 'Een datum in de toekomst verschijnt pas op die dag.' },
      { name: 'body', label: 'Tekst', type: 'textarea', required: true, maxLength: 5000 },
      { name: 'image_url', label: 'Afbeelding (URL)', type: 'url', hint: 'Begint met https://' },
      { name: 'is_published', label: 'Tonen op de site', type: 'checkbox' },
    ],
    defaults: () => ({ is_published: true, published_at: new Date().toISOString() }),
    describe: (item) => formatDate(item.published_at),
    validate: () => ({}),
  },
  partners: {
    table: 'partners',
    columns: 'id, name, kind, city, website_url, logo_url, is_published',
    orderBy: 'name',
    ascending: true,
    title: 'Partners',
    newLabel: 'Nieuwe partner',
    empty: 'Nog geen partners.',
    fields: [
      { name: 'name', label: 'Naam', type: 'text', required: true, maxLength: 120 },
      { name: 'kind', label: 'Soort zaak', type: 'text', maxLength: 60, hint: 'Bijvoorbeeld restaurant, bar of wijnhandel.' },
      { name: 'city', label: 'Gemeente', type: 'text', maxLength: 80 },
      { name: 'website_url', label: 'Website', type: 'url', hint: 'Begint met https://' },
      {
        name: 'logo_url',
        label: 'Logo (URL)',
        type: 'url',
        hint: 'Link naar het logo, bij voorkeur een PNG of SVG met transparante achtergrond. Begint met https://',
      },
      { name: 'is_published', label: 'Tonen op de site', type: 'checkbox' },
    ],
    defaults: () => ({ is_published: true }),
    itemTitle: (item) => item.name,
    describe: (item) => [item.kind, item.city].filter(Boolean).join(' · '),
    validate: () => ({}),
  },
};

const titleOf = (config, item) => (config.itemTitle ? config.itemTitle(item) : item.title);

function toForm(fields, item) {
  const form = {};
  for (const f of fields) {
    const value = item?.[f.name];
    if (f.type === 'checkbox') form[f.name] = Boolean(value);
    else if (f.type === 'datetime') form[f.name] = toLocalInput(value);
    else form[f.name] = value ?? '';
  }
  return form;
}

/** Form strings → row values, plus field errors. */
function fromForm(config, form) {
  const values = {};
  const errors = {};
  for (const f of config.fields) {
    const raw = form[f.name];
    if (f.type === 'checkbox') {
      values[f.name] = Boolean(raw);
      continue;
    }
    const text = String(raw ?? '').trim();
    if (!text) {
      if (f.required) errors[f.name] = 'Vul dit veld in.';
      values[f.name] = null;
      continue;
    }
    if (f.type === 'datetime') {
      const iso = fromLocalInput(text);
      if (!iso || Number.isNaN(Date.parse(iso))) errors[f.name] = 'Geen geldige datum.';
      values[f.name] = iso;
    } else if (f.type === 'url') {
      if (text.length > URL_MAX || !URL_RE.test(text)) errors[f.name] = 'Geef een volledige link die begint met https://';
      values[f.name] = text;
    } else {
      if (f.maxLength && text.length > f.maxLength) errors[f.name] = `Maximaal ${f.maxLength} tekens.`;
      values[f.name] = text;
    }
  }
  return { values, errors: { ...config.validate(values), ...errors } };
}

function Editor({ config, item, onSave, onCancel }) {
  const [form, setForm] = useState(() => toForm(config.fields, item ?? config.defaults()));
  const [errors, setErrors] = useState({});
  const [saveError, setSaveError] = useState(null);
  const [saving, setSaving] = useState(false);
  const ref = useRef(null);
  const idFor = (name) => `${config.table}-edit-${name}`;

  useEffect(() => {
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    document.getElementById(idFor(config.fields[0].name))?.focus({ preventScroll: true });
    // Only when the editor opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    const { values, errors: found } = fromForm(config, form);
    setErrors(found);
    const first = config.fields.find((f) => found[f.name]);
    if (first) {
      document.getElementById(idFor(first.name))?.focus();
      return;
    }
    setSaving(true);
    setSaveError(null);
    const message = await onSave(item?.id ?? null, values);
    setSaving(false);
    if (message) setSaveError(message);
  }

  const set = (name, value) => setForm((f) => ({ ...f, [name]: value }));

  return (
    <form ref={ref} className="card admin-editor" onSubmit={handleSubmit} noValidate>
      <h2 className="admin-editor-title">{item ? 'Bewerken' : config.newLabel}</h2>
      {config.fields.map((f) => {
        const id = idFor(f.name);
        const error = errors[f.name];
        const describedBy = [error && `${id}-error`, f.hint && `${id}-hint`].filter(Boolean).join(' ') || undefined;

        if (f.type === 'checkbox') {
          return (
            <label key={f.name} className="check" htmlFor={id}>
              <input id={id} type="checkbox" checked={form[f.name]} onChange={(e) => set(f.name, e.target.checked)} />
              <span>{f.label}</span>
            </label>
          );
        }

        const common = {
          id,
          value: form[f.name],
          onChange: (e) => set(f.name, e.target.value),
          required: f.required,
          maxLength: f.type === 'url' ? URL_MAX : f.maxLength,
          'aria-invalid': error ? 'true' : undefined,
          'aria-describedby': describedBy,
        };

        return (
          <div key={f.name} className="field">
            <label className="field-label" htmlFor={id}>
              {f.label} {!f.required && <span className="field-optional">(optioneel)</span>}
            </label>
            {f.type === 'textarea' ? (
              <textarea className="textarea" rows={f.name === 'body' ? 8 : 4} {...common} />
            ) : (
              <input
                className="input"
                type={f.type === 'datetime' ? 'datetime-local' : f.type === 'url' ? 'url' : 'text'}
                inputMode={f.type === 'url' ? 'url' : undefined}
                {...common}
              />
            )}
            {f.hint && <p id={`${id}-hint`} className="field-hint">{f.hint}</p>}
            {error && <p id={`${id}-error`} className="field-error">{error}</p>}
          </div>
        );
      })}
      {saveError && <p className="notice notice-error" role="alert">{saveError}</p>}
      <div className="admin-editor-actions">
        <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Bezig…' : 'Opslaan'}</button>
        <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={saving}>Annuleren</button>
      </div>
    </form>
  );
}

export default function AdminContent({ config }) {
  const { items, loading, error, save, remove } = useAdminItems(config);
  // null = no editor, 'new' = creating, otherwise the item being edited.
  const [editing, setEditing] = useState(null);
  const [listError, setListError] = useState(null);
  const titleId = `admin-${config.table}-title`;

  async function handleSave(id, values) {
    const message = await save(id, values);
    if (!message) setEditing(null);
    return message;
  }

  async function handleDelete(item) {
    if (!window.confirm(`"${titleOf(config, item)}" definitief verwijderen?`)) return;
    setListError(await remove(item.id));
  }

  return (
    <section aria-labelledby={titleId} className="admin-section">
      <div className="admin-section-head">
        <h1 id={titleId} className="section-title">{config.title}</h1>
        {editing === null && (
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setEditing('new')}>
            {config.newLabel}
          </button>
        )}
      </div>

      {editing !== null && (
        <Editor
          key={editing === 'new' ? 'new' : editing.id}
          config={config}
          item={editing === 'new' ? null : editing}
          onSave={handleSave}
          onCancel={() => setEditing(null)}
        />
      )}

      {loading && <p className="muted">Laden…</p>}
      {(error || listError) && <p className="notice notice-error" role="alert">{error || listError}</p>}
      {!loading && !error && items.length === 0 && <p className="notice">{config.empty}</p>}

      <ul className="admin-list">
        {items.map((item) => (
          <li key={item.id} className="card admin-item">
            <div className="admin-item-text">
              <p className="admin-order-name">
                {titleOf(config, item)}
                {!item.is_published && <span className="admin-badge">Verborgen</span>}
              </p>
              <p className="admin-order-meta muted">{config.describe(item)}</p>
            </div>
            <div className="admin-order-actions">
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditing(item)}>Bewerken</button>
              <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(item)}>Verwijderen</button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
