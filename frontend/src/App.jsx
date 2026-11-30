import { useEffect, useState } from "react";
import api from "./api";
import { useAuth } from "./context/useAuth";

export default function App() {
  const [status, setStatus] = useState("checking...");
  const { user, loading } = useAuth();

  useEffect(() => {
    api
      .get("/health")
      .then((res) => setStatus(res.data.status))
      .catch(() => setStatus("backend not reachable"));
  }, []);

  return (
    <div style={{ padding: 24 }}>
      <h1>SetPoint</h1>
      <p>Backend status: {status}</p>
      <p>Auth loading: {String(loading)}</p>
      <p>User: {user ? user.email : "not logged in"}</p>
    </div>
  );
}