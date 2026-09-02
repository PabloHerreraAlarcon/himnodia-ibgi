import { type ReactNode } from 'react';
import styles from './statistics.module.css';

export type MonthlyDataPoint = {
  month: string; // "YYYY-MM"
  label: string; // "Sep", "Oct", etc.
  count: number;
};

export type CoverageStats = {
  totalActive: number;
  activeUsed: number;
  activeUnused: number;
  coverageRate: number;
};

export type RotationStats = {
  frequent: number;
  regular: number;
  low: number;
  unused: number;
  totalActive: number;
};

export function KpiCard({
  icon,
  label,
  value,
  subtitle,
  badge,
  infoText,
}: {
  icon: ReactNode;
  label: string;
  value: string | number;
  subtitle: string;
  badge?: string;
  infoText?: string;
}) {
  return (
    <article className={styles.kpiCard}>
      <header className={styles.kpiHeader}>
        <span className={styles.kpiIcon}>{icon}</span>
        <div className={styles.kpiMeta}>
          <span className={styles.kpiLabel}>{label}</span>
          {badge && <span className={styles.kpiBadge}>{badge}</span>}
        </div>
      </header>
      <strong className={styles.kpiValue}>{value}</strong>
      <p className={styles.kpiSubtitle} title={infoText}>
        {subtitle}
      </p>
    </article>
  );
}

