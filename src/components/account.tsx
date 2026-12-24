import { useEffect, useState } from "react";

interface IAccount {
  name: string;
  email: string;
  emailVerified: boolean;
  subscription: string;
  subscriptionEndDate?: Date;
  activeDevices: number;
}

const reqUrl = import.meta.env.PUBLIC_SERVER_URL;

export default function AccountComponent() {
  const [isLoading, setLoading] = useState(false);
  const [account, setAccount] = useState<IAccount | null>(null);
  const [error, setError] = useState<string>("");
  const [verificationSent, setVerificationSent] = useState(false);
  const [isEditMode, setEditMode] = useState(false);

  const sendVerificationEmail = async (e: { preventDefault: () => void }) => {
    e.preventDefault();
    await fetch(reqUrl + "/api/user/verify", { method: "POST", credentials: "include" })
      .then(async (res) => {
        if (res.status !== 200) {
          const json = await res.json();
          setError(json.cause);
          return;
        }
        const text = await res.text();
        console.log(text);
        setVerificationSent(true);
      })
      .catch((err) => {
        console.error(err);
      });
  };

  useEffect(() => {
    setLoading(true);
    fetch(reqUrl + "/api/user", { credentials: "include", cache: "default" })
      .then(async (res) => {
        setLoading(false);
        if (res.status === 500) {
          setError("Cannot fetch account information. Please try again later.");
          return;
        }

        if (res.status !== 200) {
          setError("Failed to fetch account information. Redirecting to login...");
          setTimeout(() => {
            location.href = "/auth/login";
          }, 2000);
          return;
        }

        const json = await res.json();
        setAccount(json);
      })
      .catch((err) => {
        setLoading(false);
        setError("Something went wrong. Please try again later.");
        console.error(err);
      });
  }, []);

  if (isLoading) {
    return <div>Loading your account…</div>;
  }

  if (!account) {
    if (error) {
      return <div className="is-problem">{error}</div>;
    }
    return <div className="is-problem">No account information</div>;
  }

  return (
    <>
      {error && <p className="is-problem">{error}</p>}
      <form className="mb-6">
        <label className="field">
          Name
          <input
            defaultValue={account.name}
            disabled={!isEditMode}
          />
        </label>
        <div>
          <label className="field">
            Email
            <input
              defaultValue={account.email}
              disabled={!isEditMode}
            />
          </label>
          {!account.emailVerified && (
            <div className="-mt-3 mb-5">
              {verificationSent ? (
                <p className="mt-2">Sent. Open the link in the email.</p>
              ) : (
                <button
                  type="button"
                  onClick={sendVerificationEmail}
                  className="text-link mt-2">
                  Send an email to confirm this address
                </button>
              )}
            </div>
          )}
        </div>
        <label className="field">
          License
          <input
            defaultValue={`${account.subscription} (Expires: ${
              account.subscriptionEndDate
                ? new Date(account.subscriptionEndDate).toDateString()
                : "NEVER"
            })`}
            disabled
          />
        </label>
      </form>
    </>
  );
}
