import { useMemo, useState } from 'react';
import './App.css';
import { calculateComparison } from './engine';
import { initialFormState, toLoanInputs, validate, type FormState } from './formState';
import { InputForm } from './components/InputForm';
import { ResultCards } from './components/ResultCards';
import { ScheduleTable } from './components/ScheduleTable';
import { CashFlowChart } from './components/CashFlowChart';

function App() {
  const [form, setForm] = useState<FormState>(initialFormState);

  const errors = useMemo(() => validate(form), [form]);
  const loanInputs = useMemo(() => toLoanInputs(form), [form]);
  const result = useMemo(() => (loanInputs ? calculateComparison(loanInputs) : null), [loanInputs]);

  const handleChange = (patch: Partial<FormState>) => setForm((prev) => ({ ...prev, ...patch }));

  return (
    <div className="app">
      <header className="app-header">
        <span className="app-kicker">Collections / Risk</span>
        <h1>Сравнение сценариев реструктуризации NPL</h1>
        <p className="app-subtitle">
          Взыскание (сценарий А) против реструктуризации (сценарий Б) — NPV, IRR и DTI по одному займу.
        </p>
      </header>

      <main className="app-main">
        <InputForm form={form} errors={errors} onChange={handleChange} />

        {result ? (
          <>
            <ResultCards result={result} />
            <CashFlowChart cashFlowsA={result.scenarioA.cashFlows} cashFlowsB={result.scenarioB.cashFlows} />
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
