import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import Field from './Field.jsx';

/** A password input with a button to show or hide what was typed. */
export default function PasswordField(props) {
  const [isVisible, setIsVisible] = useState(false);
  const Icon = isVisible ? EyeOff : Eye;

  return (
    <Field
      {...props}
      type={isVisible ? 'text' : 'password'}
      action={
        <button
          type="button"
          className="icon-button"
          aria-label={isVisible ? 'Hide password' : 'Show password'}
          onClick={() => setIsVisible(!isVisible)}
        >
          <Icon size={18} aria-hidden="true" />
        </button>
      }
    />
  );
}
