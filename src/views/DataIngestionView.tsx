import { useRef, useState, type DragEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CloudUpload,
  FolderOpen,
  PlusCircle,
  ShieldCheck,
  SlidersHorizontal,
  Table2,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { NeuralCanvas } from '../components/NeuralCanvas';
import { useWorkspace } from '../context/WorkspaceContext';
import { SAMPLE_DATASETS } from '../data/mockWorkspace';
import type { DatasetInfo, InferredColumn } from '../types';

function inferType(values: string[]): string {
  const nonEmpty = values.filter((v) => v !== '' && v.toLowerCase() !== 'null');
  if (nonEmpty.length === 0) return 'String';
  if (nonEmpty.every((v) => v === 'true' || v === 'false')) return 'Boolean';
  if (nonEmpty.every((v) => /^-?\d+$/.test(v))) return 'Int64';
  if (nonEmpty.every((v) => /^-?\d+(\.\d+)?$/.test(v))) return 'Float64';
  if (new Set(nonEmpty).size <= 5) return 'Category';
  return 'String';
}

export function DataIngestionView() {
  const {
    navigate,
    projects,
    activeProject,
    setActiveProjectId,
    activeDataset,
    setActiveDataset,
    toggleDatasetColumn,
    updateColumnType,
    addActivity,
    showToast,
  } = useWorkspace();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [dragging, setDragging] = useState(false);
  const [dropHovered, setDropHovered] = useState(false);
  const [delimiter, setDelimiter] = useState(',');
  const [encoding, setEncoding] = useState('UTF-8 (Recommended)');
  const [headerRow, setHeaderRow] = useState('Row 1 (Column Names)');
  const [trimWhitespace, setTrimWhitespace] = useState(true);
  const [autoProfile, setAutoProfile] = useState(true);
  const [autoEda, setAutoEda] = useState(true);
  const [displayName, setDisplayName] = useState(activeDataset.name);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const parseCsvFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      const sep = delimiter === '\\t' ? '\t' : delimiter === ';' ? ';' : ',';
      const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
      if (lines.length < 2) {
        showToast('CSV must contain a header row and at least one data row');
        return;
      }
      const headers = lines[0].split(sep).map((h) => h.trim().replace(/^"|"$/g, ''));
      const dataRows = lines.slice(1, 200).map((l) => l.split(sep).map((v) => v.trim().replace(/^"|"$/g, '')));
      const columns: InferredColumn[] = headers.slice(0, 12).map((name, idx) => {
        const vals = dataRows.map((r) => r[idx] ?? '');
        const nulls = vals.filter((v) => v === '' || v.toLowerCase() === 'null').length;
        const nullPct = ((nulls / Math.max(1, vals.length)) * 100).toFixed(1);
        return {
          name: name || `col_${idx + 1}`,
          inferredType: inferType(vals),
          nullRate: `${nullPct}%`,
          samples: vals.slice(0, 3).join(', ') || '—',
          include: true,
        };
      });
      const parsed: DatasetInfo = {
        name: file.name,
        sizeLabel: `${(file.size / 1024).toFixed(1)} KB`,
        rows: Math.max(1, lines.length - 1),
        cols: headers.length,
        format: file.name.toLowerCase().endsWith('.xlsx')
          ? 'XLSX'
          : file.name.toLowerCase().endsWith('.xls')
            ? 'XLS'
            : 'CSV',
        columns,
      };
      setActiveDataset(parsed);
      setDisplayName(file.name);
      showToast(`Parsed ${file.name} (${parsed.rows.toLocaleString()} rows, ${parsed.cols} cols)`);
      setStep(2);
    };
    reader.readAsText(file);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) parseCsvFile(file);
  };

  const handleSelectSample = (sample: DatasetInfo) => {
    setActiveDataset(sample);
    setDisplayName(sample.name);
    showToast(`Loaded sample ${sample.name}`);
  };

  const handleCompleteIngestion = () => {
    addActivity('Dataset ingested', `${displayName} (${activeDataset.rows.toLocaleString()} rows)`, 'cyan');
    showToast(`Ingested ${displayName} into ${activeProject.name}`);
    navigate('data-health');
  };

  return (
    <AppShell
      breadcrumb="1. Upload Data"
      ambientVariant="ingestion-grid"
      footer={
        <>
          <button
            type="button"
            onClick={() => (step > 1 ? setStep((step - 1) as 1 | 2) : navigate('projects'))}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-surface-elevated border border-outline hover:border-outline-luminous text-on-surface text-xs font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{step > 1 ? 'Previous Step' : 'Back: Projects'}</span>
          </button>
          <button
            type="button"
            onClick={() => (step < 3 ? setStep((step + 1) as 2 | 3) : handleCompleteIngestion())}
            className="cta-glow inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-electric-cyan text-on-electric-cyan text-xs font-semibold hover:bg-ice-blue"
          >
            <span>
              {step === 1
                ? 'Inspect Schema'
                : step === 2
                  ? 'Continue to Validation'
                  : 'Run Data Health Audit'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </>
      }
    >
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-xl border border-outline-luminous bg-midnight-bg hero-atmosphere p-6 lg:p-8 animate-enter">
        <div className="hero-scan-beam" aria-hidden="true" />
        <div className="hero-core-glow absolute inset-0" />
        <NeuralCanvas
          variant="ingestion-funnel"
          className="absolute inset-0 h-full w-full pointer-events-none opacity-85"
        />
        <div className="relative z-10 flex flex-col gap-3 max-w-2xl">
          <div className="flex items-center gap-3 font-mono text-xs text-electric-cyan">
            <span className="inline-flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-electric-cyan animate-neural-pulse" />
              <span>Data Ingestion Pipeline</span>
            </span>
            <span className="text-on-surface-subtle">·</span>
            <span className="text-ice-blue">Step {step} of 3</span>
            <span className="text-on-surface-subtle">·</span>
            <span className="text-on-surface-muted">CSV / XLSX / XLS</span>
          </div>
          <h1 className="dm-display-title text-5xl sm:text-6xl text-on-surface hero-title-glow">
            Bring your data into DataMind.
          </h1>
          <p className="text-sm sm:text-[15px] text-on-surface-muted">
            Drop CSV or Excel files, verify inferred column types, and assign your dataset to an
            active ML workspace.
          </p>
        </div>
      </section>

      {/* 3-Step Indicator */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {[
          { num: 1 as const, title: 'Upload & Source', desc: 'Select file & parser rules' },
          { num: 2 as const, title: 'Schema & Types', desc: 'Inspect columns & null rates' },
          { num: 3 as const, title: 'Validate & Assign', desc: 'Target project & ingest' },
        ].map((s, idx) => {
          const active = step === s.num;
          const done = step > s.num;
          return (
            <button
              key={s.num}
              type="button"
              onClick={() => setStep(s.num)}
              className={`glass-panel glass-panel-hover rounded-xl px-4 py-3.5 flex items-center gap-3 text-left transition-colors animate-enter delay-${Math.min(4, idx + 1)} ${
                active ? 'border-electric-cyan' : ''
              }`}
            >
              <span
                className={`w-8 h-8 rounded-lg font-mono text-xs font-semibold flex items-center justify-center shrink-0 border ${
                  active
                    ? 'bg-electric-cyan text-on-electric-cyan border-electric-cyan'
                    : done
                      ? 'bg-success/15 text-success border-success/40'
                      : 'bg-surface-base text-on-surface-muted border-outline'
                }`}
              >
                {done ? <CheckCircle2 className="w-4 h-4" /> : `0${s.num}`}
              </span>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-on-surface">{s.title}</div>
                <div className="text-xs text-on-surface-muted truncate">{s.desc}</div>
              </div>
            </button>
          );
        })}
      </section>

      {/* Step 1: Upload & Source */}
      {step === 1 && (
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <div className="xl:col-span-8 flex flex-col gap-5">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onMouseEnter={() => setDropHovered(true)}
              onMouseLeave={() => setDropHovered(false)}
              onDrop={handleDrop}
              className={`relative overflow-hidden glass-panel rounded-xl p-8 lg:p-12 border-dashed border-2 flex flex-col items-center justify-center text-center gap-4 transition-colors ${
                dragging ? 'border-electric-cyan bg-electric-cyan/5' : 'border-outline-luminous'
              }`}
            >
              <NeuralCanvas
                variant="dropzone-tunnel"
                boost={dragging ? 3.2 : dropHovered ? 2.1 : 1}
                className="pointer-events-none absolute inset-0 w-full h-full opacity-95"
              />
              <div className="relative z-10 w-24 h-24 flex items-center justify-center">
                <svg className="absolute inset-0 w-24 h-24 pointer-events-none animate-orbit" viewBox="0 0 96 96">
                  <circle cx="48" cy="48" r="44" fill="none" stroke="#00D9FF" strokeOpacity="0.42" strokeWidth="1" strokeDasharray="6 8" />
                </svg>
                <svg className="absolute inset-0 w-24 h-24 pointer-events-none animate-orbit-reverse" viewBox="0 0 96 96">
                  <circle cx="48" cy="48" r="36" fill="none" stroke="#876BFF" strokeOpacity="0.38" strokeWidth="1" strokeDasharray="4 10" />
                </svg>
                <div className="absolute inset-4 rounded-full border border-electric-cyan/35 singularity-ring pointer-events-none" />
                <div className="relative z-10 w-14 h-14 rounded-2xl bg-void-bg/90 border border-electric-cyan/60 flex items-center justify-center shadow-[0_0_28px_-4px_rgba(0,217,255,0.6)]">
                  <CloudUpload className="w-7 h-7 text-electric-cyan" />
                </div>
              </div>
              <div className="relative z-10 space-y-1">
                <h2 className="dm-section-title text-3xl text-on-surface">
                  Drag &amp; drop your dataset here
                </h2>
                <p className="text-xs sm:text-sm text-on-surface-muted">
                  Supports .CSV, .XLSX, and .XLS up to 250 MB per upload.
                </p>
              </div>
              <input
                ref={fileRef}
                type="file"
                accept=".csv,.txt,.xlsx,.xls"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) parseCsvFile(file);
                }}
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="relative z-10 cta-glow inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-electric-cyan text-on-electric-cyan text-xs font-semibold hover:bg-ice-blue"
              >
                <FolderOpen className="w-4 h-4" />
                <span>Browse Local Files</span>
              </button>
              <p className="relative z-10 font-mono text-[11px] text-on-surface-subtle">
                Selected: {activeDataset.name} · {activeDataset.rows.toLocaleString()} rows ·{' '}
                {activeDataset.cols} columns ({activeDataset.sizeLabel})
              </p>
            </div>

            <div className="glass-panel rounded-xl p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-on-surface">
                  Quick-Load Sample Datasets
                </h3>
                <span className="font-mono text-[11px] text-on-surface-muted">
                  Illustrative previews
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {SAMPLE_DATASETS.map((sample) => {
                  const selected = activeDataset.name === sample.name;
                  return (
                    <button
                      key={sample.name}
                      type="button"
                      onClick={() => handleSelectSample(sample)}
                      className={`p-3.5 rounded-lg border text-left transition-colors ${
                        selected
                          ? 'bg-surface-highest border-electric-cyan'
                          : 'bg-surface-base border-outline hover:border-outline-luminous'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <Table2 className="w-4 h-4 text-electric-cyan shrink-0" />
                        {selected ? (
                          <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
                        ) : (
                          <PlusCircle className="w-4 h-4 text-on-surface-subtle shrink-0" />
                        )}
                      </div>
                      <div className="font-mono text-xs text-on-surface truncate">
                        {sample.name}
                      </div>
                      <div className="font-mono text-[11px] text-on-surface-muted mt-1 tabular-nums">
                        {(sample.rows / 1000).toFixed(1)}k rows · {sample.cols} cols
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="xl:col-span-4 flex flex-col gap-5">
            <div className="glass-panel rounded-xl p-5 flex flex-col gap-4">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-electric-cyan" />
                <h3 className="text-sm font-semibold text-on-surface">Parser Configuration</h3>
              </div>
              <label className="flex flex-col gap-1.5 text-xs">
                <span className="text-on-surface-muted">Delimiter</span>
                <select
                  value={delimiter}
                  onChange={(e) => setDelimiter(e.target.value)}
                  className="rounded-lg bg-surface-base border border-outline text-on-surface py-2 px-3 focus:outline-none focus:border-electric-cyan"
                >
                  <option value=",">Auto-detect (Comma ,)</option>
                  <option value=";">Semicolon (;)</option>
                  <option value="\\t">Tab (\t)</option>
                </select>
              </label>
              <label className="flex flex-col gap-1.5 text-xs">
                <span className="text-on-surface-muted">Character Encoding</span>
                <select
                  value={encoding}
                  onChange={(e) => setEncoding(e.target.value)}
                  className="rounded-lg bg-surface-base border border-outline text-on-surface py-2 px-3 focus:outline-none focus:border-electric-cyan"
                >
                  <option>UTF-8 (Recommended)</option>
                  <option>UTF-16 LE</option>
                  <option>ISO-8859-1</option>
                </select>
              </label>
              <label className="flex flex-col gap-1.5 text-xs">
                <span className="text-on-surface-muted">Header Row</span>
                <select
                  value={headerRow}
                  onChange={(e) => setHeaderRow(e.target.value)}
                  className="rounded-lg bg-surface-base border border-outline text-on-surface py-2 px-3 focus:outline-none focus:border-electric-cyan"
                >
                  <option>Row 1 (Column Names)</option>
                  <option>Row 2</option>
                  <option>No Header (Auto-name)</option>
                </select>
              </label>
              <label className="inline-flex items-center gap-2 text-xs text-on-surface-muted cursor-pointer">
                <input
                  type="checkbox"
                  checked={trimWhitespace}
                  onChange={(e) => setTrimWhitespace(e.target.checked)}
                  className="rounded bg-surface-base border-outline text-electric-cyan"
                />
                <span>Skip empty rows &amp; trim whitespace</span>
              </label>
            </div>

            <div className="glass-panel rounded-xl p-5 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-electric-cyan shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="text-xs font-semibold text-on-surface">
                  Automatic Schema Inference
                </h3>
                <p className="text-xs text-on-surface-muted leading-relaxed">
                  Files are parsed directly in-browser for instant schema preview, null-rate
                  profiling, and type validation before entering your project.
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Step 2: Schema & Type Inference */}
      {step === 2 && (
        <section className="glass-panel rounded-xl p-5 lg:p-6 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="dm-section-title text-3xl text-on-surface">
                Schema &amp; Type Inference
              </h2>
              <p className="font-mono text-xs text-on-surface-muted mt-1">
                {activeDataset.name} · {activeDataset.columns.length} key columns shown (
                {activeDataset.cols} total) · 99.4% confidence
              </p>
            </div>
            <span className="font-mono text-xs text-success">
              {activeDataset.columns.filter((c) => c.include).length} columns selected
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs tabular-nums">
              <thead>
                <tr className="border-b border-outline font-mono text-[11px] text-on-surface-subtle">
                  <th className="py-2.5 pr-3">Include</th>
                  <th className="py-2.5 px-3">Column Name</th>
                  <th className="py-2.5 px-3">Inferred Type</th>
                  <th className="py-2.5 px-3">Null Rate</th>
                  <th className="py-2.5 pl-3">Sample Values</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline/60">
                {activeDataset.columns.map((col) => (
                  <tr key={col.name} className="hover:bg-surface-elevated/40">
                    <td className="py-3 pr-3">
                      <input
                        type="checkbox"
                        checked={col.include}
                        onChange={() => toggleDatasetColumn(col.name)}
                        aria-label={`Include ${col.name}`}
                        className="rounded bg-surface-base border-outline text-electric-cyan"
                      />
                    </td>
                    <td className="py-3 px-3 font-mono text-on-surface">{col.name}</td>
                    <td className="py-3 px-3">
                      <select
                        value={col.inferredType}
                        onChange={(e) => updateColumnType(col.name, e.target.value)}
                        className="rounded bg-surface-base border border-outline text-ice-blue text-xs py-1 px-2 focus:outline-none focus:border-electric-cyan"
                      >
                        {['String (ID)', 'String', 'Int64', 'Float64', 'Category', 'DateTime', 'Boolean', 'Boolean (Target)'].map(
                          (t) => (
                            <option key={t}>{t}</option>
                          ),
                        )}
                      </select>
                    </td>
                    <td
                      className={`py-3 px-3 font-mono ${
                        parseFloat(col.nullRate) > 1 ? 'text-warning' : 'text-success'
                      }`}
                    >
                      {col.nullRate}
                    </td>
                    <td className="py-3 pl-3 font-mono text-on-surface-muted truncate max-w-[260px]">
                      {col.samples}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Step 3: Validate & Assign */}
      {step === 3 && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 glass-panel rounded-xl p-6 flex flex-col gap-4">
            <h2 className="dm-section-title text-3xl text-on-surface">
              Target Project Assignment
            </h2>
            <label className="flex flex-col gap-1.5 text-xs">
              <span className="text-on-surface-muted">Dataset Display Name</span>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="rounded-lg bg-surface-base border border-outline text-on-surface px-3 py-2.5 focus:outline-none focus:border-electric-cyan"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-xs">
              <span className="text-on-surface-muted">Assign to Project</span>
              <select
                value={activeProject.id}
                onChange={(e) => setActiveProjectId(e.target.value)}
                className="rounded-lg bg-surface-base border border-outline text-on-surface px-3 py-2.5 focus:outline-none focus:border-electric-cyan"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
            <div className="pt-2 space-y-2.5 border-t border-outline">
              <h3 className="text-xs font-semibold text-on-surface">Post-Ingestion Automation</h3>
              <label className="flex items-center gap-2.5 text-xs text-on-surface-muted cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoProfile}
                  onChange={(e) => setAutoProfile(e.target.checked)}
                  className="rounded bg-surface-base border-outline text-electric-cyan"
                />
                <span>Run Data Health &amp; Anomaly Profiling automatically</span>
              </label>
              <label className="flex items-center gap-2.5 text-xs text-on-surface-muted cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoEda}
                  onChange={(e) => setAutoEda(e.target.checked)}
                  className="rounded bg-surface-base border-outline text-electric-cyan"
                />
                <span>Generate initial EDA summary for Analysis Goals</span>
              </label>
            </div>
          </div>

          <div className="lg:col-span-5 glass-panel rounded-xl p-6 flex flex-col justify-between gap-4 tabular-nums">
            <div className="space-y-3">
              <h2 className="dm-section-title text-3xl text-on-surface">Validation Summary</h2>
              <div className="space-y-2 text-xs font-mono">
                <div className="flex justify-between py-1.5 border-b border-outline/60">
                  <span className="text-on-surface-muted">Source File</span>
                  <span className="text-on-surface">{displayName}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-outline/60">
                  <span className="text-on-surface-muted">Rows Indexed</span>
                  <span className="text-ice-blue">{activeDataset.rows.toLocaleString()}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-outline/60">
                  <span className="text-on-surface-muted">Active Columns</span>
                  <span className="text-on-surface">
                    {activeDataset.columns.filter((c) => c.include).length} / {activeDataset.columns.length}
                  </span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-on-surface-muted">Encoding</span>
                  <span className="text-success">{encoding.split(' ')[0]}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCompleteIngestion}
              className="cta-glow w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-electric-cyan text-on-electric-cyan text-xs font-semibold hover:bg-ice-blue"
            >
              <span>Complete Ingestion &amp; Audit Health</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}
    </AppShell>
  );
}
