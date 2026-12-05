'use client';

import { createContext, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { useServer } from 'fumadocs-openapi';
import { createOpenAPIPage, type OpenAPIPageProps } from 'fumadocs-openapi/ui';
import PlaygroundClient from 'fumadocs-openapi/ui/playground/client';

const sandboxBaseUrl = 'https://sandbox.api.eqxpay.io';
const productionBaseUrl = 'https://api.eqxpay.io';

const EndpointContext = createContext<{
  intro: ReactNode;
  environmentSelect: ReactNode;
  productionSelected: boolean;
}>({
  intro: null,
  environmentSelect: null,
  productionSelected: false,
});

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
  const { productionSelected } = useContext(EndpointContext);
  const { server } = useServer();
  if (productionSelected || !server) return null;

  return (
    <PlaygroundClient
      className="eqx-playground-trigger"
      transformAuthInputs={fields => fields.map(field => ({
        ...field,
        storageKey: `eqx-docs:sandbox:${server.url}:${field.schemeId}`,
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
  const { intro, environmentSelect, productionSelected } = useContext(EndpointContext);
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
        ) : playground}
        <p className="eqx-examples-note not-prose">
          {!productionSelected && <><Link href="/docs/quickstart#before-you-begin">Get sandbox access</Link>{' · '}</>}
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
  const [productionSelected, setProductionSelected] = useState(false);
  const restoreSelectFocus = useRef(false);
  const sandboxUrl = configuredSandbox ?? sandboxBaseUrl;
  const exampleUrl = productionSelected ? productionBaseUrl : sandboxUrl;
  const bundled = props.payload.bundled;
  const payload = useMemo(() => ({
    bundled: bundled && { ...bundled, servers: [{ url: exampleUrl }] },
  }), [bundled, exampleUrl]);
  const environmentSelect = (
    <select
      aria-label="API environment"
      className="min-h-11 cursor-pointer rounded-lg border bg-fd-card px-2 text-sm font-medium text-fd-foreground"
      value={exampleUrl}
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
      <option value={sandboxUrl}>Sandbox</option>
      <option value={productionBaseUrl}>Production</option>
    </select>
  );

  return (
    <EndpointContext.Provider value={{ intro, environmentSelect, productionSelected }}>
      <ReferenceOperation key={exampleUrl} {...props} payload={payload} />
    </EndpointContext.Provider>
  );
}
