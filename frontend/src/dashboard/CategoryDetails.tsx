import { formatScore, isScored, type Category } from './categories';

interface CategoryDetailsProps {
  categories: Category[];
  getScoreColor: (score: number) => string;
}

export const CategoryDetails = ({ categories, getScoreColor }: CategoryDetailsProps) => {
  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm h-full">
      <h2 className="text-lg font-bold text-slate-800 mb-2">Como o site funciona para cada pessoa</h2>
      <p className="text-sm text-slate-600 mb-6">Quanto maior a nota, menos problemas encontramos para esse grupo.</p>

      <ul className="space-y-6">
        {categories.map((category) => (
          <li key={category.shortName}>
            <div className="flex justify-between items-baseline gap-4 mb-1">
              <span className="font-semibold text-slate-800">{category.name}</span>
              {isScored(category) ? (
                <span className="font-bold text-slate-900">{formatScore(category.score)}</span>
              ) : (
                <span className="text-sm font-semibold text-slate-600 text-right">Ainda não avaliamos</span>
              )}
            </div>

            {isScored(category) && (
              <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden mb-2">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${category.score}%`, backgroundColor: getScoreColor(category.score) }}
                />
              </div>
            )}

            <p className="text-sm text-slate-600">{category.info}</p>
          </li>
        ))}
      </ul>
    </div>
  );
};
