import { Link } from 'react-router-dom';
import { MIN_PASSWORD_LENGTH, validateRegistration } from '../../../shared/users.js';
import { api } from '../api.js';
import AuthForm from '../components/AuthForm.jsx';

const FIELDS = [
  { name: 'name', label: 'Name', autoComplete: 'name' },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  {
    name: 'password',
    label: `Password (at least ${MIN_PASSWORD_LENGTH} characters)`,
    type: 'password',
    autoComplete: 'new-password',
  },
];

export default function RegisterPage() {
  return (
    <AuthForm
      title="Create your account"
      fields={FIELDS}
      validate={validateRegistration}
      submit={api.register}
      submitLabel="Create account"
      footer={
        <>
          Already registered? <Link to="/login">Log in</Link>
        </>
      }
    />
  );
}
