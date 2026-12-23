import { Link } from 'react-router-dom';
import { api } from '../api.js';
import AuthForm from '../components/AuthForm.jsx';

const FIELDS = [
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  { name: 'password', label: 'Password', type: 'password', autoComplete: 'current-password' },
];

function validate({ email, password }) {
  const errors = {};
  if (!email.trim()) errors.email = 'Please enter your email.';
  if (!password) errors.password = 'Please enter your password.';
  return errors;
}

export default function LoginPage() {
  return (
    <AuthForm
      title="Log in"
      fields={FIELDS}
      validate={validate}
      submit={api.login}
      submitLabel="Log in"
      footer={
        <>
          New here? <Link to="/register">Create an account</Link>
        </>
      }
    />
  );
}
