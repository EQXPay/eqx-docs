import { events } from '@/webhooks/events.json';

const executionId = '6b492f9f-735e-4cb1-a870-55fb1b8eb519';

const examplePayloads: Record<string, Record<string, unknown>> = {
  'retail.transaction.committed': {
    quote_id: '35a4324f-4a9f-492a-b1d1-100c4cb4b934',
    status: 'PROCESSING',
    processing_mode: 'AUTO',
    policy_reason_codes: [],
  },
  'retail.payout.dispatched': {
    execution_id: executionId,
    provider_reference: 'payout-example-42',
    provider_status: 'pending',
  },
  'retail.payout.completed': {
    execution_id: executionId,
    provider_reference: 'payout-example-42',
    actual_consumed_amount: '100.00',
  },
  'retail.payout.failed': {
    execution_id: executionId,
    reason_code: 'PROVIDER_FAILURE',
    provider_status: 'failed',
  },
  'retail.payout.reconciliation_required': {
    execution_id: executionId,
    provider_status: 'unknown',
  },
  'settlement.request.created': {
    settlement_rail: 'BANK_TRANSFER',
    asset: 'USDC',
    requested_amount: '100.00',
    status: 'PENDING',
    processing_mode: 'AUTO',
    policy_reason_codes: [],
  },
  'deposit.credited': {
    flow: 'USER_AUTOCONVERT',
    currency: 'USDC',
    net_amount: '100.00',
    source: 'ONCHAIN',
    external_reference: null,
  },
};

export const webhookEvents = events.map(event => ({
  ...event,
  anchor: 'event-' + event.event.replace(/[._]/g, '-'),
  example: examplePayloads[event.event],
  payload: event.payload.map(field =>
    event.event === 'deposit.credited' && field.name === 'flow'
      ? { ...field, description: 'Funding flow applied. The current deposit-credit producer sends `USER_AUTOCONVERT`.' }
      : field,
  ),
}));

export const completedPayoutDelivery = {
  event: 'retail.payout.completed',
  entity_table: 'raw_retail_payout_transactions',
  entity_id: '5d699e2a-be27-45c3-a6e3-876cff31c995',
  payload: examplePayloads['retail.payout.completed'],
  attempt_number: 1,
  request_id: null,
  correlation_id: null,
};
