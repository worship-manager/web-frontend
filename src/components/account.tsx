import { type FormEvent, type ReactNode, useEffect, useRef, useState } from "react";

interface IAccount {
  name: string;
  email: string;
  emailVerified: boolean;
  subscription: string;
  subscriptionEndDate?: string | null;
  /** What Paystack will charge next. Null when nothing renews, missing when the API is too old to say. */
  renewal?: { package: "MONTHLY" | "YEARLY"; nextPaymentDate: string | null } | null;
}

const reqUrl = import.meta.env.PUBLIC_SERVER_URL;
const SUPPORT = "support@worshipmanager.org";

const inWords = (date: string) =>
  new Date(date).toLocaleDateString("en", { day: "numeric", month: "long", year: "numeric" });

const isPast = (date?: string | null) => !!date && new Date(date).getTime() < Date.now();

/** The license as a heading, a sentence about it, and whether one can be bought now. */
function describeLicense({ subscription, subscriptionEndDate, renewal }: IAccount) {
  const end = subscriptionEndDate;
  if (renewal) {
    const title = renewal.package === "YEARLY" ? "Yearly license" : "Monthly license";
    const date = renewal.nextPaymentDate ?? end;
    if (isPast(date)) {
      const detail = `A payment was due on ${inWords(date!)}. If it did not go through, change your card.`;
      return { title, detail, canBuy: false };
    }
    const every = renewal.package === "YEARLY" ? "every year" : "every month";
    return { title, detail: date ? `Renews on ${inWords(date)}.` : `Renews ${every}.`, canBuy: false };
  }
  if (subscription === "FREE" || isPast(end)) {
    const ended = isPast(end) ? `Your license ended on ${inWords(end!)}. ` : "";
    const detail = `${ended}A license adds cameras and streaming, the phone remote and verse listening, removes the watermark, and works on up to 5 devices.`;
    return { title: "Free version", detail, canBuy: true };
  }
  const until = end ? `Works until ${inWords(end)}.` : "Your license is on.";
  const after = " It does not renew. After that the app goes back to the free version, and you can buy a license again.";
  return { title: "Licensed", detail: until + (renewal === null && end ? after : ""), canBuy: false };
}

/** Sends a request, and answers with what to tell the user if it fails. */
async function send(path: string, init: RequestInit): Promise<string | null> {
  try {
    const res = await fetch(reqUrl + path, { credentials: "include", ...init });
    if (res.ok) return null;
    if (res.status === 403) return "That is not your password.";
    if (res.status === 401) return "You are no longer logged in. Log in and try again.";
    if (res.status === 502)
      return `Paystack, which handles payments, did not answer, so your license still renews. Try again, or email ${SUPPORT}.`;
  } catch (err) {
    console.error(err);
  }
  return `Something went wrong. Reload the page and try again, or email ${SUPPORT}.`;
}

function CancelLicense({ account, onCancelled }: { account: IAccount; onCancelled: () => void }) {
  const [isAsking, setIsAsking] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const cancel = async () => {
    setIsBusy(true);
    setProblem(null);
    const failed = await send("/api/user/subscription/cancel", { method: "POST" });
    setIsBusy(false);
    if (failed) setProblem(failed);
    else onCancelled();
  };

  if (!isAsking) {
    return (
      <button type="button" className="text-link" onClick={() => setIsAsking(true)}>
        Cancel license
      </button>
    );
  }
  return (
    <div>
      <p>
        You will not be charged again.{" "}
        {account.subscriptionEndDate
          ? `Your license keeps working until ${inWords(account.subscriptionEndDate)}, then the app goes back to the free version.`
          : "The app goes back to the free version when the time you paid for ends."}
      </p>
      {problem && (
        <p role="alert" className="is-problem mt-2">
          {problem}
        </p>
      )}
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" className="btn btn-primary" disabled={isBusy} onClick={cancel}>
          {isBusy ? "Cancelling…" : "Cancel license"}
        </button>
        <button
          type="button"
          className="btn btn-plain"
          disabled={isBusy}
          autoFocus
          onClick={() => setIsAsking(false)}>
          Keep license
        </button>
      </div>
    </div>
  );
}

