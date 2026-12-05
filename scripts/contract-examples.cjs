// Illustrative sandbox values. Field names follow RetailOfframpService and its DTOs.
const recipient = '5d467a79-094b-4198-9401-719c90b32026';
const quoteId = 'b48ea8d3-5d41-4105-b781-27e7fa232026';
const quoteRequest = {
  market: 'KE', source_asset: 'USDC', source_amount: '100.00',
  payout_method: 'MOBILE_MONEY', beneficiary_id: recipient,
};
const quoteResponse = {
  data: {
    quote_id: quoteId,
    market: quoteRequest.market,
    source_asset: quoteRequest.source_asset,
    source_amount: quoteRequest.source_amount,
    fiat_currency: 'KES',
    quoted_payout_amount: '13050.00',
    quoted_rate: '130.50',
    payout_method: quoteRequest.payout_method,
    expires_at: '2026-12-05T12:01:30.000Z',
  },
};

function addContractExamples(paths) {
  const routes = paths['/v1/api/routes']?.get;
  if (routes) {
    routes.description = 'Lists available send routes by market, fiat currency, source asset, network, and payout method. Use this before creating a quote to choose the route you want to offer. The example is illustrative.';
    routes.responses['200'].content = {
      'application/json': {
        schema: {
          type: 'object',
          required: ['data', 'page'],
          properties: {
            data: {
              type: 'array',
              items: {
                type: 'object',
                required: ['market', 'fiat_currency', 'source_asset', 'network', 'payout_method', 'enabled'],
                properties: {
                  market: { type: 'string', description: 'Destination market code.' },
                  fiat_currency: { type: 'string', description: 'Local currency paid to the recipient.' },
                  source_asset: { type: 'string', description: 'Stablecoin used to fund the send.' },
                  network: { type: 'string', description: 'Network for the source asset.' },
                  payout_method: { type: 'string', enum: ['MOBILE_MONEY', 'BANK_TRANSFER'] },
                  enabled: { type: 'boolean' },
                },
              },
            },
            page: {
              type: 'object',
              required: ['next_cursor', 'has_more'],
              properties: {
                next_cursor: { type: 'string', nullable: true },
                has_more: { type: 'boolean' },
              },
            },
          },
        },
        example: {
          data: [{
            market: 'MW', fiat_currency: 'MWK', source_asset: 'USDT', network: 'TRON',
            payout_method: 'MOBILE_MONEY', enabled: true,
          }],
          page: { next_cursor: null, has_more: false },
        },
      },
    };
  }

  const quote = paths['/v1/api/quotes']?.post;
  if (quote) {
    quote.description = 'Quotes a conversion for a recipient and a supported route. Check the amount and expiration before committing the send. Rates shown in examples are illustrative.';
    quote.requestBody.content['application/json'].example = quoteRequest;
    quote.responses['201'].content = {
      'application/json': {
        schema: {
          type: 'object',
          required: ['data'],
          properties: {
            data: {
              type: 'object',
              properties: Object.fromEntries(
                Object.entries(quoteResponse.data).map(([field, example]) => [field, { type: 'string', example }]),
              ),
            },
          },
        },
        example: quoteResponse,
      },
    };
  }

  const commit = paths['/v1/api/transactions/commit']?.post;
  if (commit) {
    commit.description = 'Commits an unexpired quote and reserves liquidity. Track the returned transaction ID to confirm the outcome.';
    commit.requestBody.content['application/json'].example = { quote_id: quoteId, beneficiary_id: recipient };
  }
}
module.exports = { addContractExamples };
