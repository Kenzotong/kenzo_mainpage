// pages/contact.js — contact details now live on the About page.
// This keeps old /contact links working by sending visitors there.
import { useEffect } from 'react';
import { useRouter } from 'next/router';

export default function ContactRedirect() {
  const router = useRouter();
  useEffect(() => { router.replace('/about'); }, [router]);
  return null;
}
