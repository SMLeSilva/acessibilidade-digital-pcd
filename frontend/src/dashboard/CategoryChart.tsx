import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { formatScore, isScored, type Category } from './categories';

interface CategoryChartProps {
  categories: Category[];
  getScoreColor: (score: number) => string;
}

export const CategoryChart = ({ categories, getScoreColor }: CategoryChartProps) => {
  const chartData = categories.filter(isScored);

  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col h-full">
      <div>
        <h2 className="text-lg font-bold text-slate-800">Comparação entre os grupos</h2>
        <p className="text-sm text-slate-600 mb-6">Onde o site se sai melhor e onde precisa melhorar.</p>
      </div>
      {/* A classe fica no contêiner porque tabelas ignoram a largura do sr-only e criam rolagem lateral */}
      <div className="sr-only">
        <table>
          <caption>Nota por grupo de pessoas, de 0 a 100%</caption>
          <thead>
            <tr>
              <th scope="col">Grupo</th>
              <th scope="col">Nota</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((entry) => (
              <tr key={entry.shortName}>
                <th scope="row">{entry.name}</th>
                <td>{isScored(entry) ? formatScore(entry.score) : 'Ainda não avaliamos'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="h-64 grow" aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart accessibilityLayer={false} data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
            <XAxis dataKey="shortName" axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} domain={[0, 100]} />
            <Tooltip
              cursor={{ fill: '#f8fafc' }}
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
              formatter={(value) => [formatScore(Number(value ?? 0)), 'Nota']}
            />
            <Bar dataKey="score" radius={[4, 4, 0, 0]}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={getScoreColor(entry.score)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};