import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { DEMO_USER, MIN_PASSWORD_LENGTH, validateRegistration } from '../../../shared/users.js';
import { useAuth } from '../AuthContext.jsx';
import { api } from '../api.js';
import Field from '../components/Field.jsx';
import Logo from '../components/Logo.jsx';
import PasswordField from '../components/PasswordField.jsx';

function validateLogin({ email, password }) {
  const errors = {};
  if (!email.trim()) errors.email = 'Please enter your email.';
  if (!password) errors.password = 'Please enter your password.';
  return errors;
}

/** Log in and sign up share this page, so what was typed stays when switching between them. */
export default function AuthPage({ mode }) {
  const { setUser } = useAuth();
  const isDemo = Boolean(useLocation().state?.demo);
  const [values, setValues] = useState({
    name: '',
    email: isDemo ? DEMO_USER.email : '',
    password: isDemo ? DEMO_USER.password : '',
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const isRegistering = mode === 'register';

  function clearErrors() {
    setErrors({});
    setFormError('');
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    clearErrors();
    const problems = isRegistering ? validateRegistration(values) : validateLogin(values);
    setErrors(problems);
    if (Object.keys(problems).length > 0) return;

    setIsSaving(true);
    try {
      setUser(isRegistering ? await api.register(values) : await api.login(values));
    } catch (error) {
      setErrors(error.fields);
      if (Object.keys(error.fields).length === 0) setFormError(error.message);
      setIsSaving(false);
    }
  }

  return (
    <main className="auth">
      <Link to="/" aria-label="Sweety home page">
        <Logo />
      </Link>
      <div className="card auth-card">
        <nav className="segments" aria-label="Log in or sign up">
          <NavLink to="/login" onClick={clearErrors}>
            Log in
          </NavLink>
          <NavLink to="/register" onClick={clearErrors}>
            Sign up
          </NavLink>
        </nav>
        <h1>{isRegistering ? 'Create your account' : 'Welcome back'}</h1>
        {isDemo && !isRegistering && (
          <p className="note">The demo account is filled in. Just log in.</p>
        )}
        <form className="form" onSubmit={handleSubmit} noValidate>
          {formError && (
            <p className="alert" role="alert">
              {formError}
            </p>
          )}
          {isRegistering && (
            <Field
              label="Name"
              name="name"
              autoComplete="name"
              value={values.name}
              error={errors.name}
              onChange={handleChange}
            />
          )}
          <Field
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            value={values.email}
            error={errors.email}
            onChange={handleChange}
          />
          <PasswordField
            label={
              isRegistering ? `Password (${MIN_PASSWORD_LENGTH} characters or more)` : 'Password'
            }
            name="password"
            autoComplete={isRegistering ? 'new-password' : 'current-password'}
            value={values.password}
            error={errors.password}
            onChange={handleChange}
          />
          <button type="submit" className="button button-large" disabled={isSaving}>
            {isRegistering ? 'Create account' : 'Log in'}
          </button>
        </form>
      </div>
    </main>
  );
}
