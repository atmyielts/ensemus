'use client';

import { useRouter } from 'next/navigation';
import { useState, useSyncExternalStore } from 'react';
import { Button } from '@/components/ui/button';
import { ErrorNotice } from '@/components/ui';
import { addPushChannelAction } from '@/server/alert-actions';
import { useText } from '@/components/words';

const subscribe = () => () => undefined;
const supported = () =>
  'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const onServer = () => false;

function keyBytes(base64url: string): Uint8Array<ArrayBuffer> {
  const padded = base64url.replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(padded + '='.repeat((4 - (padded.length % 4)) % 4));
  const bytes = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i += 1) bytes[i] = raw.charCodeAt(i);
  return bytes;
}

/**
 * Turns on alerts in this browser: the person allows notifications, the browser makes a subscription for
 * this site, and only that subscription is saved. It needs JavaScript, and says so when there is none.
 */
export function PhoneAlerts({
  organizationId,
  publicKey,
  failed,
}: {
  organizationId: string;
  publicKey: string;
  /** What to say when the browser refuses, in the person's language when that is not English. */
  failed?: string;
}) {
  const t = useText('alerts');
  const router = useRouter();
  const canPush = useSyncExternalStore(subscribe, supported, onServer);
  const [state, setState] = useState<{
    busy?: boolean;
    code?: string | undefined;
    message?: string | undefined;
    denied?: boolean;
  }>({});

  async function turnOn() {
    setState({ busy: true });
    try {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        setState({ denied: true });
        return;
      }
      const registration = await navigator.serviceWorker.register('/alerts-sw.js', { scope: '/' });
      await navigator.serviceWorker.ready;
      const subscription =
        (await registration.pushManager.getSubscription()) ??
        (await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: keyBytes(publicKey),
        }));
      const { endpoint, keys } = subscription.toJSON();
      const result = await addPushChannelAction(organizationId, { endpoint, keys });
      if (result.code) setState({ code: result.code, message: result.message });
      else {
        setState({});
        router.refresh();
      }
    } catch {
      setState({ code: 'INVALID_INPUT', message: failed });
    }
  }

  if (!canPush)
    return (
      <p className="muted">
        {t(
          'This browser cannot get alerts. On an iPhone, add Ensemus to your Home Screen from the Share menu, then open it from there and try again.',
        )}
      </p>
    );
  return (
    <div className="fields">
      <ErrorNotice code={state.code} message={state.message} />
      {state.denied && (
        <p className="notice" role="status">
          {t(
            'Notifications are blocked for this site. Allow them in your browser’s settings, then try again.',
          )}
        </p>
      )}
      <div>
        <Button type="button" onClick={turnOn} disabled={state.busy}>
          {state.busy ? t('Turning on') : t('Get alerts on this device')}
        </Button>
      </div>
    </div>
  );
}
