import type { ScheduleRow } from '../engine';
import { formatTenge } from '../utils/format';

interface SingleScheduleTableProps {
  title: string;
  schedule: ScheduleRow[];
  monthsShown?: number;
}

function aggregate(schedule: ScheduleRow[]) {
  return schedule.reduce(
    (acc, row) => ({
      payment: acc.payment + row.payment,
      interest: acc.interest + row.interest,
      principalPaid: acc.principalPaid + row.principalPaid,
    }),
    { payment: 0, interest: 0, principalPaid: 0 }
  );
}

function SingleScheduleTable({ title, schedule, monthsShown = 12 }: SingleScheduleTableProps) {
  const visible = schedule.slice(0, monthsShown);
  const totals = aggregate(schedule);

  return (
    <div className="schedule-table">
      <h3>{title}</h3>
      <table>
        <thead>
          <tr>
            <th>Мес.</th>
            <th>Платёж</th>
            <th>Проценты</th>
            <th>Погашение долга</th>
            <th>Остаток</th>
          </tr>
        </thead>
        <tbody>
          {visible.map((row) => (
            <tr key={row.month}>
              <td>{row.month}</td>
              <td>{formatTenge(row.payment)}</td>
              <td>{formatTenge(row.interest)}</td>
              <td>{formatTenge(row.principalPaid)}</td>
              <td>{formatTenge(row.remainingPrincipal)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td>Итого за {schedule.length} мес.</td>
            <td>{formatTenge(totals.payment)}</td>
            <td>{formatTenge(totals.interest)}</td>
            <td>{formatTenge(totals.principalPaid)}</td>
            <td>—</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

interface ScheduleTableProps {
  scheduleA: ScheduleRow[];
  scheduleB: ScheduleRow[];
}

export function ScheduleTable({ scheduleA, scheduleB }: ScheduleTableProps) {
  return (
    <div className="schedule-table-pair">
      <SingleScheduleTable title="График платежей, сценарий А" schedule={scheduleA} />
      <SingleScheduleTable title="График платежей, сценарий Б" schedule={scheduleB} />
    </div>
  );
}
