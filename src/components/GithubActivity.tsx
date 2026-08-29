type Repo = {
  name: string;
  description: string | null;
  html_url: string;
  stargazers_count: number;
  language: string | null;
  pushed_at: string;
};

async function getRepos(handle: string): Promise<Repo[]> {
  if (!handle) return [];
  try {
    const res = await fetch(
      `https://api.github.com/users/${handle}/repos?sort=pushed&per_page=4`,
      { next: { revalidate: 3600 } } // cache for an hour, GitHub's API is rate-limited unauthenticated
    );
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

export async function GithubActivity({ handle }: { handle: string }) {
  const repos = await getRepos(handle);
  if (repos.length === 0) return null;

  return (
    <div className="projects" style={{ marginTop: 18 }}>
      {repos.map((repo) => (
        <a
          key={repo.name}
          href={repo.html_url}
          target="_blank"
          rel="noopener"
          className="project"
          style={{ textDecoration: "none" }}
        >
          <div className="project-top">
            <h3 style={{ fontSize: "1rem" }}>{repo.name}</h3>
            {repo.language && <span className="status-tag live">{repo.language}</span>}
          </div>
          {repo.description && <p>{repo.description}</p>}
          <span className="mono" style={{ fontSize: "0.75rem", color: "var(--ink-soft)" }}>
            ★ {repo.stargazers_count} · updated {new Date(repo.pushed_at).toLocaleDateString()}
          </span>
        </a>
      ))}
    </div>
  );
}
