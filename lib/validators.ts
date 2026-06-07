export const validateEmail = (value: string) =>
  /^\S+@\S+\.\S+$/.test(value);

export const validatePhone = (value: string) =>
  /^(\+62|62|0)8[1-9][0-9]{7,11}$/.test(value);

export const required = (value: string) => value.trim().length > 0;
