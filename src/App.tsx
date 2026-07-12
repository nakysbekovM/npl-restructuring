import { useMemo, useState } from 'react';
import './App.css';
import { calculateComparison } from './engine';
import { initialFormState, toComparisonInputs, validate, type FormState } from './formState';
import { InputForm } from './components/InputForm';
import { ResultCards } from './components/ResultCards';
import { ScheduleTable } from './components/ScheduleTable';

function App() {
  const [form, setForm] = useState<FormState>(initialFormState);

  const errors = useMemo(() => validate(form), [form]);
  const comparisonInputs = useMemo(() => toComparisonInputs(form), [form]);
  const result = useMemo(() => (comparisonInputs ? calculateComparison(comparisonInputs) : null), [comparisonInputs]);

  const handleChange = (patch: Partial<FormState>) => setForm((prev) => ({ ...prev, ...patch }));

  return (
    <div className="app">
      <header className="app-header">
        <span className="app-kicker">Collections / Risk</span>
        <h1>Сравнение сценариев реструктуризации NPL</h1>
        <p className="app-subtitle">
          Два сценария прямой реструктуризации по одному займу — NPV, IRR и DTI сценария А против сценария Б.
        </p>
      </header>

      <main className="app-main">
        <InputForm form={form} errors={errors} onChange={handleChange} />

        {result ? (
          <>
            <ResultCards result={result} />
            <ScheduleTable scheduleA={result.scenarioA.schedule} scheduleB={result.scenarioB.schedule} />
          </>
        ) : (
          <div className="validation-notice">Заполните обязательные поля корректными значениями, чтобы увидеть расчёт.</div>
        )}
      </main>
    </div>
  );
}

export default App;
