
import { useEffect, useState } from "react";
import "./App.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [recipients, setRecipients] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const menuItems = [
    { name: "Dashboard", icon: "⌂" },
    { name: "Compose Mail", icon: "✉" },
    { name: "Email History", icon: "◷" },
  ];

  const fetchHistory = async () => {
    try {
      const response = await fetch(`${API}/api/history`);
      const data = await response.json();

      if (response.ok) {
        setHistory(data);
      }
    } catch (error) {
      console.log("History Error:", error);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleSend = async (e) => {
    e.preventDefault();
    setMessage("");

    const recipientList = recipients
      .split(",")
      .map((email) => email.trim())
      .filter(Boolean);

    if (!recipientList.length || !subject.trim() || !body.trim()) {
      setMessage("Please fill in all fields.");
      return;
    }

    const invalidEmails = recipientList.filter(
      (email) => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    );

    if (invalidEmails.length) {
      setMessage("Please enter valid email addresses.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API}/api/send`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          recipients: recipientList,
          subject,
          body,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Email sending failed.");
      }

      setMessage("Success! Your emails have been sent.");
      setRecipients("");
      setSubject("");
      setBody("");

      await fetchHistory();
    } catch (error) {
      setMessage(error.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const totalCampaigns = history.length;
  const emailsSent = history
    .filter((item) => item.status === "Sent")
    .reduce((total, item) => total + item.recipients.length, 0);
  const successful = history.filter(
    (item) => item.status === "Sent"
  ).length;
  const failed = history.filter(
    (item) => item.status === "Failed"
  ).length;

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">✉</div>
          <div>
            <h2>Mailora</h2>
            <span>CAMPAIGN STUDIO</span>
          </div>
        </div>

        <p className="menu-label">WORKSPACE</p>

        <nav>
          {menuItems.map((item) => (
            <button
              key={item.name}
              className={`menu-item ${
                activePage === item.name ? "active" : ""
              }`}
              onClick={() => setActivePage(item.name)}
            >
              <span>{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="profile">
            <div className="avatar">S</div>
            <div>
              <strong>Admin</strong>
              <small>Workspace Owner</small>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <span className="breadcrumb">Workspace /</span>
            <strong> {activePage}</strong>
          </div>
          <div className="top-right">
            <span className="online-dot"></span>
            System Online
            <div className="top-avatar">S</div>
          </div>
        </header>

        {activePage === "Dashboard" && (
          <section className="page">
            <div className="welcome">
              <div>
                <span className="eyebrow">YOUR EMAIL WORKSPACE</span>
                <h1>Good morning, Admin <span>✦</span></h1>
                <p>Manage your campaigns and connect with your audience.</p>
              </div>
              <button
                className="primary-btn"
                onClick={() => setActivePage("Compose Mail")}
              >
                + Create Campaign
              </button>
            </div>

            <div className="stats-grid">
              <div className="stat-card">
                <span>Total Campaigns</span>
                <h2>{totalCampaigns}</h2>
                <small>All your campaigns</small>
              </div>
              <div className="stat-card">
                <span>Emails Sent</span>
                <h2>{emailsSent}</h2>
                <small>Total recipients reached</small>
              </div>
              <div className="stat-card">
                <span>Successful</span>
                <h2>{successful}</h2>
                <small>Successfully sent campaigns</small>
              </div>
              <div className="stat-card">
                <span>Failed</span>
                <h2>{failed}</h2>
                <small>Failed campaigns</small>
              </div>
            </div>

            <div className="content-card">
              <div className="card-heading">
                <div>
                  <h3>Recent Campaigns</h3>
                  <p>Your latest email activity</p>
                </div>
                <button
                  className="text-btn"
                  onClick={() => setActivePage("Email History")}
                >
                  View History →
                </button>
              </div>

              {history.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">✉</div>
                  <h3>No campaigns yet</h3>
                  <p>Your sent email campaigns will appear here.</p>
                  <button
                    className="primary-btn"
                    onClick={() => setActivePage("Compose Mail")}
                  >
                    Create your first campaign
                  </button>
                </div>
              ) : (
                history.slice(0, 5).map((item) => (
                  <div className="history-item" key={item._id}>
                    <strong>{item.subject}</strong>
                    <span>{item.recipients.length} recipients</span>
                    <span>{item.status}</span>
                  </div>
                ))
              )}
            </div>
          </section>
        )}

        {activePage === "Compose Mail" && (
          <section className="page">
            <div className="welcome">
              <div>
                <span className="eyebrow">CAMPAIGN EDITOR</span>
                <h1>Compose your mail</h1>
                <p>Create and send an email to multiple recipients.</p>
              </div>
            </div>

            <div className="content-card">
              <h3>New Email Campaign</h3>
              <p className="form-description">
                Prepare your message before sending.
              </p>

              <form onSubmit={handleSend}>
                <label>Recipient Emails</label>
                <textarea
                  value={recipients}
                  onChange={(e) => setRecipients(e.target.value)}
                  placeholder="Enter email addresses separated by commas"
                  required
                />

                <label>Email Subject</label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Enter your email subject"
                  required
                />

                <label>Email Body</label>
                <textarea
                  className="email-body"
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Write your email message here..."
                  required
                />

                <button
                  className="primary-btn"
                  type="submit"
                  disabled={loading}
                >
                  {loading ? "Sending..." : "Send Campaign"}
                </button>

                {message && <p className="helper-text">{message}</p>}
              </form>
            </div>
          </section>
        )}

        {activePage === "Email History" && (
          <section className="page">
            <div className="welcome">
              <div>
                <span className="eyebrow">CAMPAIGN RECORDS</span>
                <h1>Email History</h1>
                <p>Track your previously sent campaigns.</p>
              </div>
            </div>

            <div className="content-card">
              <div className="card-heading">
                <div>
                  <h3>All Campaigns</h3>
                  <p>Your saved email records</p>
                </div>
                <button className="text-btn" onClick={fetchHistory}>
                  Refresh ↻
                </button>
              </div>

              {history.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">◷</div>
                  <h3>No email history</h3>
                  <p>Your campaign records will appear here after sending.</p>
                </div>
              ) : (
                history.map((item) => (
                  <div className="history-item" key={item._id}>
                    <strong>{item.subject}</strong>
                    <span>{item.recipients.join(", ")}</span>
                    <span>{item.status}</span>
                    <small>
                      {new Date(item.createdAt).toLocaleString()}
                    </small>
                  </div>
                ))
              )}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
