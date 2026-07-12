import type { ChangeEvent, ReactNode } from 'react';
import type { FormState, ScenarioFormState, ValidationErrors } from '../formState';

interface FieldProps {
  label: string;
  unit?: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}

function Field({ label, unit, hint, error, children }: FieldProps) {
  return (
    <div className="field">
      <span className="field-label">
        {label}
        {unit ? <span className="field-unit"> ({unit})</span> : null}
      </span>
      {children}
      {hint ? <span className="field-hint">{hint}</span> : null}
      {error ? <span className="field-error">{error}</span> : null}
    </div>
  );
}

interface ScenarioCardProps {
  title: string;
  form: ScenarioFormState;
  errors: { [field: string]: string };
  onChange: (patch: Partial<ScenarioFormState>) => void;
}

function ScenarioCard({ title, form, errors, onChange }: ScenarioCardProps) {
  const text =
    (field: keyof ScenarioFormState) => (e: ChangeEvent<HTMLInputElement>) =>
      onChange({ [field]: e.target.value } as Partial<ScenarioFormState>);

  return (
    <div className="scenario-card">
      <h2>{title}</h2>
      <div className="field-grid">
        <Field label="Остаток основного долга" unit="тенге" error={errors.principal}>
          <input type="number" min={0} value={form.principal} onChange={text('principal')} />
        </Field>

        <Field label="Предполагаемая процентная ставка" unit="% годовых" error={errors.rate}>
          <input
            type="number"
            min={0}
            step={0.1}
            value={form.noInterest ? '0' : form.rate}
            disabled={form.noInterest}
            onChange={text('rate')}
          />
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={form.noInterest}
              onChange={(e) => onChange({ noInterest: e.target.checked })}
            />
            Без начисления процентов
          </label>
        </Field>

        <Field label="Срок" unit="мес." error={errors.termMonths}>
          <input type="number" min={1} step={1} value={form.termMonths} onChange={text('termMonths')} />
        </Field>

        <Field label="Дни просрочки" unit="дни" hint="справочно, в расчёте не участвует" error={errors.daysOverdue}>
          <input type="number" min={0} step={1} value={form.daysOverdue} onChange={text('daysOverdue')} />
        </Field>

        <Field label="Сумма списания основного долга" unit="тенге" error={errors.writeoffAmount}>
          <input type="number" min={0} value={form.writeoffAmount} onChange={text('writeoffAmount')} />
        </Field>
      </div>

      <label className="checkbox-row checkbox-row--standalone">
        <input
          type="checkbox"
          checked={form.collectionCostEnabled}
          onChange={(e) => onChange({ collectionCostEnabled: e.target.checked })}
        />
        Учитывать издержки на взыскание
      </label>

      {form.collectionCostEnabled ? (
        <div className="field-grid">
          <Field
            label="Издержки на взыскание"
            unit={form.collectionCostType === 'percent' ? '% от платежа' : 'тенге/мес.'}
            error={errors.collectionCostValue}
          >
            <div className="input-with-select">
              <input type="number" min={0} step={0.1} value={form.collectionCostValue} onChange={text('collectionCostValue')} />
              <select
                value={form.collectionCostType}
                onChange={(e) => onChange({ collectionCostType: e.target.value as ScenarioFormState['collectionCostType'] })}
              >
                <option value="fixed">тенге/мес.</option>
                <option value="percent">% от платежа</option>
              </select>
            </div>
          </Field>
        </div>
      ) : null}
    </div>
  );
}

interface InputFormProps {
  form: FormState;
  errors: ValidationErrors;
  onChange: (patch: Partial<FormState>) => void;
}

export function InputForm({ form, errors, onChange }: InputFormProps) {
  return (
    <div className="input-form">
      <div className="scenario-grid">
        <ScenarioCard
          title="Сценарий А"
          form={form.scenarioA}
          errors={errors.scenarioA}
          onChange={(patch) => onChange({ scenarioA: { ...form.scenarioA, ...patch } })}
        />
        <ScenarioCard
          title="Сценарий Б"
          form={form.scenarioB}
          errors={errors.scenarioB}
          onChange={(patch) => onChange({ scenarioB: { ...form.scenarioB, ...patch } })}
        />
      </div>

      <section className="form-section">
        <h2>Прочее</h2>
        <div className="field-grid">
          <Field label="Ежемесячный доход заёмщика" unit="тенге, необязательно" error={errors.shared.borrowerMonthlyIncome}>
            <input
              type="number"
              min={0}
              placeholder="если не указан, DTI скрыт"
              value={form.borrowerMonthlyIncome}
              onChange={(e) => onChange({ borrowerMonthlyIncome: e.target.value })}
            />
          </Field>
          <Field label="Ставка дисконтирования банка" unit="% годовых" error={errors.shared.discountRate}>
            <input
              type="number"
              min={0}
              step={0.1}
              value={form.discountRate}
              onChange={(e) => onChange({ discountRate: e.target.value })}
            />
          </Field>
        </div>
      </section>
    </div>
  );
}
