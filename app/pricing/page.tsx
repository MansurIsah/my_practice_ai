import { initializePayment } from "../actions/payments";

export default function PricingPage() {
  return (
    <main>
      <h1>Pricing</h1>

      <div>
        <h2>Free</h2>

        <p>₦0/month</p>

        <ul>
          <li>Basic Features</li>
          <li>100 Messages</li>
        </ul>
      </div>

      <hr />

      <div>
        <h2>Pro</h2>

        <p>₦5,000/month</p>

        <ul>
          <li>Unlimited Messages</li>
          <li>Priority AI</li>
          <li>File Uploads</li>
        </ul>

        <form action={initializePayment}>
          <button type="submit">
            Upgrade to Pro
          </button>
        </form>
      </div>
    </main>
  );
}