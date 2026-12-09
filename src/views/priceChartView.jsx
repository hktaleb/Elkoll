import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const BLUE = "#2563EB"; // cheapest
const RED = "#DC2626"; // most expensive
const NEUTRAL = "#9DB4D8";

export default function PriceChartView({ hours, extremes }) {
  const colorFor = (h) =>
    h.hour === extremes.cheapest?.hour ? BLUE : h.hour === extremes.mostExpensive?.hour ? RED : NEUTRAL;

  return (
    <>
      <div style={{ width: "100%", height: 200 }}>
        <ResponsiveContainer>
          <BarChart data={hours}>
            <XAxis dataKey="hour" tickFormatter={(h) => String(h).padStart(2, "0")} interval={3} />
            <YAxis width={32} />
            <Tooltip separator="" formatter={(v) => [`${Number(v).toFixed(2)} kr/kWh`, ""]} labelFormatter={(h) => `Kl ${String(h).padStart(2, "0")}:00`} />
            <Bar dataKey="sekPerKwh">
              {hours.map((h) => (
                <Cell key={h.hour} fill={colorFor(h)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      {/* Text legend so the chart does not rely on colour alone */}
      <ul className="legend">
        <li><span className="dot" style={{ background: BLUE }} /> Billigast kl {extremes.cheapest?.hour}:00</li>
        <li><span className="dot" style={{ background: RED }} /> Dyrast kl {extremes.mostExpensive?.hour}:00</li>
      </ul>
    </>
  );
}
