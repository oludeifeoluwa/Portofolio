import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import source from '../../data/bootcampSalesData.json';
import { prefersReducedMotion } from '../../lib/smoothScroll';
import { RevealHeading } from '../motion/RevealHeading';
import type { BootcampPreset } from '../home/BootcampDashboard';

type Row = (typeof source.rows)[number];

const DEEP = 0.2; // a "deep" discount is 20% or more
const PER_ROW = 6;
const PITCH = 10;

const sum = (rows: Row[], field: 'revenue' | 'profit') => rows.reduce((t, r) => t + r[field], 0);
const margin = (rows: Row[]) => (sum(rows, 'profit') / sum(rows, 'revenue')) * 100;
const returned = (rows: Row[]) => rows.filter((r) => r.returned).length;
const pct = (n: number, digits = 1) => `${n.toFixed(digits)}%`;

/** The figures in this section are worked out from the cleaned rows, so they can't drift from the data. */
function analyse() {
  const rows = source.rows;
  const levels = [...new Set(rows.map((r) => r.discount))]
    .sort((a, b) => a - b)
    .map((discount) => {
      const orders = rows.filter((r) => r.discount === discount);
      return {
        discount,
        // Returned orders first, so they stack at the foot of the column.
        orders: [...orders].sort((a, b) => Number(b.returned) - Number(a.returned)),
        margin: margin(orders),
        returnRate: (returned(orders) / orders.length) * 100,
      };
    });
  const abuja = rows.filter((r) => r.state === 'Abuja');
  const phones = rows.filter((r) => r.product === 'Smartphone');
  return {
    levels,
    deep: rows.filter((r) => r.discount >= DEEP),
    shallow: rows.filter((r) => r.discount < DEEP),
    abujaMargin: margin(abuja),
    abujaShallowMargin: margin(abuja.filter((r) => r.discount < DEEP)),
    othersMargin: margin(rows.filter((r) => r.state !== 'Abuja')),
    averageMargin: margin(rows),
    phoneOrders: (phones.length / rows.length) * 100,
    phoneSales: (sum(phones, 'revenue') / sum(rows, 'revenue')) * 100,
    phoneMargin: margin(phones),
  };
}

type Level = ReturnType<typeof analyse>['levels'][number];

const TABLE_ROWS: { label: string; value: (l: Level) => string }[] = [
  { label: 'Discount given', value: (l) => (l.discount ? pct(l.discount * 100, 0) : 'None') },
  { label: 'Gross margin', value: (l) => pct(l.margin, 0) },
  { label: 'Orders returned', value: (l) => pct(l.returnRate, 0) },
];

