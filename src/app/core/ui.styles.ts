/** Shared enterprise UI styles for Overview, Tasks, and User Management pages. */
export const UI_STYLES = `
:host{
  display:block;
  --brand:#4f46e5;
  --brand-hover:#4338ca;
  --brand-soft:#eef2ff;
  --ink:#0f172a;
  --muted:#64748b;
  --subtle:#94a3b8;
  --border:#e2e8f0;
  --surface:#ffffff;
  --bg:#f8fafc;
}
.card{
  background:var(--surface);
  border:1px solid var(--border);
  border-radius:16px;
  box-shadow:0 4px 20px -2px rgba(15,23,42,.05), 0 1px 3px rgba(15,23,42,.04);
  padding:32px;
  max-width:1100px;
  margin:28px auto;
}
.head{
  display:flex;
  justify-content:space-between;
  align-items:flex-start;
  gap:16px;
  flex-wrap:wrap;
  padding-bottom:20px;
  border-bottom:1px solid #f1f5f9;
}
h1{
  margin:0 0 4px;
  font-size:24px;
  font-weight:700;
  letter-spacing:-0.02em;
  color:var(--ink);
}
.sub{color:var(--muted);font-size:14px;margin:0;line-height:1.5}
.actions{display:flex;gap:10px;flex-wrap:wrap}

/* Buttons */
.btn{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  gap:6px;
  border:1px solid var(--border);
  border-radius:10px;
  padding:9px 16px;
  font:inherit;
  font-weight:600;
  font-size:13.5px;
  cursor:pointer;
  background:#fff;
  color:#334155;
  transition:all .15s ease;
  box-shadow:0 1px 2px rgba(15,23,42,.04);
}
.btn:hover:not(:disabled){background:#f8fafc;border-color:#cbd5e1;color:var(--ink)}
.btn:active:not(:disabled){transform:translateY(1px)}
.btn:disabled{opacity:.55;cursor:not-allowed}
.btn:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible{
  outline:3px solid rgba(79,70,229,.22);
  outline-offset:1px;
}
.btn-primary{
  background:var(--brand);
  border-color:var(--brand);
  color:#fff;
  box-shadow:0 1px 2px rgba(79,70,229,.25);
}
.btn-primary:hover:not(:disabled){
  background:var(--brand-hover);
  border-color:var(--brand-hover);
  color:#fff;
}
.btn-danger{
  background:#fef2f2;
  border-color:#fecaca;
  color:#dc2626;
  box-shadow:none;
}
.btn-danger:hover:not(:disabled){background:#fee2e2;border-color:#fca5a5;color:#b91c1c}
.btn-sm{padding:6px 12px;font-size:12.5px;border-radius:8px}

/* Alerts */
.alert{
  border-radius:10px;
  padding:12px 16px;
  margin:18px 0;
  font-size:13.5px;
  font-weight:500;
  display:flex;
  align-items:center;
  gap:10px;
}
.alert-ok{background:#f0fdf4;color:#166534;border:1px solid #bbf7d0}
.alert-err{background:#fef2f2;color:#991b1b;border:1px solid #fecaca}

/* Toolbars, Inputs & Tabs */
.toolbar{
  display:flex;
  gap:12px;
  flex-wrap:wrap;
  justify-content:space-between;
  align-items:center;
  margin:20px 0;
}
input,select,textarea{
  font:inherit;
  font-size:14px;
  padding:9px 13px;
  border:1px solid #cbd5e1;
  border-radius:10px;
  background:#fff;
  color:var(--ink);
  transition:border-color .15s ease, box-shadow .15s ease;
}
input::placeholder,textarea::placeholder{color:var(--subtle)}
input:focus,select:focus,textarea:focus{
  outline:0;
  border-color:var(--brand);
  box-shadow:0 0 0 3px rgba(79,70,229,.12);
}
.search{min-width:240px;flex:1;max-width:360px}
.tabs{
  display:inline-flex;
  background:#f1f5f9;
  border:1px solid var(--border);
  border-radius:10px;
  padding:3px;
  gap:2px;
}
.tabs button{
  border:0;
  background:transparent;
  padding:6px 14px;
  border-radius:7px;
  font:inherit;
  font-size:13px;
  font-weight:500;
  cursor:pointer;
  color:var(--muted);
  transition:all .15s ease;
}
.tabs button:hover{color:var(--ink)}
.tabs button.on{
  background:#fff;
  color:var(--ink);
  font-weight:600;
  box-shadow:0 1px 3px rgba(15,23,42,.08);
}
.filters{display:flex;gap:10px;flex-wrap:wrap;align-items:center}

/* Data Tables */
.scroll{
  overflow-x:auto;
  border:1px solid var(--border);
  border-radius:12px;
}
table{width:100%;border-collapse:collapse;font-size:14px}
th{
  text-align:left;
  background:#f8fafc;
  color:var(--muted);
  font-size:11.5px;
  font-weight:700;
  text-transform:uppercase;
  letter-spacing:.05em;
  padding:12px 14px;
  border-bottom:1px solid var(--border);
}
td{
  padding:14px;
  border-bottom:1px solid #f1f5f9;
  vertical-align:middle;
  color:var(--ink);
}
tbody tr:last-child td{border-bottom:0}
tbody tr{transition:background .12s ease}
tbody tr:hover{background:#f8fafc}
.muted{color:var(--muted);font-size:13px}

/* Priority Pills */
.p-high,.p-medium,.p-low{
  display:inline-flex;
  align-items:center;
  padding:3px 10px;
  border-radius:999px;
  font-size:12px;
  font-weight:600;
}
.p-high{background:#fef2f2;color:#dc2626;border:1px solid #fecaca}
.p-medium{background:#fffbeb;color:#d97706;border:1px solid #fde68a}
.p-low{background:#f0fdf4;color:#16a34a;border:1px solid #bbf7d0}

.row-actions{display:flex;gap:8px;flex-wrap:wrap}

/* Sub-panels & Forms */
.panel{
  background:#f8fafc;
  border:1px solid var(--border);
  border-radius:12px;
  padding:22px;
  margin:20px 0;
}
.panel h3{margin:0 0 4px;font-size:15.5px;font-weight:700;color:var(--ink)}
.hint{margin:0 0 16px;font-size:13px;color:var(--muted)}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:16px}
.field{display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600;color:#334155}
.empty{text-align:center;color:var(--subtle);padding:44px 16px;font-size:14px}
.dim{opacity:.55}
`;