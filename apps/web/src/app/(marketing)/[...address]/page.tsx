import { notFound } from 'next/navigation';
import { siteLanguage } from '@/server/marketing';

export async function generateMetadata() {
  const { t } = await siteLanguage();
  return { title: `${t('Not found')} | Ensemus` };
}

// Every address that no other route answers: a real 404, in the website's frame.
export default function UnknownAddress() {
  notFound();
}
