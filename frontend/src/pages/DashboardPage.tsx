import { FormEvent, useEffect, useMemo, useState } from "react";
import { useAuth } from "../AuthContext";
import { api, FeedbackItem, Guide, Insights, Project, Recording } from "../api";

export const DashboardPage = () => {
  const { user, token, logout } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<FeedbackItem[]>([]);
  const [insights, setInsights] = useState<Insights | null>(null);
  const [recordings, setRecordings] = useState<Recording[]>([]);
  const [selectedRecordingId, setSelectedRecordingId] = useState<string | null>(null);
  const [guide, setGuide] = useState<Guide | null>(null);
  const [loading, setLoading] = useState(false);
  const [creatingProject, setCreatingProject] = useState(false);
  const [projectName, setProjectName] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [newFeedbackTitle, setNewFeedbackTitle] = useState("");
  const [newFeedbackBody, setNewFeedbackBody] = useState("");
  const [newRecordingTitle, setNewRecordingTitle] = useState("");
  const [newRecordingUrl, setNewRecordingUrl] = useState("");
  const [scriptHints, setScriptHints] = useState("");
  const [scriptLoading, setScriptLoading] = useState(false);
  const [guideLoading, setGuideLoading] = useState(false);

  const authToken = token!;

  useEffect(() => {
    api
      .listProjects(authToken)
      .then((res) => {
        setProjects(res);
        if (res.length > 0) {
          setSelectedProjectId(res[0].id);
        }
      })
      .catch((e) => console.error(e));
  }, [authToken]);

  useEffect(() => {
    if (!selectedProjectId) return;
    setLoading(true);
    Promise.all([
      api.listFeedback(authToken, selectedProjectId),
      api.getInsights(authToken, selectedProjectId),
      api.listRecordings(authToken, selectedProjectId),
    ])
      .then(([items, insight, recs]) => {
        setFeedback(items);
        setInsights(insight);
        setRecordings(recs);
        if (recs.length > 0) {
          setSelectedRecordingId(recs[0].id);
        } else {
          setSelectedRecordingId(null);
          setGuide(null);
        }
      })
      .catch((e) => console.error(e))
      .finally(() => setLoading(false));
  }, [authToken, selectedProjectId]);

  const handleCreateProject = async (e: FormEvent) => {
    e.preventDefault();
    if (!projectName.trim()) return;
    const created = await api.createProject(authToken, {
      name: projectName,
      description: projectDescription,
    });
    setProjects((prev) => [...prev, created]);
    setSelectedProjectId(created.id);
    setProjectName("");
    setProjectDescription("");
    setCreatingProject(false);
  };

  const handleAddFeedback = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedProjectId || !newFeedbackTitle.trim() || !newFeedbackBody.trim()) return;
    const created = await api.createFeedback(authToken, selectedProjectId, {
      title: newFeedbackTitle,
      body: newFeedbackBody,
      source: "manual",
    });
    setFeedback((prev) => [...prev, created]);
    setNewFeedbackTitle("");
    setNewFeedbackBody("");
  };

  const handleCreateRecording = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedProjectId || !newRecordingTitle.trim()) return;
    const created = await api.createRecording(authToken, selectedProjectId, {
      title: newRecordingTitle,
      videoUrl: newRecordingUrl || undefined,
    });
    setRecordings((prev) => [...prev, created]);
    setSelectedRecordingId(created.id);
    setNewRecordingTitle("");
    setNewRecordingUrl("");
  };

  const handleGenerateScript = async () => {
    if (!selectedRecordingId) return;
    setScriptLoading(true);
    try {
      const resp = await api.generateScript(authToken, selectedRecordingId, scriptHints);
      setRecordings((prev) =>
        prev.map((r) => (r.id === resp.recordingId ? { ...r, script: resp.script } : r))
      );
    } catch (e) {
      console.error(e);
    } finally {
      setScriptLoading(false);
    }
  };

  const handleGenerateGuide = async () => {
    if (!selectedRecordingId) return;
    setGuideLoading(true);
    try {
      const g = await api.generateGuide(authToken, selectedRecordingId);
      setGuide(g);
      setRecordings((prev) =>
        prev.map((r) => (r.id === g.recordingId ? { ...r, guideId: g.id } : r))
      );
    } catch (e) {
      console.error(e);
    } finally {
      setGuideLoading(false);
    }
  };

  const selectedRecording = useMemo(
    () => recordings.find((r) => r.id === selectedRecordingId) || null,
    [recordings, selectedRecordingId]
  );

  const selectedProject = useMemo(
    () => projects.find((p) => p.id === selectedProjectId) || null,
    [projects, selectedProjectId]
  );

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div className="sidebar-header">
          <span className="logo-dot" />
          <span className="logo-text">{user?.workspaceName ?? "Clueso Clone"}</span>
        </div>
        <nav className="sidebar-nav">
          <button className="nav-item active">Overview</button>
          <button className="nav-item" onClick={logout}>
            Log out
          </button>
        </nav>
        <div className="sidebar-projects">
          <div className="sidebar-projects-header">
            <span className="muted">Projects</span>
            <button
              className="small-link"
              type="button"
              onClick={() => setCreatingProject(true)}
            >
              + New
            </button>
          </div>
          <div className="sidebar-projects-list">
            {projects.map((p) => (
              <button
                key={p.id}
                className={
                  "nav-item project-item" + (p.id === selectedProjectId ? " active" : "")
                }
                onClick={() => setSelectedProjectId(p.id)}
              >
                {p.name}
              </button>
            ))}
            {projects.length === 0 && (
              <p className="muted" style={{ fontSize: "0.75rem" }}>
                Create your first project to start capturing feedback.
              </p>
            )}
          </div>
        </div>
      </aside>
      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <h1>{selectedProject ? selectedProject.name : "Overview"}</h1>
            {selectedProject?.description && (
              <p className="muted">{selectedProject.description}</p>
            )}
          </div>
          <button className="primary-btn" onClick={() => setCreatingProject(true)}>
            New project
          </button>
        </header>

        {creatingProject && (
          <section className="card" style={{ marginBottom: "1rem" }}>
            <h2>Create project</h2>
            <form className="form" onSubmit={handleCreateProject}>
              <label className="field">
                <span>Name</span>
                <input
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="Onboarding revamp"
                  required
                />
              </label>
              <label className="field">
                <span>Description</span>
                <input
                  value={projectDescription}
                  onChange={(e) => setProjectDescription(e.target.value)}
                  placeholder="Collect feedback on the new signup flow"
                />
              </label>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <button type="submit" className="primary-btn">
                  Save
                </button>
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() => setCreatingProject(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="dashboard-grid">
          <div className="card">
            <h2>Recent feedback</h2>
            {selectedProjectId == null ? (
              <p className="muted">Select or create a project to see feedback.</p>
            ) : (
              <>
                {loading && <p className="muted">Loading feedback…</p>}
                {!loading && feedback.length === 0 && (
                  <p className="muted">
                    No feedback yet. Use the form below or the browser extension to send the
                    first items.
                  </p>
                )}
                <ul className="feedback-list">
                  {feedback
                    .slice()
                    .reverse()
                    .slice(0, 5)
                    .map((f) => (
                      <li key={f.id} className="feedback-item">
                        <div className="feedback-header">
                          <span className="feedback-title">{f.title}</span>
                          <span className="feedback-source">{f.source}</span>
                        </div>
                        <p className="muted">{f.body}</p>
                      </li>
                    ))}
                </ul>
                <form className="form" onSubmit={handleAddFeedback}>
                  <label className="field">
                    <span>Add quick note</span>
                    <input
                      value={newFeedbackTitle}
                      onChange={(e) => setNewFeedbackTitle(e.target.value)}
                      placeholder="User got stuck on pricing step"
                    />
                  </label>
                  <label className="field">
                    <span>Details</span>
                    <textarea
                      className="textarea"
                      value={newFeedbackBody}
                      onChange={(e) => setNewFeedbackBody(e.target.value)}
                      placeholder="Describe what happened, which screen and what the user expected."
                      rows={3}
                    />
                  </label>
                  <button type="submit" className="primary-btn">
                    Capture feedback
                  </button>
                </form>
              </>
            )}
          </div>
          <div className="card">
            <h2>AI insights</h2>
            {selectedProjectId == null ? (
              <p className="muted">Select a project to view insights.</p>
            ) : loading ? (
              <p className="muted">Synthesizing themes…</p>
            ) : insights ? (
              <>
                <p className="muted">{insights.summary}</p>
                <h3 style={{ marginTop: "0.75rem", fontSize: "0.9rem" }}>Top themes</h3>
                {insights.themes.length === 0 && (
                  <p className="muted">No recurring themes yet.</p>
                )}
                <ul className="themes-list">
                  {insights.themes.map((t) => (
                    <li key={t.label}>
                      <span>{t.label}</span>
                      <span className="muted">×{t.count}</span>
                    </li>
                  ))}
                </ul>
                <h3 style={{ marginTop: "0.75rem", fontSize: "0.9rem" }}>Highlights</h3>
                <ul className="feedback-list">
                  {insights.highlights.map((h) => (
                    <li key={h.id} className="feedback-item">
                      <span className="feedback-title">{h.title}</span>
                      <p className="muted">{h.excerpt}</p>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="muted">
                Once feedback is flowing in, AI will summarize themes and surface key
                opportunities.
              </p>
            )}
          </div>
          <div className="card">
            <h2>Recordings & docs</h2>
            {selectedProjectId == null ? (
              <p className="muted">Select a project to manage recordings.</p>
            ) : (
              <>
                <form className="form" onSubmit={handleCreateRecording}>
                  <label className="field">
                    <span>Recording title</span>
                    <input
                      value={newRecordingTitle}
                      onChange={(e) => setNewRecordingTitle(e.target.value)}
                      placeholder="Walkthrough: new billing flow"
                    />
                  </label>
                  <label className="field">
                    <span>Video link (optional)</span>
                    <input
                      value={newRecordingUrl}
                      onChange={(e) => setNewRecordingUrl(e.target.value)}
                      placeholder="https://… (Loom, file, or placeholder)"
                    />
                  </label>
                  <button type="submit" className="primary-btn">
                    Save recording
                  </button>
                </form>

                <div style={{ marginTop: "0.75rem" }}>
                  <span className="muted">Recordings</span>
                  <ul className="recordings-list">
                    {recordings.map((r) => (
                      <li
                        key={r.id}
                        className={
                          "recording-item" +
                          (r.id === selectedRecordingId ? " recording-item-active" : "")
                        }
                        onClick={() => setSelectedRecordingId(r.id)}
                      >
                        <span>{r.title}</span>
                      </li>
                    ))}
                    {recordings.length === 0 && (
                      <li className="muted" style={{ fontSize: "0.8rem" }}>
                        Add a recording to generate scripts and guides.
                      </li>
                    )}
                  </ul>
                </div>

                {selectedRecording && (
                  <div className="recording-detail">
                    <h3 style={{ fontSize: "0.9rem", marginBottom: "0.4rem" }}>
                      AI script & guide
                    </h3>
                    <label className="field">
                      <span>Script hints (optional)</span>
                      <textarea
                        className="textarea"
                        rows={2}
                        value={scriptHints}
                        onChange={(e) => setScriptHints(e.target.value)}
                        placeholder="What should the script emphasize? e.g. onboarding friction, billing edge cases."
                      />
                    </label>
                    <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.5rem" }}>
                      <button
                        type="button"
                        className="primary-btn"
                        onClick={handleGenerateScript}
                        disabled={scriptLoading}
                      >
                        {scriptLoading ? "Generating…" : "Generate script"}
                      </button>
                      <button
                        type="button"
                        className="secondary-btn"
                        onClick={handleGenerateGuide}
                        disabled={guideLoading}
                      >
                        {guideLoading ? "Generating…" : "Generate guide"}
                      </button>
                    </div>
                    {selectedRecording.script && (
                      <>
                        <h4 className="muted" style={{ marginTop: "0.5rem" }}>
                          Script
                        </h4>
                        <pre className="script-block">{selectedRecording.script}</pre>
                      </>
                    )}
                    {guide && guide.recordingId === selectedRecording.id && (
                      <>
                        <h4 className="muted" style={{ marginTop: "0.5rem" }}>
                          Guide steps
                        </h4>
                        <ol className="guide-steps">
                          {guide.steps
                            .slice()
                            .sort((a, b) => a.order - b.order)
                            .map((s) => (
                              <li key={s.order}>
                                <strong>{s.heading}</strong>
                                <p className="muted">{s.body}</p>
                              </li>
                            ))}
                        </ol>
                      </>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </section>
      </main>
    </div>
  );
};