export function MonthlyInterpretationsChart({
  data,
  averageMonthly,
  peakMonth,
}: {
  data: MonthlyDataPoint[];
  averageMonthly: string;
  peakMonth: string;
}) {
  const maxVal = Math.max(...data.map(d => d.count), 1);
  const chartHeight = 140;
  const chartWidth = 460;
  const padLeft = 28;
  const padRight = 16;
  const padTop = 16;
  const padBottom = 26;

  const usableWidth = chartWidth - padLeft - padRight;
  const usableHeight = chartHeight - padTop - padBottom;

  const points = data.map((d, index) => {
    const x = padLeft + (index / Math.max(data.length - 1, 1)) * usableWidth;
    const y = padTop + usableHeight - (d.count / maxVal) * usableHeight;
    return { ...d, x, y };
  });

  const linePath = points.reduce((acc, p, index) => (
    index === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`
  ), '');

  const areaPath = points.length > 0
    ? `${linePath} L ${points[points.length - 1].x} ${padTop + usableHeight} L ${points[0].x} ${padTop + usableHeight} Z`
    : '';

  return (
    <section className={styles.card}>
      <header className={styles.chartCardHeader}>
        <div>
          <p className="eyebrow">HISTORIAL MENSUAL</p>
          <h2>Interpretaciones por mes</h2>
        </div>
        <span className={styles.timeTag}>Últimos 12 meses</span>
      </header>

      <div className={styles.chartCanvasWrapper}>
        <svg
          className={styles.chartSvg}
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          role="img"
          aria-label="Gráfico de interpretaciones confirmadas por mes"
        >
          {/* Líneas horizontales de fondo */}
          {[0, 0.5, 1].map((pct, i) => {
            const y = padTop + usableHeight * (1 - pct);
            const val = Math.round(maxVal * pct);
            return (
              <g key={i}>
                <line x1={padLeft} y1={y} x2={chartWidth - padRight} y2={y} stroke="#ecece7" strokeWidth="1" strokeDasharray="3 3" />
                <text x={padLeft - 6} y={y + 3} textAnchor="end" fontSize="9" fill="#9ba097">{val}</text>
              </g>
            );
          })}

          {/* Área sutil de relleno */}
          {areaPath && <path d={areaPath} fill="url(#oliveAreaGrad)" />}

          {/* Gradiente sutil */}
          <defs>
            <linearGradient id="oliveAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4e5840" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#4e5840" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Línea principal */}
          {linePath && (
            <path
              d={linePath}
              fill="none"
              stroke="#4e5840"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Puntos de datos */}
          {points.map((p, i) => (
            <g key={i}>
              <circle
                cx={p.x}
                cy={p.y}
                r={p.count > 0 ? '3.5' : '2'}
                fill={p.count > 0 ? '#4e5840' : '#dcded7'}
                stroke="#fff"
                strokeWidth="1.5"
              >
                <title>{`${p.label} (${p.month}): ${p.count} interpretaciones`}</title>
              </circle>
              {/* Etiqueta del mes en eje X */}
              <text x={p.x} y={chartHeight - 8} textAnchor="middle" fontSize="9.5" fill="#777d73">
                {p.label}
              </text>
            </g>
          ))}
        </svg>
      </div>

      <footer className={styles.chartCardFooter}>
        <div>
          <small>Promedio mensual</small>
          <strong>{averageMonthly}</strong>
        </div>
        <div>
          <small>Mes con más interpretaciones</small>
          <strong>{peakMonth}</strong>
        </div>
      </footer>
    </section>
  );
}

export function MonthlyEventsChart({
  data,
  averageMonthly,
  peakMonth,
}: {
  data: MonthlyDataPoint[];
  averageMonthly: string;
  peakMonth: string;
}) {
  const maxVal = Math.max(...data.map(d => d.count), 1);
  const chartHeight = 140;
  const chartWidth = 460;
  const padLeft = 24;
  const padRight = 16;
  const padTop = 16;
  const padBottom = 26;

  const usableWidth = chartWidth - padLeft - padRight;
  const usableHeight = chartHeight - padTop - padBottom;
  const barWidth = Math.max(12, Math.floor(usableWidth / Math.max(data.length, 1) * 0.48));

  return (
    <section className={styles.card}>
      <header className={styles.chartCardHeader}>
        <div>
          <p className="eyebrow">FRECUENCIA DE ACTIVIDADES</p>
          <h2>Actividades finalizadas por mes</h2>
        </div>
        <span className={styles.timeTag}>Últimos 12 meses</span>
      </header>

      <div className={styles.chartCanvasWrapper}>
        <svg
          className={styles.chartSvg}
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          role="img"
          aria-label="Gráfico de actividades finalizadas por mes"
        >
          {/* Líneas horizontales de guía */}
          {[0, 0.5, 1].map((pct, i) => {
            const y = padTop + usableHeight * (1 - pct);
            const val = Math.round(maxVal * pct);
            return (
              <g key={i}>
                <line x1={padLeft} y1={y} x2={chartWidth - padRight} y2={y} stroke="#ecece7" strokeWidth="1" strokeDasharray="3 3" />
                <text x={padLeft - 6} y={y + 3} textAnchor="end" fontSize="9" fill="#9ba097">{val}</text>
              </g>
            );
          })}

          {/* Barras verticales */}
          {data.map((d, index) => {
            const centerX = padLeft + ((index + 0.5) / data.length) * usableWidth;
            const barH = (d.count / maxVal) * usableHeight;
            const y = padTop + usableHeight - barH;
            return (
              <g key={index}>
                {d.count > 0 ? (
                  <rect
                    x={centerX - barWidth / 2}
                    y={y}
                    width={barWidth}
                    height={barH}
                    rx="3"
                    fill="#596351"
                  >
                    <title>{`${d.label} (${d.month}): ${d.count} actividades`}</title>
                  </rect>
                ) : (
                  <circle cx={centerX} cy={padTop + usableHeight - 2} r="1.5" fill="#dcded7" />
                )}
                {/* Etiqueta X */}
                <text x={centerX} y={chartHeight - 8} textAnchor="middle" fontSize="9.5" fill="#777d73">
                  {d.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <footer className={styles.chartCardFooter}>
        <div>
          <small>Promedio mensual</small>
          <strong>{averageMonthly}</strong>
        </div>
        <div>
          <small>Mes con más actividades</small>
          <strong>{peakMonth}</strong>
        </div>
      </footer>
    </section>
  );
}

export function CatalogCoverageCard({ coverage }: { coverage: CoverageStats }) {
  return (
    <section className={styles.card}>
      <header className={styles.chartCardHeader}>
        <div>
          <p className="eyebrow">REPERTORIO EN USO</p>
          <h2>Cobertura del repertorio activo</h2>
        </div>
        <span className={styles.timeTag}>Catálogo vigente</span>
      </header>

      <div className={styles.coverageBody}>
        <div className={styles.coverageBig}>
          <strong>{coverage.coverageRate}%</strong>
          <p>{coverage.activeUsed} de {coverage.totalActive} canciones activas interpretadas en el período</p>
        </div>

        <div className={styles.progressBarTrack} role="progressbar" aria-valuenow={coverage.coverageRate} aria-valuemin={0} aria-valuemax={100}>
          <div className={styles.progressBarFill} style={{ width: `${Math.min(100, Math.max(0, coverage.coverageRate))}%` }} />
        </div>
        <div className={styles.progressBarLabels}>
          <span>0%</span>
          <span>50%</span>
          <span>100%</span>
        </div>

        <div className={styles.coverageBreakdown}>
          <div>
            <small>En uso (activas)</small>
            <strong>{coverage.activeUsed}</strong>
          </div>
          <div>
            <small>Activas sin uso</small>
            <strong>{coverage.activeUnused}</strong>
          </div>
        </div>
      </div>
    </section>
  );
}

export function RotationDistributionDonut({ rotation }: { rotation: RotationStats }) {
  const total = Math.max(rotation.totalActive, 1);
  const segments = [
    { label: 'Frecuentes (≥ 6 veces)', count: rotation.frequent, color: '#35432e' },
    { label: 'Uso regular (2–5 veces)', count: rotation.regular, color: '#596351' },
    { label: 'Uso bajo (1 vez)', count: rotation.low, color: '#98a38e' },
    { label: 'Sin uso (0 veces)', count: rotation.unused, color: '#dcded7' },
  ];

  const size = 160;
  const strokeWidth = 28;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let cumulativeOffset = 0;
  const renderSegments = segments.map((seg) => {
    const fraction = seg.count / total;
    const strokeDasharray = `${fraction * circumference} ${circumference}`;
    const strokeDashoffset = -cumulativeOffset;
    cumulativeOffset += fraction * circumference;
    const pct = Math.round(fraction * 100);
    return { ...seg, strokeDasharray, strokeDashoffset, pct };
  });

  return (
    <section className={styles.card}>
      <header className={styles.chartCardHeader}>
        <div>
          <p className="eyebrow">EQUILIBRIO DEL REPERTORIO</p>
          <h2>Distribución de rotación (Activo)</h2>
        </div>
        <span className={styles.timeTag}>Frecuencia en período</span>
      </header>

      <div className={styles.rotationBody}>
        <div className={styles.donutWrapper}>
          <svg
            className={styles.donutSvg}
            viewBox={`0 0 ${size} ${size}`}
            role="img"
            aria-label="Gráfico circular de distribución de rotación del repertorio activo"
          >
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="#f0f2eb"
              strokeWidth={strokeWidth}
            />
            {renderSegments.map((seg, i) => (
              seg.count > 0 && (
                <circle
                  key={i}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={strokeWidth}
                  strokeDasharray={seg.strokeDasharray}
                  strokeDashoffset={seg.strokeDashoffset}
                  transform={`rotate(-90 ${size / 2} ${size / 2})`}
                >
                  <title>{`${seg.label}: ${seg.pct}% (${seg.count})`}</title>
                </circle>
              )
            ))}
          </svg>
        </div>

        <div className={styles.rotationLegend}>
          {renderSegments.map((seg, i) => (
            <div className={styles.rotationLegendItem} key={i}>
              <span className={styles.rotationDot} style={{ background: seg.color }} />
              <div>
                <span className={styles.rotationLegendLabel}>{seg.label}</span>
                <strong className={styles.rotationLegendVal}>
                  {seg.pct}% <small>({seg.count})</small>
                </strong>
              </div>
            </div>
          ))}
        </div>
      </div>

      <footer className={styles.rotationFooter}>
        <span>Total canciones activas: <b>{rotation.totalActive}</b></span>
      </footer>
    </section>
  );
}
