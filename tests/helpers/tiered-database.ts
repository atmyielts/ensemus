// The application as it runs: what a person does goes through the web tier's login, and what a service does
// through the platform worker's. Since 0844 a service context on the web tier's login is nobody, so a suite
// that plays both parts with one handle opens this instead of `openAppDatabase(urls.app())`. A suite about
// what one login is refused still opens that login by itself.
import { openAppDatabase, type Tx } from '@ensemus/database';
import { AppDatabase } from '../../packages/database/src/tenant';
import { urls } from './stack';

class TieredDatabase extends AppDatabase {
  readonly #web: AppDatabase;
  readonly #worker: AppDatabase;
  constructor(web: AppDatabase, worker: AppDatabase) {
    // Every query runs through `transaction` below, so the inherited handle is never used.
    super(undefined as never);
    this.#web = web;
    this.#worker = worker;
  }
  override transaction<T>(
    bindings: Record<string, string>,
    fn: (tx: Tx) => Promise<T>,
  ): Promise<T> {
    const login = bindings['app.actor_type'] === 'service' ? this.#worker : this.#web;
    return login.transaction(bindings, fn);
  }
}

export function openTieredAppDatabase(options: { max?: number } = {}) {
  const web = openAppDatabase(urls.app(), options);
  const worker = openAppDatabase(urls.worker(), options);
  return {
    db: new TieredDatabase(web.db, worker.db),
    close: async () => {
      await web.close();
      await worker.close();
    },
  };
}
