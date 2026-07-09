import type { ChangeEvent } from 'react';
import type { FormState, ValidationErrors } from '../formState';

interface FieldProps {
  label: string;
  unit?: string;
  error?: string;
  children: React.ReactNode;
}

function Field({ label, unit, error, children }: FieldProps) {
  return (
    <label className="field">
      <span className="field-label">
        {label}
        {unit ? <span className="field-unit"> ({unit})</span> : null}
      </span>
      {children}
      {error ? <span className="field-error">{error}</span> : null}
    </label>
  );
}

interface InputFormProps {
  form: FormState;
  errors: ValidationErrors;
  onChange: (patch: Partial<FormState>) => void;
}

export function InputForm({ form, errors, onChange }: InputFormProps) {
  const text =
    (field: keyof FormState) => (e: ChangeEvent<HTMLInputElement>) =>
      onChange({ [field]: e.target.value } as Partial<FormState>);

  return (
    <div className="input-form">
      <section className="form-section">
        <h2>Займ</h2>
        <div className="field-grid">
          <Field label="Остаток основного долга" unit="тенге" error={errors.principal}>
            <input type="number" min={0} value={form.principal} onChange={text('principal')} />
          </Field>
          <Field label="Текущая процентная ставка" unit="% годовых" error={errors.currentRate}>
            <input type="number" min={0} step={0.1} value={form.currentRate} onChange={text('currentRate')} />
          </Field>
          <Field label="Оставшийся срок" unit="мес." error={errors.remainingTermMonths}>
            <input type="number" min={1} step={1} value={form.remainingTermMonths} onChange={text('remainingTermMonths')} />
          </Field>
          <Field label="Дни просрочки" unit="дни" error={errors.daysOverdue}>
            <input type="number" min={0} step={1} value={form.daysOverdue} onChange={text('daysOverdue')} />
          </Field>
          <Field label="Вероятность возврата (сценарий А)" unit="%, пусто = авторасчёт" error={errors.recoveryProbability}>
            <input
              type="number"
              min={0}
              max={100}
              placeholder="авто по дням просрочки"
              value={form.recoveryProbability}
              onChange={text('recoveryProbability')}
            />
          </Field>
          <Field label="Издержки на взыскание (сценарий А)" unit={form.collectionCostType === 'percent' ? '% от платежа' : 'тенге/мес.'} error={errors.collectionCostValue}>
            <div className="input-with-select">
              <input type="number" min={0} step={0.1} value={form.collectionCostValue} onChange={text('collectionCostValue')} />
              <select
                value={form.collectionCostType}
                onChange={(e) => onChange({ collectionCostType: e.target.value as FormState['collectionCostType'] })}
              >
                <option value="fixed">тенге/мес.</option>
                <option value="percent">% от платежа</option>
              </select>
            </div>
          </Field>
        </div>
      </section>

      <section className="form-section">
        <h2>Реструктуризация (сценарий Б)</h2>
        <div className="field-grid">
          <Field label="Новая ставка" unit="% годовых" error={errors.newRate}>
            <input type="number" min={0} step={0.1} value={form.newRate} onChange={text('newRate')} />
          </Field>
          <Field label="Новый срок" unit="мес." error={errors.newTermMonths}>
            <input type="number" min={1} step={1} value={form.newTermMonths} onChange={text('newTermMonths')} />
          </Field>
          <Field label="Вероятность выполнения нового графика" unit="%, пусто = по умолчанию" error={errors.newScheduleProbability}>
            <input
              type="number"
              min={0}
              max={100}
              placeholder="по умолчанию 90%"
              value={form.newScheduleProbability}
              onChange={text('newScheduleProbability')}
            />
          </Field>
          <Field label="Ежемесячный доход заёмщика" unit="тенге, необязательно" error={errors.borrowerMonthlyIncome}>
            <input
              type="number"
              min={0}
              placeholder="если не указан, DTI скрыт"
              value={form.borrowerMonthlyIncome}
              onChange={text('borrowerMonthlyIncome')}
            />
          </Field>
        </div>

        <div className="writeoff-slider">
          <span className="field-label">
            % списания основного долга: <strong>{form.writeoffPercent}%</strong>
          </span>
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={form.writeoffPercent}
            onChange={(e) => onChange({ writeoffPercent: Number(e.target.value) })}
          />
        </div>
      </section>

      <section className="form-section">
        <h2>Прочее</h2>
        <div className="field-grid">
          <Field label="Ставка дисконтирования банка" unit="% годовых" error={errors.discountRate}>
            <input type="number" min={0} step={0.1} value={form.discountRate} onChange={text('discountRate')} />
          </Field>
        </div>
      </section>
    </div>
  );
}
