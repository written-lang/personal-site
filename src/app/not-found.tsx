export default function NotFound() {
  return (
    <div className="wrap" style={{ paddingTop: 100, textAlign: "center" }}>
      <div className="eyebrow" style={{ justifyContent: "center" }}>404</div>
      <h1 className="title" style={{ margin: "0 auto", maxWidth: "20ch" }}>
        That page doesn&apos;t exist.
      </h1>
      <a href="/" className="btn primary" style={{ marginTop: 24, display: "inline-block" }}>
        Back home
      </a>
    </div>
  );
}
