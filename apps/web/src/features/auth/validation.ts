const MAX_PASSWORD_BYTES = 72; // the api refuses more; a Cyrillic letter takes two

export function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export interface CredentialsFormValues {
  name: string;
  email: string;
  password: string;
}

export type CredentialsFormErrors = Partial<
  Record<keyof CredentialsFormValues, string>
>;

export function validateCredentials(
  values: CredentialsFormValues,
  mode: "login" | "register",
): CredentialsFormErrors {
  const errors: CredentialsFormErrors = {};

  if (mode === "register" && !values.name.trim()) {
    errors.name = "Введіть ім’я";
  }
  if (!isValidEmail(values.email)) {
    errors.email = "Перевірте адресу пошти";
  }
  if (values.password.length < 8) {
    errors.password = "Щонайменше 8 символів";
  }
  if (mode === "register" && new TextEncoder().encode(values.password).length > MAX_PASSWORD_BYTES) {
    errors.password = "Задовгий пароль: щонайбільше 72 латинські літери або 36 українських";
  }

  return errors;
}
