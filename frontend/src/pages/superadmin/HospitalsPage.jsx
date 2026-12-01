import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../../api";

const EMPTY_HOSPITAL = { name: "", city: "", address: "", phone: "" };
const EMPTY_ADMIN = { email: "", firstName: "", lastName: "" };

function HospitalCard({ hospital, onChanged, onMessage }) {
  const [showForm, setShowForm] = useState(false);
  const [admin, setAdmin] = useState(EMPTY_ADMIN);
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    setAdmin({ ...admin, [e.target.name]: e.target.value });
  }

  async function handleAppoint(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post(`/superadmin/hospitals/${hospital._id}/local-admins`, admin);
      onMessage({ success: res.data.message });
      setAdmin(EMPTY_ADMIN);
      setShowForm(false);
      onChanged();
    } catch (err) {
      onMessage({ error: getErrorMessage(err) });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm(`Delete "${hospital.name}"? It will disappear from the system.`)) return;
    try {
      await api.delete(`/superadmin/hospitals/${hospital._id}`);
      onMessage({ success: "Hospital deleted." });
      onChanged();
    } catch (err) {
      onMessage({ error: getErrorMessage(err) });
    }
  }

  return (
    <div className="panel">
      <div className="row-between">
        <div>
          <h2 className="no-margin">{hospital.name}</h2>
          <p className="muted no-margin">{[hospital.city, hospital.phone].filter(Boolean).join(" - ") || "No details"}</p>
        </div>
        <div className="row-actions">
          <button className="btn btn-secondary btn-small" onClick={() => setShowForm(!showForm)}>
            {showForm ? "Cancel" : "Appoint local admin"}
          </button>
          <button className="btn btn-danger btn-small" onClick={handleDelete}>
            Delete
          </button>
        </div>
      </div>

      <p className="label-line">Local administrators</p>
      {hospital.localAdmins.length === 0 ? (
        <p className="muted no-margin">None appointed yet.</p>
      ) : (
        <ul className="plain-list">
          {hospital.localAdmins.map((a) => (
            <li key={a.membershipId}>
              {a.firstName} {a.lastName} ({a.email})
            </li>
          ))}
        </ul>
      )}

      {showForm && (
        <form onSubmit={handleAppoint} className="form-grid top-gap">
          <div className="field">
            <label htmlFor={`email-${hospital._id}`}>Email</label>
            <input id={`email-${hospital._id}`} name="email" type="email" value={admin.email} onChange={handleChange} required />
          </div>
          <div className="field">
            <label htmlFor={`fn-${hospital._id}`}>First name</label>
            <input id={`fn-${hospital._id}`} name="firstName" value={admin.firstName} onChange={handleChange} />
          </div>
          <div className="field">
            <label htmlFor={`ln-${hospital._id}`}>Last name</label>
            <input id={`ln-${hospital._id}`} name="lastName" value={admin.lastName} onChange={handleChange} />
          </div>
          <button className="btn btn-inline" type="submit" disabled={submitting}>
            {submitting ? "Appointing..." : "Appoint"}
          </button>
        </form>
      )}
      {showForm && (
        <p className="muted">
          First and last name are only needed if this person has no account yet. They will receive an email to set their password.
        </p>
      )}
    </div>
  );
}

export default function HospitalsPage() {
  const [hospitals, setHospitals] = useState([]);
  const [reloadKey, setReloadKey] = useState(0);
  const [form, setForm] = useState(EMPTY_HOSPITAL);
  const [message, setMessage] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .get("/superadmin/hospitals")
      .then((res) => setHospitals(res.data.hospitals))
      .catch((err) => setMessage({ error: getErrorMessage(err) }));
  }, [reloadKey]);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage({});
    setSubmitting(true);
    try {
      await api.post("/superadmin/hospitals", form);
      setForm(EMPTY_HOSPITAL);
      setMessage({ success: "Hospital added." });
      setReloadKey((k) => k + 1);
    } catch (err) {
      setMessage({ error: getErrorMessage(err) });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1>Hospitals</h1>
        <p className="muted">Add hospitals, appoint their local administrators, or remove them.</p>
      </div>

      {message.error && <div className="alert alert-error">{message.error}</div>}
      {message.success && <div className="alert alert-success">{message.success}</div>}

      <div className="panel">
        <h2>Add a hospital</h2>
        <form onSubmit={handleSubmit} className="form-grid">
          <div className="field">
            <label htmlFor="name">Name</label>
            <input id="name" name="name" value={form.name} onChange={handleChange} required />
          </div>
          <div className="field">
            <label htmlFor="city">City</label>
            <input id="city" name="city" value={form.city} onChange={handleChange} />
          </div>
          <div className="field">
            <label htmlFor="address">Address</label>
            <input id="address" name="address" value={form.address} onChange={handleChange} />
          </div>
          <div className="field">
            <label htmlFor="phone">Phone</label>
            <input id="phone" name="phone" value={form.phone} onChange={handleChange} />
          </div>
          <button className="btn btn-inline" type="submit" disabled={submitting}>
            {submitting ? "Adding..." : "Add hospital"}
          </button>
        </form>
      </div>

      {hospitals.length === 0 ? (
        <p className="muted">No hospitals yet.</p>
      ) : (
        hospitals.map((h) => (
          <HospitalCard
            key={h._id}
            hospital={h}
            onChanged={() => setReloadKey((k) => k + 1)}
            onMessage={setMessage}
          />
        ))
      )}
    </div>
  );
}