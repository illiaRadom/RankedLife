export function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="card">
      <p className="muted">{label}</p>
      <h3 style={{ marginTop: 4 }}>{value}</h3>
    </div>
  );
}
