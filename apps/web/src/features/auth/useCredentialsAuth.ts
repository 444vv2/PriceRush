"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { returnPathFromUrl } from "@/lib/return-path";
import {
  loginWithCredentials,
  registerWithCredentials,
  AuthApiError,
} from "./api";
import {
  validateCredentials,
  type CredentialsFormErrors,
  type CredentialsFormValues,
} from "./validation";

type Mode = "login" | "register";

const INITIAL_VALUES: CredentialsFormValues = {
  name: "",
  email: "",
  password: "",
};

/** The api answers in English, for developers. */
const ERROR_TEXTS: Record<number, string> = {
  401: "Неправильна пошта або пароль.",
  409: "Акаунт із такою поштою вже є. Увійдіть або вкажіть іншу пошту.",
};

export function useCredentialsAuth(mode: Mode) {
  const router = useRouter();
  const [values, setValues] = useState<CredentialsFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<CredentialsFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const setField = (field: keyof CredentialsFormValues) => (value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const validationErrors = validateCredentials(values, mode);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      if (mode === "register") {
        await registerWithCredentials(values);
      } else {
        await loginWithCredentials(values);
      }
      router.push(returnPathFromUrl());
      router.refresh();
    } catch (error) {
      setFormError(
        (error instanceof AuthApiError && ERROR_TEXTS[error.status]) ||
          "Щось пішло не так. Спробуйте ще раз.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return { values, errors, formError, isSubmitting, setField, handleSubmit };
}
