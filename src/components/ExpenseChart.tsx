import {
  PieChart,
  Pie,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

type Movimiento = {
  tipo: 'Ingreso' | 'Gasto';
  categoria: string;
  monto: number;
};

type Props = {
  movimientos: Movimiento[];
};

const colores = [
  '#38bdf8',
  '#4ade80',
  '#f59e0b',
  '#a78bfa',
  '#f87171',
  '#2dd4bf'
];

function ExpenseChart({ movimientos }: Props) {
  const gastosPorCategoria = movimientos
    .filter(m => m.tipo === 'Gasto')
    .reduce<Record<string, number>>((total, m) => {
      total[m.categoria] =
        (total[m.categoria] || 0) + m.monto;

      return total;
    }, {});

  const datos = Object.entries(gastosPorCategoria)
    .map(([categoria, total], index) => ({
      categoria,
      total,
      fill: colores[index % colores.length]
    }));

  return (
    <section className="panel">
      <h2>Gastos por categoría</h2>

      {datos.length === 0 ? (
        <p>Registrá gastos para visualizar el gráfico.</p>
      ) : (
        <ResponsiveContainer width="100%" height={320}>
          <PieChart>
            <Pie
              data={datos}
              dataKey="total"
              nameKey="categoria"
              innerRadius="45%"
              outerRadius="80%"
            />
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      )}
    </section>
  );
}

export default ExpenseChart;