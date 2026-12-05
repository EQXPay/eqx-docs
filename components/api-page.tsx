'use client';

import { createContext, useContext, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import Link from 'next/link';
import { createOpenAPIPage, type OpenAPIPageProps } from 'fumadocs-openapi/ui';
import PlaygroundClient from 'fumadocs-openapi/ui/playground/client';

const EndpointContext = createContext<{
  intro: ReactNode;
  sandboxUrl?: string;
  setLocalSandbox: (url: string | undefined) => void;
  canChangeSandbox: boolean;
}>({
  intro: null,
  setLocalSandbox() {},
  canChangeSandbox: false,
});

function SandboxSetup() {
  const { setLocalSandbox } = useContext(EndpointContext);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState(false);

  function selectSandbox(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = String(new FormData(event.currentTarget).get('sandbox') ?? '').trim();
    const url = URL.parse(input);
    if (!url || url.protocol !== 'https:' || url.username || url.password || url.search || url.hash ||
        url.origin === window.location.origin) {
      setError(true);
      return;
    }
    setLocalSandbox(url.origin + url.pathname.replace(/\/+$/, ''));
  }

  if (!showForm) {
    return <button type="button" className="cta-secondary mt-3 w-full justify-center" onClick={() => setShowForm(true)}>Try in Playground</button>;
  }

  return (
    <form className="not-prose mt-3 space-y-3 rounded-lg border bg-fd-card p-3" onSubmit={selectSandbox}>
      <label className="block text-sm font-medium">
        Sandbox base URL
        <input
          className="mt-1 block min-h-11 w-full rounded-md border bg-fd-background px-2 font-mono text-sm"
          name="sandbox"
          type="url"
          autoComplete="off"
          required
        />
      </label>
      <p className="text-sm text-fd-muted-foreground">Use the HTTPS base URL EQX issued during sandbox onboarding. Enter only sandbox credentials in the playground.</p>
      {error && <p role="alert" className="text-sm text-fd-foreground">Enter an HTTPS sandbox URL without credentials, a query, or a fragment.</p>}
      <div className="flex flex-wrap gap-2">
        <button type="submit" className="cta-primary">Use sandbox</button>
        <button type="button" className="cta-secondary" onClick={() => { setError(false); setShowForm(false); }}>Cancel</button>
      </div>
    </form>
  );
}

function SandboxPlayground() {
  const { sandboxUrl } = useContext(EndpointContext);
  if (!sandboxUrl) return null;

  return (
    <PlaygroundClient
      className="eqx-playground-trigger"
      transformAuthInputs={fields => fields.map(field => ({
        ...field,
        storageKey: `eqx-docs:sandbox:${sandboxUrl}:${field.schemeId}`,
      }))}
      fetchOptions={{
        onRequestInit: init => ({ ...init, credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer' }),
      }}
    />
  );
}

function EndpointLayout({ details, examples, playground }: {
  details: ReactNode;
  examples: ReactNode;
  playground: ReactNode;
}) {
  const { intro, sandboxUrl, canChangeSandbox, setLocalSandbox } = useContext(EndpointContext);
  return (
    <div className="eqx-endpoint-layout">
      <section className="eqx-endpoint-details" aria-label="Endpoint details">
        {intro}
        {details}
      </section>
      <aside className="eqx-endpoint-console" aria-label="Request and response">
        <div className="eqx-console-heading not-prose">
          <span>Request and response</span>
          <span className="eqx-sandbox-label">{sandboxUrl ? 'Sandbox' : 'Examples'}</span>
        </div>
        {sandboxUrl ? (
          <>
            {canChangeSandbox && (
              <p className="eqx-examples-note not-prose">
                <code>{sandboxUrl}</code>{' '}
                <button type="button" className="underline underline-offset-2" onClick={() => setLocalSandbox(undefined)}>
                  Change sandbox URL
                </button>
              </p>
            )}
            {playground}
          </>
        ) : (
          <>
            <SandboxSetup />
            <p className="eqx-examples-note not-prose">
              Use your sandbox base URL in place of <code>https://example.com</code>.{' '}
              <Link href="/docs/quickstart#before-you-begin">Get sandbox access</Link>
            </p>
          </>
        )}
        <p className="eqx-examples-note not-prose">
          <Link href="/docs/operations/environments">Production and sandbox URLs</Link>
        </p>
        {examples}
      </aside>
    </div>
  );
}

const ReferenceOperation = createOpenAPIPage({
  playground: {
    render: () => <SandboxPlayground />,
  },
  content: {
    renderOperationLayout({ header, description, authSchemes, parameters, body, responses, callbacks, apiExample, apiPlayground }) {
      return (
        <EndpointLayout
          details={<>{header}{description}{authSchemes}{parameters}{body}{responses}{callbacks}</>}
          examples={apiExample}
          playground={apiPlayground}
        />
      );
    },
  },
});

export function OpenAPIPage({ intro, sandboxUrl: configuredSandbox, ...props }: Extract<OpenAPIPageProps, { payload: unknown }> & {
  intro: ReactNode;
  sandboxUrl?: string;
}) {
  const [localSandbox, setLocalSandbox] = useState<string>();
  const sandboxUrl = configuredSandbox ?? localSandbox;
  const bundled = props.payload.bundled;
  const payload = useMemo(() => ({
    bundled: bundled && localSandbox ? { ...bundled, servers: [{ url: localSandbox }] } : bundled,
  }), [bundled, localSandbox]);

  return (
    <EndpointContext.Provider value={{ intro, sandboxUrl, setLocalSandbox, canChangeSandbox: !configuredSandbox }}>
      <ReferenceOperation key={sandboxUrl ?? 'examples'} {...props} payload={payload} />
    </EndpointContext.Provider>
  );
}
