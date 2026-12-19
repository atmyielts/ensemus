import { notFound } from 'next/navigation';

export const metadata = { title: 'Not found | Ensemus' };

// Every address that no other route answers: a real 404, in the website's frame.
export default function UnknownAddress() {
  notFound();
}
