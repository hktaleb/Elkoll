// VIEW: layout of the appliances page. The presenter passes in the finished parts.
export default function AppliancesView({ header, list, side }) {
  return (
    <section className="two-col-page">
      {header}
      <div className="col">{list}</div>
      <div className="col">{side}</div>
    </section>
  );
}
