'use client';

import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { FormField } from '@/components/ui/FormField';
import { useCredentialsAuth } from '../useCredentialsAuth';

interface CredentialsFormProps {
  mode: 'login' | 'register';
}

export function CredentialsForm({ mode }: CredentialsFormProps) {
  const { values, errors, formError, isSubmitting, setField, handleSubmit } = useCredentialsAuth(mode);

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      {mode === 'register' && (
        <FormField label="Ім’я" htmlFor="name" error={errors.name}>
          <Input
            id="name"
            value={values.name}
            onChange={(e) => setField('name')(e.target.value)}
            autoComplete="name"
          />
        </FormField>
      )}

      <FormField label="Пошта" htmlFor="email" error={errors.email}>
        <Input
          id="email"
          type="email"
          value={values.email}
          onChange={(e) => setField('email')(e.target.value)}
          autoComplete="email"
        />
      </FormField>

      <FormField label="Пароль" htmlFor="password" error={errors.password}>
        <Input
          id="password"
          type="password"
          value={values.password}
          onChange={(e) => setField('password')(e.target.value)}
          autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
        />
      </FormField>

      {formError && <p role="alert" className="text-sm text-danger">{formError}</p>}

      <Button type="submit" className="w-full" isLoading={isSubmitting}>
        {mode === 'register' ? 'Зареєструватися' : 'Увійти'}
      </Button>
    </form>
  );
}
