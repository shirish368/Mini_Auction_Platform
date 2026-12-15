import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Input } from '../common/Input';

export function PasswordInput({ id, hasError, ...props }) {
  const [visible, setVisible] = useState(false);

  return (
    <Input
      id={id}
      type={visible ? 'text' : 'password'}
      hasError={hasError}
      rightAdornment={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted hover:text-ink transition-colors"
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      }
      {...props}
    />
  );
}
