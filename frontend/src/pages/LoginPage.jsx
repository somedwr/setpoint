import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import api, { getErrorMessage } from "../api";
import AuthCard from "../components/AuthCard";
import { useAuth } from "../context/useAuth";
import PasswordInput from "../components/PasswordInput";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, verifyCode } = useAuth();

  const [step, setStep] = useState("credentials"); // "credentials" or "code"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState(location.state?.message || "");
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  async function handleCredentials(e) {
    e.preventDefault();
    setError("");
    setInfo("");
    setSubmitting(true);
    try {
      await api.post("/auth/login", { email, password });
      setStep("code");
      setInfo("We sent a 6-digit code to your email. It expires in 10 minutes.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCode(e) {
    e.preventDefault();
    setError("");
    setInfo("");
    setSubmitting(true);
    try {
      await verifyCode(email, code);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
      setSubmitting(false);
    }
  }

  function backToCredentials() {
    setStep("credentials");
    setCode("");
    setError("");
    setInfo("");
    setPassword("");
  }

  if (step === "code") {
    return (
      <AuthCard title="Check your email" subtitle="Enter the verification code to finish logging in.">
        {info && <div className="alert alert-success">{info}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleCode}>
          <div className="field">
            <label htmlFor="code">Verification code</label>
            <input
              id="code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              inputMode="numeric"
              maxLength={6}
              autoComplete="one-time-code"
              required
            />
          </div>
          <button className="btn" type="submit" disabled={submitting}>
            {submitting ? "Verifying..." : "Verify and log in"}
          </button>
          <button className="btn btn-secondary spaced" type="button" onClick={backToCredentials}>
            Back
          </button>
        </form>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Welcome back" subtitle="Log in to your SetPoint account.">
      {info && <div className="alert alert-success">{info}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleCredentials}>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <PasswordInput
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </div>
        <button className="btn" type="submit" disabled={submitting}>
          {submitting ? "Checking..." : "Continue"}
        </button>
      </form>

      <div className="auth-links">
        <Link to="/forgot-password">Forgot your password?</Link>
        <br />
        New patient? <Link to="/signup">Create an account</Link>
      </div>
    </AuthCard>
  );
}