function LogOut() {
  const [isBusy, setIsBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const logOut = async () => {
    setIsBusy(true);
    const failed = await send("/api/user/logout", { method: "POST" });
    if (!failed) return void (location.href = "/");
    setIsBusy(false);
    setProblem(failed);
  };
  return (
    <div>
      <button type="button" className="btn btn-plain" disabled={isBusy} onClick={logOut}>
        {isBusy ? "Logging out…" : "Log out"}
      </button>
      {problem && (
        <p role="alert" className="is-problem mt-2">
          {problem}
        </p>
      )}
    </div>
  );
}

function DeleteAccount({ account, onDeleted }: { account: IAccount; onDeleted: () => void }) {
  const [isAsking, setIsAsking] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [password, setPassword] = useState("");
  const [problem, setProblem] = useState<string | null>(null);

  const remove = async (e: FormEvent) => {
    e.preventDefault();
    setIsBusy(true);
    setProblem(null);
    const failed = await send("/api/user", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    setIsBusy(false);
    if (failed) setProblem(failed);
    else onDeleted();
  };

  if (!isAsking) {
    return (
      <>
        <p>Removes your details and logs out every device. Your songs stay on your computer.</p>
        <button type="button" className="btn btn-plain mt-4" onClick={() => setIsAsking(true)}>
          Delete account
        </button>
      </>
    );
  }
  return (
    <form onSubmit={remove}>
      <p>
        This removes your name, email address and password, and logs out every device. It cannot be
        undone.
        {account.subscription !== "FREE" &&
          " Your license ends right away, including any time you have paid for."}{" "}
        Your songs and services stay on your computer. We keep payment records for tax and
        accounting.
      </p>
      <div className="field mt-5">
        <label htmlFor="delete-password">Your password</label>
        <input
          id="delete-password"
          type="password"
          autoComplete="current-password"
          required
          autoFocus
          value={password}
          onChange={(e) => setPassword(e.currentTarget.value)}
        />
        {problem && (
          <p role="alert" className="is-problem mt-2">
            {problem}
          </p>
        )}
      </div>
      <div className="flex flex-wrap gap-3">
        <button type="submit" className="btn btn-primary" disabled={isBusy}>
          {isBusy ? "Deleting…" : "Delete account"}
        </button>
        <button
          type="button"
          className="btn btn-plain"
          disabled={isBusy}
          onClick={() => {
            setIsAsking(false);
            setPassword("");
            setProblem(null);
          }}>
          Keep account
        </button>
      </div>
    </form>
  );
}

/** Opens Paystack's own page for the subscription, where the card is kept. */
function ChangeCard() {
  const [isBusy, setIsBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const open = async () => {
    setIsBusy(true);
    setProblem(null);
    try {
      const res = await fetch(reqUrl + "/api/user/subscription/manage", { credentials: "include" });
      if (res.ok) {
        location.href = (await res.json()).redirectUrl;
        return;
      }
    } catch (err) {
      console.error(err);
    }
    setIsBusy(false);
    setProblem(`Could not open Paystack, which handles payments. Try again, or email ${SUPPORT}.`);
  };
  return (
    <div>
      <button type="button" className="btn btn-plain" disabled={isBusy} onClick={open}>
        {isBusy ? "Opening Paystack…" : "Change card"}
      </button>
      {problem && (
        <p role="alert" className="is-problem mt-2">
          {problem}
        </p>
      )}
    </div>
  );
}

function Name({ account, onSaved }: { account: IAccount; onSaved: (name: string) => void }) {
  const [isEditing, setIsEditing] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const save = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const name = String(new FormData(e.currentTarget).get("name")).trim();
    if (name === account.name) return setIsEditing(false);
    // The API's own rule.
    if (!/^[a-zA-Z_\- ]{5,30}$/.test(name)) {
      return setProblem("Use 5 to 30 letters from A to Z. Spaces and hyphens are fine.");
    }
    setIsBusy(true);
    setProblem(null);
    const failed = await send("/api/user", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    setIsBusy(false);
    if (failed) return setProblem(failed);
    onSaved(name);
    setIsEditing(false);
  };

  if (!isEditing) {
    return (
      <Row label="Name" value={account.name}>
        {account.emailVerified && (
          <button
            type="button"
            className="text-link"
            aria-label="Change name"
            onClick={() => setIsEditing(true)}>
            Change
          </button>
        )}
      </Row>
    );
  }
  return (
    <form className="account-row-form" onSubmit={save} noValidate>
      <div className="field">
        <label htmlFor="account-name">Name</label>
        <input
          id="account-name"
          name="name"
          autoComplete="name"
          autoFocus
          defaultValue={account.name}
          aria-invalid={!!problem}
          aria-describedby={problem ? "account-name-problem" : undefined}
        />
        {problem && (
          <p id="account-name-problem" role="alert" className="is-problem mt-2">
            {problem}
          </p>
        )}
      </div>
      <div className="flex flex-wrap gap-3">
        <button type="submit" className="btn btn-primary" disabled={isBusy}>
          {isBusy ? "Saving…" : "Save name"}
        </button>
        <button
          type="button"
          className="btn btn-plain"
          disabled={isBusy}
          onClick={() => {
            setIsEditing(false);
            setProblem(null);
          }}>
          Keep old name
        </button>
      </div>
    </form>
  );
}

function ConfirmEmail({ email }: { email: string }) {
  const [isBusy, setIsBusy] = useState(false);
  const [result, setResult] = useState<{ text: string; isProblem?: boolean } | null>(null);

  const sendEmail = async () => {
    setIsBusy(true);
    setResult(null);
    try {
      const res = await fetch(reqUrl + "/api/user/verify", {
        method: "POST",
        credentials: "include",
      });
      if (res.ok) setResult({ text: "Sent. Open the link in the email." });
      else if (res.status === 429)
        setResult({ text: "We sent one a moment ago. Check your spam folder, or try again in 5 minutes." });
      else setResult({ text: `Could not send the email. Try again, or email ${SUPPORT}.`, isProblem: true });
    } catch (err) {
      console.error(err);
      setResult({ text: "Could not reach the server. Check your connection and try again.", isProblem: true });
    }
    setIsBusy(false);
  };

  return (
    <div className="account-notice">
      <div>
        <h2>Confirm your email address</h2>
        <p>
          You need to do this before you can buy a license or change your name. We will send a link to{" "}
          {email}.
        </p>
        <p role="status" className={result?.isProblem ? "is-problem" : undefined}>
          {result?.text}
        </p>
      </div>
      <button type="button" className="btn btn-primary" disabled={isBusy} onClick={sendEmail}>
        {isBusy ? "Sending…" : "Email me a link"}
      </button>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="account-section">
      <h2>{title}</h2>
      <div>{children}</div>
    </section>
  );
}

function Row({ label, value, children }: { label: string; value: string; children?: ReactNode }) {
  return (
    <div className="account-row">
      <p>
        <span className="quiet">{label}</span>
        <span className="account-value">{value}</span>
      </p>
      {children}
    </div>
  );
}

interface IDevice {
  id: string;
  /** Such as "Chrome on Windows". Null for logins from before we kept this. */
  name: string | null;
  loggedInAt: string;
  isCurrent: boolean;
}

function Devices() {
  const [devices, setDevices] = useState<IDevice[] | null>(null);
  const [isUnavailable, setIsUnavailable] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [result, setResult] = useState<{ text: string; isProblem?: boolean } | null>(null);

  useEffect(() => {
    fetch(reqUrl + "/api/user/devices", { credentials: "include" })
      .then(async (res) => {
        if (!res.ok) throw new Error(`Devices: ${res.status}`);
        setDevices(await res.json());
      })
      .catch((err) => {
        console.error(err);
        setIsUnavailable(true);
      });
  }, []);

  const logOut = async ({ id, name }: IDevice) => {
    setBusyId(id);
    setResult(null);
    const failed = await send(`/api/user/devices/${id}`, { method: "DELETE" });
    setBusyId(null);
    if (failed) return setResult({ text: failed, isProblem: true });
    setDevices((all) => all && all.filter((device) => device.id !== id));
    setResult({ text: `${name ?? "Unknown device"} is logged out.` });
  };

  if (isUnavailable) return <p>Could not load your devices. Reload the page to try again.</p>;
  if (!devices) return <p>Loading your devices…</p>;
  return (
    <>
      <p className="mb-6">
        Log out any you do not recognize or no longer have. The app logs out, and loses its license,
        the next time it starts with an internet connection.
      </p>
      <ul>
        {devices.map((device) => {
          const name = device.name ?? "Unknown device";
          const date = inWords(device.loggedInAt);
          return (
            <li key={device.id} className="account-row">
              <p>
                <span className="account-value">{name}</span>
                <span className="quiet">Logged in on {date}</span>
              </p>
              {device.isCurrent ? (
                <span className="quiet">This device</span>
              ) : (
                <button
                  type="button"
                  className="text-link"
                  aria-label={`Log out ${name}, logged in on ${date}`}
                  disabled={busyId !== null}
                  onClick={() => logOut(device)}>
                  {busyId === device.id ? "Logging out…" : "Log out"}
                </button>
              )}
            </li>
          );
        })}
      </ul>
      <p role="status" className={result ? `mt-5 ${result.isProblem ? "is-problem" : ""}` : undefined}>
        {result?.text}
      </p>
    </>
  );
}

type Answer = { account: IAccount } | { problem: string } | "logged-out";

async function getAccount(): Promise<Answer> {
  try {
    const res = await fetch(reqUrl + "/api/user", { credentials: "include" });
    if (res.ok) return { account: await res.json() };
    if (res.status < 500) return "logged-out";
  } catch (err) {
    console.error(err);
  }
  return { problem: "Could not load your account. Check your connection and try again." };
}

/** Paystack sends people back here before it has told our server about the payment. */
const isBackFromPaying = () => {
  const params = new URLSearchParams(location.search);
  return params.has("reference") || params.has("trxref");
};
const CHECK_EVERY = 3000;
const MAX_CHECKS = 20;

type PaymentState = "waiting" | "on" | "slow" | null;
const PAYMENT_MESSAGES = {
  waiting: "Turning on your license. This usually takes less than a minute.",
  on: "Your license is on. Log in to the app with this account to use it.",
  slow: `Your license is not on yet. Reload this page in a few minutes. If you have paid and nothing changes, email ${SUPPORT}.`,
};

export default function AccountComponent() {
  const [account, setAccount] = useState<IAccount | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [payment, setPayment] = useState<PaymentState>(null);
  const [isCancelled, setIsCancelled] = useState(false);
  const [isDeleted, setIsDeleted] = useState(false);
  const timer = useRef<number>();

  const load = async (check = 0) => {
    setProblem(null);
    const answer = await getAccount();
    if (answer === "logged-out") {
      const here = location.pathname + location.search;
      location.replace(`/auth/login?redirect=${encodeURIComponent(here)}`);
      return;
    }
    if ("problem" in answer) {
      // While waiting for a payment, one failed check is no reason to stop.
      if (check === 0) return setProblem(answer.problem);
    } else {
      setAccount(answer.account);
      if (!isBackFromPaying()) return;
      if (!describeLicense(answer.account).canBuy) {
        setPayment("on");
        history.replaceState(null, "", location.pathname);
        return;
      }
    }
    if (check >= MAX_CHECKS) return setPayment("slow");
    setPayment("waiting");
    timer.current = window.setTimeout(() => load(check + 1), CHECK_EVERY);
  };

  useEffect(() => {
    load();
    return () => clearTimeout(timer.current);
  }, []);

  if (isDeleted) {
    return <p role="status">Your account is deleted. Taking you to the home page…</p>;
  }
  if (problem) {
    return (
      <div role="alert">
        <p className="is-problem">{problem}</p>
        <button type="button" className="btn btn-plain mt-4" onClick={() => load()}>
          Try again
        </button>
      </div>
    );
  }
  if (!account) {
    return <p role="status">Loading your account…</p>;
  }

  const license = describeLicense(account);
  return (
    <>
      {!account.emailVerified && <ConfirmEmail email={account.email} />}
      {payment && (
        <p role="status" className="account-notice">
          {PAYMENT_MESSAGES[payment]}
        </p>
      )}

      <Section title="License">
        <p className="account-license">{license.title}</p>
        <p className="mt-1">{license.detail}</p>
        {license.canBuy && account.emailVerified && payment === null && (
          <div className="mt-5 flex flex-wrap gap-3">
            <a href="/buy?plan=yearly" className="btn btn-primary">
              Buy yearly, $100
            </a>
            <a href="/buy?plan=monthly" className="btn btn-plain">
              Buy monthly, $10
            </a>
          </div>
        )}
        {account.renewal && (
          <div className="mt-5 grid justify-items-start gap-4">
            <ChangeCard />
            <CancelLicense
              account={account}
              onCancelled={() => {
                setAccount({ ...account, renewal: null });
                setIsCancelled(true);
              }}
            />
          </div>
        )}
        {isCancelled && (
          <p role="status" className="mt-4 font-medium">
            Cancelled. You will not be charged again.
          </p>
        )}
      </Section>

      <Section title="Your details">
        <Name account={account} onSaved={(name) => setAccount({ ...account, name })} />
        <Row label="Email" value={account.email} />
        <Row label="Password" value="Changed with a code we email you">
          <a href="/auth/forgot-password" className="text-link" aria-label="Change password">
            Change
          </a>
        </Row>
      </Section>

      <Section title="The app">
        <p>
          {license.canBuy
            ? "The free version works without logging in."
            : "Install the app on each computer and log in with this account. Your license works on up to 5 devices."}
        </p>
        <a href="/download" className="btn btn-plain mt-4">
          Download the app
        </a>
      </Section>

      <Section title="Logged-in devices">
        <Devices />
      </Section>

      <Section title="Log out">
        <p className="mb-4">Logs you out of this website. The app stays logged in.</p>
        <LogOut />
      </Section>

      <Section title="Delete account">
        <DeleteAccount
          account={account}
          onDeleted={() => {
            setIsDeleted(true);
            setTimeout(() => (location.href = "/"), 4000);
          }}
        />
      </Section>
    </>
  );
}
