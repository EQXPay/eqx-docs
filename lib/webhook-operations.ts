export const webhookOperations = [
  { id: 'create-webhook', name: 'Create Webhook', method: 'POST', description: 'Register a destination URL and choose which events to receive.' },
  { id: 'update-webhook', name: 'Update Webhook', method: 'PUT', description: 'Change an existing subscription’s destination or events.' },
  { id: 'delete-webhook', name: 'Delete Webhook', method: 'DELETE', description: 'Remove a subscription and stop future deliveries to it.' },
  { id: 'list-webhooks', name: 'List Webhooks', method: 'GET', description: 'View the webhook subscriptions for your workspace.' },
];
