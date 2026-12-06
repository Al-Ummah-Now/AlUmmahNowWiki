[← Epics](README.md) · [Decisions](decisions.md) · [Home](../README.md)

# Crypto payments: the optional "onchain" provider, off by default

| | |
|---|---|
| **ID** | `AUN-CRYPTO` |
| **Owning repos** | [AlUmmahNow](../repos/AlUmmahNow.md) (shared-types, api-videos, admin-api, admin-web, web, a new `contracts` package), [AlUmmahNowCore](../repos/AlUmmahNowCore.md), [AlUmmahNowApple](../repos/AlUmmahNowApple.md), [AlUmmahNowAndroid](../repos/AlUmmahNowAndroid.md), [AlUmmahNowDesktop](../repos/AlUmmahNowDesktop.md), [AlUmmahNowUI](../repos/AlUmmahNowUI.md) (terms pages), [AlUmmahNowWiki](https://github.com/Al-Ummah-Now/AlUmmahNowWiki) |
| **Status** | **specified**. No code. The provider ships **off** in every environment. |
| **Last updated** | 2026-12-05 |
| **Origin** | The owner, 2026-12-05: *"spec it with crypto as an option that we can turn on as a provider off by default"*. Earlier in the same conversation: *"it doesn't need to be [a US company], and if it's with crypto, we don't care about the user hardships, it's not about ease of use it's about freedom"*. On subscriptions: *"the system is notified of a payment and gives subscription based on it"*. Recorded as [O46](decisions.md#o46-crypto-stablecoin-payments-are-an-optional-provider-off-by-default). |
| **Linear** | [AUN-882](https://linear.app/hamzalabs/issue/AUN-882) (stories AUN-883 to AUN-891) |

> **This page is a design plus research, not legal, tax or religious advice.** Every external fact has a source and the date it was read. Anything not confirmed on a primary source is marked **Unverified**. The legal, tax and religious points are questions for professionals ([§12](#12-legal-tax-and-religious-questions)), added to [AUN-MEMBERS §14](AUN-MEMBERS-creator-support.md#14-questions-for-a-lawyer-an-accountant-and-a-scholar). Nothing here goes live until they are answered and the contract has passed its audit.

## Goal

People can pay with a stablecoin from their own wallet. The provider is called **`onchain`**. It is one more provider in the [payments framework](AUN-SUBS-subscriptions-plan.md#payments-framework-shipped-off-by-default), next to PayGood. It covers two things:

- **Site-wide tier subscriptions.** The creator pays the organization's own wallet. The system sees the payment and grants the tier.
- **Creator support.** The viewer pays the creator's wallet directly, wallet to wallet. The organization never holds it.

It is **off by default**. A super admin turns it on in videos admin › Payments, like PayGood.

The point is freedom, not ease of use (owner, 2026-12-05). People who use it are expected to handle a wallet. We still make the flow as clear as we can.

## Decisions and constraints

Every existing decision stays.

- **An additional provider.** Nothing replaces PayGood ([P1](decisions.md#p1-first-paid-providers)). Cards keep going through PayGood's hosted checkout. Never Stripe ([T2](decisions.md#t2-billing-provider)).
- **Our own adapter, not a processor.** No third-party crypto processor is in the money path. Third parties are used only to *see* the chain (RPC and webhook vendors), and losing any of them never loses a payment ([§5](#5-detection)).
- **Off by default, admin-enabled.** The switch lives on the Payments page with the other providers. Turning it on is super admin only, audited, and needs a step-up, like every provider setting ([AUN-SUBS](AUN-SUBS-subscriptions-plan.md#payments-framework-shipped-off-by-default)).
- **The Upgrade page mode.** `onchain` counts as an enabled provider for [TIER-O35](decisions.md#tier-o35-the-upgrade-page-mode-has-two-inputs). If only `onchain` is on, the page is in **Pay** mode and offers only crypto.
- **Creator support stays a gift, 0% to the platform** ([O41](decisions.md#o41-creator-support-is-a-gift-0-to-the-platform-never-hold-funds)). The onchain path needs both the existing `creatorSupport` switch ([AUN-FEATURES](AUN-FEATURES-feature-switches.md)) **and** the `onchain` provider switch.
- **Non-custodial for creator support.** For card support the organization holds creators' money in trust ([O42](decisions.md#o42-paygood-collects-only-creators-paid-through-a-separate-payout-rail)). The onchain path is different: the money goes from the viewer's wallet to the creator's wallet in one transaction. The organization never holds it, and there is no hold, ledger balance or payout for it.
- **The owner never touches money** ([AUN-MEMBERS](AUN-MEMBERS-creator-support.md#decisions-and-constraints)). The organization's wallet keys are held by people on its finance list, never by the owner or tech staff. The gas relayer ([§8](#8-renewal)) holds only gas money.
- **No legal entity exists yet** ([SM-4](decisions.md#sm-4-legal-entity)). The organization's wallet can't exist before the organization. Until then the provider can run only on QA and test networks.
- **Always async** ([O26](decisions.md#o26-always-async-with-admin-visible-errors)). Every chain event goes through a queue with retry, backoff and a DLQ. Failures flag the videos admin **Errors** page with **Retry**.
- **Channel roles live in videos**, never in Auth RBAC ([O16](decisions.md#o16-channel-roles-separate-from-site-roles-only-super-admins-transfer-ownership)). Only the channel **owner** sets the channel's wallet.
- **Cost-conscious** ([O1](decisions.md#o1-cost-conscious-design)). No new Workers or databases beyond one scheduled poller. RPC vendors on free tiers where they suffice.

## 1. The provider

`onchain` implements the existing provider interface. Each method maps like this:

| Interface method | What `onchain` does |
|---|---|
| checkout | Creates an order in D1 and returns the payment details for the wallet ([§4](#4-checkout)) |
| webhook check | Checks the vendor's signature, then only queues a "look now" job. It never grants on its own ([§5](#5-detection)) |
| status | Reads the order and its chain events from D1 |
| cancel | Prepaid: nothing to cancel, the period ends. Monthly pull: marks the mandate cancelled and tells the user to revoke the allowance ([§8](#8-renewal)) |
| refund | Not automatic. Creates a refund request for the organization's finance people to send by hand, tiers only ([§7](#7-odd-cases)) |
| portal | Our own page: orders, transactions with explorer links, mandates and Revoke |
| price sync | Not needed. Prices are the tier's USD prices, paid 1:1 in a USD stablecoin |

The admin enables it on **videos admin › Payments › onchain**, with test/live mode like the other providers. Test mode uses testnets only.

## 2. The payment contract

One small contract, written by us, used for every payment.

```solidity
// Sketch, not final code.
event Paid(bytes32 indexed orderId, address indexed payer, address indexed recipient, address token, uint256 amount);

function pay(bytes32 orderId, address token, address recipient, uint256 amount) external;
// transferFrom(msg.sender → recipient, amount) in the same call, then emit Paid.
```

- **It never holds funds.** `pay` moves the token straight from the payer to the recipient with `transferFrom` and emits `Paid`. The contract's balance is always zero.
- **No admin key.** No owner, no pause, no upgrade proxy, no allowlist inside the contract. The token allowlist lives in our server, which simply ignores payments in tokens it doesn't accept ([§7](#7-odd-cases)).
- **Immutable.** A fix means deploying a new contract and adding its address in the admin. Old addresses stay watched until no order points at them.
- **The `Paid` event is the record.** The `orderId` ties the payment to our order. The event also carries the token, because one contract serves every allowlisted coin.
- **Approval step.** `transferFrom` needs the payer to approve the contract first. Where the token supports EIP-2612 `permit`, a `payWithPermit` variant does both in one transaction (USDC supports it; BOLD's support is **Unverified**).
- **The optional pull** (`collect`) is in the same contract ([§8](#8-renewal)).
- **One external security audit** before it is enabled anywhere except QA and test networks. The audit covers `pay`, `payWithPermit` and `collect`. Its report is published in the repo. Cost estimate: **Unverified**, get quotes.
- **QA and stage use testnets** (Ethereum Sepolia and Base Sepolia) with test tokens we deploy, so tests never use real money ([No paid spend in tests](../guides/testing.md)).

## 3. Coins and networks

Both are **admin-configurable allowlists**. Each entry is a (chain, token contract) pair with its decimals and an on/off switch. The admin can pause one coin at once, for example if it loses its peg. There is no price oracle: a USD stablecoin is accepted at face value, because an oracle would add a third party.

### 3.1 The options

| | USDC | Liquity BOLD |
|---|---|---|
| Issuer | Circle, a company | No issuer. Minted by borrowers against ETH collateral in immutable contracts |
| Can it be frozen? | **Yes.** The token contract has a blacklist; Circle may block an address "in extraordinary circumstances" and freeze USDC it believes is tied to illegal activity ([Circle USDC risk factors](https://www.circle.com/legal/usdc-risk-factors), accessed 2026-12-05). The first known freeze was in July 2020, at a law-enforcement request ([Yahoo/Decrypt](https://au.sports.yahoo.com/circle-confirms-freezing-100k-usdc-234105980.html), accessed 2026-12-05) | **No** freeze or blacklist function. "BOLD is immutable, unstoppable, and will run until Ethereum does" ([liquity.org/bold](https://www.liquity.org/bold), accessed 2026-12-05). "The contracts used to issue BOLD are immutable" ([Liquity docs](https://docs.liquity.org/v2-faq/bold-and-earn), accessed 2026-12-05). Bluechip rated BOLD A- in January 2026, citing no admin keys and no freeze ([Liquity blog](https://www.liquity.org/blog/bold-receives-a--rating-from-bluechip), accessed 2026-12-05) |
| US law | US payment stablecoin issuers must be able to "seize, freeze, burn" or block coins on a lawful order (GENIUS Act, [Public Law 119-27](https://www.congress.gov/119/plaws/publ27/PLAW-119publ27.htm), accessed 2026-12-05) | Has no permitted issuer. From July 2028 US "digital asset service providers" may not offer a payment stablecoin from a non-permitted issuer to US persons; self-custody and person-to-person transfers are exempt ([12 U.S.C. 5902](https://www.law.cornell.edu/uscode/text/12/5902), accessed 2026-12-05). Whether this reaches us is a lawyer question ([§12](#12-legal-tax-and-religious-questions)) |
| Interest | Circle earns interest on the reserves. In FY2025 reserve income was about 96% of its revenue (computed from $2.637 billion of $2.747 billion, Circle FY2025 results (`https://sec.gov/Archives/edgar/data/1876042/000187604226000032/final_circlereportsfourt.htm`), accessed 2026-12-05; the split is from secondary analysis, **Unverified** against the 10-K) | Borrowers pay interest at a rate they choose; 75% of each market's revenue goes to Stability Pool depositors, in BOLD ([Liquity docs](https://docs.liquity.org/v2-faq/bold-and-earn), accessed 2026-12-05). The coin itself is born from interest-bearing loans. A scholar question ([§12.3](#123-scholar)) |
| Liquidity | Very large: about $75 billion in circulation at the end of 2025 (Circle FY2025 results (`https://sec.gov/Archives/edgar/data/1876042/000187604226000032/final_circlereportsfourt.htm`), accessed 2026-12-05) | Small: about $30 million, nearly all on Ethereum (DefiLlama (`https://defillama.com/stablecoin/liquity-bold`), accessed 2026-12-05; a snapshot) |
| Status notes | Mature | liquity.org shows a banner "Liquity V2 is being relaunched" (accessed 2026-12-05). Sources disagree on the relaunch date (May 2025 or May 2026): **Unverified** ([Liquity redeployment post](https://www.liquity.org/blog/liquity-v2-redeployment), [Messari](https://messari.io/project/liquity-bold), accessed 2026-12-05). Check the deployed contract addresses before allowlisting |

| | Ethereum mainnet | Base |
|---|---|---|
| Who orders transactions | Thousands of independent validators | One sequencer, run by Coinbase. Coinbase "is solely responsible for ordering and batching transactions" ([Chainstack](https://chainstack.com/base-transaction-lifecycle-sequencer-finality-rpc/), accessed 2026-12-05). Base's own docs say "the sequencer" without naming who runs it ([Base finality](https://docs.base.org/specifications/transactions/transaction-finality.md), accessed 2026-12-05) |
| Finality | A checkpoint is final after two epochs; one epoch is 32 slots of 12 s ([ethereum.org PoS](https://ethereum.org/en/developers/docs/consensus-mechanisms/pos/), accessed 2026-12-05), so about 13 minutes | L2 block ~200 ms, posted to Ethereum ~2 minutes, final on Ethereum ~20 minutes ([Base finality](https://docs.base.org/specifications/transactions/transaction-finality.md), accessed 2026-12-05) |
| Network fee | Higher and variable | Low |
| BOLD | Native | Bridged through Chainlink CCIP ([Liquity blog](https://www.liquity.org/blog/liquity-adopts-the-chainlink-standard-for-cross-chain-interoperability-for-bold), accessed 2026-12-05). The bridge is one more party that can stop transfers: **Unverified** how |

### 3.2 Recommendation

**Default: BOLD on Ethereum mainnet.** It is the only pair with no issuer that can freeze, no admin key in the coin, and no single sequencer. That matches "it's about freedom".

**Second entry, off by default: USDC on Base.** Admins can turn it on for people who already hold USDC and want low fees. It is the most liquid option, and the least free: Circle can freeze it and Coinbase orders the transactions.

The trade-off, plainly:

- **Freedom:** BOLD on Ethereum > USDC on Ethereum > USDC on Base. BOLD on Base sits in between, because of the bridge.
- **Liquidity and low fees:** the reverse order.
- **The scholar may decide it.** If the scholar finds BOLD's interest-based minting worse than USDC's reserve interest ([§12.3](#123-scholar)), the default becomes USDC on Ethereum mainnet.

### 3.3 Wallets

| Way to pay | Third party needed? |
|---|---|
| **Injected wallet** (a browser extension, or the in-app browser of a mobile wallet), through EIP-1193 | **None.** The page talks to the wallet in the browser |
| **EIP-681 payment link and QR code**, for example `ethereum:<token>@<chainId>/transfer?address=<recipient>&uint256=<amount>` ([ERC-681](https://eips.ethereum.org/EIPS/eip-681), Final, accessed 2026-12-05) | **None.** Any wallet that reads the link opens with the payment filled in |
| **WalletConnect** (optional, admin switch, off by default) | **Yes:** WalletConnect's relay network and a project id |

The EIP-681 link uses the token's plain `transfer`, so it can't carry the `orderId` and doesn't go through our contract. The order matches it by exact amount, recipient and time instead: each order gets a unique amount in its last decimal places (for example $10.000137). The injected wallet path uses `pay` and is preferred. EIP-681 is the fallback for wallets with no browser.

## 4. Checkout

1. The user picks a tier and period (or a creator and an amount) and the coin and network.
2. The server creates an **order** in D1: account, recipient, amount, token, chain, kind (tier or support), and an expiry **30 minutes** later.
3. The page asks the wallet to sign the transaction with the order filled in: `pay(orderId, token, recipient, amount)`. The user sees the amount, the recipient and the network fee in their wallet before they sign.
4. The page shows "Waiting for the network" with the transaction link, and later "Done". The grant happens in the background ([§6](#6-grant-job)), so closing the page loses nothing.

**Recipients.** For a tier, the recipient is the organization's wallet set in the admin. For creator support, it is the channel's verified wallet ([§9](#9-creator-support-specifics)). The server sets the recipient. The page can't change it.

**Linking a wallet for creator support.** The supporter links their wallet once by **signing in with Ethereum** ([ERC-4361](https://eips.ethereum.org/EIPS/eip-4361), Final, accessed 2026-12-05). The signature proves they own the address. It moves no money and costs no fee. Settings › Support then shows their onchain gifts. A wallet can be unlinked at any time.

**Signed-in only.** Orders are for signed-in accounts, like every payment today.

## 5. Detection

Two sources feed **one idempotent store** and **one queue**.

- **Push.** An address/contract activity webhook from Alchemy or QuickNode, watching our contract and the recipient wallets. Its only job is to say "look now": it queues a scan of the block it names. A webhook alone never grants.
- **Our own poller.** A scheduled Worker runs `eth_getLogs` for the `Paid` event, and for token `Transfer` events to watched recipients (for EIP-681 payments), from a saved block checkpoint up to the newest block. It asks **2–3 RPC vendors plus public endpoints** for each range.
  - The checkpoint advances only after a vendor answered for the whole range.
  - Results from all vendors are merged.
  - Once a day it re-scans the last day with a vendor other than the one used most, to catch anything missed.

**The dedupe key is (chain, txHash, logIndex).** It is a unique key in D1. Every source inserts into the same table; the second insert does nothing.

**Losing a vendor never loses a payment.** The chain is the record. If every vendor is down, the checkpoint stops, and the poller catches up from it when one comes back. A payment made during the outage is found then.

**Vendor keys** go in Cloudflare Secrets Store and are never shown back ([§10](#10-admin)).

## 6. Grant job

One queued job per chain event.

1. **Wait for finality.** If the block isn't final yet, the job requeues itself with a delay (about 13 minutes on Ethereum, 20 on Base, then shorter retries). The admin shows the event as *waiting for finality*.
2. **Re-read the receipt from our own RPC**, not from the webhook's payload. Check:
   - the log comes from **our contract** (or, for EIP-681, from an allowlisted token's `Transfer`);
   - the token is on the **allowlist** for that chain;
   - **amount ≥ order amount** (otherwise see [§7](#7-odd-cases));
   - the **recipient matches** the order;
   - the **order is unused**.
3. **Grant through the existing entitlement** ([AUN-SUBS](AUN-SUBS-subscriptions-plan.md#payments-framework-shipped-off-by-default)):
   - Tiers: `new_end = max(now, current_end) + months bought`. A higher tier an admin set is kept, and sweeps end the period as they do for PayGood.
   - Creator support: record the gift and the supporter-until date for monthly support. Nothing is unlocked ([O41](decisions.md#o41-creator-support-is-a-gift-0-to-the-platform-never-hold-funds)).
4. Mark the order used and the event *granted*, in one D1 transaction.
5. Email a receipt with the transaction link.

**Retry, backoff and DLQ.** RPC errors retry with backoff. After the last try the event goes to the DLQ and is flagged on the videos admin **Errors** page with **Retry**. The job is idempotent, so Retry is always safe.

## 7. Odd cases

| Case | What happens |
|---|---|
| **Overpay** | Granted. The extra buys extra days, pro-rata to the period's daily price |
| **Underpay** | Granted pro-rata days for what was paid, and flagged for an admin |
| **Late payment** (after the 30-minute expiry) | Still granted, matched by `orderId`. The expiry only stops the page waiting |
| **Wrong token** (not allowlisted) | Not granted. Flagged for an admin. A refund is a manual decision |
| **No order** (a transfer to a watched wallet with no matching order) | Not granted. Flagged for an admin to match by hand or refund |
| **Same order paid twice** | The second payment is flagged. It can extend the period by hand or be refunded |
| **Refunds** | Tiers only, sent by hand from the organization's wallet by its finance people, through the [approval workflow](AUN-WORKFLOWS-approval-workflows.md) ([O44](decisions.md#o44-one-approval-workflow-system-for-sensitive-admin-changes)). **Never for creator support**: it went wallet to wallet, and the organization never held it |
| **A coin loses its peg** | An admin pauses it. Open orders in it still grant at face value, because the price was fixed when the order was made |
| **A chain reorganises** | Nothing was granted yet, because grants wait for finality. The event goes back to *seen* |

Every flag appears on the onchain admin page and on Errors.

## 8. Renewal

### 8.1 Prepaid periods (the default)

- The user buys **1, 3 or 12 months** up front.
- **3 days before the end**, we email a reminder with a one-click link that opens a new order.
- Nothing is charged automatically. When the period ends, the tier ends as it does today.

### 8.2 Approved monthly pull (optional)

For people who want it to renew without coming back each month. It is off unless an admin turns it on.

- The user signs a **mandate** (EIP-712): recipient, amount per month, and an end date or count. They also give the contract an ERC-20 **allowance**.
- Each month a queued job asks the contract to `collect` that month's amount. The contract checks the signed mandate on-chain (recipient, amount, at most once per period) and moves the token **wallet to wallet**. Nobody, including us, can change the recipient or amount.
- **Cancel** by revoking the allowance in the wallet, or by pressing Cancel, which marks the mandate cancelled so we stop asking. The page explains both.
- **Gas relayer.** The organization runs a relayer wallet that pays the gas for `collect`. It holds only a little ETH for gas, **never user funds**. Its key is in Secrets Store. A low-balance alert goes to the finance people, who top it up.
- **A failed pull** (no balance, allowance revoked, coin paused): the subscription is marked **lapsing**, the user is emailed with a link to pay by hand, and the job retries on the schedule for the grace period. The period ends if nothing arrives.
- Monthly creator support can use the same mandate, to the creator's wallet.

## 9. Creator support specifics

- **The channel's wallet address.** Set only by the **channel owner**, in Studio › Support. They prove it by signing a message with that wallet (SIWE). Channel managers can't set it.
- **Changing the address** starts a **cooldown** (72 hours recommended) before gifts go to the new address. The owner and the channel's managers get an alert in the app and by email. During and after the cooldown, supporters see "This channel's wallet changed on {date}" on the support sheet. This defends against a hijacked account and against address poisoning (look-alike addresses).
- **We show the full address** with its first and last characters highlighted, and never let a user paste a recipient: the recipient always comes from the server.
- **The breakdown before paying** shows:
  - the gift amount, which the creator receives in full;
  - **"Al Ummah Now takes $0.00"**;
  - the estimated **network fee**, paid by the supporter to the network, not to us.
- **Eligibility** is the same as card support: the `creatorSupport` switch, the tier capability, the owner 18+, the channel in good standing, and the country rules ([AUN-MEMBERS §9.5](AUN-MEMBERS-creator-support.md#95-server-side-checks-on-every-app)). The "payee active" check becomes "verified wallet set".
- **Countries.** We can block by IP and account country, as for cards. We can't stop a wallet in a blocked country from sending to an address on its own. The lawyer is asked what screening this needs ([§12.1](#121-lawyer)).

## 10. Admin

**Videos admin › Payments › onchain**:

- **Events**: every chain event with its explorer link, chain, token, amount, payer, recipient, order and account, and its state: *seen*, *waiting for finality*, *granted*, or *flagged* (with the reason). Each flagged or failed event has **Retry**.
- **Orders**: open, paid, expired, and their events.
- **Mandates**: active, lapsing, cancelled.
- **Settings**:
  - contract addresses per chain (several, for old versions);
  - the coin and network allowlists;
  - the organization's receiving wallet per chain;
  - the RPC vendors, public endpoints and webhook vendors, with their order;
  - the poller interval and finality waits;
  - the WalletConnect switch;
  - the relayer's address and low-balance alert.
- **Credentials** (vendor keys, webhook signing secrets, the relayer key) go to **Cloudflare Secrets Store** and are never shown back, as for PayGood.
- **Who can change what.** Enable, settings and credentials: super admin, audited, step-up. Changing the organization's receiving wallet goes through the approval workflow ([O44](decisions.md#o44-one-approval-workflow-system-for-sensitive-admin-changes)), because it moves money.

## 11. Data model (search D1, admin-api owned migrations)

| Table | Holds |
|---|---|
| `onchain_orders` | id, account, kind (tier / support), tier and period or channel, recipient, token, chain, amount (integer, token decimals), unique EIP-681 amount, expires_at, used_at |
| `onchain_events` | chain, tx_hash, log_index (**unique together**), block, token, payer, recipient, amount, order_id, state, flag reason, attempts |
| `onchain_checkpoints` | chain, contract or watch set, last scanned block, vendor |
| `wallet_links` | account, address, chain family, SIWE proof time |
| `channel_wallets` | channel, address, verified_at, previous address, cooldown_until |
| `onchain_mandates` | account, recipient, token, chain, amount per period, signature, next_due, state |

Erasure keeps payment rows as financial records under the erased placeholder, like billing today. Wallet addresses are public on the chain anyway, but we delete the link between the address and the account on erasure.

## 12. Legal, tax and religious questions

These are **questions**, not conclusions. They are also added to [AUN-MEMBERS §14](AUN-MEMBERS-creator-support.md#14-questions-for-a-lawyer-an-accountant-and-a-scholar).

### 12.1 Lawyer

1. **Custody.** Creator support stays non-custodial because custody would bring money-transmitter licensing. FinCEN's 2019 guidance says providers of unhosted wallet software are not money transmitters, and that labels don't decide it, the facts do ([FIN-2019-G001](https://www.fincen.gov/resources/statutes-regulations/guidance/application-fincens-regulations-certain-business-models), accessed 2026-12-05). Does a contract that forwards in the same transaction, with no admin key, plus a relayer that only pays gas, keep the organization out of money transmission? Does the pull (`collect`) change that?
2. **Jurisdiction.** The organization may be formed outside the US. The owner is in the US. US sanctions apply to US persons wherever they are, and "facilitation" of a prohibited payment is a risk. OFAC expects virtual currency businesses to screen and to plan compliance before launch ([OFAC guidance, 15 Oct 2021](https://ofac.treasury.gov/media/913571/download), accessed 2026-12-05). Does the owner's tech-only employee role (no money, no signatures, no approvals) cover the facilitation risk when the platform's code enables payments the owner never sees?
3. **Screening.** We can block by IP and account country but can't control which wallet pays. Must we screen payer and recipient addresses against the OFAC SDN list, and through which service?
4. **GENIUS Act.** Are we a "digital asset service provider" when we only show a payment request and watch the chain? Does the July 2028 rule on non-permitted issuers affect accepting BOLD ([12 U.S.C. 5902](https://www.law.cornell.edu/uscode/text/12/5902), accessed 2026-12-05)?
5. **Consumer law** for prepaid periods and the monthly pull: is a signed mandate plus an allowance "express consent" under California's automatic renewal law and ROSCA?
6. **Terms.** What do the supporter terms and creator agreement need for wallet-to-wallet gifts (no refunds, wrong address, lost keys, frozen coins)?

### 12.2 Accountant

1. How does the organization book tier payments received in a stablecoin, and at what value?
2. Tax reporting for wallet-to-wallet creator support the organization never touched: is there anything to report?
3. Do any US broker reporting rules for digital assets (for example Form 1099-DA) reach us? **Unverified** whether they can apply.

### 12.3 Scholar

1. **Crypto in general.** Rulings differ. Egypt's Dar al-Ifta ruled in December 2017 that dealing in cryptocurrency was haram ([Islamic Law Blog, 5 May 2022](https://islamiclaw.blog/2022/05/05/fatwas-on-cryptocurrency-egypts-dar-al-ifta/), accessed 2026-12-05). A 2021 Dar al-Ifta ruling was mentioned to us, but none was found: **Unverified**. Do these rulings reach a USD stablecoin used only as a means of payment?
2. **Reserve interest.** Circle earns interest on USDC's reserves ([§3.1](#31-the-options)). We earn nothing. Ties to [AUN-MEMBERS §3.4](AUN-MEMBERS-creator-support.md#34-riba). Is accepting USDC a concern?
3. **BOLD vs USDC.** BOLD is minted by borrowers who pay interest, and the interest goes to depositors. USDC is backed by interest-earning reserves. Is either acceptable? Which is better?
4. **Prepaid periods.** Is a prepaid tier a sale of a service (ijara) for a known period? Is monthly creator support a series of gifts? Are either open-ended debts?
5. **Gift completion.** A wallet-to-wallet gift reaches the creator in the same transaction. Is the gift complete (qabd) at once, so it can't be taken back?
6. **The monthly pull.** Is a signed mandate a promise (wa'd) of future gifts, like card monthly support ([AUN-MEMBERS §3.3](AUN-MEMBERS-creator-support.md#33-monthly-support-is-a-promise))?

### 12.4 App stores

- **Apple** (guidelines last updated 16 Oct 2026, [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/), accessed 2026-12-05):
  - 3.1.1: apps may not use "cryptocurrencies and cryptocurrency wallets" to unlock content or functionality. So **tier subscriptions paid in crypto stay on the web**, not inside the iOS apps (the US storefront link-out under 3.1.1(a) and 3.1.3 is a question).
  - 3.1.5(i): "Apps may facilitate virtual currency storage, provided they are offered by developers enrolled as an organization." We store nothing; we open the user's own wallet.
  - 3.1.5(iii): exchanges need licences in each region. We are not an exchange.
  - 3.2.1(vii): a gift with nothing in return, where "100% of the funds go to the receiver", may skip in-app purchase. A wallet-to-wallet gift fits this better than the card path. **Unverified** whether App Review accepts a crypto gift under 3.2.1(vii) when 3.1.1 bans crypto unlocking. Ask in writing.
- **Google Play.** Its Cryptocurrency Exchanges and Software Wallets policy says non-custodial wallets are out of scope ([Play policy](https://support.google.com/googleplay/android-developer/answer/13607354), accessed 2026-12-05). Ask in writing whether opening the user's wallet for a gift or a tier needs a Financial Features declaration.
- **Until the answers come**, the apps show no crypto option. The web has it.

## 13. Freedom limits, stated plainly

- **Issuers can freeze.** Circle can freeze USDC in any address, ours or a creator's. US law requires US issuers to be able to ([§3.1](#31-the-options)). BOLD has no such switch, but the bridge used for BOLD on Base is another party.
- **Base has one sequencer**, run by Coinbase. It can delay or reorder transactions. Ethereum mainnet has no such single party.
- **Our hosting can be pressured.** Cloudflare, our domain registrar and our RPC vendors can each be told to stop serving us. The payments still happen on the chain; only our view of them and our pages stop.
- **App stores can remove the option** or the app.
- **Mitigation (possible, not built):** a mirror of the channel addresses (a signed, public list, for example on IPFS or in a repo), so supporters can still find a creator's verified address if our site is down. It would need its own design and is listed only as an idea.

## Build order

The whole design is specified. This is the order to build it, not a cut in scope.

1. **Professionals first** (no code waits, only going live): the lawyer, accountant and scholar answers, and the store questions (CRY-9).
2. **Contract** on testnets, its tests, then the audit (CRY-1).
3. **Server:** the adapter and the data model (CRY-2), detection (CRY-3), the grant job (CRY-4).
4. **Web:** checkout and wallets (CRY-5), creator wallet addresses (CRY-7).
5. **Admin page** (CRY-8).
6. **Renewal:** reminders, then the optional pull and relayer (CRY-6).
7. **First live run** only after the audit, the professionals' answers, and the organization's wallet exist. Then the provider stays off until a super admin turns it on.

Non-visual PRs merge when green. Visual stories go through the frames and audit path. Tests use testnets and test tokens only.

## Stories

| ID | Linear | Story | Repo | Kind |
|---|---|---|---|---|
| CRY-1 | [AUN-883](https://linear.app/hamzalabs/issue/AUN-883) | Payment contract (`pay`, `payWithPermit`, `collect`), tests, testnet deploys and one external audit (§2) | AlUmmahNow | non-visual |
| CRY-2 | [AUN-884](https://linear.app/hamzalabs/issue/AUN-884) | `onchain` provider adapter, orders and data model (§1, §4, §11) | AlUmmahNow | non-visual |
| CRY-3 | [AUN-885](https://linear.app/hamzalabs/issue/AUN-885) | Detection: vendor webhooks plus our own multi-vendor `eth_getLogs` poller, one idempotent store (§5) | AlUmmahNow | non-visual |
| CRY-4 | [AUN-886](https://linear.app/hamzalabs/issue/AUN-886) | Grant job: finality, receipt checks, entitlement, odd cases, retry, DLQ and Errors (§6, §7) | AlUmmahNow | non-visual |
| CRY-5 | [AUN-887](https://linear.app/hamzalabs/issue/AUN-887) | Checkout and wallet UI: injected wallets, EIP-681 QR, optional WalletConnect, SIWE wallet link (§3.3, §4) | AlUmmahNow | visual |
| CRY-6 | [AUN-888](https://linear.app/hamzalabs/issue/AUN-888) | Renewal: prepaid reminders, the optional monthly pull, gas relayer, lapsing (§8) | AlUmmahNow | non-visual |
| CRY-7 | [AUN-889](https://linear.app/hamzalabs/issue/AUN-889) | Creator wallet addresses: owner-verified, cooldown, alerts, "address changed" notice, $0.00 breakdown (§9) | AlUmmahNow | visual |
| CRY-8 | [AUN-890](https://linear.app/hamzalabs/issue/AUN-890) | Videos admin › Payments › onchain: events, orders, mandates, settings, Secrets Store (§10) | AlUmmahNow | visual |
| CRY-9 | [AUN-891](https://linear.app/hamzalabs/issue/AUN-891) | Legal, tax, scholar and app store review (§12) | AlUmmahNowWiki | owner |

## Status evidence

- 2026-12-05: spec written on the owner's request ([O46](decisions.md#o46-crypto-stablecoin-payments-are-an-optional-provider-off-by-default)). Sources read on 2026-12-05 and cited inline. No code.
