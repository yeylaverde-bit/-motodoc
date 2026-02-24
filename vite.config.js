import { useState, useEffect } from "react";

const MOTOS = [
  "APACHE RTR 160 4V XC FI MT 160CC 4T",
  "APACHE RTR 200 4V",
  "BOXER BM 100",
  "PLATINO 100",
  "DISCOVER 125",
];

const FINANCIERAS = ["CrediOrbe by Galgo", "Bancolombia", "Credifamilia", "Financia", "Otro"];

const ASESORES = ["Yeimy Laverde", "Carlos Ruiz", "Paola Gómez", "Otro"];

const PASOS = [
  { id: 1, key: "firmar", label: "Firma de papeles", icon: "✍️", desc: "Documentos del cliente firmados" },
  { id: 2, key: "facturar", label: "Facturar moto", icon: "🧾", desc: "Factura generada en sistema" },
  { id: 3, key: "financiera", label: "Envío a financiera", icon: "📲", desc: "Factura + soporte cuota inicial + empadronamiento por WhatsApp" },
  { id: 4, key: "soat", label: "SOAT", icon: "🛡️", desc: "SOAT tramitado" },
  { id: 5, key: "matricula", label: "Matrícula", icon: "📋", desc: "Matrícula registrada" },
];

const DOCS_FINANCIERA = [
  { key: "factura_moto", label: "Factura moto" },
  { key: "soporte_pago", label: "Soporte pago inicial cliente" },
  { key: "empadronamiento", label: "Empadronamiento" },
];

const INITIAL_FORM = {
  nombre: "", cc: "", tipo_doc: "CC", telefono: "", correo: "",
  asesor_financiera: "", financiera: "", moto: "", modelo: "2026",
  cuota_inicial: "", valor_moto: "",
};

function Badge({ paso }) {
  const colors = {
    firmar: "#f59e0b", facturar: "#3b82f6", financiera: "#8b5cf6",
    soat: "#10b981", matricula: "#ef4444",
  };
  return (
    <span style={{
      background: colors[paso] + "22", color: colors[paso],
      border: `1px solid ${colors[paso]}44`,
      padding: "2px 8px", borderRadius: 99, fontSize: 11, fontWeight: 700,
    }}>{PASOS.find(p => p.key === paso)?.label || paso}</span>
  );
}

function ProgressBar({ pasos_completados }) {
  const total = PASOS.length;
  const done = pasos_completados.length;
  const pct = Math.round((done / total) * 100);
  return (
    <div style={{ marginTop: 8 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
        <span style={{ fontSize: 11, color: "#94a3b8" }}>{done}/{total} pasos</span>
        <span style={{ fontSize: 11, color: done === total ? "#10b981" : "#f59e0b", fontWeight: 700 }}>
          {done === total ? "✓ Completado" : `${pct}%`}
        </span>
      </div>
      <div style={{ background: "#1e293b", borderRadius: 99, height: 6 }}>
        <div style={{
          width: `${pct}%`, height: 6, borderRadius: 99,
          background: done === total ? "#10b981" : "linear-gradient(90deg, #f59e0b, #3b82f6)",
          transition: "width 0.5s ease",
        }} />
      </div>
    </div>
  );
}

function ClientCard({ cliente, onSelect, selected }) {
  const done = cliente.pasos_completados?.length || 0;
  const total = PASOS.length;
  const isComplete = done === total;
  return (
    <div onClick={() => onSelect(cliente)} style={{
      background: selected ? "#1e3a5f" : "#0f1929",
      border: `1px solid ${selected ? "#3b82f6" : isComplete ? "#10b98133" : "#1e293b"}`,
      borderRadius: 12, padding: "14px 16px", cursor: "pointer",
      transition: "all 0.2s", marginBottom: 8,
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 14, color: "#f1f5f9" }}>{cliente.nombre}</div>
          <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>{cliente.tipo_doc}: {cliente.cc}</div>
          <div style={{ fontSize: 12, color: "#475569", marginTop: 1 }}>{cliente.moto?.split(" ").slice(0, 3).join(" ")}</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <Badge paso={PASOS[Math.max(0, done - 1)]?.key || "firmar"} />
          <div style={{ fontSize: 11, color: "#475569", marginTop: 4 }}>{cliente.financiera}</div>
        </div>
      </div>
      <ProgressBar pasos_completados={cliente.pasos_completados || []} />
    </div>
  );
}

function Modal({ show, onClose, children }) {
  if (!show) return null;
  return (
    <div style={{
      position: "fixed", inset: 0, background: "#000a", zIndex: 1000,
      display: "flex", alignItems: "center", justifyContent: "center", padding: 20,
    }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{
        background: "#0f1929", border: "1px solid #1e3a5f", borderRadius: 16,
        padding: 28, width: "100%", maxWidth: 560, maxHeight: "90vh", overflowY: "auto",
      }}>
        {children}
      </div>
    </div>
  );
}

function Input({ label, value, onChange, type = "text", options, placeholder }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: "block", fontSize: 12, color: "#64748b", marginBottom: 5, fontWeight: 600 }}>{label}</label>
      {options ? (
        <select value={value} onChange={e => onChange(e.target.value)} style={{
          width: "100%", background: "#1e293b", border: "1px solid #334155",
          borderRadius: 8, padding: "9px 12px", color: "#f1f5f9", fontSize: 14,
        }}>
          <option value="">Seleccionar...</option>
          {options.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
      ) : (
        <input type={type} value={value} onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          style={{
            width: "100%", background: "#1e293b", border: "1px solid #334155",
            borderRadius: 8, padding: "9px 12px", color: "#f1f5f9", fontSize: 14,
            boxSizing: "border-box",
          }} />
      )}
    </div>
  );
}

