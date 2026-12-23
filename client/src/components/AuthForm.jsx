import { useState } from 'react';
import { SLOTS } from '../../../shared/readings.js';
import { useAuth } from '../AuthContext.jsx';
import Field from './Field.jsx';
import Logo from './Logo.jsx';

/** The card shared by the login and register pages. */
export default function AuthForm({ title, fields, validate, submit, submitLabel, footer }) {
  const { setUser } = useAuth();
  const [values, setValues] = useState(() =>
    Object.fromEntries(fields.map((field) => [field.name, ''])),
  );
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');
    const problems = validate(values);
    setErrors(problems);
    if (Object.keys(problems).length > 0) return;

    setIsSaving(true);
    try {
      setUser(await submit(values));
    } catch (error) {
      setErrors(error.fields);
      if (Object.keys(error.fields).length === 0) setFormError(error.message);
      setIsSaving(false);
    }
  }

  return (
    <main className="auth">
      <div className="auth-main">
        <Logo />
        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <h1>{title}</h1>
          {formError && (
            <p className="alert" role="alert">
              {formError}
            </p>
          )}
          {fields.map((field) => (
            <Field
              key={field.name}
              {...field}
              value={values[field.name]}
              error={errors[field.name]}
              onChange={handleChange}
            />
          ))}
          <button type="submit" className="button" disabled={isSaving}>
            {submitLabel}
          </button>
          <p className="auth-footer">{footer}</p>
        </form>
      </div>
      <aside className="auth-aside">
        <p className="auth-tagline">Four readings a day. One clear picture.</p>
        <ul className="auth-strip">
          {SLOTS.map(({ id, label }) => (
            <li key={id}>
              <i className={`pad slot-${id}`} aria-hidden="true" />
              {label}
            </li>
          ))}
        </ul>
      </aside>
    </main>
  );
}
