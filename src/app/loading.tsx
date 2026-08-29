export default function Loading() {
  return (
    <div className="wrap" style={{ paddingTop: 100 }}>
      <div
        style={{
          width: "60%",
          height: 40,
          background: "var(--line)",
          borderRadius: 6,
          marginBottom: 20,
          animation: "pulse 1.4s ease-in-out infinite",
        }}
      />
      <div
        style={{
          width: "40%",
          height: 20,
          background: "var(--line)",
          borderRadius: 6,
          animation: "pulse 1.4s ease-in-out infinite",
        }}
      />
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.5; }
          50% { opacity: 1; }
        }
      `}</style>
    </div>
  );
}
