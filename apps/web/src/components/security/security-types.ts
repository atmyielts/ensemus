export type SecretState = {
  status: 'idle' | 'ready' | 'error';
  error?: string;
  totpURI?: string;
  secret?: string;
  backupCodes?: readonly string[];
};
export type NameState = { error?: 'name' | 'rate' | 'failed'; name?: string };