export default function App() {
  const [clientes, setClientes] = useState([
    {
      id: 1, nombre: "ANGIE KATHERINE GARCIA", cc: "1000443898", tipo_doc: "CC",
      telefono: "3165817661", correo: "katheciro7@gmail.com", asesor_financiera: "Yeimy Laverde",
      financiera: "CrediOrbe by Galgo", moto: "APACHE RTR 160 4V XC FI MT 160CC 4T",
      modelo: "2026", cuota_inicial: "3500000", valor_moto: "10899999",
      pasos_completados: ["firmar", "facturar", "financiera", "soat", "matricula"],
      docs_enviados: { factura_moto: true, soporte_pago: true, empadronamiento: true },
      fecha: "2026-02-14",
    }
  ]);
  const [selected, setSelected] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);
  const [tab, setTab] = useState("clientes");
  const [search, setSearch] = useState("");
  const [showWhatsApp, setShowWhatsApp] = useState(false);

  const filtered = clientes.filter(c =>
    c.nombre.toLowerCase().includes(search.toLowerCase()) ||
    c.cc.includes(search)
  );

  const stats = {
    total: clientes.length,
    completados: clientes.filter(c => c.pasos_completados?.length === 5).length,
    en_proceso: clientes.filter(c => (c.pasos_completados?.length || 0) > 0 && c.pasos_completados?.length < 5).length,
    pendientes: clientes.filter(c => !c.pasos_completados?.length).length,
  };

  const handleSave = () => {
    if (!form.nombre || !form.cc) return alert("Nombre y documento son obligatorios");
    const nuevo = {
      ...form, id: Date.now(),
      pasos_completados: [], docs_enviados: {}, fecha: new Date().toISOString().split("T")[0],
    };
    setClientes(prev => [nuevo, ...prev]);
    setForm(INITIAL_FORM);
    setShowForm(false);
    setSelected(nuevo);
  };

  const togglePaso = (paso) => {
    if (!selected) return;
    const pasos = selected.pasos_completados || [];
    const pasoIndex = PASOS.findIndex(p => p.key === paso);
    // Must complete in order
    if (!pasos.includes(paso)) {
      // Check all previous done
      const prevDone = PASOS.slice(0, pasoIndex).every(p => pasos.includes(p.key));
      if (!prevDone) return alert("Debes completar el paso anterior primero.");
    }
    const updated = pasos.includes(paso)
      ? pasos.filter(p => p !== paso)
      : [...pasos, paso];
    const updCliente = { ...selected, pasos_completados: updated };
    setSelected(updCliente);
    setClientes(prev => prev.map(c => c.id === selected.id ? updCliente : c));
  };

  const toggleDoc = (doc) => {
    if (!selected) return;
    const docs = { ...(selected.docs_enviados || {}) };
    docs[doc] = !docs[doc];
    const updCliente = { ...selected, docs_enviados: docs };
    setSelected(updCliente);
    setClientes(prev => prev.map(c => c.id === selected.id ? updCliente : c));
  };

  const whatsappMsg = selected ? encodeURIComponent(
    `Hola! Buenos días. Le envío los documentos del cliente *${selected.nombre}* para el crédito.\n\n` +
    `📋 *Documentos adjuntos:*\n` +
    (selected.docs_enviados?.factura_moto ? "✅ Factura moto\n" : "") +
    (selected.docs_enviados?.soporte_pago ? "✅ Soporte pago inicial\n" : "") +
    (selected.docs_enviados?.empadronamiento ? "✅ Empadronamiento\n" : "") +
    `\n🏍️ Moto: ${selected.moto}\n📄 Solicitud: ${selected.id}\n\nQuedo pendiente. Gracias!`
  ) : "";

  return (
    <div style={{
      minHeight: "100vh", background: "#060d18",
      fontFamily: "'DM Sans', 'Segoe UI', sans-serif", color: "#f1f5f9",
      display: "flex", flexDirection: "column",
    }}>
      {/* Header */}
      <div style={{
        background: "#0a1628", borderBottom: "1px solid #1e293b",
        padding: "0 24px", display: "flex", alignItems: "center",
        justifyContent: "space-between", height: 60,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: "linear-gradient(135deg, #f59e0b, #ef4444)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 18,
          }}>🏍️</div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 16, letterSpacing: "-0.5px" }}>MotoVentas</div>
            <div style={{ fontSize: 11, color: "#475569" }}>Gestión de ventas Auteco</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {["clientes", "estadisticas"].map(t => (
            <button key={t} onClick={() => setTab(t)} style={{
              padding: "6px 16px", borderRadius: 8, border: "none", cursor: "pointer",
              background: tab === t ? "#1e3a5f" : "transparent",
              color: tab === t ? "#60a5fa" : "#64748b", fontSize: 13, fontWeight: 600,
            }}>
              {t === "clientes" ? "Clientes" : "Estadísticas"}
            </button>
          ))}
          <button onClick={() => { setForm(INITIAL_FORM); setShowForm(true); }} style={{
            padding: "6px 16px", borderRadius: 8, border: "none", cursor: "pointer",
            background: "linear-gradient(135deg, #f59e0b, #f97316)",
            color: "#000", fontSize: 13, fontWeight: 700,
          }}>+ Nueva venta</button>
        </div>
      </div>

      {tab === "estadisticas" ? (
        <div style={{ padding: 24 }}>
          <h2 style={{ margin: "0 0 20px", fontWeight: 800, fontSize: 22 }}>Resumen de ventas</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 28 }}>
            {[
              { label: "Total ventas", value: stats.total, color: "#3b82f6", icon: "📊" },
              { label: "Completadas", value: stats.completados, color: "#10b981", icon: "✅" },
              { label: "En proceso", value: stats.en_proceso, color: "#f59e0b", icon: "⏳" },
              { label: "Pendientes", value: stats.pendientes, color: "#ef4444", icon: "🔴" },
            ].map(s => (
              <div key={s.label} style={{
                background: "#0f1929", border: `1px solid ${s.color}33`,
                borderRadius: 14, padding: 20,
              }}>
                <div style={{ fontSize: 28 }}>{s.icon}</div>
                <div style={{ fontSize: 32, fontWeight: 800, color: s.color, marginTop: 8 }}>{s.value}</div>
                <div style={{ fontSize: 13, color: "#64748b", marginTop: 4 }}>{s.label}</div>
              </div>
            ))}
          </div>
          <div style={{ background: "#0f1929", border: "1px solid #1e293b", borderRadius: 14, padding: 20 }}>
            <h3 style={{ margin: "0 0 16px", fontWeight: 700 }}>Ventas recientes</h3>
            {clientes.map(c => (
              <div key={c.id} style={{
                display: "flex", justifyContent: "space-between", alignItems: "center",
                padding: "10px 0", borderBottom: "1px solid #1e293b",
              }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{c.nombre}</div>
                  <div style={{ fontSize: 12, color: "#475569" }}>{c.moto?.split(" ").slice(0, 4).join(" ")}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 13, color: "#94a3b8" }}>{c.fecha}</div>
                  <div style={{ fontSize: 12, color: "#475569" }}>{c.financiera}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div style={{ display: "flex", flex: 1, overflow: "hidden", height: "calc(100vh - 60px)" }}>
          {/* Left panel */}
          <div style={{
            width: 320, background: "#0a1628", borderRight: "1px solid #1e293b",
            display: "flex", flexDirection: "column", overflow: "hidden",
          }}>
            <div style={{ padding: "16px 16px 8px" }}>
              <input
                placeholder="🔍 Buscar cliente..."
                value={search} onChange={e => setSearch(e.target.value)}
                style={{
                  width: "100%", background: "#1e293b", border: "1px solid #334155",
                  borderRadius: 10, padding: "9px 14px", color: "#f1f5f9", fontSize: 13,
                  boxSizing: "border-box",
                }}
              />
            </div>
            <div style={{ padding: "0 16px", flex: 1, overflowY: "auto" }}>
              {filtered.length === 0 && (
                <div style={{ textAlign: "center", color: "#475569", padding: 32, fontSize: 13 }}>
                  No hay clientes registrados
                </div>
              )}
              {filtered.map(c => (
                <ClientCard key={c.id} cliente={c} onSelect={setSelected} selected={selected?.id === c.id} />
              ))}
            </div>
          </div>

          {/* Right panel */}
          <div style={{ flex: 1, overflowY: "auto", padding: 24 }}>
            {!selected ? (
              <div style={{
                display: "flex", flexDirection: "column", alignItems: "center",
                justifyContent: "center", height: "100%", color: "#334155",
              }}>
                <div style={{ fontSize: 64, marginBottom: 16 }}>🏍️</div>
                <div style={{ fontSize: 18, fontWeight: 700 }}>Selecciona un cliente</div>
                <div style={{ fontSize: 14, marginTop: 8 }}>o crea una nueva venta</div>
              </div>
            ) : (
              <>
                {/* Client header */}
                <div style={{
                  background: "#0f1929", border: "1px solid #1e293b",
                  borderRadius: 16, padding: 20, marginBottom: 20,
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: 22 }}>{selected.nombre}</div>
                      <div style={{ color: "#64748b", fontSize: 13, marginTop: 4 }}>
                        {selected.tipo_doc}: {selected.cc} · {selected.telefono}
                      </div>
                      <div style={{ color: "#64748b", fontSize: 13 }}>{selected.correo}</div>
                      <div style={{ marginTop: 8 }}>
                        <span style={{
                          background: "#1e3a5f", color: "#60a5fa",
                          padding: "3px 10px", borderRadius: 99, fontSize: 12, fontWeight: 600,
                        }}>{selected.financiera}</span>
                        <span style={{
                          background: "#1a1a2e", color: "#a78bfa",
                          padding: "3px 10px", borderRadius: 99, fontSize: 12, fontWeight: 600, marginLeft: 6,
                        }}>Asesor: {selected.asesor_financiera}</span>
                      </div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontSize: 13, color: "#94a3b8" }}>{selected.moto}</div>
                      <div style={{ fontSize: 12, color: "#475569" }}>Modelo {selected.modelo}</div>
                      {selected.valor_moto && (
                        <div style={{ fontSize: 15, fontWeight: 700, color: "#f59e0b", marginTop: 6 }}>
                          ${Number(selected.valor_moto).toLocaleString("es-CO")}
                        </div>
                      )}
                    </div>
                  </div>
                  <ProgressBar pasos_completados={selected.pasos_completados || []} />
                </div>

                {/* Pasos */}
                <div style={{ marginBottom: 20 }}>
                  <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 12 }}>📋 Flujo de venta</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {PASOS.map((paso, idx) => {
                      const done = (selected.pasos_completados || []).includes(paso.key);
                      const prevDone = idx === 0 || (selected.pasos_completados || []).includes(PASOS[idx - 1].key);
                      const locked = !done && !prevDone;
                      return (
                        <div key={paso.key} style={{
                          background: done ? "#0d2818" : locked ? "#0a1020" : "#0f1929",
                          border: `1px solid ${done ? "#10b98144" : locked ? "#1e293b33" : "#1e293b"}`,
                          borderRadius: 12, padding: "14px 16px",
                          display: "flex", alignItems: "center", gap: 14,
                          opacity: locked ? 0.5 : 1, transition: "all 0.2s",
                        }}>
                          <button onClick={() => togglePaso(paso.key)} style={{
                            width: 28, height: 28, borderRadius: 99, border: "none", cursor: locked ? "not-allowed" : "pointer",
                            background: done ? "#10b981" : "#1e293b",
                            color: done ? "#fff" : "#475569", fontWeight: 700, fontSize: 14, flexShrink: 0,
                            display: "flex", alignItems: "center", justifyContent: "center",
                          }}>{done ? "✓" : idx + 1}</button>
                          <div style={{ fontSize: 22 }}>{paso.icon}</div>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 700, fontSize: 14, color: done ? "#10b981" : "#f1f5f9" }}>
                              Paso {paso.id}: {paso.label}
                            </div>
                            <div style={{ fontSize: 12, color: "#475569" }}>{paso.desc}</div>
                          </div>
                          {done && <span style={{ color: "#10b981", fontSize: 12, fontWeight: 600 }}>Listo ✓</span>}
                          {locked && <span style={{ color: "#334155", fontSize: 11 }}>🔒 Pendiente anterior</span>}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Docs financiera */}
                <div style={{
                  background: "#0f1929", border: "1px solid #1e293b",
                  borderRadius: 16, padding: 20, marginBottom: 20,
                }}>
                  <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 4 }}>📲 Documentos para la financiera</div>
                  <div style={{ fontSize: 12, color: "#475569", marginBottom: 14 }}>
                    Marca los docs que ya enviaste por WhatsApp al asesor
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {DOCS_FINANCIERA.map(doc => {
                      const checked = selected.docs_enviados?.[doc.key];
                      return (
                        <label key={doc.key} style={{
                          display: "flex", alignItems: "center", gap: 12, cursor: "pointer",
                          background: checked ? "#0d1f35" : "#1a1f2e",
                          border: `1px solid ${checked ? "#3b82f644" : "#1e293b"}`,
                          borderRadius: 10, padding: "10px 14px",
                        }}>
                          <input type="checkbox" checked={!!checked} onChange={() => toggleDoc(doc.key)}
                            style={{ accentColor: "#3b82f6", width: 16, height: 16 }} />
                          <span style={{ fontSize: 14, color: checked ? "#60a5fa" : "#94a3b8", fontWeight: checked ? 600 : 400 }}>
                            {doc.label}
                          </span>
                          {checked && <span style={{ marginLeft: "auto", fontSize: 11, color: "#3b82f6" }}>✓ Enviado</span>}
                        </label>
                      );
                    })}
                  </div>
                  <a
                    href={`https://wa.me/${selected.telefono?.replace(/\D/g, "")}?text=${whatsappMsg}`}
                    target="_blank" rel="noreferrer"
                    style={{
                      display: "block", marginTop: 14, textAlign: "center",
                      background: "#25D366", color: "#000", borderRadius: 10,
                      padding: "10px", fontWeight: 700, fontSize: 14,
                      textDecoration: "none",
                    }}
                  >
                    📱 Abrir WhatsApp con asesor
                  </a>
                </div>

                {/* Cuota inicial */}
                {selected.cuota_inicial && (
                  <div style={{
                    background: "#0f1929", border: "1px solid #1e293b",
                    borderRadius: 16, padding: 20,
                  }}>
                    <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 12 }}>💰 Resumen financiero</div>
                    <div style={{ display: "flex", gap: 12 }}>
                      <div style={{ flex: 1, background: "#1e293b", borderRadius: 10, padding: 14 }}>
                        <div style={{ fontSize: 11, color: "#64748b" }}>Valor moto</div>
                        <div style={{ fontSize: 18, fontWeight: 800, color: "#f59e0b" }}>
                          ${Number(selected.valor_moto || 0).toLocaleString("es-CO")}
                        </div>
                      </div>
                      <div style={{ flex: 1, background: "#1e293b", borderRadius: 10, padding: 14 }}>
                        <div style={{ fontSize: 11, color: "#64748b" }}>Cuota inicial</div>
                        <div style={{ fontSize: 18, fontWeight: 800, color: "#10b981" }}>
                          ${Number(selected.cuota_inicial || 0).toLocaleString("es-CO")}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* Modal nuevo cliente */}
      <Modal show={showForm} onClose={() => setShowForm(false)}>
        <div style={{ fontWeight: 800, fontSize: 20, marginBottom: 20 }}>🏍️ Nueva venta</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
          <div style={{ gridColumn: "1/-1" }}>
            <Input label="Nombre completo" value={form.nombre} onChange={v => setForm(p => ({ ...p, nombre: v }))} placeholder="Nombre del cliente" />
          </div>
          <Input label="Tipo documento" value={form.tipo_doc} onChange={v => setForm(p => ({ ...p, tipo_doc: v }))} options={["CC", "PPT", "CE", "Pasaporte"]} />
          <Input label="Número documento" value={form.cc} onChange={v => setForm(p => ({ ...p, cc: v }))} placeholder="Ej: 1000443898" />
          <Input label="Teléfono" value={form.telefono} onChange={v => setForm(p => ({ ...p, telefono: v }))} placeholder="3XXXXXXXXX" />
          <Input label="Correo electrónico" value={form.correo} onChange={v => setForm(p => ({ ...p, correo: v }))} placeholder="correo@email.com" type="email" />
          <Input label="Financiera" value={form.financiera} onChange={v => setForm(p => ({ ...p, financiera: v }))} options={FINANCIERAS} />
          <Input label="Asesor financiera" value={form.asesor_financiera} onChange={v => setForm(p => ({ ...p, asesor_financiera: v }))} options={ASESORES} />
          <Input label="Moto" value={form.moto} onChange={v => setForm(p => ({ ...p, moto: v }))} options={MOTOS} />
          <Input label="Modelo" value={form.modelo} onChange={v => setForm(p => ({ ...p, modelo: v }))} placeholder="2026" />
          <Input label="Valor moto ($)" value={form.valor_moto} onChange={v => setForm(p => ({ ...p, valor_moto: v }))} placeholder="10899999" type="number" />
          <div style={{ gridColumn: "1/-1" }}>
            <Input label="Cuota inicial ($)" value={form.cuota_inicial} onChange={v => setForm(p => ({ ...p, cuota_inicial: v }))} placeholder="3500000" type="number" />
          </div>
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
          <button onClick={() => setShowForm(false)} style={{
            flex: 1, padding: 12, borderRadius: 10, border: "1px solid #334155",
            background: "transparent", color: "#94a3b8", cursor: "pointer", fontWeight: 600,
          }}>Cancelar</button>
          <button onClick={handleSave} style={{
            flex: 2, padding: 12, borderRadius: 10, border: "none",
            background: "linear-gradient(135deg, #f59e0b, #f97316)",
            color: "#000", cursor: "pointer", fontWeight: 800, fontSize: 15,
          }}>Registrar venta</button>
        </div>
      </Modal>
    </div>
  );
}