/** One dot per order, stacked from the bottom, with the returned ones highlighted. */
const DotColumn: React.FC<{ orders: Row[]; tallest: number; reduced: boolean }> = ({ orders, tallest, reduced }) => {
  const height = Math.ceil(tallest / PER_ROW) * PITCH;
  return (
    <svg viewBox={`0 0 ${PER_ROW * PITCH} ${height}`} className="block w-full max-w-[96px]" aria-hidden="true">
      {orders.map((order, i) => {
        const cx = (i % PER_ROW) * PITCH + PITCH / 2;
        const cy = height - Math.floor(i / PER_ROW) * PITCH - PITCH / 2;
        if (!order.returned) return <circle key={order.id} cx={cx} cy={cy} r={3} className="fill-haze/45" />;
        return (
          <motion.circle
            key={order.id}
            cx={cx}
            cy={cy}
            className="fill-accent"
            initial={{ r: reduced ? 4.4 : 3 }}
            whileInView={{ r: 4.4 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 + i * 0.05, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          />
        );
      })}
    </svg>
  );
};

/** What the bootcamp data says, before the visitor is handed the dashboards. */
export const Findings: React.FC<{ onInspect: (preset: BootcampPreset) => void }> = ({ onInspect }) => {
  const data = useMemo(analyse, []);
  const reduced = useMemo(prefersReducedMotion, []);
  const tallest = Math.max(...data.levels.map((l) => l.orders.length));
  const columns = { gridTemplateColumns: `repeat(${data.levels.length}, minmax(0, 1fr))` };

  return (
    <section id="findings" aria-labelledby="findings-heading" className="pb-28 sm:pb-40">
      <RevealHeading
        id="findings-heading"
        text="Deep discounts cost Abuja its margin"
        className="text-paper max-w-[17ch]"
        style={{ fontSize: 'clamp(36px, 5.2vw, 84px)' }}
      />

      <div className="mt-10 grid gap-12 sm:mt-14 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <p className="max-w-[48ch] text-[19px] leading-relaxed text-paper">
            In the DSN Bootcamp retail data, Abuja looks like the weakest of five markets: a {pct(data.abujaMargin)} margin against{' '}
            {pct(data.othersMargin)} everywhere else.
          </p>
          <p className="mt-5 max-w-[52ch] leading-relaxed text-haze">
            The market isn't the problem. Abuja is the only one that gave discounts of 20% or more. Leave out those {data.deep.length} orders
            and its margin is {pct(data.abujaShallowMargin)}, level with the rest. They were also returned far more often:{' '}
            {returned(data.deep)} of {data.deep.length}, against {returned(data.shallow)} of the other {data.shallow.length}.
          </p>
          <p className="mt-5 max-w-[52ch] leading-relaxed text-haze">
            <strong className="font-semibold text-paper">What I'd do:</strong> cap discounts at 15% and look at why the deep-discount orders
            came back. With only {data.deep.length} of them, I'd treat the return rate as a lead to follow, not a proven cause.
          </p>
          <button
            type="button"
            data-cell
            className="btn-signal mt-8 cursor-pointer"
            onClick={() => onInspect({ market: 'Abuja', discount: 'deep', view: 'data' })}
          >
            See those {data.deep.length} orders
          </button>
        </div>

        <figure className="lg:col-span-7">
          <figcaption className="mb-6 flex flex-wrap items-center gap-x-6 gap-y-1 text-[14px] text-haze">
            <span>Each dot is one order</span>
            <span className="inline-flex items-center gap-2">
              <span aria-hidden="true" className="h-[10px] w-[10px] rounded-full bg-accent" />
              Returned
            </span>
          </figcaption>
          <div className="grid gap-x-2 sm:gap-x-5" style={columns}>
            {data.levels.map((l) => (
              <DotColumn key={l.discount} orders={l.orders} tallest={tallest} reduced={reduced} />
            ))}
          </div>
          <table className="mt-4 block w-full tabular-nums">
            <caption className="sr-only">Margin and return rate at each discount level</caption>
            <tbody className="block">
              {TABLE_ROWS.map((row) => (
                <tr key={row.label} className="grid gap-x-2 border-t border-rule py-3 sm:gap-x-5" style={columns}>
                  <th scope="row" className="label col-span-full text-left">
                    {row.label}
                  </th>
                  {data.levels.map((l) => (
                    <td
                      key={l.discount}
                      className={`text-[16px] sm:text-[20px] ${l.discount >= DEEP ? 'font-bold text-accent' : 'font-medium text-paper'}`}
                    >
                      {row.value(l)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="border-t border-rule pt-3 text-[14px] text-haze">Every order discounted by 20% or 25% was in Abuja.</p>
        </figure>
      </div>

      <div className="mt-16 grid gap-6 border-t border-rule pt-8 sm:mt-20 lg:grid-cols-12 lg:gap-10">
        <h3 className="display-wide max-w-[20ch] text-paper lg:col-span-5" style={{ fontSize: 'clamp(24px, 2.4vw, 36px)' }}>
          Smartphones carry the sales
        </h3>
        <div className="lg:col-span-7">
          <p className="max-w-[58ch] leading-relaxed text-haze">
            They are {pct(data.phoneOrders, 0)} of orders but {pct(data.phoneSales, 0)} of sales, on a {pct(data.phoneMargin, 0)} margin against
            an average of {pct(data.averageMargin, 0)}. A stock or price problem with that one product would hit the whole business.
          </p>
          <button
            type="button"
            data-cell
            className="btn-line mt-3 cursor-pointer"
            onClick={() => onInspect({ search: 'Smartphone', view: 'dashboard' })}
          >
            Filter the dashboard to smartphones
          </button>
        </div>
      </div>
    </section>
  );
};
