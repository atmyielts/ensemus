import { randomUUID } from 'node:crypto';
import { KeptInput } from '@/components/kept-field';
import { SubmitButton } from '@/components/submit-button';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { ENGLISH, type Text } from '@/lib/text';
import { storedWords } from '../words';

export function ShareFileForm({
  action,
  grantId,
  files,
  t = ENGLISH,
}: {
  action: (data: FormData) => Promise<void>;
  grantId: string;
  files: readonly { id: string; name: string; classification: string }[];
  t?: Text;
}) {
  return (
    <section className="card min-w-0" aria-labelledby="send-shared-file">
      <h2 id="send-shared-file">{t('Send a file')}</h2>
      {files.length === 0 ? (
        <p className="m-0 text-sm text-muted-foreground">
          {t('No recent work files are available within this grant’s classification limit.')}
        </p>
      ) : (
        <form action={action} className="grid max-w-xl min-w-0 gap-3">
          <input type="hidden" name="operation" value="send" />
          <input type="hidden" name="kind" value="artifact" />
          <input type="hidden" name="requestKey" value={randomUUID()} />
          <div className="grid min-w-0 gap-2">
            <Label htmlFor="share-picked-file">{t('Work file')}</Label>
            <NativeSelect id="share-picked-file" name="artifactId" required defaultValue="">
              <option value="" disabled>
                {t('Choose a file')}
              </option>
              {files.map((file) => (
                <option key={file.id} value={file.id}>
                  {file.name} · {storedWords(file.classification, t)}
                </option>
              ))}
            </NativeSelect>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="share-file-title">{t('File name to share')}</Label>
            <KeptInput
              keep={'share-file-title-' + grantId}
              name="title"
              id="share-file-title"
              maxLength={200}
              required
            />
          </div>
          <div>
            <SubmitButton working={t('Queuing file')}>{t('Queue file')}</SubmitButton>
          </div>
        </form>
      )}
    </section>
  );
}
