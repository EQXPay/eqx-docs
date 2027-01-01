import { Check } from 'lucide-react';

export function SendVisual() {
  return (
    <div className="home-visual home-visual-send" role="img" aria-label="Example quote: 100.00 USDC converts to MWK 173,850.00 for a mobile money recipient">
      <div className="home-slip">
        <div className="home-slip-row"><span>You send</span><strong>100.00 USDC</strong></div>
        <div className="home-slip-rate"><span>Example rate: 1 USDC = 1,738.50 MWK</span></div>
        <div className="home-slip-row"><span>Recipient gets</span><strong className="home-slip-total">MWK 173,850.00</strong><span>Mobile money</span></div>
        <div className="home-slip-steps"><span data-done>Quoted</span><span data-done>Committed</span><span>Paid out</span></div>
      </div>
    </div>
  );
}

export function ReceiveVisual() {
  return (
    <div className="home-visual home-visual-receive" role="img" aria-label="Example hosted checkout: a customer pays MWK 45,000.00 by mobile money">
      <div className="home-slip">
        <div className="home-slip-row"><span>Order 1042</span><strong className="home-slip-total">MWK 45,000.00</strong></div>
        <div className="home-pay-option" data-selected><span>Mobile money</span><Check size={16} /></div>
        <div className="home-pay-option"><span>Bank transfer</span></div>
        <div className="home-pay-button">Continue to pay</div>
      </div>
    </div>
  );
}

const deliveries = ['retail.transaction.committed', 'retail.payout.dispatched', 'retail.payout.completed'];

export function WebhookVisual() {
  return (
    <div className="home-visual home-visual-webhook" role="img" aria-label="Example webhook log: a send is committed, dispatched, then completed">
      <div className="home-slip home-log">
        <div className="home-log-head"><span>POST /your-webhook</span><span>X-EQX-Signature</span></div>
        {deliveries.map(event => (
          <div className="home-log-row" key={event}><code>{event}</code><span>200</span></div>
        ))}
      </div>
    </div>
  );
}
