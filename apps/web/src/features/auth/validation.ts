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
    errors.name = "Name is required";
  }
  if (!isValidEmail(values.email)) {
    errors.email = "Invalid email";
  }
  if (values.password.length < 8) {
    errors.password = "Minimum 8 characters";
  }

  return errors;
}
