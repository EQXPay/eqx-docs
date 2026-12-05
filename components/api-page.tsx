'use client';

import { createContext, useContext, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import Link from 'next/link';
import { useServer } from 'fumadocs-openapi';
import { createOpenAPIPage, type OpenAPIPageProps } from 'fumadocs-openapi/ui';
import PlaygroundClient from 'fumadocs-openapi/ui/playground/client';

const sandboxBaseUrl = 'https://sandbox.api.eqxpay.io';
const productionBaseUrl = 'https://api.eqxpay.io';
const productionHostname = new URL(productionBaseUrl).hostname;

const EndpointContext = createContext<{
  intro: ReactNode;
  environmentSelect: ReactNode;
  productionSelected: boolean;
  sandboxUrl?: string;
  setLocalSandbox: (url: string | undefined) => void;
  canChangeSandbox: boolean;
}>({
  intro: null,
  environmentSelect: null,
  productionSelected: false,
  setLocalSandbox() {},
  canChangeSandbox: false,
});

function SandboxSetup() {
  const { setLocalSandbox } = useContext(EndpointContext);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');

  function selectSandbox(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = String(new FormData(event.currentTarget).get('sandbox') ?? '').trim();
    const url = URL.parse(input);
    if (url?.hostname.replace(/\.$/, '') === productionHostname) {
      setError('Use a sandbox URL for the playground.');
      return;
    }
    if (!url || url.protocol !== 'https:' || url.username || url.password || url.search || url.hash ||
        url.origin === window.location.origin) {
      setError('Enter an HTTPS sandbox URL without credentials, a query, or a fragment.');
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
          defaultValue={sandboxBaseUrl}
          autoComplete="off"
          required
        />
      </label>
      <p className="text-sm text-fd-muted-foreground">Use the HTTPS base URL EQX issued during sandbox onboarding. Enter only sandbox credentials in the playground.</p>
      {error && <p role="alert" className="text-sm text-fd-foreground">{error}</p>}
      <div className="flex flex-wrap gap-2">
        <button type="submit" className="cta-primary">Use sandbox</button>
        <button type="button" className="cta-secondary" onClick={() => { setError(''); setShowForm(false); }}>Cancel</button>
      </div>
    </form>
  );
}

export function EndpointAddress({ method, path }: { method: string; path: string }) {
  const { server } = useServer();
  return (
    <div className="eqx-endpoint-address" role="group" aria-label="Endpoint address">
      <span className="eqx-http-method" data-method={method}>{method.toUpperCase()}</span>
      <code>{server?.url}{path}</code>
    </div>
  );
}

function SandboxPlayground() {
  const { productionSelected, sandboxUrl } = useContext(EndpointContext);
  if (productionSelected || !sandboxUrl) return null;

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
  const { intro, environmentSelect, productionSelected, sandboxUrl, canChangeSandbox, setLocalSandbox } = useContext(EndpointContext);
  return (
    <div className="eqx-endpoint-layout">
      <section className="eqx-endpoint-details" aria-label="Endpoint details">
        {intro}
        {details}
      </section>
      <aside className="eqx-endpoint-console" aria-label="Request and response">
        <div className="eqx-console-heading not-prose">
          <span>Request and response</span>
          {environmentSelect}
        </div>
        {productionSelected ? (
          <p className="eqx-examples-note not-prose">Switch to Sandbox to use the playground.</p>
        ) : sandboxUrl ? (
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
  const [productionSelected, setProductionSelected] = useState(false);
  const restoreSelectFocus = useRef(false);
  const sandboxUrl = configuredSandbox ?? localSandbox;
  const exampleUrl = productionSelected ? productionBaseUrl : (sandboxUrl ?? sandboxBaseUrl);
  const bundled = props.payload.bundled;
  const payload = useMemo(() => ({
    bundled: bundled && { ...bundled, servers: [{ url: exampleUrl }] },
  }), [bundled, exampleUrl]);
  const environmentSelect = (
    <select
      aria-label="API environment"
      className="min-h-11 cursor-pointer rounded-lg border bg-fd-card px-2 text-sm font-medium text-fd-foreground"
      value={productionSelected ? productionBaseUrl : sandboxBaseUrl}
      onChange={event => {
        restoreSelectFocus.current = true;
        setProductionSelected(event.currentTarget.value === productionBaseUrl);
      }}
      ref={node => {
        if (node && restoreSelectFocus.current) {
          restoreSelectFocus.current = false;
          node.focus();
        }
      }}
    >
      <option value={sandboxBaseUrl}>Sandbox</option>
      <option value={productionBaseUrl}>Production</option>
    </select>
  );

  return (
    <EndpointContext.Provider value={{ intro, environmentSelect, productionSelected, sandboxUrl, setLocalSandbox, canChangeSandbox: !configuredSandbox }}>
      <ReferenceOperation key={exampleUrl} {...props} payload={payload} />
    </EndpointContext.Provider>
  );
}
