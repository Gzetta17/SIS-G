/**
 * js/consultorio-clinica.js — Historia Clínica Modular Independiente por Disciplina
 * - Kinesiología / Quiropraxia / Traumatología: Sesiones + EVA + Atlas HD (6 láminas reales + Flechas + Lupa) + Eval. Física + Consentimiento + RP/
 * - Psicología / Psicopedagogía: Sesiones (Ánimo/Ansiedad/Sueño) + Anamnesis/Tests + Genograma + Consentimiento + Informes/Derivaciones
 * - Nutrición PRO: Antropometría Comparativa (% y kg) + Fórmulas TMB/GET/Macros + ISAK/Somatocarta SVG + Plan con Plantillas y Equivalencias + Hábitos + Laboratorios
 * - Control 🔒/🔓 para habilitar o bloquear que el paciente suba estudios/archivos desde su portal
 * CDM Pro Suite — Desarrollado por Gonzalo Adanchú
 */

(function () {
    // =====================================================================
    // 1. ESTILOS LIMPIOS + ATLAS ANATÓMICO HD + NUTRICIÓN PRO
    // =====================================================================
    function inyectarCSSClinicaPro() {
        document.getElementById("cdmCssClinicaPro")?.remove();
        const st = document.createElement("style");
        st.id = "cdmCssClinicaPro";
        st.textContent = `
            #modalSuiteClinicaProCDM .modal-window {
                width: min(98vw, 1080px) !important;
                max-width: 1080px !important;
                max-height: 94vh !important;
                padding: 1.05rem 1.2rem !important;
            }
            .clin-hero {
                color: #ffffff; border-radius: 18px; padding: 0.92rem 1.15rem;
                display: flex; justify-content: space-between; align-items: center;
                gap: 0.75rem; flex-wrap: wrap; margin-bottom: 0.8rem;
            }
            .clin-hero h3 { margin: 0; font-size: 1.16rem; font-weight: 900; color: #ffffff; }
            .clin-hero small { display: block; color: rgba(255,255,255,0.86); font-size: 0.75rem; margin-top: 2px; }
            .clin-hero-actions { display: flex; gap: 0.4rem; flex-wrap: wrap; align-items: center; }

            .clin-tabs {
                display: flex; gap: 0.35rem; overflow-x: auto; padding: 0.35rem;
                background: var(--surface-subtle, #f1f5f9);
                border: 1.5px solid var(--line-strong, #cbd5e1);
                border-radius: 14px; margin-bottom: 0.85rem; scrollbar-width: none;
            }
            .clin-tabs::-webkit-scrollbar { display: none; }
            .clin-tab {
                flex: 1 0 auto; border: none; background: transparent;
                color: var(--ink-600, #475569); font-size: 0.79rem; font-weight: 800;
                padding: 0.5rem 0.8rem; border-radius: 10px; cursor: pointer;
                white-space: nowrap; transition: all 0.14s ease;
            }
            .clin-tab.active { background: #0284c7; color: #ffffff; box-shadow: 0 4px 10px rgba(2, 132, 199, 0.28); }

            .clin-box {
                background: var(--surface-subtle, #f8fafc);
                border: 1.5px solid var(--line, #e2e8f0);
                border-radius: 16px; padding: 0.85rem 0.95rem; margin-bottom: 0.8rem;
            }
            .clin-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.85rem; align-items: start; }
            .clin-kpi-row { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 0.6rem; margin-bottom: 0.8rem; }
            .clin-kpi {
                background: var(--surface-solid, #ffffff); border: 1.5px solid var(--line, #e2e8f0);
                border-top: 3.5px solid #0284c7; border-radius: 13px; padding: 0.6rem 0.75rem;
            }
            .clin-kpi small { display: block; font-size: 0.65rem; font-weight: 800; text-transform: uppercase; color: var(--ink-500, #64748b); }
            .clin-kpi strong { display: block; font-size: 1.15rem; font-weight: 900; color: var(--ink-900, #0f172a); margin-top: 2px; }

            .clin-eva-bar { display: flex; align-items: center; gap: 0.55rem; }
            .clin-eva-pill {
                min-width: 54px; text-align: center; font-size: 0.78rem; font-weight: 900;
                padding: 0.22rem 0.45rem; border-radius: 999px; color: #ffffff;
            }
            .clin-chart-box {
                width: 100%; background: var(--surface-solid, #ffffff);
                border: 1px solid var(--line, #e2e8f0); border-radius: 12px; padding: 0.55rem 0.65rem;
                margin-bottom: 0.8rem;
            }

            /* === NUTRICIÓN PRO: COMPARATIVA + CALCULADORAS + ISAK + SOMATOCARTA === */
            .nutri-comp-table { width: 100%; border-collapse: separate; border-spacing: 0 5px; }
            .nutri-comp-table th {
                font-size: 0.67rem; text-transform: uppercase; color: var(--ink-500, #64748b);
                font-weight: 800; padding: 0.25rem 0.5rem; text-align: left;
            }
            .nutri-comp-table td {
                background: var(--surface-solid, #ffffff); padding: 0.42rem 0.55rem;
                border-top: 1px solid var(--line, #e2e8f0); border-bottom: 1px solid var(--line, #e2e8f0);
                font-size: 0.82rem; vertical-align: middle;
            }
            .nutri-comp-table td:first-child { border-left: 1px solid var(--line, #e2e8f0); border-radius: 10px 0 0 10px; font-weight: 700; color: var(--ink-800, #1e293b); }
            .nutri-comp-table td:last-child { border-right: 1px solid var(--line, #e2e8f0); border-radius: 0 10px 10px 0; text-align: right; font-weight: 800; white-space: nowrap; }
            .nutri-comp-inp {
                width: 100%; max-width: 115px; min-height: 34px !important;
                text-align: center; font-weight: 800; font-size: 0.88rem !important;
                padding: 0.25rem 0.4rem !important; border-radius: 9px !important;
            }
            .nutri-calc-hero {
                display: grid; grid-template-columns: repeat(4, minmax(0, 1fr));
                gap: 0.6rem; margin-bottom: 0.85rem;
            }
            .nutri-calc-card {
                background: var(--surface-solid, #ffffff);
                border: 1.5px solid var(--line, #e2e8f0);
                border-top: 4px solid #16a34a;
                border-radius: 14px; padding: 0.65rem 0.78rem;
            }
            .nutri-calc-card small { display: block; font-size: 0.65rem; font-weight: 800; text-transform: uppercase; color: var(--ink-500, #64748b); }
            .nutri-calc-card strong { display: block; font-size: 1.22rem; font-weight: 900; color: var(--ink-900, #0f172a); margin-top: 2px; }
            .nutri-calc-card span { display: block; font-size: 0.7rem; color: var(--ink-500, #64748b); margin-top: 2px; }
            .nutri-goal-pills { display: flex; gap: 0.35rem; flex-wrap: wrap; align-items: center; }
            .nutri-goal-pill {
                border: 1.5px solid var(--line-strong, #cbd5e1); background: var(--surface-solid, #ffffff);
                color: var(--ink-700, #334155); border-radius: 999px; padding: 0.3rem 0.68rem;
                font-size: 0.73rem; font-weight: 800; cursor: pointer; transition: all 0.14s ease;
            }
            .nutri-goal-pill.active { background: #16a34a; border-color: #16a34a; color: #ffffff; }
            .nutri-macro-bar {
                display: flex; height: 12px; width: 100%; border-radius: 999px;
                overflow: hidden; background: var(--line, #e2e8f0); margin: 0.6rem 0;
            }
            .nutri-macro-cards { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0.6rem; }
            .nutri-macro-box {
                background: var(--surface-solid, #ffffff); border: 1.5px solid var(--line, #e2e8f0);
                border-radius: 13px; padding: 0.6rem 0.72rem; text-align: center;
            }
            .nutri-idx-grid {
                display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
                gap: 0.55rem; margin-top: 0.65rem;
            }
            .nutri-idx-item {
                background: var(--surface-solid, #ffffff); border: 1px solid var(--line, #e2e8f0);
                border-radius: 11px; padding: 0.5rem 0.68rem; font-size: 0.76rem;
            }
            .nutri-tpl-bar {
                display: flex; gap: 0.45rem; flex-wrap: wrap; align-items: center;
                background: rgba(22, 163, 74, 0.08); border: 1px solid rgba(22, 163, 74, 0.3);
                border-radius: 13px; padding: 0.55rem 0.75rem; margin-bottom: 0.75rem;
            }
            .nutri-soma-box {
                background: var(--surface-solid, #ffffff);
                border: 1.5px solid var(--line, #e2e8f0);
                border-radius: 15px; padding: 0.8rem;
                display: flex; flex-direction: column; align-items: center; gap: 0.55rem;
            }

            /* === ATLAS ANATÓMICO HD POR CAPAS === */
            .atlas-toolbar {
                display: flex; justify-content: space-between; align-items: center;
                gap: 0.55rem; flex-wrap: wrap;
                background: var(--surface-solid, #ffffff);
                border: 1.5px solid var(--line-strong, #cbd5e1);
                border-radius: 15px; padding: 0.55rem 0.75rem; margin-bottom: 0.8rem;
            }
            .atlas-btn-group {
                display: inline-flex; gap: 0.25rem; flex-wrap: wrap; align-items: center;
                background: var(--surface-subtle, #f1f5f9);
                border: 1px solid var(--line, #e2e8f0);
                padding: 3px; border-radius: 11px;
            }
            .atlas-pill {
                border: none; background: transparent; color: var(--ink-700, #334155);
                font-size: 0.74rem; font-weight: 800; padding: 0.34rem 0.68rem;
                border-radius: 8px; cursor: pointer; display: inline-flex; align-items: center; gap: 0.3rem;
                transition: all 0.14s ease; white-space: nowrap;
            }
            .atlas-pill:hover { background: rgba(2, 132, 199, 0.1); color: #0284c7; }
            .atlas-pill.active { background: #0284c7; color: #ffffff; box-shadow: 0 2px 8px rgba(2, 132, 199, 0.28); }
            .atlas-pill.active-warn { background: #dc2626; color: #ffffff; }
            .atlas-pill.active-purple { background: #7c3aed; color: #ffffff; }
            .atlas-pill.active-teal { background: #0d9488; color: #ffffff; }

            .atlas-main-grid { display: grid; grid-template-columns: minmax(320px, 1.35fr) minmax(270px, 0.85fr); gap: 0.95rem; align-items: start; }
            .atlas-stages-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.7rem; }
            .atlas-stages-grid.single-view { grid-template-columns: minmax(0, 420px); justify-content: center; }

            .atlas-stage-card {
                background: #0b1322; border: 1.5px solid var(--line-strong, #cbd5e1);
                border-radius: 18px; overflow: hidden; display: flex; flex-direction: column;
                box-shadow: 0 10px 26px -12px rgba(15, 23, 42, 0.25);
            }
            .atlas-stage-head {
                display: flex; justify-content: space-between; align-items: center;
                padding: 0.42rem 0.75rem; background: rgba(15, 23, 42, 0.94);
                border-bottom: 1px solid rgba(148, 163, 184, 0.2);
                color: #e2e8f0; font-size: 0.7rem; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase;
            }
            .atlas-stage-inner { position: relative; width: 100%; overflow: hidden; user-select: none; background: #0f172a; line-height: 0; }
            .atlas-stage-inner.mode-draw { cursor: crosshair; touch-action: none; }
            .atlas-stage-inner.mode-loupe { cursor: none; touch-action: none; }
            .atlas-img { width: 100%; height: auto; display: block; pointer-events: none; -webkit-user-drag: none; }
            .atlas-svg-overlay { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 3; overflow: visible; }
            @keyframes atlasFlowDash { from { stroke-dashoffset: 24; } to { stroke-dashoffset: 0; } }
            .atlas-arrow-anim { stroke-dasharray: 8 4; animation: atlasFlowDash 0.85s linear infinite; }
            @keyframes atlasPulsePin { 0%, 100% { transform: translate(-50%, -50%) scale(1); } 50% { transform: translate(-50%, -50%) scale(1.12); } }
            .atlas-pin {
                position: absolute; transform: translate(-50%, -50%);
                width: 24px; height: 24px; border-radius: 50%;
                border: 2px solid #ffffff; color: #ffffff;
                font-size: 0.67rem; font-weight: 900; line-height: 1;
                display: flex; align-items: center; justify-content: center;
                box-shadow: 0 3px 10px rgba(0, 0, 0, 0.45); z-index: 5; cursor: pointer;
            }
            .atlas-pin.highlight { box-shadow: 0 0 0 5px rgba(250, 204, 21, 0.7), 0 4px 12px rgba(0, 0, 0, 0.5); animation: atlasPulsePin 1s ease infinite; z-index: 8; }

            .atlas-loupe {
                display: none; position: absolute; width: 158px; height: 158px;
                border-radius: 50%; border: 3px solid #38bdf8;
                box-shadow: 0 12px 32px rgba(2, 6, 23, 0.6), inset 0 0 14px rgba(56, 189, 248, 0.35);
                pointer-events: none; z-index: 12; transform: translate(-50%, -50%);
                background-repeat: no-repeat; background-color: #0b1322; overflow: hidden;
            }
            .atlas-loupe.visible { display: block; }
            .atlas-loupe::before, .atlas-loupe::after { content: ""; position: absolute; background: rgba(56, 189, 248, 0.65); }
            .atlas-loupe::before { left: 50%; top: 50%; width: 16px; height: 1.5px; transform: translate(-50%, -50%); }
            .atlas-loupe::after { left: 50%; top: 50%; width: 1.5px; height: 16px; transform: translate(-50%, -50%); }
            .atlas-loupe-tag {
                position: absolute; bottom: 6px; left: 50%; transform: translateX(-50%);
                background: rgba(15, 23, 42, 0.85); color: #38bdf8;
                font-size: 0.6rem; font-weight: 800; padding: 2px 7px; border-radius: 999px;
                white-space: nowrap; line-height: 1.2; border: 1px solid rgba(56, 189, 248, 0.4);
            }

            .clin-pin-item {
                display: flex; justify-content: space-between; align-items: flex-start; gap: 0.5rem;
                background: var(--surface-solid, #ffffff); border: 1px solid var(--line, #e2e8f0);
                border-left: 4px solid #ef4444; border-radius: 12px; padding: 0.55rem 0.72rem; font-size: 0.78rem;
            }

            /* GENOGRAMA VISUAL */
            .clin-geno-board {
                background: var(--surface-solid, #ffffff); border: 1.5px solid var(--line-strong, #cbd5e1);
                border-radius: 16px; padding: 0.9rem; margin-bottom: 0.85rem;
                display: flex; flex-direction: column; gap: 0.75rem;
            }
            .clin-geno-gen { display: flex; flex-direction: column; gap: 0.35rem; align-items: center; }
            .clin-geno-gen-lbl { font-size: 0.64rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; color: var(--ink-400, #94a3b8); }
            .clin-geno-row { display: flex; flex-wrap: wrap; justify-content: center; gap: 0.55rem; width: 100%; }
            .clin-geno-node {
                min-width: 122px; max-width: 185px; background: var(--surface-subtle, #f8fafc);
                border: 2px solid #94a3b8; border-radius: 13px; padding: 0.48rem 0.65rem;
                text-align: center; font-size: 0.76rem; position: relative;
            }
            .clin-geno-node.is-pac { background: linear-gradient(135deg, #7c3aed, #4f46e5); border-color: #7c3aed; color: #ffffff; }
            .clin-geno-node.v-cercano { border-color: #10b981; background: rgba(16, 185, 129, 0.08); }
            .clin-geno-node.v-conflictivo { border-color: #ef4444; border-style: dashed; background: rgba(239, 68, 68, 0.07); }
            .clin-geno-node.v-distante { border-color: #94a3b8; border-style: dotted; opacity: 0.82; }
            .clin-geno-node.v-fallecido { border-color: #475569; background: rgba(71, 85, 105, 0.1); }
            .clin-geno-del { position: absolute; top: 3px; right: 4px; border: none; background: transparent; color: var(--ink-400); font-size: 0.72rem; cursor: pointer; }

            /* FIRMA TÁCTIL */
            .clin-sig-wrap { background: #ffffff; border: 2px dashed #94a3b8; border-radius: 14px; overflow: hidden; position: relative; margin-bottom: 0.65rem; }
            #clinSigCanvas { display: block; width: 100%; height: 175px; cursor: crosshair; touch-action: none; }
            .clin-sig-hint { position: absolute; bottom: 6px; left: 12px; pointer-events: none; font-size: 0.68rem; font-weight: 700; color: #94a3b8; }

            @media (max-width: 900px) {
                .atlas-main-grid, .clin-grid-2 { grid-template-columns: 1fr; }
                .clin-kpi-row, .nutri-calc-hero { grid-template-columns: repeat(2, minmax(0, 1fr)); }
            }
            @media (max-width: 768px) {
                .nutri-macro-cards { grid-template-columns: 1fr; }
                .nutri-comp-table td { padding: 0.38rem 0.35rem; font-size: 0.76rem; }
                .nutri-comp-inp { max-width: 82px; font-size: 0.82rem !important; }
            }
            @media (max-width: 600px) {
                #modalSuiteClinicaProCDM .modal-window { padding: 0.8rem !important; }
                .atlas-stages-grid { grid-template-columns: 1fr; }
                .atlas-loupe { width: 128px; height: 128px; }
                .clin-hero { padding: 0.8rem 0.9rem; }
                .clin-hero h3 { font-size: 1.02rem; }
            }
        `;
        document.head.appendChild(st);
    }

    // =====================================================================
    // 2. DETECTOR DE PERFIL POR DISCIPLINA Y CONFIGURACIÓN
    // =====================================================================
    const CAPAS_ATLAS = {
        muscular: { nombre: "Muscular", icono: "💪", color: "#dc2626", imgFrente: "img/frente_muscular.jpg", imgEspalda: "img/espalda_muscular.jpg" },
        oseo: { nombre: "Óseo", icono: "🦴", color: "#0284c7", imgFrente: "img/frente_oseo.jpg", imgEspalda: "img/espalda_oseo.jpg" },
        nervioso: { nombre: "Nervioso", icono: "⚡", color: "#7c3aed", imgFrente: "img/frente_nervioso.jpg", imgEspalda: "img/espalda_nervioso.jpg" }
    };

    function normStr(s) {
        return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
    }

    function obtenerPerfilDisciplina(especialidad) {
        const k = normStr(especialidad);
        const customColor = typeof window.colorEspecialidadConsultorio === "function"
            ? window.colorEspecialidadConsultorio(especialidad)
            : null;
        const customGrad = typeof window.gradienteEspecialidadConsultorio === "function"
            ? window.gradienteEspecialidadConsultorio(especialidad)
            : null;

        if (k.includes("psico")) {
            return {
                tipo: "psicologia",
                tituloBadge: "🧠 HISTORIA CLÍNICA PSICOLÓGICA",
                gradiente: customGrad || "linear-gradient(135deg, #1e1b4b 0%, #6d28d9 60%, #7c3aed 100%)",
                accent: customColor || "#7c3aed"
            };
        }
        if (k.includes("nutri")) {
            return {
                tipo: "nutricion",
                tituloBadge: "🥗 HISTORIA CLÍNICA NUTRICIONAL",
                gradiente: customGrad || "linear-gradient(135deg, #064e3b 0%, #15803d 60%, #0d9488 100%)",
                accent: customColor || "#16a34a"
            };
        }
        if (k.includes("kine") || k.includes("quiro") || k.includes("trauma") || k.includes("osteo") || k.includes("fisio")) {
            return {
                tipo: "fisico",
                tituloBadge: "🦴 HISTORIA CLÍNICA FÍSICA / REHABILITACIÓN",
                gradiente: customGrad || "linear-gradient(135deg, #0c192c 0%, #0369a1 62%, #0d9488 100%)",
                accent: customColor || "#0284c7"
            };
        }
        return {
            tipo: "general",
            tituloBadge: "🩺 HISTORIA CLÍNICA PROFESIONAL",
            gradiente: customGrad || "linear-gradient(135deg, #0f172a 0%, #0369a1 65%, #0284c7 100%)",
            accent: customColor || "#0284c7"
        };
    }

    const stClin = {
        pacId: null,
        tab: "principal",
        capaActiva: "muscular",
        vistaActiva: "ambos",
        herramienta: "punto",
        capaLupa: "misma",
        zoomLupa: 2.5,
        soloCapaEnMapa: false,
        hallazgoPendiente: null,
        highlightId: null,
        sigDibujo: false
    };

    const stNutri = {
        editAntroId: null,
        curvaMetrica: "peso" // "peso" | "grasa" | "musculo"
    };

    function escHtml(s) {
        return String(s ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    function colorPorEva(n) {
        const v = Number(n) || 0;
        if (v <= 3) return "#10b981";
        if (v <= 6) return "#f59e0b";
        return "#ef4444";
    }

    function colorPorBienestar(n) {
        const v = Number(n) || 5;
        if (v >= 7) return "#10b981";
        if (v >= 4) return "#f59e0b";
        return "#ef4444";
    }

    function hoyISO() {
        return typeof obtenerHoyISO === "function" ? obtenerHoyISO() : new Date().toISOString().split("T")[0];
    }

    function calcularEdad(fn) {
        if (!fn || !/^\d{4}-\d{2}-\d{2}$/.test(fn)) return "-";
        const [y, m, d] = fn.split("-").map(Number);
        const h = new Date();
        let e = h.getFullYear() - y;
        if (h.getMonth() + 1 < m || (h.getMonth() + 1 === m && h.getDate() < d)) e--;
        return Math.max(0, e);
    }

    function clasificarIMC(imc) {
        const v = parseFloat(imc);
        if (isNaN(v) || v <= 0) return { txt: "-", col: "#64748b" };
        if (v < 18.5) return { txt: "Bajo peso", col: "#0284c7" };
        if (v < 25) return { txt: "Normopeso", col: "#10b981" };
        if (v < 30) return { txt: "Sobrepeso", col: "#f59e0b" };
        return { txt: "Obesidad", col: "#ef4444" };
    }

    function numNutri(v) {
        if (v === null || v === undefined || v === "") return null;
        const n = parseFloat(String(v).replace(",", "."));
        return isNaN(n) ? null : n;
    }

    function fmtDecAR(n, dec = 1) {
        if (n === null || n === undefined || isNaN(n)) return "-";
        return Number(n).toFixed(dec).replace(".", ",");
    }

    function resolverMutualPaciente(db, p) {
        return typeof window.buscarMutualConsultorioCDM === "function"
            ? window.buscarMutualConsultorioCDM(db, p.mutualId, p.especialidad)
            : (db.mutuales || []).find(m => m.id === p.mutualId);
    }

    function checkSaludFeat(claves) {
        const lic = typeof obtenerLicenciaConfigCDM === "function" ? obtenerLicenciaConfigCDM() : {};
        const f = lic?.funciones?.salud;
        if (!f || typeof f !== "object") return true;
        for (const k of claves) { if (f[k] === false) return false; }
        return true;
    }

    function asegurarDatosPaciente(p) {
        if (!p) return;
        if (!Array.isArray(p.mapaCorporal)) p.mapaCorporal = [];
        if (!Array.isArray(p.genograma)) p.genograma = [];
        if (!Array.isArray(p.consentimientos)) p.consentimientos = [];
        if (!Array.isArray(p.recetas)) p.recetas = [];
        if (!Array.isArray(p.estudios)) p.estudios = [];
        if (!Array.isArray(p.isak)) p.isak = [];
        if (!p.sexoBiologico) p.sexoBiologico = "F";

        if (!p.evalFisica || typeof p.evalFisica !== "object") {
            p.evalFisica = { motivo: "", mecanismo: "", pruebas: "", rom: "", diagnostico: p.diagnostico || "" };
        } else if (!p.evalFisica.diagnostico && p.diagnostico) {
            p.evalFisica.diagnostico = p.diagnostico;
        }

        if (!p.anamnesisPsico || typeof p.anamnesisPsico !== "object") {
            p.anamnesisPsico = {
                motivoManifiesto: p.motivoConsulta || "",
                antecedentes: "",
                medicacion: p.medicacionActual || "",
                redSosten: p.contactoEmergencia ? `Contacto de emergencia: ${p.contactoEmergencia}` : "",
                objetivos: "",
                escalas: ""
            };
        } else {
            if (!p.anamnesisPsico.motivoManifiesto && p.motivoConsulta) p.anamnesisPsico.motivoManifiesto = p.motivoConsulta;
            if (!p.anamnesisPsico.medicacion && p.medicacionActual) p.anamnesisPsico.medicacion = p.medicacionActual;
        }

        if (!Array.isArray(p.antropometria)) p.antropometria = [];
        if (p.antropometria.length === 0 && p.pesoInicial && p.tallaCm) {
            const imcIni = Math.round((Number(p.pesoInicial) / Math.pow(Number(p.tallaCm) / 100, 2)) * 10) / 10;
            p.antropometria.push({
                id: Date.now(),
                fecha: hoyISO(),
                peso: Number(p.pesoInicial),
                talla: Number(p.tallaCm),
                imc: imcIni,
                grasa: "", grasaVisc: "", musculo: "", cintura: "", cadera: "", token: "",
                nota: "Medición inicial de ingreso"
            });
        }

        if (!p.calculoNutri || typeof p.calculoNutri !== "object") {
            p.calculoNutri = {
                formula: "mifflin",
                actividad: 1.375,
                usarPesoAjustado: false,
                ajusteKcal: -300,
                modoMacros: "gkg",
                protVal: 1.6,
                grasVal: 0.8
            };
        }

        if (!p.habitosNutri || typeof p.habitosNutri !== "object") {
            p.habitosNutri = { patologias: "", alergias: p.alergiasAlimentarias || "", preferencias: "", actividadFisica: "", horariosSueno: "", hidratacion: "" };
        } else if (!p.habitosNutri.alergias && p.alergiasAlimentarias) {
            p.habitosNutri.alergias = p.alergiasAlimentarias;
        }

        if (!p.planNutri || typeof p.planNutri !== "object") {
            p.planNutri = {
                objetivo: p.objetivoNutricion || "Educación Alimentaria",
                kcal: "", prot: "", carb: "", grasas: "", agua: "2.5 L",
                desayuno: "", colacionAM: "", almuerzo: "", merienda: "", cena: "", colacionPM: "",
                suplementacion: "", incluirEquivalencias: true
            };
        }
    }

    function obtenerPacienteActivo() {
        if (typeof obtenerDatosConsultorioCDM !== "function") return { db: null, p: null };
        const db = obtenerDatosConsultorioCDM();
        const p = db.pacientes.find(x => Number(x.id) === Number(stClin.pacId)) || null;
        if (p) asegurarDatosPaciente(p);
        return { db, p };
    }

    function imprimirA4(html) {
        if (typeof window.imprimirHojaA4Consultorio === "function") {
            window.imprimirHojaA4Consultorio(html);
        } else {
            const w = window.open("", "_blank");
            if (w) {
                w.document.write(`<html><head><title>Documento A4</title><style>body{font-family:Arial,sans-serif;padding:24px;color:#0f172a;}table{width:100%;border-collapse:collapse;}th,td{border:1px solid #cbd5e1;padding:6px;text-align:left;}</style></head><body>${html}</body></html>`);
                w.document.close();
                w.print();
            }
        }
    }

    function asegurarModalSuite() {
        let m = document.getElementById("modalSuiteClinicaProCDM");
        if (!m) {
            m = document.createElement("div");
            m.id = "modalSuiteClinicaProCDM";
            m.className = "modal-backdrop hidden";
            document.body.appendChild(m);
        }
        return m;
    }

    window.cerrarSuiteClinicaPacientePro = function () {
        document.getElementById("modalSuiteClinicaProCDM")?.classList.add("hidden");
    };

    // =====================================================================
    // 3. ENTRADA PRINCIPAL Y CONSTRUCCIÓN DE PESTAÑAS POR DISCIPLINA
    // =====================================================================
    window.abrirSuiteClinicaPacientePro = function (idPac, tabOpt = null) {
        inyectarCSSClinicaPro();
        stClin.pacId = Number(idPac);
        stClin.hallazgoPendiente = null;
        stClin.highlightId = null;
        stNutri.editAntroId = null;

        const { db, p } = obtenerPacienteActivo();
        if (!p) {
            if (typeof mostrarToast === "function") mostrarToast("⚠️ Paciente no encontrado.");
            return;
        }
        stClin.tab = tabOpt || "principal";
        renderSuiteClinicaModal(db, p);
        asegurarModalSuite().classList.remove("hidden");
    };

    window.cambiarTabSuiteClinica = function (tab) {
        stClin.tab = tab;
        stClin.hallazgoPendiente = null;
        const { db, p } = obtenerPacienteActivo();
        if (p) renderSuiteClinicaModal(db, p);
    };

    window.alternarPermisoSubidaPacienteClin = function () {
        const { db, p } = obtenerPacienteActivo();
        if (!p) return;
        p.puedeSubirEstudios = !Boolean(p.puedeSubirEstudios);
        guardarDatosConsultorioCDM(db);
        if (typeof mostrarToast === "function") {
            mostrarToast(p.puedeSubirEstudios
                ? `🔓 Habilitado: ${p.nombre} ahora puede subir estudios y datos desde su portal.`
                : `🔒 Bloqueado: ${p.nombre} solo podrá ver su información.`);
        }
        renderSuiteClinicaModal(db, p);
    };

    function obtenerTabsDelPerfil(perfil, p, cantSes) {
        const verCons = checkSaludFeat(["consentimiento"]);
        const verRec = checkSaludFeat(["portalPaciente", "portalEstudios", "recetario", "estudios"]);

        if (perfil.tipo === "psicologia") {
            const verGeno = checkSaludFeat(["genograma"]);
            return [
                { id: "principal", lbl: `🧠 Sesiones y Ánimo (${cantSes})` },
                { id: "anamnesis_psico", lbl: `📋 Anamnesis y Tests` },
                ...(verGeno ? [{ id: "genograma", lbl: `🌳 Genograma (${p.genograma.length})` }] : []),
                ...(verCons ? [{ id: "consentimiento", lbl: `✍️ Consentimiento (${p.consentimientos.length})` }] : []),
                ...(verRec ? [{ id: "documentos", lbl: `📄 Informes y Estudios (${p.recetas.length + p.estudios.length})` }] : [])
            ];
        }

        if (perfil.tipo === "nutricion") {
            return [
                { id: "principal", lbl: `⚖️ Antropometría (${p.antropometria.length})` },
                { id: "calc_nutri", lbl: `🧮 Fórmulas TMB / GET` },
                { id: "isak_nutri", lbl: `📐 ISAK / Somatocarta` },
                { id: "plan_nutri", lbl: `🥗 Plan Alimentario` },
                { id: "habitos_nutri", lbl: `📋 Hábitos y Alergias` },
                ...(verCons ? [{ id: "consentimiento", lbl: `✍️ Consentimiento (${p.consentimientos.length})` }] : []),
                ...(verRec ? [{ id: "documentos", lbl: `🩻 Laboratorios y Portal (${p.estudios.length + p.recetas.length})` }] : [])
            ];
        }

        if (perfil.tipo === "fisico") {
            const verMapa = checkSaludFeat(["mapaCorporal", "mapa", "atlas"]);
            return [
                { id: "principal", lbl: `📝 Sesiones y EVA (${cantSes})` },
                ...(verMapa ? [{ id: "mapa", lbl: `🧍 Atlas Corporal HD (${p.mapaCorporal.length})` }] : []),
                { id: "eval_fisica", lbl: `📐 Evaluación Física / ROM` },
                ...(verCons ? [{ id: "consentimiento", lbl: `✍️ Consentimiento (${p.consentimientos.length})` }] : []),
                ...(verRec ? [{ id: "documentos", lbl: `💊 RP/ y Estudios (${p.recetas.length + p.estudios.length})` }] : [])
            ];
        }

        return [
            { id: "principal", lbl: `📝 Evoluciones (${cantSes})` },
            ...(verCons ? [{ id: "consentimiento", lbl: `✍️ Consentimiento (${p.consentimientos.length})` }] : []),
            ...(verRec ? [{ id: "documentos", lbl: `📄 Indicaciones y Estudios (${p.recetas.length + p.estudios.length})` }] : [])
        ];
    }

    function renderSuiteClinicaModal(db, p) {
        const perfil = obtenerPerfilDisciplina(p.especialidad);
        const mut = resolverMutualPaciente(db, p);
        const sesiones = (db.sesiones || []).filter(s => Number(s.pacienteId) === Number(p.id));
        const tabs = obtenerTabsDelPerfil(perfil, p, sesiones.length);
        if (!tabs.some(t => t.id === stClin.tab)) stClin.tab = tabs[0].id;

        const modal = asegurarModalSuite();
        modal.innerHTML = `
            <div class="modal-window">
                <div class="clin-hero" style="background:${perfil.gradiente};">
                    <div>
                        <span class="badge" style="background:rgba(255,255,255,0.18); color:#fff; font-size:0.66rem;">${perfil.tituloBadge} • ${escHtml(p.especialidad || "Consultorio")}</span>
                        <h3>${escHtml(p.apellido)}, ${escHtml(p.nombre)}</h3>
                        <small>
                            DNI ${escHtml(p.dni || "-")} • ${calcularEdad(p.fechaNacimiento)} años • ${escHtml(mut ? mut.nombre : "Particular")}
                            ${p.nroAfiliado ? `(Afil. ${escHtml(p.nroAfiliado)})` : ""} • Portal: <b>${escHtml(p.codigoAcceso)}</b>
                        </small>
                    </div>
                    <div class="clin-hero-actions">
                        <button type="button" class="btn btn-sm"
                            style="background:${p.puedeSubirEstudios ? "#10b981" : "rgba(255,255,255,0.16)"}; color:#fff; border:1px solid rgba(255,255,255,0.4);"
                            onclick="alternarPermisoSubidaPacienteClin()"
                            title="Permitir o bloquear que el paciente suba estudios y datos desde su portal">
                            ${p.puedeSubirEstudios ? "🔓 Subida Paciente: SÍ" : "🔒 Subida Paciente: NO"}
                        </button>
                        <button type="button" class="btn btn-sm" style="background:rgba(255,255,255,0.2); color:#fff; border:1px solid rgba(255,255,255,0.4);" onclick="imprimirResumenClinicoPacientePDF()">📄 Historia PDF A4</button>
                        <button type="button" class="btn btn-sm" style="background:rgba(255,255,255,0.14); color:#fff; border:1px solid rgba(255,255,255,0.35);" onclick="cerrarSuiteClinicaPacientePro()">✕</button>
                    </div>
                </div>

                ${p.antecedentes ? `<div style="background:rgba(245,158,11,0.11); border:1px solid rgba(245,158,11,0.38); border-radius:11px; padding:0.46rem 0.78rem; font-size:0.78rem; margin-bottom:0.75rem;">📌 <b>Nota Inicial / Antecedentes:</b> ${escHtml(p.antecedentes)}</div>` : ""}

                <div class="clin-tabs">
                    ${tabs.map(t => `
                        <button type="button" class="clin-tab ${stClin.tab === t.id ? "active" : ""}"
                            style="${stClin.tab === t.id ? `background:${perfil.accent};` : ""}"
                            onclick="cambiarTabSuiteClinica('${t.id}')">${t.lbl}</button>
                    `).join("")}
                </div>

                <div id="clinBodyContainer"></div>
            </div>
        `;

        const cont = document.getElementById("clinBodyContainer");
        if (!cont) return;

        if (stClin.tab === "principal") {
            if (perfil.tipo === "psicologia") renderTabSesionesPsico(cont, db, p);
            else if (perfil.tipo === "nutricion") renderTabAntropometriaNutri(cont, db, p);
            else if (perfil.tipo === "fisico") renderTabSesionesFisicoEva(cont, db, p);
            else renderTabSesionesGenericas(cont, db, p);
        } else if (stClin.tab === "calc_nutri") renderTabCalculadorasNutri(cont, db, p);
        else if (stClin.tab === "isak_nutri") renderTabIsakSomatocartaNutri(cont, db, p);
        else if (stClin.tab === "mapa") renderTabAtlasHD(cont, db, p);
        else if (stClin.tab === "eval_fisica") renderTabEvalFisica(cont, db, p);
        else if (stClin.tab === "anamnesis_psico") renderTabAnamnesisPsico(cont, db, p);
        else if (stClin.tab === "genograma") renderTabGenograma(cont, db, p);
        else if (stClin.tab === "plan_nutri") renderTabPlanNutri(cont, db, p);
        else if (stClin.tab === "habitos_nutri") renderTabHabitosNutri(cont, db, p);
        else if (stClin.tab === "consentimiento") renderTabConsentimiento(cont, db, p, perfil);
        else if (stClin.tab === "documentos") renderTabDocumentosYEstudios(cont, db, p, perfil);
    }

    // =====================================================================
    // 4. HELPER DE CURVA SVG REUTILIZABLE (EVA / ÁNIMO / PESO / GRASA / MÚSCULO)
    // =====================================================================
    function construirCurvaSVG({ titulo, puntos, minY, maxY, colorLinea, invertirColor = false, sufijo = "" }) {
        if (!Array.isArray(puntos) || puntos.length < 2) return "";
        const ult = puntos.slice(-10);
        const W = 540, H = 118, padL = 36, padR = 16, padT = 18, padB = 22;
        const innerW = W - padL - padR, innerH = H - padT - padB;
        const rango = Math.max(0.1, maxY - minY);

        const coords = ult.map((pt, i) => {
            const x = padL + (ult.length === 1 ? innerW / 2 : (i / (ult.length - 1)) * innerW);
            const y = padT + innerH - ((pt.valor - minY) / rango) * innerH;
            return { x, y, valor: pt.valor, lbl: pt.lbl };
        });
        const pathD = coords.map((c, i) => `${i === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(" ");
        const areaD = `${pathD} L ${coords[coords.length - 1].x.toFixed(1)} ${padT + innerH} L ${coords[0].x.toFixed(1)} ${padT + innerH} Z`;
        const diff = Math.round((coords[coords.length - 1].valor - coords[0].valor) * 10) / 10;
        const positivo = invertirColor ? diff <= 0 : diff >= 0;

        return `
            <div class="clin-chart-box">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px; font-size:0.74rem; gap:0.4rem; flex-wrap:wrap;">
                    <b>${titulo}</b>
                    <span class="badge ${positivo ? "badge-ok" : "badge-warn"}">
                        Inicio: ${coords[0].valor}${sufijo} ➔ Actual: ${coords[coords.length - 1].valor}${sufijo} (${diff > 0 ? "+" : ""}${diff}${sufijo})
                    </span>
                </div>
                <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:114px; display:block;">
                    <line x1="${padL}" y1="${padT}" x2="${W - padR}" y2="${padT}" stroke="#e2e8f0" stroke-dasharray="3 3"/>
                    <line x1="${padL}" y1="${padT + innerH / 2}" x2="${W - padR}" y2="${padT + innerH / 2}" stroke="#e2e8f0" stroke-dasharray="3 3"/>
                    <line x1="${padL}" y1="${padT + innerH}" x2="${W - padR}" y2="${padT + innerH}" stroke="#cbd5e1"/>
                    <text x="4" y="${padT + 4}" font-size="8.5" fill="#94a3b8">${Math.round(maxY * 10) / 10}</text>
                    <text x="4" y="${padT + innerH / 2 + 3}" font-size="8.5" fill="#94a3b8">${Math.round(((maxY + minY) / 2) * 10) / 10}</text>
                    <text x="4" y="${padT + innerH + 3}" font-size="8.5" fill="#94a3b8">${Math.round(minY * 10) / 10}</text>
                    <path d="${areaD}" fill="${colorLinea}1F"/>
                    <path d="${pathD}" fill="none" stroke="${colorLinea}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
                    ${coords.map(c => `
                        <circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="4.3" fill="${colorLinea}" stroke="#fff" stroke-width="1.5"/>
                        <text x="${c.x.toFixed(1)}" y="${(c.y - 7).toFixed(1)}" text-anchor="middle" font-size="9" font-weight="700" fill="#0f172a">${c.valor}</text>
                        <text x="${c.x.toFixed(1)}" y="${H - 5}" text-anchor="middle" font-size="8.5" fill="#64748b">${c.lbl}</text>
                    `).join("")}
                </svg>
            </div>
        `;
    }

    // =====================================================================
    // 5. PERFIL PSICOLOGÍA: SESIONES EMOCIONALES + ANAMNESIS + GENOGRAMA
    // =====================================================================
    function renderTabSesionesPsico(cont, db, p) {
        const asc = (db.sesiones || []).filter(s => Number(s.pacienteId) === Number(p.id)).sort((a, b) => String(a.fecha || "").localeCompare(String(b.fecha || "")));
        const desc = [...asc].reverse();
        const ptsAnimo = asc.filter(s => s.animo != null).map(s => ({ valor: Number(s.animo), lbl: String(s.fecha || "").slice(5) }));

        cont.innerHTML = `
            <form class="clin-box" onsubmit="guardarSesionPsicoPro(event)">
                <div class="grid-3" style="margin-bottom:0.6rem;">
                    <div class="field"><label>Fecha Sesión *</label><input type="date" id="psFecha" value="${hoyISO()}" required></div>
                    <div class="field"><label>Modalidad</label>
                        <select id="psMod"><option>Presencial</option><option>Online / Videollamada</option><option>Entrevista Familiar</option></select>
                    </div>
                    <div class="field"><label>🔑 Token / Orden (opc.)</label><input type="text" id="psTok" placeholder="Ej: 482910"></div>
                </div>
                <div class="grid-3" style="margin-bottom:0.6rem; background:var(--surface-solid); padding:0.55rem 0.7rem; border-radius:11px; border:1px solid var(--line);">
                    <div class="field">
                        <label>Estado de Ánimo (1–10)</label>
                        <div class="clin-eva-bar">
                            <input type="range" id="psAnimo" min="1" max="10" value="6" style="flex:1; min-height:20px; accent-color:#7c3aed;" oninput="document.getElementById('psAnimoB').textContent=this.value+'/10'">
                            <span id="psAnimoB" class="clin-eva-pill" style="background:#7c3aed;">6/10</span>
                        </div>
                    </div>
                    <div class="field">
                        <label>Nivel de Ansiedad (1–10)</label>
                        <div class="clin-eva-bar">
                            <input type="range" id="psAns" min="1" max="10" value="4" style="flex:1; min-height:20px; accent-color:#f59e0b;" oninput="document.getElementById('psAnsB').textContent=this.value+'/10'">
                            <span id="psAnsB" class="clin-eva-pill" style="background:#f59e0b;">4/10</span>
                        </div>
                    </div>
                    <div class="field">
                        <label>Calidad de Sueño (1–10)</label>
                        <div class="clin-eva-bar">
                            <input type="range" id="psSueno" min="1" max="10" value="7" style="flex:1; min-height:20px; accent-color:#0284c7;" oninput="document.getElementById('psSuenoB').textContent=this.value+'/10'">
                            <span id="psSuenoB" class="clin-eva-pill" style="background:#0284c7;">7/10</span>
                        </div>
                    </div>
                </div>
                <div class="field" style="margin-bottom:0.55rem;">
                    <label>Evolución Confidencial de la Sesión *</label>
                    <textarea id="psEvo" rows="3" required placeholder="Temáticas trabajadas, intervenciones, observaciones del discurso y afectividad..."></textarea>
                </div>
                <div class="field" style="margin-bottom:0.65rem;">
                    <label>Acuerdos / Tareas Terapéuticas entre Sesiones (visibles en el Portal del Paciente)</label>
                    <input type="text" id="psTareas" placeholder="Ej: Registro de pensamientos automáticos, técnica de respiración...">
                </div>
                <button type="submit" class="btn btn-primary btn-sm" style="width:100%; background:#7c3aed; border-color:#7c3aed;">💾 Registrar Sesión Psicológica</button>
            </form>

            ${construirCurvaSVG({ titulo: "📈 Evolución del Estado de Ánimo (1–10)", puntos: ptsAnimo, minY: 1, maxY: 10, colorLinea: "#7c3aed", invertirColor: false })}

            <div style="display:flex; flex-direction:column; gap:0.5rem; max-height:310px; overflow-y:auto;">
                ${desc.length === 0 ? `<div class="empty-box" style="padding:1.1rem;">Todavía no hay sesiones registradas para ${escHtml(p.nombre)}.</div>` :
                desc.map(s => `
                    <div style="background:var(--surface-solid); border:1px solid var(--line); border-left:4px solid #7c3aed; border-radius:12px; padding:0.7rem 0.85rem; font-size:0.81rem;">
                        <div style="display:flex; justify-content:space-between; align-items:center; gap:0.4rem; flex-wrap:wrap; margin-bottom:4px;">
                            <div>
                                <strong>📅 ${escHtml(s.fecha)}</strong>
                                ${s.modalidad ? `<span class="badge badge-celeste" style="margin-left:4px;">${escHtml(s.modalidad)}</span>` : ""}
                                ${s.animo != null ? `<span class="badge" style="background:${colorPorBienestar(s.animo)}; color:#fff; margin-left:4px;">Ánimo ${s.animo}/10</span>` : ""}
                                ${s.ansiedad != null ? `<span class="badge badge-warn" style="margin-left:4px;">Ansiedad ${s.ansiedad}/10</span>` : ""}
                                ${s.sueno != null ? `<span class="badge badge-purple" style="margin-left:4px;">Sueño ${s.sueno}/10</span>` : ""}
                                ${s.token ? `<span class="badge" style="margin-left:4px;">🔑 ${escHtml(s.token)}</span>` : ""}
                            </div>
                            <button type="button" class="btn btn-danger btn-sm" style="min-height:24px; padding:0 7px;" onclick="eliminarSesionClinicaPro(${s.id})">🗑️</button>
                        </div>
                        <div style="color:var(--ink-800); white-space:pre-line;">${escHtml(s.evolucion)}</div>
                        ${s.indicaciones ? `<div style="margin-top:4px; font-size:0.76rem; color:#6d28d9;"><b>📌 Tareas / Acuerdos:</b> ${escHtml(s.indicaciones)}</div>` : ""}
                    </div>
                `).join("")}
            </div>
        `;
    }

    window.guardarSesionPsicoPro = function (e) {
        e.preventDefault();
        const { db, p } = obtenerPacienteActivo();
        if (!p) return;
        db.sesiones.unshift({
            id: Date.now(),
            pacienteId: p.id,
            especialidad: p.especialidad,
            fecha: document.getElementById("psFecha").value || hoyISO(),
            modalidad: document.getElementById("psMod").value,
            token: document.getElementById("psTok").value.trim(),
            animo: Number(document.getElementById("psAnimo").value),
            ansiedad: Number(document.getElementById("psAns").value),
            sueno: Number(document.getElementById("psSueno").value),
            evolucion: document.getElementById("psEvo").value.trim(),
            indicaciones: document.getElementById("psTareas").value.trim()
        });
        guardarDatosConsultorioCDM(db);
        if (typeof mostrarToast === "function") mostrarToast("🧠 Sesión psicológica archivada.");
        renderSuiteClinicaModal(db, p);
    };

    function renderTabAnamnesisPsico(cont, db, p) {
        const a = p.anamnesisPsico;
        cont.innerHTML = `
            <form class="clin-box" onsubmit="guardarAnamnesisPsicoPro(event)">
                <strong style="display:block; font-size:0.9rem; margin-bottom:0.65rem;">📋 Ficha de Admisión, Anamnesis y Escalas Psicológicas</strong>
                <div class="field" style="margin-bottom:0.55rem;"><label>Motivo de Consulta (Manifiesto / Demanda Inicial)</label><textarea id="apMot" rows="2" placeholder="¿Qué trae al paciente a consulta?">${escHtml(a.motivoManifiesto)}</textarea></div>
                <div class="clin-grid-2" style="margin-bottom:0.55rem;">
                    <div class="field"><label>Antecedentes Psicológicos / Tratamientos Previos</label><textarea id="apAnt" rows="2" placeholder="Terapias anteriores, internaciones, derivación...">${escHtml(a.antecedentes)}</textarea></div>
                    <div class="field"><label>Medicación Actual / Psiquiatra de Cabecera</label><textarea id="apMed" rows="2" placeholder="Fármaco, dosis y profesional derivante (si aplica)...">${escHtml(a.medicacion)}</textarea></div>
                </div>
                <div class="clin-grid-2" style="margin-bottom:0.55rem;">
                    <div class="field"><label>Red de Sostén / Contexto Laboral o Escolar</label><textarea id="apRed" rows="2" placeholder="Con quién convive, ocupación, vínculos clave...">${escHtml(a.redSosten)}</textarea></div>
                    <div class="field"><label>Objetivos Terapéuticos</label><textarea id="apObj" rows="2" placeholder="Metas a corto y mediano plazo...">${escHtml(a.objetivos)}</textarea></div>
                </div>
                <div class="field" style="margin-bottom:0.7rem;"><label>Tests / Escalas Aplicadas y Resultados</label><textarea id="apEsc" rows="2" placeholder="Ej: Inventario de Beck (BDI-II), Hamilton, HTP, WISC-V...">${escHtml(a.escalas)}</textarea></div>
                <button type="submit" class="btn btn-primary btn-sm" style="width:100%; background:#7c3aed; border-color:#7c3aed;">💾 Guardar Anamnesis Psicológica</button>
            </form>
        `;
    }

    window.guardarAnamnesisPsicoPro = function (e) {
        e.preventDefault();
        const { db, p } = obtenerPacienteActivo();
        if (!p) return;
        p.anamnesisPsico = {
            motivoManifiesto: document.getElementById("apMot").value.trim(),
            antecedentes: document.getElementById("apAnt").value.trim(),
            medicacion: document.getElementById("apMed").value.trim(),
            redSosten: document.getElementById("apRed").value.trim(),
            objetivos: document.getElementById("apObj").value.trim(),
            escalas: document.getElementById("apEsc").value.trim()
        };
        guardarDatosConsultorioCDM(db);
        if (typeof mostrarToast === "function") mostrarToast("📋 Anamnesis psicológica actualizada.");
    };

    const VINCULOS_META = {
        cercano: { lbl: "💚 Cercano / Apoyo", cls: "v-cercano" },
        normal: { lbl: "🔵 Vínculo Estable", cls: "v-normal" },
        distante: { lbl: "⚪ Distante", cls: "v-distante" },
        conflictivo: { lbl: "⚡ Conflictivo / Tenso", cls: "v-conflictivo" },
        fallecido: { lbl: "✝️ Fallecido/a", cls: "v-fallecido" }
    };

    function renderTabGenograma(cont, db, p) {
        const lista = p.genograma || [];
        const deGrupo = (roles) => lista.filter(g => roles.includes(g.rol));
        const gen1 = deGrupo(["Abuelo/a"]);
        const gen2 = deGrupo(["Madre", "Padre", "Tío/a / Tutor"]);
        const gen3 = deGrupo(["Hermano/a", "Pareja / Ex-Pareja"]);
        const gen4 = deGrupo(["Hijo/a"]);
        const otros = deGrupo(["Amigo/a / Red de Apoyo", "Otro"]);

        const cardNodo = (g) => {
            const vm = VINCULOS_META[g.vinculo] || VINCULOS_META.normal;
            return `
                <div class="clin-geno-node ${vm.cls}">
                    <button type="button" class="clin-geno-del" onclick="eliminarVinculoGenograma(${g.id})" title="Quitar">✕</button>
                    <small style="display:block; font-size:0.65rem; font-weight:800; text-transform:uppercase; color:var(--ink-500);">${escHtml(g.rol)}${g.edad ? ` (${escHtml(g.edad)}a)` : ""}</small>
                    <strong style="display:block; font-size:0.83rem; margin:2px 0;">${escHtml(g.nombre)}</strong>
                    <span style="font-size:0.67rem; font-weight:700;">${vm.lbl}${g.viveCon ? " • 🏠" : ""}</span>
                    ${g.nota ? `<small style="display:block; font-size:0.67rem; color:var(--ink-500); margin-top:2px;">${escHtml(g.nota)}</small>` : ""}
                </div>
            `;
        };

        cont.innerHTML = `
            <div class="clin-geno-board">
                ${gen1.length ? `<div class="clin-geno-gen"><span class="clin-geno-gen-lbl">1ª Generación — Abuelos</span><div class="clin-geno-row">${gen1.map(cardNodo).join("")}</div></div>` : ""}
                ${gen2.length ? `<div class="clin-geno-gen"><span class="clin-geno-gen-lbl">2ª Generación — Padres / Tutores</span><div class="clin-geno-row">${gen2.map(cardNodo).join("")}</div></div>` : ""}
                <div class="clin-geno-gen">
                    <span class="clin-geno-gen-lbl">Núcleo Actual — Paciente, Pareja y Hermanos</span>
                    <div class="clin-geno-row">
                        <div class="clin-geno-node is-pac">
                            <small style="display:block; font-size:0.64rem; opacity:0.85;">PACIENTE</small>
                            <strong style="display:block; font-size:0.88rem;">${escHtml(p.nombre)} ${escHtml(p.apellido)}</strong>
                            <span style="font-size:0.68rem;">${calcularEdad(p.fechaNacimiento)} años</span>
                        </div>
                        ${gen3.map(cardNodo).join("")}
                    </div>
                </div>
                ${gen4.length ? `<div class="clin-geno-gen"><span class="clin-geno-gen-lbl">Descendencia — Hijos</span><div class="clin-geno-row">${gen4.map(cardNodo).join("")}</div></div>` : ""}
                ${otros.length ? `<div class="clin-geno-gen"><span class="clin-geno-gen-lbl">Red de Apoyo / Otros Vínculos</span><div class="clin-geno-row">${otros.map(cardNodo).join("")}</div></div>` : ""}
            </div>

            <form class="clin-box" onsubmit="agregarVinculoGenograma(event)">
                <strong style="display:block; font-size:0.85rem; margin-bottom:0.55rem;">➕ Agregar Familiar o Vínculo al Genograma</strong>
                <div class="grid-3" style="margin-bottom:0.55rem;">
                    <div class="field"><label>Nombre *</label><input type="text" id="clGenNom" required placeholder="Ej: Laura"></div>
                    <div class="field"><label>Rol / Parentesco *</label>
                        <select id="clGenRol">
                            <option>Madre</option><option>Padre</option><option>Hermano/a</option>
                            <option>Pareja / Ex-Pareja</option><option>Hijo/a</option>
                            <option>Abuelo/a</option><option>Tío/a / Tutor</option>
                            <option>Amigo/a / Red de Apoyo</option><option>Otro</option>
                        </select>
                    </div>
                    <div class="field"><label>Tipo de Vínculo</label>
                        <select id="clGenVin">
                            <option value="cercano">💚 Cercano / Apoyo</option>
                            <option value="normal" selected>🔵 Estable</option>
                            <option value="distante">⚪ Distante</option>
                            <option value="conflictivo">⚡ Conflictivo / Tenso</option>
                            <option value="fallecido">✝️ Fallecido/a</option>
                        </select>
                    </div>
                </div>
                <div class="grid-3" style="margin-bottom:0.65rem;">
                    <div class="field"><label>Edad (opc.)</label><input type="number" id="clGenEdad" min="0" max="115" placeholder="Ej: 54"></div>
                    <div class="field" style="grid-column:span 2;"><label>Observación Clínica (opc.)</label><input type="text" id="clGenNota" placeholder="Ej: Principal sostén emocional..."></div>
                </div>
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
                    <label style="display:inline-flex; align-items:center; gap:0.45rem; font-size:0.8rem; font-weight:700; cursor:pointer;">
                        <input type="checkbox" id="clGenVive" style="width:17px; height:17px; min-height:auto;"> 🏠 Convive con el paciente
                    </label>
                    <button type="submit" class="btn btn-primary btn-sm" style="background:#7c3aed; border-color:#7c3aed;">+ Agregar al Árbol</button>
                </div>
            </form>
        `;
    }

    window.agregarVinculoGenograma = function (e) {
        e.preventDefault();
        const { db, p } = obtenerPacienteActivo();
        if (!p) return;
        p.genograma.push({
            id: Date.now(),
            nombre: document.getElementById("clGenNom").value.trim(),
            rol: document.getElementById("clGenRol").value,
            vinculo: document.getElementById("clGenVin").value,
            edad: document.getElementById("clGenEdad").value.trim(),
            viveCon: Boolean(document.getElementById("clGenVive").checked),
            nota: document.getElementById("clGenNota").value.trim()
        });
        guardarDatosConsultorioCDM(db);
        if (typeof mostrarToast === "function") mostrarToast("🌳 Vínculo agregado al genograma.");
        renderSuiteClinicaModal(db, p);
    };

    window.eliminarVinculoGenograma = function (idG) {
        const { db, p } = obtenerPacienteActivo();
        if (!p) return;
        p.genograma = p.genograma.filter(x => Number(x.id) !== Number(idG));
        guardarDatosConsultorioCDM(db);
        renderSuiteClinicaModal(db, p);
    };

    /// =====================================================================
    // 6. PERFIL NUTRICIÓN PRO: ANTROPOMETRÍA COMPARATIVA + TMB/GET/MACROS
    //    + ISAK/SOMATOCARTA SVG + PLANTILLAS (NUBE) Y EQUIVALENCIAS
    // =====================================================================
    const PLANTILLAS_NUTRI_BASE = [
        {
            id: "base_descenso",
            nombre: "🔥 Descenso Saludable (~1600 kcal)",
            objetivo: "Descenso de Peso",
            kcal: "1600 kcal", prot: "120 g", carb: "155 g", grasas: "55 g", agua: "2.5 L",
            desayuno: "Infusión con leche descremada + 2 tostadas integrales con queso untable light y 1 huevo revuelto.",
            colacionAM: "1 fruta de estación + 15 g de frutos secos.",
            almuerzo: "150 g de proteína magra (pollo, pescado o carne magra) + ½ plato de vegetales crudos/cocidos + 1 porción chica de arroz integral o papa (100 g cocidos) + 1 cda aceite de oliva.",
            merienda: "Yogur natural o descremado + 3 cdas de avena + 1 fruta picada.",
            cena: "Omelette de 2 huevos y claras o 150 g de pescado/pollo + vegetales salteados o ensalada completa + 1 cda de semillas.",
            suplementacion: "Opcional según laboratorio (Vitamina D / Omega 3)."
        },
        {
            id: "base_recomp",
            nombre: "⚡ Recomposición / Deportivo (~2150 kcal)",
            objetivo: "Recomposición Corporal",
            kcal: "2150 kcal", prot: "150 g", carb: "245 g", grasas: "65 g", agua: "3.0 L",
            desayuno: "Café/mate + 2 huevos + 2 rebanadas de pan integral + palta + 1 fruta.",
            colacionAM: "Pre-entreno: 1 banana o 2 tortitas de arroz con dulce/miel (60 min antes).",
            almuerzo: "180 g de carne magra/pollo + 150 g cocidos de arroz, fideos o legumbres + vegetales variados + 1 cda aceite de oliva.",
            merienda: "Licuado o bowl de yogur con 40 g de avena, fruta y 20 g de frutos secos (o 1 scoop proteína).",
            cena: "180 g de pescado, pollo o carne + batata/calabaza al horno + ensalada verde.",
            suplementacion: "Creatina monohidrato 5 g/día + hidratación con electrolitos en entrenamientos >60 min."
        },
        {
            id: "base_hipertrofia",
            nombre: "💪 Hipertrofia / Masa Muscular (~2700 kcal)",
            objetivo: "Hipertrofia / Masa Muscular",
            kcal: "2700 kcal", prot: "165 g", carb: "340 g", grasas: "75 g", agua: "3.2 L",
            desayuno: "Panqueque de avena (60 g) con 2 huevos, 1 banana y 1 cda de pasta de maní + infusión con leche.",
            colacionAM: "Sándwich integral de pollo/queso o yogur bebible + puñado de frutos secos (30 g).",
            almuerzo: "200 g de pollo/carne + 220 g cocidos de pasta, arroz o papas + vegetales + aceite de oliva.",
            merienda: "Tostadas integrales con queso y huevo + licuado de leche, fruta y avena.",
            cena: "200 g de proteína magra + 180 g cocidos de arroz/batata + vegetales salteados.",
            suplementacion: "Creatina 5 g/día + proteína whey post-entreno si no llega con comidas."
        }
    ];

    const GUIA_EQUIVALENCIAS_NUTRI = [
        { grupo: "🥩 Proteínas (1 porción)", opciones: "150 g pollo/pescado/carne magra = 3 huevos = 150 g tofu/soja texturizada = 1 lata atún al natural + 1 huevo." },
        { grupo: "🍚 Carbohidratos (1 porción)", opciones: "100 g cocidos arroz/fideos/quinoa = 150 g papa/batata = 120 g legumbres cocidas = 2 rebanadas pan integral." },
        { grupo: "🥑 Grasas saludables (1 porción)", opciones: "1 cda aceite de oliva = ¼ palta mediana = 15 g frutos secos = 1 cda semillas o pasta de maní sin azúcar." }
    ];

    function obtenerClavePlantillasNutri() {
        const club = typeof obtenerClaveClubActivoCDM === "function"
            ? obtenerClaveClubActivoCDM()
            : (sessionStorage.getItem("cdm_club_activo_id_v1") || "cdm_adelia_maria_principal");
        return `cdm_plantillas_nutri_v1_${club}`;
    }

    function obtenerPlantillasNutriCustom() {
        const keyLocal = obtenerClavePlantillasNutri();
        let locales = [];
        try {
            const arr = JSON.parse(localStorage.getItem(keyLocal) || "[]");
            if (Array.isArray(arr)) locales = arr;
        } catch {}

        if (typeof obtenerDatosConsultorioCDM === "function") {
            const db = obtenerDatosConsultorioCDM();
            if (db) {
                if (!db.configNutricion || typeof db.configNutricion !== "object") db.configNutricion = {};
                if (Array.isArray(db.configNutricion.plantillasPlanNutri)) {
                    return [...db.configNutricion.plantillasPlanNutri];
                }
                if (locales.length > 0) {
                    db.configNutricion.plantillasPlanNutri = [...locales];
                    if (typeof guardarDatosConsultorioCDM === "function") guardarDatosConsultorioCDM(db);
                    return [...locales];
                }
            }
        }
        return [...locales];
    }

    function guardarPlantillasNutriCustom(arr) {
        const lista = Array.isArray(arr) ? arr : [];
        try { localStorage.setItem(obtenerClavePlantillasNutri(), JSON.stringify(lista)); } catch {}
        if (typeof obtenerDatosConsultorioCDM === "function" && typeof guardarDatosConsultorioCDM === "function") {
            const db = obtenerDatosConsultorioCDM();
            if (db) {
                if (!db.configNutricion || typeof db.configNutricion !== "object") db.configNutricion = {};
                db.configNutricion.plantillasPlanNutri = [...lista];
                guardarDatosConsultorioCDM(db);
            }
        }
    }

    function formatearDiffNutriHTML({ actual, anterior, unidad = "", idealBajar = true, pesoAct = null, pesoAnt = null, esPctDePeso = false }) {
        const a = numNutri(actual);
        const b = numNutri(anterior);
        if (a === null || b === null) return `<span style="color:#64748b;">—</span>`;
        const d = Math.round((a - b) * 10) / 10;
        if (d === 0) return `<span style="color:#64748b;">= 0,0 ${unidad}</span>`;

        const flecha = d > 0 ? "▲" : "▼";
        const signo = d > 0 ? "+" : "";
        let extraKg = "";
        if (esPctDePeso && pesoAct && pesoAnt) {
            const kgAct = (pesoAct * a) / 100;
            const kgAnt = (pesoAnt * b) / 100;
            const dKg = Math.round((kgAct - kgAnt) * 10) / 10;
            extraKg = ` (${dKg > 0 ? "+" : ""}${fmtDecAR(dKg)} kg)`;
        }
        const esBueno = idealBajar ? d < 0 : d > 0;
        const col = esBueno ? "#059669" : "#dc2626";
        return `<span style="color:${col}; font-weight:800;">${flecha} ${signo}${fmtDecAR(d)} ${unidad}${extraKg}</span>`;
    }

    function renderTabAntropometriaNutri(cont, db, p) {
        const asc = [...p.antropometria].sort((a, b) => String(a.fecha || "").localeCompare(String(b.fecha || "")) || (Number(a.id) - Number(b.id)));
        const desc = [...asc].reverse();
        const ult = desc[0] || null;
        const penult = desc[1] || null;

        const idxEdit = stNutri.editAntroId ? asc.findIndex(x => Number(x.id) === Number(stNutri.editAntroId)) : -1;
        const editObj = idxEdit >= 0 ? asc[idxEdit] : null;
        const refAnt = editObj ? (idxEdit > 0 ? asc[idxEdit - 1] : null) : ult;

        const imcInfo = ult ? clasificarIMC(ult.imc) : { txt: "Sin registros", col: "#64748b" };
        const grasaKgUlt = (ult?.peso && numNutri(ult.grasa) !== null) ? ((ult.peso * numNutri(ult.grasa)) / 100) : null;
        const muscKgUlt = (ult?.peso && numNutri(ult.musculo) !== null) ? ((ult.peso * numNutri(ult.musculo)) / 100) : null;
        const ictUlt = (numNutri(ult?.cintura) && numNutri(ult?.talla)) ? (numNutri(ult.cintura) / numNutri(ult.talla)) : null;

        const metricaCfg = {
            peso: { tit: "📉 Evolución de Peso Corporal (kg)", col: "#16a34a", inv: true, suf: " kg", get: a => numNutri(a.peso) },
            grasa: { tit: "📉 Evolución de Masa Grasa (%)", col: "#f59e0b", inv: true, suf: "%", get: a => numNutri(a.grasa) },
            musculo: { tit: "📈 Evolución de Masa Muscular (%)", col: "#0284c7", inv: false, suf: "%", get: a => numNutri(a.musculo) }
        }[stNutri.curvaMetrica] || { tit: "📉 Evolución de Peso Corporal (kg)", col: "#16a34a", inv: true, suf: " kg", get: a => numNutri(a.peso) };

        const pts = asc.map(a => ({ valor: metricaCfg.get(a), lbl: String(a.fecha || "").slice(5) })).filter(x => x.valor !== null && x.valor > 0);
        const minY = pts.length ? Math.floor(Math.min(...pts.map(x => x.valor)) - 2) : 0;
        const maxY = pts.length ? Math.ceil(Math.max(...pts.map(x => x.valor)) + 2) : 100;

        const valFec = editObj ? editObj.fecha : hoyISO();
        const valPeso = editObj ? (editObj.peso ?? "") : (ult?.peso ?? "");
        const valTalla = editObj ? (editObj.talla ?? "") : (ult?.talla ?? "");
        const valGrasa = editObj ? (editObj.grasa ?? "") : "";
        const valVisc = editObj ? (editObj.grasaVisc ?? "") : "";
        const valMusc = editObj ? (editObj.musculo ?? "") : "";
        const valCint = editObj ? (editObj.cintura ?? "") : "";
        const valCad = editObj ? (editObj.cadera ?? "") : "";
        const valTok = editObj ? (editObj.token ?? "") : "";
        const valNota = editObj ? (editObj.nota ?? "") : "";

        cont.innerHTML = `
            <div class="clin-kpi-row">
                <div class="clin-kpi" style="border-top-color:#16a34a;">
                    <small>Peso Actual</small>
                    <strong>${ult?.peso ? `${fmtDecAR(ult.peso)} kg` : "-"}</strong>
                    <small style="margin-top:2px; font-size:0.68rem;">${ult && penult ? formatearDiffNutriHTML({ actual: ult.peso, anterior: penult.peso, unidad: "kg", idealBajar: true }) : "Sin control previo"}</small>
                </div>
                <div class="clin-kpi" style="border-top-color:${imcInfo.col};">
                    <small>IMC (${imcInfo.txt})</small>
                    <strong>${ult?.imc ? fmtDecAR(ult.imc) : "-"}</strong>
                    <small style="margin-top:2px; font-size:0.68rem;">${ictUlt ? `ICT: ${fmtDecAR(ictUlt, 2)} (${ictUlt < 0.5 ? "Saludable" : ictUlt < 0.6 ? "Riesgo mod." : "Riesgo alto"})` : (ult?.talla ? `Talla: ${ult.talla} cm` : "-")}</small>
                </div>
                <div class="clin-kpi" style="border-top-color:#f59e0b;">
                    <small>Grasa % / Visceral</small>
                    <strong>${numNutri(ult?.grasa) !== null ? `${fmtDecAR(ult.grasa)}%` : "-"}${numNutri(ult?.grasaVisc) !== null ? ` • V:${fmtDecAR(ult.grasaVisc)}` : ""}</strong>
                    <small style="margin-top:2px; font-size:0.68rem;">${grasaKgUlt !== null ? `${fmtDecAR(grasaKgUlt)} kg` : "-"}${ult && penult && numNutri(ult.grasa) !== null && numNutri(penult.grasa) !== null ? ` • ${formatearDiffNutriHTML({ actual: ult.grasa, anterior: penult.grasa, unidad: "%", idealBajar: true, pesoAct: ult.peso, pesoAnt: penult.peso, esPctDePeso: true })}` : ""}</small>
                </div>
                <div class="clin-kpi" style="border-top-color:#0284c7;">
                    <small>Músculo % / Cintura</small>
                    <strong>${numNutri(ult?.musculo) !== null ? `${fmtDecAR(ult.musculo)}%` : "-"}${numNutri(ult?.cintura) !== null ? ` • ${ult.cintura}cm` : ""}</strong>
                    <small style="margin-top:2px; font-size:0.68rem;">${muscKgUlt !== null ? `${fmtDecAR(muscKgUlt)} kg` : "-"}${ult && penult && numNutri(ult.musculo) !== null && numNutri(penult.musculo) !== null ? ` • ${formatearDiffNutriHTML({ actual: ult.musculo, anterior: penult.musculo, unidad: "%", idealBajar: false, pesoAct: ult.peso, pesoAnt: penult.peso, esPctDePeso: true })}` : ""}</small>
                </div>
            </div>

            <form class="clin-box" onsubmit="guardarControlNutriPro(event)"
                data-ant-peso="${refAnt?.peso ?? ""}" data-ant-talla="${refAnt?.talla ?? ""}"
                data-ant-grasa="${refAnt?.grasa ?? ""}" data-ant-visc="${refAnt?.grasaVisc ?? ""}"
                data-ant-musc="${refAnt?.musculo ?? ""}" data-ant-cint="${refAnt?.cintura ?? ""}"
                data-ant-cad="${refAnt?.cadera ?? ""}" id="formAntroNutriPro">

                <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.6rem;">
                    <div>
                        <strong style="font-size:0.9rem;">${editObj ? `✏️ Editando Control del ${escHtml(editObj.fecha)}` : "⚖️ Nuevo Control Comparativo"}</strong>
                        <small style="display:block; color:var(--ink-500); font-size:0.73rem;">
                            ${refAnt ? `Comparando en vivo contra el control del <b>${escHtml(refAnt.fecha)}</b>` : "Primer control registrado del paciente"}
                        </small>
                    </div>
                    <div style="display:flex; gap:0.35rem; flex-wrap:wrap;">
                        ${editObj ? `<button type="button" class="btn btn-ghost btn-sm" onclick="cancelarEdicionAntroNutri()">Cancelar edición</button>` : ""}
                        ${ult ? `<button type="button" class="btn btn-secondary btn-sm" onclick="imprimirVisitaNutriA4(${editObj ? editObj.id : ult.id})">🖨️ Imprimir Visita</button>` : ""}
                        ${ult ? `<button type="button" class="btn btn-whatsapp btn-sm" onclick="enviarEvolucionNutriWA()">📲 Evolución WA</button>` : ""}
                        <button type="button" class="btn btn-primary btn-sm" style="background:#16a34a; border-color:#16a34a;" onclick="cambiarTabSuiteClinica('calc_nutri')">🧮 Calcular TMB/GET →</button>
                    </div>
                </div>

                <div class="grid-3" style="margin-bottom:0.55rem;">
                    <div class="field"><label>Fecha Visita *</label><input type="date" id="nuFec" value="${escHtml(valFec)}" required></div>
                    <div class="field"><label>Sexo Biológico (fórmulas)</label>
                        <select id="nuSexo" onchange="actualizarSexoNutriRapido(this.value)">
                            <option value="F" ${p.sexoBiologico === "F" ? "selected" : ""}>Femenino</option>
                            <option value="M" ${p.sexoBiologico === "M" ? "selected" : ""}>Masculino</option>
                        </select>
                    </div>
                    <div class="field"><label>🔑 Token / Orden (opc.)</label><input type="text" id="nuTok" value="${escHtml(valTok)}" placeholder="Opcional"></div>
                </div>

                <div style="overflow-x:auto; margin-bottom:0.65rem;">
                    <table class="nutri-comp-table">
                        <thead>
                            <tr>
                                <th>Medición</th>
                                <th>Anterior${refAnt ? ` (${escHtml(refAnt.fecha.slice(5))})` : ""}</th>
                                <th>Actual</th>
                                <th style="text-align:right;">Diferencia (en vivo)</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>Peso (kg) *</td>
                                <td>${refAnt?.peso ? `${fmtDecAR(refAnt.peso)} kg` : "-"}</td>
                                <td><input type="number" step="0.1" id="nuPeso" class="nutri-comp-inp" required value="${escHtml(valPeso)}" placeholder="72.5" oninput="nutriRecalcDiffsLive()"></td>
                                <td id="nuDiffPeso">—</td>
                            </tr>
                            <tr>
                                <td>Altura (cm) *</td>
                                <td>${refAnt?.talla ? `${fmtDecAR(refAnt.talla)} cm` : "-"}</td>
                                <td><input type="number" step="0.5" id="nuTalla" class="nutri-comp-inp" required value="${escHtml(valTalla)}" placeholder="170" oninput="nutriRecalcDiffsLive()"></td>
                                <td id="nuDiffImc">—</td>
                            </tr>
                            <tr>
                                <td>Grasa (%)</td>
                                <td>${numNutri(refAnt?.grasa) !== null ? `${fmtDecAR(refAnt.grasa)} %` : "-"}</td>
                                <td><input type="number" step="0.1" id="nuGrasa" class="nutri-comp-inp" value="${escHtml(valGrasa)}" placeholder="18.5" oninput="nutriRecalcDiffsLive()"></td>
                                <td id="nuDiffGrasa">—</td>
                            </tr>
                            <tr>
                                <td>Grasa Visceral</td>
                                <td>${numNutri(refAnt?.grasaVisc) !== null ? fmtDecAR(refAnt.grasaVisc) : "-"}</td>
                                <td><input type="number" step="0.5" id="nuVisc" class="nutri-comp-inp" value="${escHtml(valVisc)}" placeholder="6" oninput="nutriRecalcDiffsLive()"></td>
                                <td id="nuDiffVisc">—</td>
                            </tr>
                            <tr>
                                <td>Músculo (%)</td>
                                <td>${numNutri(refAnt?.musculo) !== null ? `${fmtDecAR(refAnt.musculo)} %` : "-"}</td>
                                <td><input type="number" step="0.1" id="nuMusc" class="nutri-comp-inp" value="${escHtml(valMusc)}" placeholder="41.0" oninput="nutriRecalcDiffsLive()"></td>
                                <td id="nuDiffMusc">—</td>
                            </tr>
                            <tr>
                                <td>Cintura (cm)</td>
                                <td>${numNutri(refAnt?.cintura) !== null ? `${fmtDecAR(refAnt.cintura)} cm` : "-"}</td>
                                <td><input type="number" step="0.5" id="nuCint" class="nutri-comp-inp" value="${escHtml(valCint)}" placeholder="80" oninput="nutriRecalcDiffsLive()"></td>
                                <td id="nuDiffCint">—</td>
                            </tr>
                            <tr>
                                <td>Cadera (cm)</td>
                                <td>${numNutri(refAnt?.cadera) !== null ? `${fmtDecAR(refAnt.cadera)} cm` : "-"}</td>
                                <td><input type="number" step="0.5" id="nuCad" class="nutri-comp-inp" value="${escHtml(valCad)}" placeholder="96" oninput="nutriRecalcDiffsLive()"></td>
                                <td id="nuDiffCad">—</td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <div class="field" style="margin-bottom:0.65rem;">
                    <label>Observaciones / Adherencia al Plan</label>
                    <input type="text" id="nuNota" value="${escHtml(valNota)}" placeholder="Ej: Excelente recomposición, bajó grasa visceral y ganó masa muscular...">
                </div>

                <button type="submit" class="btn btn-ok btn-sm" style="width:100%;">
                    💾 ${editObj ? "Guardar Cambios del Control" : "Registrar Control Antropométrico"}
                </button>
            </form>

            ${asc.length >= 2 ? `
                <div style="display:flex; gap:0.35rem; margin-bottom:0.45rem; flex-wrap:wrap;">
                    <button type="button" class="nutri-goal-pill ${stNutri.curvaMetrica === "peso" ? "active" : ""}" onclick="cambiarCurvaNutriMetrica('peso')">⚖️ Peso (kg)</button>
                    <button type="button" class="nutri-goal-pill ${stNutri.curvaMetrica === "grasa" ? "active" : ""}" onclick="cambiarCurvaNutriMetrica('grasa')">🔥 Grasa (%)</button>
                    <button type="button" class="nutri-goal-pill ${stNutri.curvaMetrica === "musculo" ? "active" : ""}" onclick="cambiarCurvaNutriMetrica('musculo')">💪 Músculo (%)</button>
                </div>
                ${construirCurvaSVG({ titulo: metricaCfg.tit, puntos: pts, minY, maxY, colorLinea: metricaCfg.col, invertirColor: metricaCfg.inv, sufijo: metricaCfg.suf })}
            ` : ""}

            <div class="table-wrap" style="max-height:250px; overflow-y:auto;">
                <table class="app-table" style="font-size:0.78rem;">
                    <thead><tr><th>Fecha</th><th>Peso / Talla</th><th>IMC</th><th>Grasa / Visc.</th><th>Músculo</th><th>Cint. / Cad.</th><th>Nota</th><th style="text-align:right;">Acción</th></tr></thead>
                    <tbody>
                        ${desc.length === 0 ? `<tr><td colspan="8"><div class="empty-box" style="padding:0.9rem;">Sin mediciones cargadas todavía.</div></td></tr>` :
                        desc.map(a => {
                            const ci = clasificarIMC(a.imc);
                            return `
                                <tr style="${Number(stNutri.editAntroId) === Number(a.id) ? "background:rgba(22,163,74,0.09);" : ""}">
                                    <td><b>${escHtml(a.fecha)}</b></td>
                                    <td><b>${fmtDecAR(a.peso)} kg</b> • ${a.talla} cm</td>
                                    <td><span class="badge" style="background:${ci.col}; color:#fff;">${fmtDecAR(a.imc)} (${ci.txt})</span></td>
                                    <td>${numNutri(a.grasa) !== null ? `${fmtDecAR(a.grasa)}%` : "-"} / ${numNutri(a.grasaVisc) !== null ? fmtDecAR(a.grasaVisc) : "-"}</td>
                                    <td>${numNutri(a.musculo) !== null ? `${fmtDecAR(a.musculo)}%` : "-"}</td>
                                    <td>${a.cintura || "-"} / ${a.cadera || "-"} cm</td>
                                    <td>${escHtml(a.nota || "-")}</td>
                                    <td style="text-align:right; white-space:nowrap;">
                                        <button type="button" class="btn btn-ghost btn-sm" style="min-height:24px; padding:0 6px;" onclick="editarControlNutriPro(${a.id})" title="Editar visita">✏️</button>
                                        <button type="button" class="btn btn-secondary btn-sm" style="min-height:24px; padding:0 6px;" onclick="imprimirVisitaNutriA4(${a.id})" title="Imprimir visita A4">🖨️</button>
                                        <button type="button" class="btn btn-danger btn-sm" style="min-height:24px; padding:0 6px;" onclick="eliminarControlNutriPro(${a.id})" title="Eliminar visita">✕</button>
                                    </td>
                                </tr>
                            `;
                        }).join("")}
                    </tbody>
                </table>
            </div>
        `;
        nutriRecalcDiffsLive();
    }

    window.nutriRecalcDiffsLive = function () {
        const form = document.getElementById("formAntroNutriPro");
        if (!form) return;
        const antPeso = numNutri(form.dataset.antPeso);
        const antGrasa = numNutri(form.dataset.antGrasa);
        const antVisc = numNutri(form.dataset.antVisc);
        const antMusc = numNutri(form.dataset.antMusc);
        const antCint = numNutri(form.dataset.antCint);
        const antCad = numNutri(form.dataset.antCad);

        const peso = numNutri(document.getElementById("nuPeso")?.value);
        const talla = numNutri(document.getElementById("nuTalla")?.value);
        const grasa = numNutri(document.getElementById("nuGrasa")?.value);
        const visc = numNutri(document.getElementById("nuVisc")?.value);
        const musc = numNutri(document.getElementById("nuMusc")?.value);
        const cint = numNutri(document.getElementById("nuCint")?.value);
        const cad = numNutri(document.getElementById("nuCad")?.value);

        const setH = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; };

        setH("nuDiffPeso", formatearDiffNutriHTML({ actual: peso, anterior: antPeso, unidad: "kg", idealBajar: true }));

        if (peso && talla && talla > 0) {
            const imc = Math.round((peso / Math.pow(talla / 100, 2)) * 10) / 10;
            const ci = clasificarIMC(imc);
            setH("nuDiffImc", `<span class="badge" style="background:${ci.col}; color:#fff; font-size:0.68rem;">IMC ${fmtDecAR(imc)} • ${ci.txt}</span>`);
        } else {
            setH("nuDiffImc", `<span style="color:#64748b;">—</span>`);
        }

        setH("nuDiffGrasa", formatearDiffNutriHTML({ actual: grasa, anterior: antGrasa, unidad: "%", idealBajar: true, pesoAct: peso, pesoAnt: antPeso, esPctDePeso: true }));
        setH("nuDiffVisc", formatearDiffNutriHTML({ actual: visc, anterior: antVisc, unidad: "pts", idealBajar: true }));
        setH("nuDiffMusc", formatearDiffNutriHTML({ actual: musc, anterior: antMusc, unidad: "%", idealBajar: false, pesoAct: peso, pesoAnt: antPeso, esPctDePeso: true }));
        setH("nuDiffCint", formatearDiffNutriHTML({ actual: cint, anterior: antCint, unidad: "cm", idealBajar: true }));
        setH("nuDiffCad", formatearDiffNutriHTML({ actual: cad, anterior: antCad, unidad: "cm", idealBajar: true }));
    };

    window.actualizarSexoNutriRapido = function (sexo) {
        const { db, p } = obtenerPacienteActivo();
        if (!p) return;
        p.sexoBiologico = sexo === "M" ? "M" : "F";
        guardarDatosConsultorioCDM(db);
    };

    window.cambiarCurvaNutriMetrica = function (metrica) {
        stNutri.curvaMetrica = metrica;
        const { db, p } = obtenerPacienteActivo();
        if (p) renderSuiteClinicaModal(db, p);
    };

    window.editarControlNutriPro = function (idA) {
        stNutri.editAntroId = Number(idA);
        const { db, p } = obtenerPacienteActivo();
        if (p) renderSuiteClinicaModal(db, p);
    };

    window.cancelarEdicionAntroNutri = function () {
        stNutri.editAntroId = null;
        const { db, p } = obtenerPacienteActivo();
        if (p) renderSuiteClinicaModal(db, p);
    };

    window.guardarControlNutriPro = function (e) {
        e.preventDefault();
        const { db, p } = obtenerPacienteActivo();
        if (!p) return;
        const peso = numNutri(document.getElementById("nuPeso").value) || 0;
        const talla = numNutri(document.getElementById("nuTalla").value) || 0;
        const imc = talla > 0 ? Math.round((peso / Math.pow(talla / 100, 2)) * 10) / 10 : 0;
        const sexoSel = document.getElementById("nuSexo")?.value;
        if (sexoSel) p.sexoBiologico = sexoSel;

        const registro = {
            id: stNutri.editAntroId || Date.now(),
            fecha: document.getElementById("nuFec").value || hoyISO(),
            peso, talla, imc,
            grasa: document.getElementById("nuGrasa").value.trim(),
            grasaVisc: document.getElementById("nuVisc").value.trim(),
            musculo: document.getElementById("nuMusc").value.trim(),
            cintura: document.getElementById("nuCint").value.trim(),
            cadera: document.getElementById("nuCad").value.trim(),
            token: document.getElementById("nuTok").value.trim(),
            nota: document.getElementById("nuNota").value.trim()
        };

        if (stNutri.editAntroId) {
            const idx = p.antropometria.findIndex(x => Number(x.id) === Number(stNutri.editAntroId));
            if (idx >= 0) p.antropometria[idx] = registro;
            stNutri.editAntroId = null;
        } else {
            p.antropometria.push(registro);
        }

        guardarDatosConsultorioCDM(db);
        if (typeof mostrarToast === "function") mostrarToast(`⚖️ Control guardado (IMC ${fmtDecAR(imc)}).`);
        renderSuiteClinicaModal(db, p);
    };

    window.eliminarControlNutriPro = function (idA) {
        if (!confirm("🗑️ ¿Eliminar esta visita antropométrica?")) return;
        const { db, p } = obtenerPacienteActivo();
        if (!p) return;
        p.antropometria = p.antropometria.filter(x => Number(x.id) !== Number(idA));
        if (Number(stNutri.editAntroId) === Number(idA)) stNutri.editAntroId = null;
        guardarDatosConsultorioCDM(db);
        renderSuiteClinicaModal(db, p);
    };

    window.imprimirVisitaNutriA4 = function (idVisita) {
        const { p } = obtenerPacienteActivo();
        if (!p) return;
        const asc = [...p.antropometria].sort((a, b) => String(a.fecha || "").localeCompare(String(b.fecha || "")) || (Number(a.id) - Number(b.id)));
        const idx = asc.findIndex(x => Number(x.id) === Number(idVisita));
        const act = idx >= 0 ? asc[idx] : asc[asc.length - 1];
        if (!act) return;
        const ant = idx > 0 ? asc[idx - 1] : null;
        const lic = typeof obtenerLicenciaConfigCDM === "function" ? obtenerLicenciaConfigCDM() : { nombreEntidad: "Consultorio" };

        const filaComp = (tit, vAnt, vAct, unid, idealBajar, esPct = false) => {
            if (numNutri(vAct) === null && numNutri(vAnt) === null) return "";
            const dHtml = formatearDiffNutriHTML({ actual: vAct, anterior: vAnt, unidad: unid, idealBajar, pesoAct: act.peso, pesoAnt: ant?.peso, esPctDePeso: esPct });
            return `<tr>
                <td style="font-weight:700;">${tit}</td>
                <td>${numNutri(vAnt) !== null ? `${fmtDecAR(vAnt)} ${unid}` : "-"}</td>
                <td><b>${numNutri(vAct) !== null ? `${fmtDecAR(vAct)} ${unid}` : "-"}</b></td>
                <td>${dHtml}</td>
            </tr>`;
        };

        const c = p.calculoNutri || {};
        imprimirA4(`
            <div style="border-bottom:2.5px solid #16a34a; padding-bottom:0.7rem; margin-bottom:0.95rem; display:flex; justify-content:space-between;">
                <div>
                    <div style="font-size:0.7rem; font-weight:800; color:#16a34a;">INFORME DE CONTROL ANTROPOMÉTRICO</div>
                    <h2 style="margin:2px 0;">${escHtml(p.apellido)}, ${escHtml(p.nombre)}</h2>
                    <small>${escHtml(lic.nombreEntidad)} • Edad: ${calcularEdad(p.fechaNacimiento)} años</small>
                </div>
                <div style="text-align:right; font-size:0.8rem;">
                    <b>Visita:</b> ${escHtml(act.fecha)}<br>
                    ${ant ? `<b>Control anterior:</b> ${escHtml(ant.fecha)}<br>` : ""}
                    <b>IMC:</b> ${fmtDecAR(act.imc)} (${clasificarIMC(act.imc).txt})
                </div>
            </div>
            <table style="margin-bottom:1rem;">
                <thead><tr><th>Medición</th><th>Anterior</th><th>Actual</th><th>Diferencia</th></tr></thead>
                <tbody>
                    ${filaComp("Peso corporal", ant?.peso, act.peso, "kg", true)}
                    ${filaComp("Altura", ant?.talla, act.talla, "cm", false)}
                    ${filaComp("Grasa corporal", ant?.grasa, act.grasa, "%", true, true)}
                    ${filaComp("Grasa visceral", ant?.grasaVisc, act.grasaVisc, "pts", true)}
                    ${filaComp("Masa muscular", ant?.musculo, act.musculo, "%", false, true)}
                    ${filaComp("Perímetro de cintura", ant?.cintura, act.cintura, "cm", true)}
                    ${filaComp("Perímetro de cadera", ant?.cadera, act.cadera, "cm", true)}
                </tbody>
            </table>
            ${c.ultimoResumen ? `<div style="background:#f0fdf4; border:1px solid #86efac; border-radius:10px; padding:0.65rem 0.85rem; font-size:0.82rem; margin-bottom:0.9rem;"><b>🧮 Requerimiento energético estimado:</b> ${escHtml(c.ultimoResumen)}</div>` : ""}
            ${act.nota ? `<div style="font-size:0.84rem; margin-bottom:1.2rem;"><b>📝 Observaciones:</b> ${escHtml(act.nota)}</div>` : ""}
            <div style="margin-top:2rem; text-align:right; font-size:0.78rem; color:#475569;">______________________________<br>${escHtml(lic.nombreEntidad)}</div>
        `);
    };

    window.enviarEvolucionNutriWA = function () {
        const { p } = obtenerPacienteActivo();
        if (!p || !p.antropometria.length) return;
        const asc = [...p.antropometria].sort((a, b) => String(a.fecha || "").localeCompare(String(b.fecha || "")) || (Number(a.id) - Number(b.id)));
        const act = asc[asc.length - 1];
        const ant = asc.length >= 2 ? asc[asc.length - 2] : null;
        const lic = typeof obtenerLicenciaConfigCDM === "function" ? obtenerLicenciaConfigCDM() : { nombreEntidad: "Nutrición" };
        const tel = String(p.whatsapp || "").replace(/\D/g, "");

        const lineaDiff = (label, vAnt, vAct, unid, esPct = false) => {
            const a = numNutri(vAct), b = numNutri(vAnt);
            if (a === null) return "";
            if (b === null) return `• *${label}:* ${fmtDecAR(a)} ${unid}`;
            const d = Math.round((a - b) * 10) / 10;
            const s = d > 0 ? `+${fmtDecAR(d)}` : fmtDecAR(d);
            let extra = "";
            if (esPct && act.peso && ant?.peso) {
                const dKg = Math.round(((act.peso * a / 100) - (ant.peso * b / 100)) * 10) / 10;
                extra = ` (${dKg > 0 ? "+" : ""}${fmtDecAR(dKg)} kg)`;
            }
            return `• *${label}:* ${fmtDecAR(a)} ${unid} (${s} ${unid}${extra})`;
        };

        const lineas = [
            `📊 *EVOLUCIÓN NUTRICIONAL — ${p.nombre} ${p.apellido}*`,
            `📅 Control del ${act.fecha}${ant ? ` (vs. ${ant.fecha})` : ""}`,
            "",
            lineaDiff("Peso", ant?.peso, act.peso, "kg"),
            lineaDiff("Grasa corporal", ant?.grasa, act.grasa, "%", true),
            lineaDiff("Grasa visceral", ant?.grasaVisc, act.grasaVisc, "pts"),
            lineaDiff("Masa muscular", ant?.musculo, act.musculo, "%", true),
            lineaDiff("Cintura", ant?.cintura, act.cintura, "cm"),
            act.nota ? `\n📝 *Nota:* ${act.nota}` : "",
            `\n¡Excelente trabajo! — *${lic.nombreEntidad}*`
        ].filter(Boolean).join("\n");

        window.open(tel ? `https://wa.me/${tel}?text=${encodeURIComponent(lineas)}` : `https://wa.me/?text=${encodeURIComponent(lineas)}`, "_blank");
    };

    // =====================================================================
    // 6B. CALCULADORA METABÓLICA PRO (TMB, GET, PESO AJUSTADO, ÍNDICES Y MACROS)
    // =====================================================================
    function renderTabCalculadorasNutri(cont, db, p) {
        const asc = [...p.antropometria].sort((a, b) => String(a.fecha || "").localeCompare(String(b.fecha || "")) || (Number(a.id) - Number(b.id)));
        const ult = asc[asc.length - 1] || {};
        const c = p.calculoNutri;
        const edadCalc = calcularEdad(p.fechaNacimiento);
        const edadIni = typeof edadCalc === "number" && edadCalc > 0 ? edadCalc : 30;

        cont.innerHTML = `
            <div class="clin-box">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.7rem;">
                    <div>
                        <strong style="font-size:0.92rem;">🧮 Calculadora Metabólica (TMB, GET y Macros)</strong>
                        <small style="display:block; color:var(--ink-500); font-size:0.74rem;">
                            Se precarga sola desde la última antropometría${ult.fecha ? ` (${escHtml(ult.fecha)})` : ""} y recalcula en tiempo real.
                        </small>
                    </div>
                    <button type="button" class="btn btn-ok btn-sm" onclick="pasarCalculoNutriAlPlan()">⚡ Pasar Kcal y Macros al Plan →</button>
                </div>

                <div class="nutri-calc-hero">
                    <div class="nutri-calc-card" style="border-top-color:#0284c7;">
                        <small>Tasa Metabólica Basal (TMB)</small>
                        <strong id="ncOutTMB">-</strong>
                        <span id="ncOutTMBSub">kcal / día en reposo</span>
                    </div>
                    <div class="nutri-calc-card" style="border-top-color:#7c3aed;">
                        <small>Gasto Energético Total (GET)</small>
                        <strong id="ncOutGET">-</strong>
                        <span id="ncOutGETSub">Mantenimiento</span>
                    </div>
                    <div class="nutri-calc-card" style="border-top-color:#16a34a;">
                        <small>Calorías Objetivo</small>
                        <strong id="ncOutObj" style="color:#15803d;">-</strong>
                        <span id="ncOutObjSub">Meta diaria del plan</span>
                    </div>
                    <div class="nutri-calc-card" style="border-top-color:#0d9488;">
                        <small>Agua Sugerida / Masa Magra</small>
                        <strong id="ncOutAgua">-</strong>
                        <span id="ncOutMagra">35 ml/kg</span>
                    </div>
                </div>

                <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(125px, 1fr)); gap:0.5rem; margin-bottom:0.65rem;">
                    <div class="field"><label>Sexo</label>
                        <select id="ncSexo" onchange="nutriRecalcFormulasLive()">
                            <option value="F" ${p.sexoBiologico === "F" ? "selected" : ""}>Femenino</option>
                            <option value="M" ${p.sexoBiologico === "M" ? "selected" : ""}>Masculino</option>
                        </select>
                    </div>
                    <div class="field"><label>Edad (años)</label><input type="number" id="ncEdad" min="5" max="105" value="${edadIni}" oninput="nutriRecalcFormulasLive()"></div>
                    <div class="field"><label>Peso (kg)</label><input type="number" step="0.1" id="ncPeso" value="${ult.peso || p.pesoInicial || ""}" placeholder="72.5" oninput="nutriRecalcFormulasLive()"></div>
                    <div class="field"><label>Talla (cm)</label><input type="number" step="0.5" id="ncTalla" value="${ult.talla || p.tallaCm || ""}" placeholder="170" oninput="nutriRecalcFormulasLive()"></div>
                    <div class="field"><label>% Grasa (opc.)</label><input type="number" step="0.1" id="ncGrasa" value="${escHtml(ult.grasa || "")}" placeholder="20.0" oninput="nutriRecalcFormulasLive()"></div>
                    <div class="field"><label>Cintura / Cadera</label>
                        <div style="display:flex; gap:4px;">
                            <input type="number" step="0.5" id="ncCint" value="${escHtml(ult.cintura || "")}" placeholder="Cint" oninput="nutriRecalcFormulasLive()">
                            <input type="number" step="0.5" id="ncCad" value="${escHtml(ult.cadera || "")}" placeholder="Cad" oninput="nutriRecalcFormulasLive()">
                        </div>
                    </div>
                </div>

                <div class="grid-2" style="margin-bottom:0.65rem;">
                    <div class="field"><label>Fórmula de Cálculo (TMB)</label>
                        <select id="ncFormula" onchange="nutriRecalcFormulasLive()">
                            <option value="mifflin" ${c.formula === "mifflin" ? "selected" : ""}>Mifflin-St Jeor (estándar clínico actual)</option>
                            <option value="harris" ${c.formula === "harris" ? "selected" : ""}>Harris-Benedict (revisada)</option>
                            <option value="katch" ${c.formula === "katch" ? "selected" : ""}>Katch-McArdle (usa Masa Magra / % Grasa)</option>
                            <option value="cunningham" ${c.formula === "cunningham" ? "selected" : ""}>Cunningham (deportistas / Masa Magra)</option>
                            <option value="fao" ${c.formula === "fao" ? "selected" : ""}>FAO / OMS (por rango etario)</option>
                        </select>
                    </div>
                    <div class="field"><label>Factor de Actividad Física (GET)</label>
                        <select id="ncActividad" onchange="nutriRecalcFormulasLive()">
                            <option value="1.2" ${Number(c.actividad) === 1.2 ? "selected" : ""}>1.20 — Sedentario (oficina / sin ejercicio)</option>
                            <option value="1.375" ${Number(c.actividad) === 1.375 ? "selected" : ""}>1.375 — Ligero (entrena 1–3 días/sem)</option>
                            <option value="1.55" ${Number(c.actividad) === 1.55 ? "selected" : ""}>1.55 — Moderado (entrena 3–5 días/sem)</option>
                            <option value="1.725" ${Number(c.actividad) === 1.725 ? "selected" : ""}>1.725 — Intenso (6–7 días/sem)</option>
                            <option value="1.9" ${Number(c.actividad) === 1.9 ? "selected" : ""}>1.90 — Muy intenso (doble turno / atleta)</option>
                        </select>
                    </div>
                </div>

                <div style="display:flex; justify-content:space-between; align-items:center; gap:0.6rem; flex-wrap:wrap; margin-bottom:0.5rem;">
                    <div class="nutri-goal-pills">
                        <span style="font-size:0.73rem; font-weight:800; color:var(--ink-600); margin-right:3px;">Objetivo:</span>
                        ${[
                            { v: -500, lbl: "-500 kcal" },
                            { v: -300, lbl: "-300 kcal" },
                            { v: 0, lbl: "Mantener" },
                            { v: 250, lbl: "+250 kcal" },
                            { v: 400, lbl: "+400 kcal" }
                        ].map(g => `<button type="button" class="nutri-goal-pill ${Number(c.ajusteKcal) === g.v ? "active" : ""}" data-ajuste="${g.v}" onclick="setAjusteKcalNutri(${g.v})">${g.lbl}</button>`).join("")}
                        <input type="number" id="ncAjuste" value="${Number(c.ajusteKcal) || 0}" step="50" style="width:82px; min-height:30px; font-size:0.76rem; text-align:center; font-weight:800;" title="Ajuste manual en kcal" oninput="nutriRecalcFormulasLive()">
                    </div>

                    <label style="display:inline-flex; align-items:center; gap:0.4rem; font-size:0.76rem; font-weight:700; cursor:pointer;">
                        <input type="checkbox" id="ncUsarAjustado" ${c.usarPesoAjustado ? "checked" : ""} style="width:16px; height:16px; min-height:auto;" onchange="nutriRecalcFormulasLive()">
                        Usar Peso Ajustado (recomendado en IMC ≥ 25)
                    </label>
                </div>

                <div id="ncAvisoFormula" style="display:none; background:rgba(245,158,11,0.12); border:1px solid rgba(245,158,11,0.4); border-radius:10px; padding:0.45rem 0.7rem; font-size:0.75rem; margin-bottom:0.55rem;"></div>

                <div class="nutri-idx-grid" id="ncIndicesBox"></div>
            </div>

            <div class="clin-box">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.65rem;">
                    <strong style="font-size:0.88rem;">🥗 Distribución de Macronutrientes</strong>
                    <div class="nutri-goal-pills">
                        <button type="button" id="ncBtnModoGkg" class="nutri-goal-pill ${c.modoMacros !== "pct" ? "active" : ""}" onclick="setModoMacrosNutri('gkg')">Por g / kg de peso</button>
                        <button type="button" id="ncBtnModoPct" class="nutri-goal-pill ${c.modoMacros === "pct" ? "active" : ""}" onclick="setModoMacrosNutri('pct')">Por Porcentaje (%)</button>
                    </div>
                </div>
                <input type="hidden" id="ncModoMacros" value="${c.modoMacros === "pct" ? "pct" : "gkg"}">

                <div class="grid-3" style="margin-bottom:0.5rem;">
                    <div class="field">
                        <label id="ncLblProt">${c.modoMacros === "pct" ? "Proteínas (%)" : "Proteínas (g/kg)"}</label>
                        <input type="number" step="0.1" min="0" id="ncProtVal" value="${c.protVal ?? 1.6}" oninput="nutriRecalcFormulasLive()">
                    </div>
                    <div class="field">
                        <label id="ncLblGras">${c.modoMacros === "pct" ? "Grasas (%)" : "Grasas (g/kg)"}</label>
                        <input type="number" step="0.1" min="0" id="ncGrasVal" value="${c.grasVal ?? 0.8}" oninput="nutriRecalcFormulasLive()">
                    </div>
                    <div class="field">
                        <label>Carbohidratos (automático)</label>
                        <input type="text" id="ncCarbAutoLbl" disabled style="font-weight:800; opacity:0.88;" value="Resto de calorías">
                    </div>
                </div>

                <div class="nutri-macro-bar" id="ncMacroBar"></div>
                <div class="nutri-macro-cards" id="ncMacroCards"></div>

                <div style="margin-top:0.75rem;">
                    <button type="button" class="btn btn-ok btn-sm" style="width:100%;" onclick="pasarCalculoNutriAlPlan()">
                        ⚡ Guardar Cálculo y Pasar Kcal, Macros y Agua al Plan Alimentario →
                    </button>
                </div>
            </div>
        `;

        nutriRecalcFormulasLive();
    }

    function calcularMetabolismoActual() {
        const sexo = document.getElementById("ncSexo")?.value || "F";
        const edad = numNutri(document.getElementById("ncEdad")?.value) || 30;
        const pesoReal = numNutri(document.getElementById("ncPeso")?.value);
        const talla = numNutri(document.getElementById("ncTalla")?.value);
        const grasaPct = numNutri(document.getElementById("ncGrasa")?.value);
        const cint = numNutri(document.getElementById("ncCint")?.value);
        const cad = numNutri(document.getElementById("ncCad")?.value);
        const formula = document.getElementById("ncFormula")?.value || "mifflin";
        const actividad = parseFloat(document.getElementById("ncActividad")?.value) || 1.375;
        const ajusteKcal = parseFloat(document.getElementById("ncAjuste")?.value) || 0;
        const usarPesoAjustado = Boolean(document.getElementById("ncUsarAjustado")?.checked);
        const modoMacros = document.getElementById("ncModoMacros")?.value || "gkg";
        const protVal = Math.max(0, numNutri(document.getElementById("ncProtVal")?.value) || 0);
        const grasVal = Math.max(0, numNutri(document.getElementById("ncGrasVal")?.value) || 0);

        if (!pesoReal || !talla || pesoReal <= 0 || talla <= 0) return null;

        const tallaM = talla / 100;
        const imc = Math.round((pesoReal / (tallaM * tallaM)) * 10) / 10;
        const pesoIdeal = Math.round((22 * tallaM * tallaM) * 10) / 10;
        const pesoAjustado = Math.round((pesoIdeal + 0.25 * (pesoReal - pesoIdeal)) * 10) / 10;
        const pesoCalc = (usarPesoAjustado && imc >= 25) ? pesoAjustado : pesoReal;

        const masaGrasaKg = grasaPct !== null ? Math.round((pesoReal * (grasaPct / 100)) * 10) / 10 : null;
        const masaMagraKg = masaGrasaKg !== null ? Math.round((pesoReal - masaGrasaKg) * 10) / 10 : null;

        let tmb = 0;
        let aviso = "";
        const calcMifflin = (pKg) => sexo === "M"
            ? (10 * pKg) + (6.25 * talla) - (5 * edad) + 5
            : (10 * pKg) + (6.25 * talla) - (5 * edad) - 161;

        if (formula === "harris") {
            tmb = sexo === "M"
                ? 88.362 + (13.397 * pesoCalc) + (4.799 * talla) - (5.677 * edad)
                : 447.593 + (9.247 * pesoCalc) + (3.098 * talla) - (4.330 * edad);
        } else if (formula === "katch") {
            if (masaMagraKg && masaMagraKg > 10) {
                tmb = 370 + (21.6 * masaMagraKg);
            } else {
                tmb = calcMifflin(pesoCalc);
                aviso = "ℹ️ Para usar Katch-McArdle cargá el % de Grasa del paciente. Mientras tanto se estima con Mifflin-St Jeor.";
            }
        } else if (formula === "cunningham") {
            if (masaMagraKg && masaMagraKg > 10) {
                tmb = 500 + (22 * masaMagraKg);
            } else {
                tmb = calcMifflin(pesoCalc);
                aviso = "ℹ️ Para usar Cunningham cargá el % de Grasa del paciente. Mientras tanto se estima con Mifflin-St Jeor.";
            }
        } else if (formula === "fao") {
            if (sexo === "M") {
                if (edad < 18) tmb = 17.5 * pesoCalc + 651;
                else if (edad < 30) tmb = 15.3 * pesoCalc + 679;
                else if (edad < 60) tmb = 11.6 * pesoCalc + 879;
                else tmb = 13.5 * pesoCalc + 487;
            } else {
                if (edad < 18) tmb = 12.2 * pesoCalc + 746;
                else if (edad < 30) tmb = 14.7 * pesoCalc + 496;
                else if (edad < 60) tmb = 8.7 * pesoCalc + 829;
                else tmb = 10.5 * pesoCalc + 596;
            }
        } else {
            tmb = calcMifflin(pesoCalc);
        }

        tmb = Math.round(tmb);
        const get = Math.round(tmb * actividad);
        const kcalObj = Math.max(900, Math.round(get + ajusteKcal));
        const aguaL = Math.round(((pesoReal * 35) / 1000) * 10) / 10;

        let protG = 0, grasG = 0, carbG = 0;
        if (modoMacros === "pct") {
            protG = Math.round((kcalObj * (protVal / 100)) / 4);
            grasG = Math.round((kcalObj * (grasVal / 100)) / 9);
            const carbPctRest = Math.max(0, 100 - protVal - grasVal);
            carbG = Math.round((kcalObj * (carbPctRest / 100)) / 4);
            if (protVal + grasVal > 100) aviso = "⚠️ La suma de % de Proteínas y Grasas supera el 100%.";
        } else {
            protG = Math.round(protVal * pesoCalc);
            grasG = Math.round(grasVal * pesoCalc);
            const kcalRest = kcalObj - (protG * 4) - (grasG * 9);
            if (kcalRest < 0) aviso = "⚠️ Los gramos de Proteínas y Grasas superan las calorías objetivo.";
            carbG = Math.max(0, Math.round(kcalRest / 4));
        }

        const protKcal = protG * 4;
        const grasKcal = grasG * 9;
        const carbKcal = carbG * 4;
        const totKcalM = Math.max(1, protKcal + grasKcal + carbKcal);
        const protPct = Math.round((protKcal / totKcalM) * 100);
        const grasPct = Math.round((grasKcal / totKcalM) * 100);
        const carbPct = Math.max(0, 100 - protPct - grasPct);

        const ict = cint && talla ? Math.round((cint / talla) * 100) / 100 : null;
        const icc = cint && cad ? Math.round((cint / cad) * 100) / 100 : null;

        return {
            sexo, edad, pesoReal, talla, pesoIdeal, pesoAjustado, pesoCalc, usarPesoAjustado,
            imc, grasaPct, masaGrasaKg, masaMagraKg, ict, icc,
            formula, actividad, ajusteKcal, tmb, get, kcalObj, aguaL,
            modoMacros, protVal, grasVal,
            protG, grasG, carbG, protKcal, grasKcal, carbKcal,
            protPct, grasPct, carbPct,
            protGkg: Math.round((protG / pesoCalc) * 10) / 10,
            grasGkg: Math.round((grasG / pesoCalc) * 10) / 10,
            carbGkg: Math.round((carbG / pesoCalc) * 10) / 10,
            aviso
        };
    }

    window.setAjusteKcalNutri = function (val) {
        const inp = document.getElementById("ncAjuste");
        if (inp) inp.value = val;
        document.querySelectorAll(".nutri-goal-pill[data-ajuste]").forEach(b => {
            b.classList.toggle("active", Number(b.dataset.ajuste) === Number(val));
        });
        nutriRecalcFormulasLive();
    };

    window.setModoMacrosNutri = function (modo) {
        const inpModo = document.getElementById("ncModoMacros");
        const inpP = document.getElementById("ncProtVal");
        const inpG = document.getElementById("ncGrasVal");
        if (!inpModo) return;
        inpModo.value = modo;
        document.getElementById("ncBtnModoGkg")?.classList.toggle("active", modo === "gkg");
        document.getElementById("ncBtnModoPct")?.classList.toggle("active", modo === "pct");
        const lP = document.getElementById("ncLblProt");
        const lG = document.getElementById("ncLblGras");
        if (modo === "pct") {
            if (lP) lP.textContent = "Proteínas (%)";
            if (lG) lG.textContent = "Grasas (%)";
            if (inpP) inpP.value = 25;
            if (inpG) inpG.value = 25;
        } else {
            if (lP) lP.textContent = "Proteínas (g/kg)";
            if (lG) lG.textContent = "Grasas (g/kg)";
            if (inpP) inpP.value = 1.6;
            if (inpG) inpG.value = 0.8;
        }
        nutriRecalcFormulasLive();
    };

    window.nutriRecalcFormulasLive = function () {
        const res = calcularMetabolismoActual();
        const avisoEl = document.getElementById("ncAvisoFormula");
        const idxBox = document.getElementById("ncIndicesBox");
        const mBar = document.getElementById("ncMacroBar");
        const mCards = document.getElementById("ncMacroCards");

        if (!res) {
            ["ncOutTMB", "ncOutGET", "ncOutObj", "ncOutAgua"].forEach(id => {
                const el = document.getElementById(id);
                if (el) el.textContent = "-";
            });
            if (idxBox) idxBox.innerHTML = `<div class="nutri-idx-item">Ingresá <b>Peso</b> y <b>Talla</b> para calcular TMB, GET y Macros automáticamente.</div>`;
            if (mCards) mCards.innerHTML = "";
            if (mBar) mBar.innerHTML = "";
            return;
        }

        const setT = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt; };
        setT("ncOutTMB", `${res.tmb.toLocaleString("es-AR")} kcal`);
        setT("ncOutTMBSub", res.usarPesoAjustado && res.imc >= 25 ? `Con peso ajustado (${fmtDecAR(res.pesoCalc)} kg)` : `Peso base: ${fmtDecAR(res.pesoCalc)} kg`);
        setT("ncOutGET", `${res.get.toLocaleString("es-AR")} kcal`);
        setT("ncOutGETSub", `Factor × ${res.actividad}`);
        setT("ncOutObj", `${res.kcalObj.toLocaleString("es-AR")} kcal`);
        setT("ncOutObjSub", res.ajusteKcal === 0 ? "Mantenimiento" : (res.ajusteKcal < 0 ? `Déficit ${res.ajusteKcal} kcal` : `Superávit +${res.ajusteKcal} kcal`));
        setT("ncOutAgua", `${fmtDecAR(res.aguaL)} L/día`);
        setT("ncOutMagra", res.masaMagraKg ? `Magra: ${fmtDecAR(res.masaMagraKg)} kg • Grasa: ${fmtDecAR(res.masaGrasaKg)} kg` : "35 ml/kg peso");

        if (avisoEl) {
            avisoEl.style.display = res.aviso ? "block" : "none";
            avisoEl.textContent = res.aviso || "";
        }

        const ci = clasificarIMC(res.imc);
        const ictBadge = res.ict === null ? "Cargar cintura"
            : (res.ict < 0.5 ? `<span style="color:#059669; font-weight:800;">${fmtDecAR(res.ict, 2)} (Saludable)</span>`
            : (res.ict < 0.6 ? `<span style="color:#d97706; font-weight:800;">${fmtDecAR(res.ict, 2)} (Riesgo mod.)</span>`
            : `<span style="color:#dc2626; font-weight:800;">${fmtDecAR(res.ict, 2)} (Riesgo alto)</span>`));
        const iccLim = res.sexo === "M" ? 0.90 : 0.85;
        const iccBadge = res.icc === null ? "Cargar cint./cad."
            : (res.icc <= iccLim ? `<span style="color:#059669; font-weight:800;">${fmtDecAR(res.icc, 2)} (Normal)</span>`
            : `<span style="color:#dc2626; font-weight:800;">${fmtDecAR(res.icc, 2)} (Elevado)</span>`);

        if (idxBox) {
            idxBox.innerHTML = `
                <div class="nutri-idx-item"><small style="display:block; color:var(--ink-500); font-weight:700;">IMC</small><b style="color:${ci.col};">${fmtDecAR(res.imc)} (${ci.txt})</b></div>
                <div class="nutri-idx-item"><small style="display:block; color:var(--ink-500); font-weight:700;">Peso Ideal / Ajustado</small><b>${fmtDecAR(res.pesoIdeal)} kg / ${fmtDecAR(res.pesoAjustado)} kg</b></div>
                <div class="nutri-idx-item"><small style="display:block; color:var(--ink-500); font-weight:700;">ICT (Cintura / Talla)</small>${ictBadge}</div>
                <div class="nutri-idx-item"><small style="display:block; color:var(--ink-500); font-weight:700;">ICC (Cintura / Cadera)</small>${iccBadge}</div>
            `;
        }

        const carbLbl = document.getElementById("ncCarbAutoLbl");
        if (carbLbl) carbLbl.value = `${res.carbG} g (${fmtDecAR(res.carbGkg)} g/kg • ${res.carbPct}%)`;

        if (mBar) {
            mBar.innerHTML = `
                <div style="width:${res.protPct}%; background:#0284c7;" title="Proteínas ${res.protPct}%"></div>
                <div style="width:${res.carbPct}%; background:#16a34a;" title="Carbohidratos ${res.carbPct}%"></div>
                <div style="width:${res.grasPct}%; background:#f59e0b;" title="Grasas ${res.grasPct}%"></div>
            `;
        }

        if (mCards) {
            mCards.innerHTML = `
                <div class="nutri-macro-box" style="border-top:3.5px solid #0284c7;">
                    <small style="display:block; font-size:0.68rem; font-weight:800; color:#0284c7;">PROTEÍNAS (${res.protPct}%)</small>
                    <strong style="font-size:1.18rem; display:block;">${res.protG} g</strong>
                    <small style="color:var(--ink-500);">${fmtDecAR(res.protGkg)} g/kg • ${res.protKcal} kcal</small>
                </div>
                <div class="nutri-macro-box" style="border-top:3.5px solid #16a34a;">
                    <small style="display:block; font-size:0.68rem; font-weight:800; color:#16a34a;">CARBOHIDRATOS (${res.carbPct}%)</small>
                    <strong style="font-size:1.18rem; display:block;">${res.carbG} g</strong>
                    <small style="color:var(--ink-500);">${fmtDecAR(res.carbGkg)} g/kg • ${res.carbKcal} kcal</small>
                </div>
                <div class="nutri-macro-box" style="border-top:3.5px solid #f59e0b;">
                    <small style="display:block; font-size:0.68rem; font-weight:800; color:#d97706;">GRASAS (${res.grasPct}%)</small>
                    <strong style="font-size:1.18rem; display:block;">${res.grasG} g</strong>
                    <small style="color:var(--ink-500);">${fmtDecAR(res.grasGkg)} g/kg • ${res.grasKcal} kcal</small>
                </div>
            `;
        }
    };

    window.pasarCalculoNutriAlPlan = function () {
        const res = calcularMetabolismoActual();
        if (!res) {
            if (typeof mostrarToast === "function") mostrarToast("⚠️ Ingresá Peso y Talla primero.");
            return;
        }
        const { db, p } = obtenerPacienteActivo();
        if (!p) return;

        p.sexoBiologico = res.sexo;
        p.calculoNutri = {
            formula: res.formula,
            actividad: res.actividad,
            usarPesoAjustado: res.usarPesoAjustado,
            ajusteKcal: res.ajusteKcal,
            modoMacros: res.modoMacros,
            protVal: res.protVal,
            grasVal: res.grasVal,
            tmb: res.tmb,
            get: res.get,
            kcalObj: res.kcalObj,
            ultimoResumen: `TMB ${res.tmb} kcal • GET ${res.get} kcal • Meta ${res.kcalObj} kcal (P: ${res.protG}g | C: ${res.carbG}g | G: ${res.grasG}g)`
        };

        p.planNutri.kcal = `${res.kcalObj} kcal`;
        p.planNutri.prot = `${res.protG} g (${fmtDecAR(res.protGkg)} g/kg)`;
        p.planNutri.carb = `${res.carbG} g (${fmtDecAR(res.carbGkg)} g/kg)`;
        p.planNutri.grasas = `${res.grasG} g (${fmtDecAR(res.grasGkg)} g/kg)`;
        p.planNutri.agua = `${fmtDecAR(res.aguaL)} L`;
        if (res.ajusteKcal <= -200) p.planNutri.objetivo = "Descenso de Peso";
        else if (res.ajusteKcal >= 200) p.planNutri.objetivo = "Hipertrofia / Masa Muscular";
        else p.planNutri.objetivo = "Recomposición Corporal";

        guardarDatosConsultorioCDM(db);
        if (typeof mostrarToast === "function") mostrarToast(`⚡ Meta de ${res.kcalObj} kcal y macros cargados en el Plan Alimentario.`);
        stClin.tab = "plan_nutri";
        renderSuiteClinicaModal(db, p);
    };

    // =====================================================================
    // 6C. ANTROPOMETRÍA ISAK (6 PLIEGUES) Y SOMATOCARTA HEATH-CARTER (SVG)
    // =====================================================================
    function calcularIsakYSomatotipo({ peso, talla, sexo, tri, sub, sup, abd, mus, pan, brazo, pantPer, hum, fem }) {
        const pliegues6 = [tri, sub, sup, abd, mus, pan].filter(v => v !== null && v > 0);
        const sum6 = pliegues6.length === 6 ? Math.round((tri + sub + sup + abd + mus + pan) * 10) / 10 : null;
        const pliegues4 = [tri, sub, sup, abd].filter(v => v !== null && v > 0);
        const faulkner = pliegues4.length === 4 ? Math.round(((tri + sub + sup + abd) * 0.153 + 5.783) * 10) / 10 : null;
        const yuhasz = sum6 !== null
            ? Math.round(((sexo === "M" ? (sum6 * 0.1051 + 2.585) : (sum6 * 0.1548 + 3.580))) * 10) / 10
            : null;

        let endo = null, meso = null, ecto = null, x = null, y = null, categoria = "";
        if (talla && talla > 0 && tri > 0 && sub > 0 && sup > 0) {
            const xEndo = (tri + sub + sup) * (170.18 / talla);
            const rawEndo = -0.7182 + (0.1451 * xEndo) - (0.00068 * xEndo * xEndo) + (0.0000014 * xEndo * xEndo * xEndo);
            endo = Math.max(0.5, Math.round(rawEndo * 10) / 10);
        }
        if (talla && talla > 0 && hum > 0 && fem > 0 && brazo > 0 && pantPer > 0 && tri !== null && pan !== null) {
            const brazoCorr = brazo - (tri / 10);
            const pantCorr = pantPer - (pan / 10);
            const rawMeso = (0.858 * hum) + (0.601 * fem) + (0.188 * brazoCorr) + (0.161 * pantCorr) - (0.131 * talla) + 4.5;
            meso = Math.max(0.5, Math.round(rawMeso * 10) / 10);
        }
        if (peso && peso > 0 && talla && talla > 0) {
            const hwr = talla / Math.cbrt(peso);
            let rawEcto = 0.1;
            if (hwr >= 40.75) rawEcto = (0.732 * hwr) - 28.58;
            else if (hwr > 38.25) rawEcto = (0.463 * hwr) - 17.63;
            ecto = Math.max(0.1, Math.round(rawEcto * 10) / 10);
        }

        if (endo !== null && meso !== null && ecto !== null) {
            x = Math.round((ecto - endo) * 100) / 100;
            y = Math.round(((2 * meso) - (endo + ecto)) * 100) / 100;
            if (meso >= endo + 0.5 && meso >= ecto + 0.5) categoria = endo > ecto + 0.5 ? "Endo-Mesomorfo" : (ecto > endo + 0.5 ? "Ecto-Mesomorfo" : "Mesomorfo Balanceado");
            else if (endo >= meso + 0.5 && endo >= ecto + 0.5) categoria = meso > ecto + 0.5 ? "Meso-Endomorfo" : (ecto > meso + 0.5 ? "Ecto-Endomorfo" : "Endomorfo Balanceado");
            else if (ecto >= meso + 0.5 && ecto >= endo + 0.5) categoria = meso > endo + 0.5 ? "Meso-Ectomorfo" : (endo > meso + 0.5 ? "Endo-Ectomorfo" : "Ectomorfo Balanceado");
            else categoria = "Somatotipo Central";
        }

        return { sum6, faulkner, yuhasz, endo, meso, ecto, x, y, categoria };
    }

    function construirSomatocartaSVG(puntosHist, puntoActual) {
        const mapPt = (xVal, yVal) => {
            const cx = Math.max(-8.5, Math.min(8.5, xVal));
            const cy = Math.max(-9.5, Math.min(16.5, yVal));
            return { px: 160 + cx * 16, py: 168 - cy * 8.5 };
        };
        const vM = mapPt(0, 12);
        const vEn = mapPt(-6, -6);
        const vEc = mapPt(6, -6);
        const orig = mapPt(0, 0);

        const histCoords = (puntosHist || []).filter(pt => pt.x !== null && pt.y !== null).slice(-6).map(pt => ({ ...mapPt(pt.x, pt.y), lbl: pt.lbl }));
        const actCoord = (puntoActual && puntoActual.x !== null && puntoActual.y !== null) ? mapPt(puntoActual.x, puntoActual.y) : null;

        return `
            <svg viewBox="0 0 320 265" style="width:100%; max-width:340px; height:auto; display:block;">
                <rect x="0" y="0" width="320" height="265" rx="12" fill="#f8fafc"/>
                <line x1="160" y1="22" x2="160" y2="246" stroke="#cbd5e1" stroke-dasharray="3 3" stroke-width="1"/>
                <line x1="22" y1="${orig.py}" x2="298" y2="${orig.py}" stroke="#cbd5e1" stroke-dasharray="3 3" stroke-width="1"/>
                <path d="M ${vM.px} ${vM.py} Q 72 110 ${vEn.px} ${vEn.py} Q 160 252 ${vEc.px} ${vEc.py} Q 248 110 ${vM.px} ${vM.py} Z"
                    fill="rgba(22, 163, 74, 0.08)" stroke="#16a34a" stroke-width="2"/>
                <line x1="${vM.px}" y1="${vM.py}" x2="${orig.px}" y2="${orig.py}" stroke="#94a3b8" stroke-dasharray="2 3" stroke-width="1"/>
                <line x1="${vEn.px}" y1="${vEn.py}" x2="${orig.px}" y2="${orig.py}" stroke="#94a3b8" stroke-dasharray="2 3" stroke-width="1"/>
                <line x1="${vEc.px}" y1="${vEc.py}" x2="${orig.px}" y2="${orig.py}" stroke="#94a3b8" stroke-dasharray="2 3" stroke-width="1"/>

                <text x="160" y="18" text-anchor="middle" font-size="9.5" font-weight="800" fill="#0369a1">MESOMORFIA (Músculo)</text>
                <text x="54" y="255" text-anchor="middle" font-size="9" font-weight="800" fill="#d97706">ENDOMORFIA (Grasa)</text>
                <text x="266" y="255" text-anchor="middle" font-size="9" font-weight="800" fill="#7c3aed">ECTOMORFIA (Linealidad)</text>

                ${histCoords.length > 1 ? `<polyline fill="none" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="3 2" points="${histCoords.map(c => `${c.px.toFixed(1)},${c.py.toFixed(1)}`).join(" ")}"/>` : ""}
                ${histCoords.map((c, idx) => `<circle cx="${c.px.toFixed(1)}" cy="${c.py.toFixed(1)}" r="4" fill="#94a3b8" opacity="${0.45 + idx * 0.08}"/>`).join("")}
                ${actCoord ? `
                    <circle cx="${actCoord.px.toFixed(1)}" cy="${actCoord.py.toFixed(1)}" r="9" fill="rgba(22, 163, 74, 0.25)"/>
                    <circle cx="${actCoord.px.toFixed(1)}" cy="${actCoord.py.toFixed(1)}" r="5.2" fill="#16a34a" stroke="#ffffff" stroke-width="2"/>
                ` : `<text x="160" y="150" text-anchor="middle" font-size="9" fill="#64748b">Cargá pliegues, perímetros y diámetros</text>`}
            </svg>
        `;
    }

    function renderTabIsakSomatocartaNutri(cont, db, p) {
        const ascAnt = [...p.antropometria].sort((a, b) => String(a.fecha || "").localeCompare(String(b.fecha || "")));
        const ultAnt = ascAnt[ascAnt.length - 1] || {};
        const ascIsak = [...p.isak].sort((a, b) => String(a.fecha || "").localeCompare(String(b.fecha || "")));
        const descIsak = [...ascIsak].reverse();
        const ultI = descIsak[0] || {};

        cont.innerHTML = `
            <div class="clin-grid-2">
                <form class="clin-box" onsubmit="guardarEvaluacionIsakNutri(event)">
                    <strong style="display:block; font-size:0.9rem; margin-bottom:0.55rem;">📐 Evaluación ISAK — Pliegues, Perímetros y Diámetros</strong>
                    <div class="grid-3" style="margin-bottom:0.55rem;">
                        <div class="field"><label>Fecha *</label><input type="date" id="isFec" value="${hoyISO()}" required></div>
                        <div class="field"><label>Peso (kg) *</label><input type="number" step="0.1" id="isPeso" value="${ultAnt.peso || ultI.peso || ""}" required oninput="recalcIsakLive()"></div>
                        <div class="field"><label>Talla (cm) *</label><input type="number" step="0.5" id="isTalla" value="${ultAnt.talla || ultI.talla || ""}" required oninput="recalcIsakLive()"></div>
                    </div>

                    <small style="display:block; font-size:0.7rem; font-weight:800; color:#d97706; margin-bottom:4px;">PLIEGUES CUTÁNEOS (mm)</small>
                    <div class="grid-3" style="margin-bottom:0.6rem;">
                        <div class="field"><label>Tríceps</label><input type="number" step="0.5" id="isTri" value="${escHtml(ultI.tri ?? "")}" placeholder="mm" oninput="recalcIsakLive()"></div>
                        <div class="field"><label>Subescapular</label><input type="number" step="0.5" id="isSub" value="${escHtml(ultI.sub ?? "")}" placeholder="mm" oninput="recalcIsakLive()"></div>
                        <div class="field"><label>Supraespinal</label><input type="number" step="0.5" id="isSup" value="${escHtml(ultI.sup ?? "")}" placeholder="mm" oninput="recalcIsakLive()"></div>
                        <div class="field"><label>Abdominal</label><input type="number" step="0.5" id="isAbd" value="${escHtml(ultI.abd ?? "")}" placeholder="mm" oninput="recalcIsakLive()"></div>
                        <div class="field"><label>Muslo anterior</label><input type="number" step="0.5" id="isMus" value="${escHtml(ultI.mus ?? "")}" placeholder="mm" oninput="recalcIsakLive()"></div>
                        <div class="field"><label>Pantorrilla</label><input type="number" step="0.5" id="isPan" value="${escHtml(ultI.pan ?? "")}" placeholder="mm" oninput="recalcIsakLive()"></div>
                    </div>

                    <small style="display:block; font-size:0.7rem; font-weight:800; color:#0284c7; margin-bottom:4px;">PERÍMETROS Y DIÁMETROS ÓSEOS (cm — para Somatocarta)</small>
                    <div class="grid-2" style="margin-bottom:0.65rem;">
                        <div class="field"><label>Brazo flexionado (cm)</label><input type="number" step="0.1" id="isBrazo" value="${escHtml(ultI.brazo ?? "")}" placeholder="Ej: 33.5" oninput="recalcIsakLive()"></div>
                        <div class="field"><label>Pantorrilla máx. (cm)</label><input type="number" step="0.1" id="isPantPer" value="${escHtml(ultI.pantPer ?? "")}" placeholder="Ej: 37.0" oninput="recalcIsakLive()"></div>
                        <div class="field"><label>Diámetro Húmero (cm)</label><input type="number" step="0.1" id="isHum" value="${escHtml(ultI.hum ?? "")}" placeholder="Ej: 6.8" oninput="recalcIsakLive()"></div>
                        <div class="field"><label>Diámetro Fémur (cm)</label><input type="number" step="0.1" id="isFem" value="${escHtml(ultI.fem ?? "")}" placeholder="Ej: 9.6" oninput="recalcIsakLive()"></div>
                    </div>

                    <button type="submit" class="btn btn-ok btn-sm" style="width:100%;">💾 Guardar Evaluación ISAK</button>
                </form>

                <div>
                    <div class="nutri-soma-box" style="margin-bottom:0.75rem;">
                        <div style="width:100%; display:flex; justify-content:space-between; align-items:center; gap:0.4rem; flex-wrap:wrap;">
                            <strong style="font-size:0.86rem;">🔺 Somatocarta (Heath-Carter)</strong>
                            <span id="isSomaBadge" class="badge badge-ok" style="font-size:0.7rem;">En vivo</span>
                        </div>
                        <div id="isSomaSvgWrap" style="width:100%; display:flex; justify-content:center;"></div>
                        <div id="isResultadosLive" style="width:100%; display:grid; grid-template-columns:repeat(3, 1fr); gap:0.4rem; font-size:0.75rem;"></div>
                        <button type="button" class="btn btn-secondary btn-sm" style="width:100%;" onclick="pasarGrasaIsakAAntropometria()">
                            ⚡ Usar este % Grasa en Antropometría
                        </button>
                    </div>
                </div>
            </div>

            <div class="table-wrap" style="max-height:210px; overflow-y:auto;">
                <table class="app-table" style="font-size:0.78rem;">
                    <thead><tr><th>Fecha</th><th>Σ 6 Pliegues</th><th>% Grasa (Yuhasz / Faulk.)</th><th>Somatotipo (En-Me-Ec)</th><th>Clasificación</th><th></th></tr></thead>
                    <tbody>
                        ${descIsak.length === 0 ? `<tr><td colspan="6"><div class="empty-box" style="padding:0.85rem;">Sin evaluaciones ISAK registradas.</div></td></tr>` :
                        descIsak.map(it => `
                            <tr>
                                <td><b>${escHtml(it.fecha)}</b></td>
                                <td><b>${it.sum6 ? `${fmtDecAR(it.sum6)} mm` : "-"}</b></td>
                                <td>${it.yuhasz ? `${fmtDecAR(it.yuhasz)}%` : "-"} / ${it.faulkner ? `${fmtDecAR(it.faulkner)}%` : "-"}</td>
                                <td><b>${it.endo !== null ? `${fmtDecAR(it.endo)} - ${fmtDecAR(it.meso)} - ${fmtDecAR(it.ecto)}` : "-"}</b></td>
                                <td>${escHtml(it.categoria || "-")}</td>
                                <td><button type="button" class="btn btn-danger btn-sm" style="min-height:24px; padding:0 6px;" onclick="eliminarEvaluacionIsak(${it.id})">✕</button></td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>
            </div>
        `;
        recalcIsakLive();
    }

    function leerInputsIsak(p) {
        return {
            peso: numNutri(document.getElementById("isPeso")?.value),
            talla: numNutri(document.getElementById("isTalla")?.value),
            sexo: p?.sexoBiologico || "F",
            tri: numNutri(document.getElementById("isTri")?.value),
            sub: numNutri(document.getElementById("isSub")?.value),
            sup: numNutri(document.getElementById("isSup")?.value),
            abd: numNutri(document.getElementById("isAbd")?.value),
            mus: numNutri(document.getElementById("isMus")?.value),
            pan: numNutri(document.getElementById("isPan")?.value),
            brazo: numNutri(document.getElementById("isBrazo")?.value),
            pantPer: numNutri(document.getElementById("isPantPer")?.value),
            hum: numNutri(document.getElementById("isHum")?.value),
            fem: numNutri(document.getElementById("isFem")?.value)
        };
    }

    window.recalcIsakLive = function () {
        const { p } = obtenerPacienteActivo();
        if (!p) return;
        const datos = leerInputsIsak(p);
        const calc = calcularIsakYSomatotipo(datos);

        const wrap = document.getElementById("isSomaSvgWrap");
        const badge = document.getElementById("isSomaBadge");
        const resBox = document.getElementById("isResultadosLive");

        const histPts = (p.isak || []).map(it => ({ x: it.x, y: it.y, lbl: it.fecha }));
        if (wrap) wrap.innerHTML = construirSomatocartaSVG(histPts, calc);
        if (badge) {
            badge.textContent = calc.categoria || "Completar medidas";
        }
        if (resBox) {
            resBox.innerHTML = `
                <div class="nutri-idx-item" style="text-align:center;"><small style="display:block; color:var(--ink-500); font-weight:700;">Σ 6 Pliegues</small><b>${calc.sum6 ? `${fmtDecAR(calc.sum6)} mm` : "-"}</b></div>
                <div class="nutri-idx-item" style="text-align:center;"><small style="display:block; color:var(--ink-500); font-weight:700;">% Grasa Yuhasz</small><b style="color:#16a34a;">${calc.yuhasz ? `${fmtDecAR(calc.yuhasz)}%` : (calc.faulkner ? `${fmtDecAR(calc.faulkner)}% (F)` : "-")}</b></div>
                <div class="nutri-idx-item" style="text-align:center;"><small style="display:block; color:var(--ink-500); font-weight:700;">En / Me / Ec</small><b>${calc.endo !== null ? `${fmtDecAR(calc.endo)}-${fmtDecAR(calc.meso)}-${fmtDecAR(calc.ecto)}` : "-"}</b></div>
            `;
        }
    };

    window.guardarEvaluacionIsakNutri = function (e) {
        e.preventDefault();
        const { db, p } = obtenerPacienteActivo();
        if (!p) return;
        const datos = leerInputsIsak(p);
        const calc = calcularIsakYSomatotipo(datos);
        p.isak.push({
            id: Date.now(),
            fecha: document.getElementById("isFec").value || hoyISO(),
            ...datos,
            ...calc
        });
        guardarDatosConsultorioCDM(db);
        if (typeof mostrarToast === "function") mostrarToast("📐 Evaluación ISAK y Somatocarta guardadas.");
        renderSuiteClinicaModal(db, p);
    };

    window.eliminarEvaluacionIsak = function (idI) {
        if (!confirm("🗑️ ¿Eliminar esta evaluación ISAK?")) return;
        const { db, p } = obtenerPacienteActivo();
        if (!p) return;
        p.isak = p.isak.filter(x => Number(x.id) !== Number(idI));
        guardarDatosConsultorioCDM(db);
        renderSuiteClinicaModal(db, p);
    };

    window.pasarGrasaIsakAAntropometria = function () {
        const { db, p } = obtenerPacienteActivo();
        if (!p) return;
        const datos = leerInputsIsak(p);
        const calc = calcularIsakYSomatotipo(datos);
        const grasaElegida = calc.yuhasz ?? calc.faulkner;
        if (!grasaElegida) {
            if (typeof mostrarToast === "function") mostrarToast("⚠️ Cargá al menos los 4 pliegues principales (Tríceps, Subescapular, Supraespinal y Abdominal).");
            return;
        }
        stClin.tab = "principal";
        renderSuiteClinicaModal(db, p);
        setTimeout(() => {
            const gEl = document.getElementById("nuGrasa");
            const pEl = document.getElementById("nuPeso");
            const tEl = document.getElementById("nuTalla");
            if (gEl) gEl.value = grasaElegida;
            if (pEl && datos.peso) pEl.value = datos.peso;
            if (tEl && datos.talla) tEl.value = datos.talla;
            nutriRecalcDiffsLive();
            if (typeof mostrarToast === "function") mostrarToast(`⚡ % Grasa (${fmtDecAR(grasaElegida)}%) pasado al formulario de control.`);
        }, 40);
    };

    // =====================================================================
    // 6D. PLAN ALIMENTARIO + PLANTILLAS REUTILIZABLES + EQUIVALENCIAS + HÁBITOS
    // =====================================================================
    function renderTabPlanNutri(cont, db, p) {
        const pl = p.planNutri;
        const customTpls = obtenerPlantillasNutriCustom();
        const todasTpls = [...customTpls, ...PLANTILLAS_NUTRI_BASE];

        cont.innerHTML = `
            <div class="nutri-tpl-bar">
                <strong style="font-size:0.77rem; color:#15803d;">📚 Plantillas rápidas:</strong>
                <select id="npSelPlantilla" style="flex:1; min-width:200px; min-height:34px; font-size:0.78rem;">
                    <option value="">-- Elegí una plantilla para cargar --</option>
                    ${customTpls.length ? `<optgroup label="⭐ Mis Plantillas Guardadas">${customTpls.map(t => `<option value="${escHtml(t.id)}">${escHtml(t.nombre)}</option>`).join("")}</optgroup>` : ""}
                    <optgroup label="📋 Plantillas Base">${PLANTILLAS_NUTRI_BASE.map(t => `<option value="${escHtml(t.id)}">${escHtml(t.nombre)}</option>`).join("")}</optgroup>
                </select>
                <button type="button" class="btn btn-ok btn-sm" onclick="aplicarPlantillaPlanNutri()">📥 Cargar</button>
                <button type="button" class="btn btn-secondary btn-sm" onclick="guardarComoPlantillaPlanNutri()">⭐ Guardar plantilla</button>
                ${customTpls.length ? `<button type="button" class="btn btn-danger btn-sm" onclick="eliminarPlantillaPlanNutri()" title="Borrar la plantilla seleccionada">🗑️</button>` : ""}
            </div>

            <form class="clin-box" onsubmit="guardarPlanNutriPro(event)">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.65rem;">
                    <strong style="font-size:0.9rem;">🥗 Plan Alimentario y Distribución de Comidas</strong>
                    <div style="display:flex; gap:0.35rem; flex-wrap:wrap;">
                        <button type="button" class="btn btn-ghost btn-sm" onclick="cambiarTabSuiteClinica('calc_nutri')">🧮 Calcular Macros</button>
                        <button type="button" class="btn btn-secondary btn-sm" onclick="imprimirPlanNutriA4()">🖨️ PDF Plan A4</button>
                        <button type="button" class="btn btn-whatsapp btn-sm" onclick="enviarPlanNutriWA()">📲 Enviar por WA</button>
                    </div>
                </div>
                <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(130px, 1fr)); gap:0.5rem; margin-bottom:0.65rem;">
                    <div class="field"><label>Objetivo</label>
                        <select id="npObj">
                            ${["Descenso de Peso", "Recomposición Corporal", "Hipertrofia / Masa Muscular", "Nutrición Deportiva", "Educación Alimentaria", "Patología Clínica"].map(o => `<option ${pl.objetivo === o ? "selected" : ""}>${o}</option>`).join("")}
                        </select>
                    </div>
                    <div class="field"><label>Kcal / Día</label><input type="text" id="npKcal" value="${escHtml(pl.kcal)}" placeholder="Ej: 1850 kcal"></div>
                    <div class="field"><label>Proteínas (g)</label><input type="text" id="npProt" value="${escHtml(pl.prot)}" placeholder="Ej: 130 g"></div>
                    <div class="field"><label>Carbos (g)</label><input type="text" id="npCarb" value="${escHtml(pl.carb)}" placeholder="Ej: 190 g"></div>
                    <div class="field"><label>Grasas (g)</label><input type="text" id="npGras" value="${escHtml(pl.grasas)}" placeholder="Ej: 60 g"></div>
                    <div class="field"><label>Agua / Día</label><input type="text" id="npAgua" value="${escHtml(pl.agua)}" placeholder="Ej: 2.5 L"></div>
                </div>
                <div class="clin-grid-2" style="margin-bottom:0.55rem;">
                    <div class="field"><label>☕ Desayuno</label><textarea id="npDes" rows="2" placeholder="Opciones de desayuno...">${escHtml(pl.desayuno)}</textarea></div>
                    <div class="field"><label>🍎 Colación Mañana</label><textarea id="npCol1" rows="2" placeholder="Fruta, frutos secos, yogur...">${escHtml(pl.colacionAM)}</textarea></div>
                    <div class="field"><label>🍽️ Almuerzo</label><textarea id="npAlm" rows="2" placeholder="Proteína + vegetales + carbohidrato complejo...">${escHtml(pl.almuerzo)}</textarea></div>
                    <div class="field"><label>🍵 Merienda</label><textarea id="npMer" rows="2" placeholder="Opciones de merienda...">${escHtml(pl.merienda)}</textarea></div>
                    <div class="field"><label>🌙 Cena</label><textarea id="npCen" rows="2" placeholder="Opciones de cena...">${escHtml(pl.cena)}</textarea></div>
                    <div class="field"><label>💊 Suplementación / Colación PM</label><textarea id="npSup" rows="2" placeholder="Ej: Creatina 5g, Omega 3, Vit D...">${escHtml(pl.suplementacion)}</textarea></div>
                </div>
                <label style="display:inline-flex; align-items:center; gap:0.45rem; font-size:0.78rem; font-weight:700; margin-bottom:0.65rem; cursor:pointer;">
                    <input type="checkbox" id="npIncEq" ${pl.incluirEquivalencias !== false ? "checked" : ""} style="width:16px; height:16px; min-height:auto;">
                    📋 Incluir Guía de Equivalencias / Reemplazos al exportar PDF y WhatsApp
                </label>
                <button type="submit" class="btn btn-ok btn-sm" style="width:100%;">💾 Guardar Plan Alimentario</button>
            </form>
        `;

        window.__nutriTplsCache = todasTpls;
    }

    window.aplicarPlantillaPlanNutri = function () {
        const idSel = document.getElementById("npSelPlantilla")?.value;
        if (!idSel) {
            if (typeof mostrarToast === "function") mostrarToast("⚠️ Elegí primero una plantilla de la lista.");
            return;
        }
        const tpl = (window.__nutriTplsCache || []).find(t => String(t.id) === String(idSel));
        if (!tpl) return;
        const setV = (id, v) => { const el = document.getElementById(id); if (el && v !== undefined) el.value = v; };
        setV("npObj", tpl.objetivo);
        if (!document.getElementById("npKcal")?.value) setV("npKcal", tpl.kcal);
        if (!document.getElementById("npProt")?.value) setV("npProt", tpl.prot);
        if (!document.getElementById("npCarb")?.value) setV("npCarb", tpl.carb);
        if (!document.getElementById("npGras")?.value) setV("npGras", tpl.grasas);
        if (!document.getElementById("npAgua")?.value) setV("npAgua", tpl.agua);
        setV("npDes", tpl.desayuno);
        setV("npCol1", tpl.colacionAM);
        setV("npAlm", tpl.almuerzo);
        setV("npMer", tpl.merienda);
        setV("npCen", tpl.cena);
        setV("npSup", tpl.suplementacion);
        if (typeof mostrarToast === "function") mostrarToast(`📥 Plantilla "${tpl.nombre}" cargada. Tocá Guardar Plan para confirmar.`);
    };

    window.guardarComoPlantillaPlanNutri = function () {
        const nombre = prompt("⭐ Nombre para guardar esta plantilla reutilizable (ej: Descenso 1500 Sin TACC):");
        if (!nombre || !nombre.trim()) return;
        const lista = obtenerPlantillasNutriCustom();
        lista.unshift({
            id: `tpl_${Date.now()}`,
            nombre: nombre.trim(),
            objetivo: document.getElementById("npObj")?.value || "Educación Alimentaria",
            kcal: document.getElementById("npKcal")?.value.trim() || "",
            prot: document.getElementById("npProt")?.value.trim() || "",
            carb: document.getElementById("npCarb")?.value.trim() || "",
            grasas: document.getElementById("npGras")?.value.trim() || "",
            agua: document.getElementById("npAgua")?.value.trim() || "",
            desayuno: document.getElementById("npDes")?.value.trim() || "",
            colacionAM: document.getElementById("npCol1")?.value.trim() || "",
            almuerzo: document.getElementById("npAlm")?.value.trim() || "",
            merienda: document.getElementById("npMer")?.value.trim() || "",
            cena: document.getElementById("npCen")?.value.trim() || "",
            suplementacion: document.getElementById("npSup")?.value.trim() || ""
        });
        guardarPlantillasNutriCustom(lista);
        if (typeof mostrarToast === "function") mostrarToast(`⭐ Plantilla "${nombre.trim()}" guardada para usar en cualquier paciente.`);
        const { db, p } = obtenerPacienteActivo();
        if (p) renderSuiteClinicaModal(db, p);
    };

    window.eliminarPlantillaPlanNutri = function () {
        const idSel = document.getElementById("npSelPlantilla")?.value;
        if (!idSel || !String(idSel).startsWith("tpl_")) {
            if (typeof mostrarToast === "function") mostrarToast("ℹ️ Seleccioná una plantilla propia (⭐) para borrarla.");
            return;
        }
        if (!confirm("🗑️ ¿Eliminar esta plantilla guardada?")) return;
        const filtrada = obtenerPlantillasNutriCustom().filter(t => String(t.id) !== String(idSel));
        guardarPlantillasNutriCustom(filtrada);
        if (typeof mostrarToast === "function") mostrarToast("🗑️ Plantilla eliminada.");
        const { db, p } = obtenerPacienteActivo();
        if (p) renderSuiteClinicaModal(db, p);
    };

    window.guardarPlanNutriPro = function (e) {
        e.preventDefault();
        const { db, p } = obtenerPacienteActivo();
        if (!p) return;
        p.planNutri = {
            objetivo: document.getElementById("npObj").value,
            kcal: document.getElementById("npKcal").value.trim(),
            prot: document.getElementById("npProt").value.trim(),
            carb: document.getElementById("npCarb").value.trim(),
            grasas: document.getElementById("npGras").value.trim(),
            agua: document.getElementById("npAgua").value.trim(),
            desayuno: document.getElementById("npDes").value.trim(),
            colacionAM: document.getElementById("npCol1").value.trim(),
            almuerzo: document.getElementById("npAlm").value.trim(),
            merienda: document.getElementById("npMer").value.trim(),
            cena: document.getElementById("npCen").value.trim(),
            suplementacion: document.getElementById("npSup").value.trim(),
            incluirEquivalencias: Boolean(document.getElementById("npIncEq")?.checked)
        };
        guardarDatosConsultorioCDM(db);
        if (typeof mostrarToast === "function") mostrarToast("🥗 Plan alimentario guardado.");
    };

    window.imprimirPlanNutriA4 = function () {
        const { p } = obtenerPacienteActivo();
        if (!p) return;
        const pl = p.planNutri;
        const lic = typeof obtenerLicenciaConfigCDM === "function" ? obtenerLicenciaConfigCDM() : { nombreEntidad: "Consultorio" };
        const fila = (tit, val) => val ? `<tr><td style="width:24%; font-weight:800; background:#f8fafc;">${tit}</td><td style="white-space:pre-line;">${escHtml(val)}</td></tr>` : "";
        const eqHTML = pl.incluirEquivalencias !== false ? `
            <h4 style="margin:1.1rem 0 0.45rem; color:#15803d;">📋 Guía Rápida de Equivalencias / Reemplazos</h4>
            <table>
                <tbody>
                    ${GUIA_EQUIVALENCIAS_NUTRI.map(eq => `<tr><td style="width:28%; font-weight:700; background:#f0fdf4;">${eq.grupo}</td><td>${eq.opciones}</td></tr>`).join("")}
                </tbody>
            </table>
        ` : "";

        imprimirA4(`
            <div style="border-bottom:2.5px solid #16a34a; padding-bottom:0.7rem; margin-bottom:0.9rem; display:flex; justify-content:space-between;">
                <div>
                    <div style="font-size:0.7rem; font-weight:800; color:#16a34a;">PLAN ALIMENTARIO PERSONALIZADO</div>
                    <h2 style="margin:2px 0;">${escHtml(p.apellido)}, ${escHtml(p.nombre)}</h2>
                    <small>${escHtml(lic.nombreEntidad)} • Objetivo: <b>${escHtml(pl.objetivo)}</b></small>
                </div>
                <div style="text-align:right; font-size:0.78rem;">
                    <b>Fecha:</b> ${new Date().toLocaleDateString("es-AR")}<br>
                    ${pl.kcal ? `<b>Meta:</b> ${escHtml(pl.kcal)} • ` : ""}<b>Agua:</b> ${escHtml(pl.agua || "-")}
                </div>
            </div>
            ${(pl.prot || pl.carb || pl.grasas) ? `<div style="margin-bottom:0.8rem; font-size:0.8rem;"><b>Macros diarios:</b> Proteínas ${escHtml(pl.prot || "-")} • Carbohidratos ${escHtml(pl.carb || "-")} • Grasas ${escHtml(pl.grasas || "-")}</div>` : ""}
            <table>
                <tbody>
                    ${fila("☕ Desayuno", pl.desayuno)}
                    ${fila("🍎 Colación AM", pl.colacionAM)}
                    ${fila("🍽️ Almuerzo", pl.almuerzo)}
                    ${fila("🍵 Merienda", pl.merienda)}
                    ${fila("🌙 Cena", pl.cena)}
                    ${fila("💊 Suplementación", pl.suplementacion)}
                </tbody>
            </table>
            ${eqHTML}
        `);
    };

    window.enviarPlanNutriWA = function () {
        const { p } = obtenerPacienteActivo();
        if (!p) return;
        const pl = p.planNutri;
        const tel = String(p.whatsapp || "").replace(/\D/g, "");
        const bloques = [
            `🥗 *PLAN ALIMENTARIO — ${p.nombre} ${p.apellido}*`,
            `🎯 Objetivo: ${pl.objetivo}${pl.kcal ? ` (${pl.kcal})` : ""}`,
            (pl.prot || pl.carb || pl.grasas) ? `📊 Macros: P ${pl.prot || "-"} | C ${pl.carb || "-"} | G ${pl.grasas || "-"}` : "",
            pl.desayuno ? `\n☕ *Desayuno:* ${pl.desayuno}` : "",
            pl.colacionAM ? `🍎 *Colación AM:* ${pl.colacionAM}` : "",
            pl.almuerzo ? `🍽️ *Almuerzo:* ${pl.almuerzo}` : "",
            pl.merienda ? `🍵 *Merienda:* ${pl.merienda}` : "",
            pl.cena ? `🌙 *Cena:* ${pl.cena}` : "",
            pl.suplementacion ? `💊 *Suplementación:* ${pl.suplementacion}` : "",
            pl.agua ? `\n💧 *Hidratación:* ${pl.agua}` : "",
            pl.incluirEquivalencias !== false ? `\n📋 *Reemplazos rápidos:*\n${GUIA_EQUIVALENCIAS_NUTRI.map(e => `• ${e.grupo}: ${e.opciones}`).join("\n")}` : ""
        ].filter(Boolean).join("\n");
        window.open(tel ? `https://wa.me/${tel}?text=${encodeURIComponent(bloques)}` : `https://wa.me/?text=${encodeURIComponent(bloques)}`, "_blank");
    };

    function renderTabHabitosNutri(cont, db, p) {
        const h = p.habitosNutri;
        cont.innerHTML = `
            <form class="clin-box" onsubmit="guardarHabitosNutriPro(event)">
                <strong style="display:block; font-size:0.9rem; margin-bottom:0.65rem;">📋 Anamnesis Alimentaria, Alergias y Hábitos</strong>
                <div class="clin-grid-2" style="margin-bottom:0.55rem;">
                    <div class="field"><label>Patologías / Diagnósticos Clínicos</label><textarea id="hnPat" rows="2" placeholder="Diabetes, HTA, hipotiroidismo, dislipemia, gastritis...">${escHtml(h.patologias)}</textarea></div>
                    <div class="field"><label>Alergias / Intolerancias Alimentarias</label><textarea id="hnAle" rows="2" placeholder="Celiaquía, lactosa, frutos secos, vegano/vegetariano...">${escHtml(h.alergias)}</textarea></div>
                    <div class="field"><label>Preferencias y Aversiones</label><textarea id="hnPref" rows="2" placeholder="Alimentos que le gustan / no consume...">${escHtml(h.preferencias)}</textarea></div>
                    <div class="field"><label>Actividad Física Semanal</label><textarea id="hnAct" rows="2" placeholder="Deporte, días, intensidad y horarios de entreno...">${escHtml(h.actividadFisica)}</textarea></div>
                    <div class="field"><label>Horarios de Comidas y Descanso</label><input type="text" id="hnHor" value="${escHtml(h.horariosSueno)}" placeholder="Ej: Se levanta 7hs, entrena 19hs, duerme 7hs"></div>
                    <div class="field"><label>Consumo de Agua / Infusiones / Alcohol</label><input type="text" id="hnHid" value="${escHtml(h.hidratacion)}" placeholder="Ej: 1.5L agua, mate amargo, alcohol fines de semana"></div>
                </div>
                <button type="submit" class="btn btn-ok btn-sm" style="width:100%;">💾 Guardar Hábitos Alimentarios</button>
            </form>
        `;
    }

    window.guardarHabitosNutriPro = function (e) {
        e.preventDefault();
        const { db, p } = obtenerPacienteActivo();
        if (!p) return;
        p.habitosNutri = {
            patologias: document.getElementById("hnPat").value.trim(),
            alergias: document.getElementById("hnAle").value.trim(),
            preferencias: document.getElementById("hnPref").value.trim(),
            actividadFisica: document.getElementById("hnAct").value.trim(),
            horariosSueno: document.getElementById("hnHor").value.trim(),
            hidratacion: document.getElementById("hnHid").value.trim()
        };
        guardarDatosConsultorioCDM(db);
        if (typeof mostrarToast === "function") mostrarToast("📋 Hábitos nutricionales guardados.");
    };
    // =====================================================================
    // 7. PERFIL FÍSICO (KINE / QUIRO / TRAUMA): SESIONES EVA + ATLAS HD + EVAL. FÍSICA
    // =====================================================================
    function renderTabSesionesFisicoEva(cont, db, p) {
        const verEva = checkSaludFeat(["eva"]);
        const asc = (db.sesiones || []).filter(s => Number(s.pacienteId) === Number(p.id)).sort((a, b) => String(a.fecha || "").localeCompare(String(b.fecha || "")));
        const desc = [...asc].reverse();
        const ptsEva = asc.filter(s => s.eva != null).map(s => ({ valor: Number(s.eva), lbl: String(s.fecha || "").slice(5) }));

        cont.innerHTML = `
            <form class="clin-box" onsubmit="guardarSesionFisicoPro(event)">
                <div class="grid-3" style="margin-bottom:0.6rem;">
                    <div class="field"><label>Fecha Sesión *</label><input type="date" id="fiFecha" value="${hoyISO()}" required></div>
                    <div class="field"><label>🔑 Token / N° Orden (opc.)</label><input type="text" id="fiTok" placeholder="Ej: 482910"></div>
                    ${verEva ? `
                        <div class="field">
                            <label>Dolor EVA (0 sin dolor — 10 máximo)</label>
                            <div class="clin-eva-bar">
                                <input type="range" id="fiEva" min="0" max="10" value="4" style="flex:1; min-height:20px; accent-color:#0284c7;" oninput="actualizarBadgeEvaForm(this.value)">
                                <span id="clSesEvaBadge" class="clin-eva-pill" style="background:#f59e0b;">4 / 10</span>
                            </div>
                        </div>
                    ` : `<div class="field"><label>Técnica Principal</label><input type="text" id="fiTec" placeholder="Terapia manual, ajuste..."></div>`}
                </div>
                <div class="field" style="margin-bottom:0.55rem;">
                    <label>Tratamiento Realizado / Evolución Física *</label>
                    <textarea id="fiEvo" rows="3" required placeholder="Ajustes vertebrales, terapia manual, fisioterapia, ejercicios terapéuticos y respuesta..."></textarea>
                </div>
                <div class="field" style="margin-bottom:0.65rem;">
                    <label>Ejercicios / Indicaciones para Casa (visibles en el Portal del Paciente)</label>
                    <input type="text" id="fiInd" placeholder="Ej: Hielo 15 min, movilidad lumbar, evitar impacto 48hs...">
                </div>
                <button type="submit" class="btn btn-primary btn-sm" style="width:100%;">💾 Registrar Sesión en Historia Clínica</button>
            </form>

            ${verEva ? construirCurvaSVG({ titulo: "📉 Curva de Dolor (Escala EVA 0–10)", puntos: ptsEva, minY: 0, maxY: 10, colorLinea: "#0284c7", invertirColor: true }) : ""}

            <div style="display:flex; flex-direction:column; gap:0.5rem; max-height:310px; overflow-y:auto;">
                ${desc.length === 0 ? `<div class="empty-box" style="padding:1.1rem;">Todavía no hay sesiones registradas para ${escHtml(p.nombre)}.</div>` :
                desc.map(s => `
                    <div style="background:var(--surface-solid); border:1px solid var(--line); border-left:4px solid ${verEva && s.eva != null ? colorPorEva(s.eva) : "#0284c7"}; border-radius:12px; padding:0.7rem 0.85rem; font-size:0.81rem;">
                        <div style="display:flex; justify-content:space-between; align-items:center; gap:0.4rem; flex-wrap:wrap; margin-bottom:4px;">
                            <div>
                                <strong>📅 ${escHtml(s.fecha)}</strong>
                                ${verEva && s.eva != null ? `<span class="badge" style="background:${colorPorEva(s.eva)}; color:#fff; margin-left:4px;">EVA ${s.eva}/10</span>` : ""}
                                ${s.token ? `<span class="badge badge-purple" style="margin-left:4px;">🔑 ${escHtml(s.token)}</span>` : ""}
                            </div>
                            <button type="button" class="btn btn-danger btn-sm" style="min-height:24px; padding:0 7px;" onclick="eliminarSesionClinicaPro(${s.id})">🗑️</button>
                        </div>
                        <div style="color:var(--ink-800); white-space:pre-line;">${escHtml(s.evolucion)}</div>
                        ${s.indicaciones ? `<div style="margin-top:4px; font-size:0.76rem; color:var(--cdm-700);"><b>🏠 Indicaciones:</b> ${escHtml(s.indicaciones)}</div>` : ""}
                    </div>
                `).join("")}
            </div>
        `;
    }

    window.actualizarBadgeEvaForm = function (val) {
        const b = document.getElementById("clSesEvaBadge");
        if (!b) return;
        b.textContent = `${val} / 10`;
        b.style.background = colorPorEva(val);
    };

    window.guardarSesionFisicoPro = function (e) {
        e.preventDefault();
        const { db, p } = obtenerPacienteActivo();
        if (!p) return;
        const evaEl = document.getElementById("fiEva");
        db.sesiones.unshift({
            id: Date.now(),
            pacienteId: p.id,
            especialidad: p.especialidad,
            fecha: document.getElementById("fiFecha").value || hoyISO(),
            eva: evaEl ? Number(evaEl.value) : null,
            token: document.getElementById("fiTok").value.trim(),
            evolucion: document.getElementById("fiEvo").value.trim(),
            indicaciones: document.getElementById("fiInd").value.trim()
        });
        guardarDatosConsultorioCDM(db);
        if (typeof mostrarToast === "function") mostrarToast("📝 Sesión física registrada.");
        renderSuiteClinicaModal(db, p);
    };

    function renderTabEvalFisica(cont, db, p) {
        const ef = p.evalFisica;
        cont.innerHTML = `
            <form class="clin-box" onsubmit="guardarEvalFisicaPro(event)">
                <strong style="display:block; font-size:0.9rem; margin-bottom:0.65rem;">📐 Evaluación Kinesiológica / Quiropráctica y Pruebas Funcionales</strong>
                <div class="clin-grid-2" style="margin-bottom:0.55rem;">
                    <div class="field"><label>Diagnóstico Médico / Derivación</label><input type="text" id="efDiag" value="${escHtml(ef.diagnostico)}" placeholder="Ej: Lumbociatalgia L5-S1, Esguince grado II..."></div>
                    <div class="field"><label>Mecanismo de Lesión / Antigüedad</label><input type="text" id="efMec" value="${escHtml(ef.mecanismo)}" placeholder="Ej: Traumático hace 10 días / Postural crónico"></div>
                </div>
                <div class="field" style="margin-bottom:0.55rem;"><label>Evaluación Postural y Rangos Articulares (ROM / Fuerza)</label><textarea id="efRom" rows="2" placeholder="Asimetrías, limitación en flexión/rotación, acortamientos...">${escHtml(ef.rom)}</textarea></div>
                <div class="field" style="margin-bottom:0.7rem;"><label>Pruebas Ortopédicas / Neurológicas</label><textarea id="efPru" rows="2" placeholder="Ej: Lasègue (+), Phalen (-), Adams, test de cajón...">${escHtml(ef.pruebas)}</textarea></div>
                <button type="submit" class="btn btn-primary btn-sm" style="width:100%;">💾 Guardar Evaluación Física</button>
            </form>
        `;
    }

    window.guardarEvalFisicaPro = function (e) {
        e.preventDefault();
        const { db, p } = obtenerPacienteActivo();
        if (!p) return;
        p.evalFisica = {
            diagnostico: document.getElementById("efDiag").value.trim(),
            mecanismo: document.getElementById("efMec").value.trim(),
            rom: document.getElementById("efRom").value.trim(),
            pruebas: document.getElementById("efPru").value.trim()
        };
        guardarDatosConsultorioCDM(db);
        if (typeof mostrarToast === "function") mostrarToast("📐 Evaluación física guardada.");
    };

    function renderTabSesionesGenericas(cont, db, p) {
        const desc = (db.sesiones || []).filter(s => Number(s.pacienteId) === Number(p.id)).sort((a, b) => String(b.fecha || "").localeCompare(String(a.fecha || "")));
        cont.innerHTML = `
            <form class="clin-box" onsubmit="guardarSesionGenericaPro(event)">
                <div class="grid-2" style="margin-bottom:0.55rem;">
                    <div class="field"><label>Fecha *</label><input type="date" id="geFec" value="${hoyISO()}" required></div>
                    <div class="field"><label>🔑 Token / Orden (opc.)</label><input type="text" id="geTok" placeholder="Opcional"></div>
                </div>
                <div class="field" style="margin-bottom:0.65rem;"><label>Evolución Clínica *</label><textarea id="geEvo" rows="3" required placeholder="Detalle de la consulta..."></textarea></div>
                <button type="submit" class="btn btn-primary btn-sm" style="width:100%;">💾 Registrar Evolución</button>
            </form>
            <div style="display:flex; flex-direction:column; gap:0.5rem; max-height:310px; overflow-y:auto;">
                ${desc.length === 0 ? `<div class="empty-box" style="padding:1rem;">Sin evoluciones registradas.</div>` :
                desc.map(s => `<div style="background:var(--surface-solid); border:1px solid var(--line); border-left:4px solid #0284c7; border-radius:12px; padding:0.7rem 0.85rem; font-size:0.81rem;"><div style="display:flex; justify-content:space-between;"><b>📅 ${escHtml(s.fecha)} ${s.token ? `• 🔑 ${escHtml(s.token)}` : ""}</b><button type="button" class="btn btn-danger btn-sm" style="min-height:24px; padding:0 7px;" onclick="eliminarSesionClinicaPro(${s.id})">🗑️</button></div><div style="margin-top:4px; white-space:pre-line;">${escHtml(s.evolucion)}</div></div>`).join("")}
            </div>
        `;
    }

    window.guardarSesionGenericaPro = function (e) {
        e.preventDefault();
        const { db, p } = obtenerPacienteActivo();
        if (!p) return;
        db.sesiones.unshift({
            id: Date.now(), pacienteId: p.id, especialidad: p.especialidad,
            fecha: document.getElementById("geFec").value || hoyISO(),
            token: document.getElementById("geTok").value.trim(),
            evolucion: document.getElementById("geEvo").value.trim()
        });
        guardarDatosConsultorioCDM(db);
        renderSuiteClinicaModal(db, p);
    };

    window.eliminarSesionClinicaPro = function (idSes) {
        if (!confirm("🗑️ ¿Eliminar esta sesión del historial?")) return;
        const { db, p } = obtenerPacienteActivo();
        if (!p) return;
        db.sesiones = (db.sesiones || []).filter(s => Number(s.id) !== Number(idSes));
        guardarDatosConsultorioCDM(db);
        renderSuiteClinicaModal(db, p);
    };

    // =====================================================================
    // 8. ATLAS ANATÓMICO HD POR CAPAS (SOLO KINE / QUIRO / TRAUMA)
    // =====================================================================
    function detectarZonaAnatomica(vista, xPct, yPct) {
        const esEsp = vista === "espalda";
        const ladoCorporal = Math.abs(xPct - 50) < 9 ? "Central" : (esEsp ? (xPct < 50 ? "Izquierdo" : "Derecho") : (xPct < 50 ? "Derecho" : "Izquierdo"));
        if (yPct < 13) return "Cabeza / Cráneo";
        if (yPct < 19) return esEsp ? "Cervical / Nuca (C1–C7)" : "Cuello Anterior";
        if (yPct < 30) {
            if (Math.abs(xPct - 50) > 19) return `Hombro / Deltoides ${ladoCorporal}`;
            return esEsp ? `Dorsal / Escápula ${ladoCorporal}` : `Pectoral / Clavícula ${ladoCorporal}`;
        }
        if (yPct < 45) {
            if (Math.abs(xPct - 50) > 25) return `Brazo / Codo ${ladoCorporal}`;
            return esEsp ? `Columna Dorsal / Lumbar (${ladoCorporal})` : `Abdomen / Parrilla Costal ${ladoCorporal}`;
        }
        if (yPct < 56) {
            if (Math.abs(xPct - 50) > 27) return `Antebrazo / Muñeca ${ladoCorporal}`;
            return esEsp ? `Lumbar L4–S1 / Glúteo ${ladoCorporal}` : `Cadera / Ingle ${ladoCorporal}`;
        }
        if (yPct < 72) return esEsp ? `Isquiotibial / Ciático ${ladoCorporal}` : `Cuádriceps / Muslo ${ladoCorporal}`;
        if (yPct < 80) return `Rodilla ${ladoCorporal}`;
        if (yPct < 91) return esEsp ? `Gemelo / Sóleo ${ladoCorporal}` : `Tibia / Pierna ${ladoCorporal}`;
        return `Tobillo / Pie ${ladoCorporal}`;
    }

    function normalizarHallazgoAtlas(h) {
        return {
            ...h,
            herramienta: h.herramienta || "punto",
            vista: h.vista || h.lado || "frente",
            capa: h.capa || "muscular",
            x1: h.x1 !== undefined ? Number(h.x1) : Number(h.xPct ?? 50),
            y1: h.y1 !== undefined ? Number(h.y1) : Number(h.yPct ?? 50),
            x2: h.x2 !== undefined ? Number(h.x2) : null,
            y2: h.y2 !== undefined ? Number(h.y2) : null,
            radio: h.radio !== undefined ? Number(h.radio) : 6
        };
    }

    function construirOverlaySVGYPines(hallazgosConNum, vista, pend, soloParaPrint = false) {
        const items = hallazgosConNum.filter(h => h.vista === vista);
        const suf = `${vista}_${soloParaPrint ? "p" : "l"}`;
        const defs = `
            <defs>
                <marker id="arr_green_${suf}" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="#10b981"/></marker>
                <marker id="arr_amber_${suf}" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="#f59e0b"/></marker>
                <marker id="arr_red_${suf}" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="#ef4444"/></marker>
                <marker id="arr_blue_${suf}" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="#38bdf8"/></marker>
            </defs>
        `;
        const markerPorEva = (eva) => {
            const v = Number(eva) || 5;
            if (v <= 3) return `url(#arr_green_${suf})`;
            if (v <= 6) return `url(#arr_amber_${suf})`;
            return `url(#arr_red_${suf})`;
        };

        let shapes = "";
        items.forEach(h => {
            const col = colorPorEva(h.intensidad);
            if (h.herramienta === "zona") {
                const r = Math.max(3, Math.min(24, Number(h.radio) || 7));
                shapes += `<circle cx="${h.x1}%" cy="${h.y1}%" r="${r}%" fill="${col}" fill-opacity="0.28" stroke="${col}" stroke-width="2.2" stroke-dasharray="5 3"/>`;
            } else if (h.herramienta === "irradiacion" && h.x2 !== null && h.y2 !== null) {
                shapes += `
                    <line x1="${h.x1}%" y1="${h.y1}%" x2="${h.x2}%" y2="${h.y2}%" stroke="#0f172a" stroke-opacity="0.65" stroke-width="6" stroke-linecap="round"/>
                    <line x1="${h.x1}%" y1="${h.y1}%" x2="${h.x2}%" y2="${h.y2}%" stroke="${col}" stroke-width="3.2" stroke-linecap="round" class="${soloParaPrint ? "" : "atlas-arrow-anim"}" marker-end="${markerPorEva(h.intensidad)}"/>
                `;
            }
        });

        if (!soloParaPrint && pend && pend.vista === vista) {
            if (pend.herramienta === "zona") {
                shapes += `<circle cx="${pend.x1}%" cy="${pend.y1}%" r="${pend.radio || 7}%" fill="#38bdf8" fill-opacity="0.25" stroke="#38bdf8" stroke-width="2.2" stroke-dasharray="4 3"/>`;
            } else if (pend.herramienta === "irradiacion" && pend.x2 !== null && pend.y2 !== null) {
                shapes += `<line x1="${pend.x1}%" y1="${pend.y1}%" x2="${pend.x2}%" y2="${pend.y2}%" stroke="#38bdf8" stroke-width="3.2" stroke-linecap="round" class="atlas-arrow-anim" marker-end="url(#arr_blue_${suf})"/>`;
            }
        }

        const svgHTML = `<svg class="atlas-svg-overlay" id="${soloParaPrint ? "" : `atlasSvg_${vista}`}">${defs}${shapes}<g id="${soloParaPrint ? "" : `atlasLive_${vista}`}"></g></svg>`;
        const pinesHTML = items.map(h => {
            const col = colorPorEva(h.intensidad);
            const esHigh = !soloParaPrint && Number(stClin.highlightId) === Number(h.id);
            const tag = h.herramienta === "irradiacion" ? `➡️${h.num}` : `${h.num}`;
            return `<button type="button" class="atlas-pin ${esHigh ? "highlight" : ""}" style="left:${h.x1}%; top:${h.y1}%; background:${col}; ${soloParaPrint ? "pointer-events:none; width:18px; height:18px; font-size:9px;" : ""}" title="#${h.num} ${escHtml(h.zona)}" ${soloParaPrint ? "" : `onclick="event.stopPropagation(); resaltarHallazgoAtlas(${h.id})"`}>${tag}</button>`;
        }).join("") + (!soloParaPrint && pend && pend.vista === vista ? `<span class="atlas-pin highlight" style="left:${pend.x1}%; top:${pend.y1}%; background:#0284c7;">+</span>` : "");

        return { svgHTML, pinesHTML };
    }

    function renderTabAtlasHD(cont, db, p) {
        const capaInfo = CAPAS_ATLAS[stClin.capaActiva] || CAPAS_ATLAS.muscular;
        const todos = (p.mapaCorporal || []).map((h, i) => ({ ...normalizarHallazgoAtlas(h), num: i + 1 }));
        const visibles = stClin.soloCapaEnMapa ? todos.filter(h => h.capa === stClin.capaActiva) : todos;
        const vistas = stClin.vistaActiva === "ambos" ? ["frente", "espalda"] : [stClin.vistaActiva];
        const esLupa = stClin.herramienta === "lupa";
        const pend = stClin.hallazgoPendiente;

        const ayuda = {
            punto: "👆 Tocá cualquier punto de la foto para marcar un foco de dolor o molestia.",
            irradiacion: "➡️ Arrastrá desde el origen del dolor hasta donde irradia para trazar la flecha dinámica.",
            zona: "⭕ Arrastrá desde el centro hacia afuera para marcar un área de contractura o inflamación.",
            lupa: "🔍 Pasá el cursor o deslizá el dedo sobre el cuerpo para ampliar (podés ver otra capa adentro tipo Rayos-X)."
        }[stClin.herramienta];

        cont.innerHTML = `
            <div class="atlas-toolbar">
                <div class="atlas-btn-group">
                    <button type="button" class="atlas-pill ${stClin.capaActiva === "muscular" ? "active-warn" : ""}" onclick="setAtlasOpt('capaActiva','muscular')">💪 Muscular</button>
                    <button type="button" class="atlas-pill ${stClin.capaActiva === "oseo" ? "active" : ""}" onclick="setAtlasOpt('capaActiva','oseo')">🦴 Óseo</button>
                    <button type="button" class="atlas-pill ${stClin.capaActiva === "nervioso" ? "active-purple" : ""}" onclick="setAtlasOpt('capaActiva','nervioso')">⚡ Nervioso</button>
                </div>
                <div class="atlas-btn-group">
                    <button type="button" class="atlas-pill ${stClin.herramienta === "punto" ? "active" : ""}" onclick="setAtlasOpt('herramienta','punto')">📍 Punto</button>
                    <button type="button" class="atlas-pill ${stClin.herramienta === "irradiacion" ? "active-warn" : ""}" onclick="setAtlasOpt('herramienta','irradiacion')">➡️ Irradiación</button>
                    <button type="button" class="atlas-pill ${stClin.herramienta === "zona" ? "active-purple" : ""}" onclick="setAtlasOpt('herramienta','zona')">⭕ Zona</button>
                    <button type="button" class="atlas-pill ${stClin.herramienta === "lupa" ? "active-teal" : ""}" onclick="setAtlasOpt('herramienta','lupa')">🔍 Lupa ${stClin.zoomLupa}×</button>
                </div>
                <div class="atlas-btn-group">
                    <button type="button" class="atlas-pill ${stClin.vistaActiva === "ambos" ? "active" : ""}" onclick="setAtlasOpt('vistaActiva','ambos')">Ambos</button>
                    <button type="button" class="atlas-pill ${stClin.vistaActiva === "frente" ? "active" : ""}" onclick="setAtlasOpt('vistaActiva','frente')">Frente</button>
                    <button type="button" class="atlas-pill ${stClin.vistaActiva === "espalda" ? "active" : ""}" onclick="setAtlasOpt('vistaActiva','espalda')">Espalda</button>
                </div>
            </div>

            ${esLupa ? `
                <div style="display:flex; align-items:center; justify-content:space-between; gap:0.6rem; flex-wrap:wrap; background:rgba(13,148,136,0.1); border:1px solid rgba(13,148,136,0.35); border-radius:12px; padding:0.5rem 0.8rem; margin-bottom:0.75rem; font-size:0.77rem;">
                    <span><b>🔍 Modo Lupa / Rayos-X:</b> elegí la capa que querés ver ampliada adentro de la lupa:</span>
                    <div style="display:flex; gap:0.35rem; align-items:center;">
                        <select style="width:auto; min-height:30px; font-size:0.75rem; font-weight:700;" onchange="setAtlasOpt('capaLupa', this.value)">
                            <option value="misma" ${stClin.capaLupa === "misma" ? "selected" : ""}>🔍 Misma capa (${capaInfo.nombre})</option>
                            <option value="muscular" ${stClin.capaLupa === "muscular" ? "selected" : ""}>💪 Rayos-X: Muscular</option>
                            <option value="oseo" ${stClin.capaLupa === "oseo" ? "selected" : ""}>🦴 Rayos-X: Óseo</option>
                            <option value="nervioso" ${stClin.capaLupa === "nervioso" ? "selected" : ""}>⚡ Rayos-X: Nervioso</option>
                        </select>
                        <select style="width:auto; min-height:30px; font-size:0.75rem; font-weight:700;" onchange="setAtlasOpt('zoomLupa', parseFloat(this.value))">
                            <option value="2" ${stClin.zoomLupa === 2 ? "selected" : ""}>2×</option>
                            <option value="2.5" ${stClin.zoomLupa === 2.5 ? "selected" : ""}>2.5×</option>
                            <option value="3.5" ${stClin.zoomLupa === 3.5 ? "selected" : ""}>3.5×</option>
                        </select>
                    </div>
                </div>
            ` : `
                <div style="font-size:0.76rem; color:var(--ink-600); margin-bottom:0.65rem; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.4rem;">
                    <span>${ayuda}</span>
                    <label style="display:inline-flex; align-items:center; gap:0.35rem; cursor:pointer; font-weight:700;">
                        <input type="checkbox" ${stClin.soloCapaEnMapa ? "checked" : ""} onchange="setAtlasOpt('soloCapaEnMapa', this.checked)" style="width:15px; height:15px; min-height:auto;">
                        Solo marcas de ${capaInfo.nombre}
                    </label>
                </div>
            `}

            <div class="atlas-main-grid">
                <div class="atlas-stages-grid ${vistas.length === 1 ? "single-view" : ""}">
                    ${vistas.map(vista => {
                        const imgSrc = vista === "frente" ? capaInfo.imgFrente : capaInfo.imgEspalda;
                        const { svgHTML, pinesHTML } = construirOverlaySVGYPines(visibles, vista, pend, false);
                        return `
                            <div class="atlas-stage-card">
                                <div class="atlas-stage-head">
                                    <span>${vista === "frente" ? "FRENTE (ANTERIOR)" : "ESPALDA (POSTERIOR)"}</span>
                                    <span style="color:#38bdf8;">${capaInfo.icono} ${capaInfo.nombre}</span>
                                </div>
                                <div class="atlas-stage-inner ${esLupa ? "mode-loupe" : "mode-draw"}" data-atlas-vista="${vista}">
                                    <img class="atlas-img" src="${imgSrc}" alt="${vista} ${capaInfo.nombre}" draggable="false">
                                    ${svgHTML}
                                    ${pinesHTML}
                                    <div class="atlas-loupe" id="atlasLoupe_${vista}">
                                        <span class="atlas-loupe-tag" id="atlasLoupeTag_${vista}"></span>
                                    </div>
                                </div>
                            </div>
                        `;
                    }).join("")}
                </div>

                <div>
                    ${pend ? `
                        <form class="clin-box" style="border-color:#0284c7;" onsubmit="guardarHallazgoAtlasHD(event)">
                            <strong style="display:block; font-size:0.85rem; margin-bottom:0.5rem; color:#0284c7;">
                                ${pend.herramienta === "irradiacion" ? "➡️ Nueva Flecha de Irradiación" : pend.herramienta === "zona" ? "⭕ Nueva Zona de Dolor" : "📍 Nuevo Punto Clínico"}
                                (${pend.vista.toUpperCase()} • ${CAPAS_ATLAS[pend.capa]?.nombre})
                            </strong>
                            <div class="field" style="margin-bottom:0.48rem;">
                                <label>${pend.herramienta === "irradiacion" ? "Origen ➔ Hacia dónde irradia *" : "Zona Anatómica *"}</label>
                                <input type="text" id="clAtZona" value="${escHtml(pend.herramienta === "irradiacion" && pend.zonaFin ? `${pend.zona} ➔ ${pend.zonaFin}` : pend.zona)}" required>
                            </div>
                            <div class="grid-2" style="margin-bottom:0.48rem;">
                                <div class="field"><label>Tipo de Hallazgo</label>
                                    <select id="clAtTipo">
                                        <option ${pend.herramienta === "irradiacion" ? "selected" : ""}>Irradiación / Ciática</option>
                                        <option ${pend.herramienta === "punto" ? "selected" : ""}>Dolor Agudo / Punzante</option>
                                        <option ${pend.herramienta === "zona" ? "selected" : ""}>Contractura / Sobrecarga</option>
                                        <option>Hormigueo / Parestesia</option>
                                        <option>Inflamación / Edema</option>
                                        <option>Bloqueo / Restricción Articular</option>
                                    </select>
                                </div>
                                <div class="field"><label>Intensidad EVA (1–10)</label><input type="number" id="clAtInt" min="1" max="10" value="7" required></div>
                            </div>
                            <div class="field" style="margin-bottom:0.6rem;"><label>Observación Clínica</label><input type="text" id="clAtNota" placeholder="Ej: Aumenta al flexionar, irradia hasta pantorrilla..."></div>
                            <div style="display:flex; gap:0.4rem;">
                                <button type="submit" class="btn btn-primary btn-sm" style="flex:1;">💾 Guardar en Atlas</button>
                                <button type="button" class="btn btn-ghost btn-sm" onclick="cancelarHallazgoAtlasHD()">Cancelar</button>
                            </div>
                        </form>
                    ` : `
                        <div class="clin-box" style="font-size:0.78rem; color:var(--ink-600); text-align:center;">
                            ${esLupa ? "🔍 Mové el puntero o dedo sobre las láminas para usar la Lupa HD." : "🎯 Usá las láminas para marcar <b>Puntos</b>, arrastrar <b>Flechas de Irradiación</b> o delimitar <b>Zonas</b>."}
                        </div>
                    `}

                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.45rem;">
                        <strong style="font-size:0.84rem;">Hallazgos Registrados (${visibles.length})</strong>
                        ${todos.length ? `<button type="button" class="btn btn-ghost btn-sm" style="font-size:0.71rem;" onclick="limpiarMapaCorporalPro()">Limpiar todo</button>` : ""}
                    </div>
                    <div style="display:flex; flex-direction:column; gap:0.42rem; max-height:360px; overflow-y:auto;">
                        ${visibles.length === 0 ? `<div class="empty-box" style="padding:1rem; font-size:0.78rem;">Sin hallazgos en esta vista.</div>` :
                        visibles.map(h => {
                            const cInfo = CAPAS_ATLAS[h.capa] || CAPAS_ATLAS.muscular;
                            const iconH = h.herramienta === "irradiacion" ? "➡️" : h.herramienta === "zona" ? "⭕" : "📍";
                            return `
                                <div class="clin-pin-item" style="border-left-color:${colorPorEva(h.intensidad)}; cursor:pointer;" onclick="resaltarHallazgoAtlas(${h.id})">
                                    <div style="min-width:0;">
                                        <strong>${iconH} #${h.num} ${escHtml(h.zona)}</strong>
                                        <span class="badge" style="background:${colorPorEva(h.intensidad)}; color:#fff; margin-left:4px; font-size:0.65rem;">${h.intensidad}/10</span>
                                        <small style="display:block; color:var(--ink-500); margin-top:2px;">${cInfo.icono} ${cInfo.nombre} • ${escHtml(h.vista)} • ${escHtml(h.tipo)} • ${escHtml(h.fecha || "")}</small>
                                        ${h.nota ? `<small style="display:block; color:var(--ink-700); margin-top:2px;">${escHtml(h.nota)}</small>` : ""}
                                    </div>
                                    <button type="button" class="btn btn-danger btn-sm" style="min-height:24px; padding:0 7px; flex-shrink:0;" onclick="event.stopPropagation(); eliminarPinMapaCorporal(${h.id})">✕</button>
                                </div>
                            `;
                        }).join("")}
                    </div>
                </div>
            </div>
        `;
        vincularEventosAtlasStages();
    }

    function vincularEventosAtlasStages() {
        document.querySelectorAll(".atlas-stage-inner[data-atlas-vista]").forEach(stage => {
            const vista = stage.dataset.atlasVista;
            const liveG = document.getElementById(`atlasLive_${vista}`);
            const loupe = document.getElementById(`atlasLoupe_${vista}`);
            const loupeTag = document.getElementById(`atlasLoupeTag_${vista}`);

            const getCoords = (ev) => {
                const r = stage.getBoundingClientRect();
                const xPx = Math.max(0, Math.min(r.width, ev.clientX - r.left));
                const yPx = Math.max(0, Math.min(r.height, ev.clientY - r.top));
                return { xPx, yPx, w: r.width, h: r.height, xPct: Math.round((xPx / Math.max(1, r.width)) * 1000) / 10, yPct: Math.round((yPx / Math.max(1, r.height)) * 1000) / 10 };
            };

            const actualizarLupa = (ev) => {
                if (stClin.herramienta !== "lupa" || !loupe) return;
                const c = getCoords(ev);
                const capaKey = stClin.capaLupa === "misma" ? stClin.capaActiva : stClin.capaLupa;
                const cObj = CAPAS_ATLAS[capaKey] || CAPAS_ATLAS.muscular;
                const src = vista === "frente" ? cObj.imgFrente : cObj.imgEspalda;
                const z = stClin.zoomLupa || 2.5;
                const D = loupe.offsetWidth || 158;
                const offsetTouchY = ev.pointerType === "touch" ? -55 : 0;

                loupe.style.left = `${c.xPx}px`;
                loupe.style.top = `${Math.max(D / 2, c.yPx + offsetTouchY)}px`;
                loupe.style.backgroundImage = `url('${src}')`;
                loupe.style.backgroundSize = `${c.w * z}px ${c.h * z}px`;
                loupe.style.backgroundPosition = `${-(c.xPx * z - D / 2)}px ${-(c.yPx * z - D / 2)}px`;
                if (loupeTag) loupeTag.textContent = `${cObj.icono} ${cObj.nombre.toUpperCase()} ${z}×`;
                loupe.classList.add("visible");
            };

            let dragging = false, start = null;
            stage.onpointerenter = (ev) => { if (stClin.herramienta === "lupa") actualizarLupa(ev); };
            stage.onpointerleave = () => { loupe?.classList.remove("visible"); if (dragging && liveG) { dragging = false; liveG.innerHTML = ""; } };

            stage.onpointerdown = (ev) => {
                if (ev.target.closest(".atlas-pin")) return;
                if (stClin.herramienta === "lupa") { stage.setPointerCapture?.(ev.pointerId); actualizarLupa(ev); return; }
                const c = getCoords(ev);
                if (stClin.herramienta === "punto") {
                    stClin.hallazgoPendiente = { herramienta: "punto", vista, capa: stClin.capaActiva, x1: c.xPct, y1: c.yPct, x2: null, y2: null, radio: 0, zona: detectarZonaAnatomica(vista, c.xPct, c.yPct), zonaFin: "" };
                    const { db, p } = obtenerPacienteActivo();
                    if (p) renderSuiteClinicaModal(db, p);
                    return;
                }
                dragging = true; start = c;
                stage.setPointerCapture?.(ev.pointerId);
            };

            stage.onpointermove = (ev) => {
                if (stClin.herramienta === "lupa") { actualizarLupa(ev); return; }
                if (!dragging || !start || !liveG) return;
                const cur = getCoords(ev);
                if (stClin.herramienta === "irradiacion") {
                    liveG.innerHTML = `<circle cx="${start.xPct}%" cy="${start.yPct}%" r="5" fill="#38bdf8" stroke="#fff" stroke-width="2"/><line x1="${start.xPct}%" y1="${start.yPct}%" x2="${cur.xPct}%" y2="${cur.yPct}%" stroke="#38bdf8" stroke-width="3.5" stroke-linecap="round" class="atlas-arrow-anim" marker-end="url(#arr_blue_${vista}_l)"/>`;
                } else if (stClin.herramienta === "zona") {
                    const rad = Math.max(4, Math.min(22, Math.round(Math.hypot(cur.xPct - start.xPct, cur.yPct - start.yPct) * 10) / 10));
                    liveG.innerHTML = `<circle cx="${start.xPct}%" cy="${start.yPct}%" r="${rad}%" fill="#38bdf8" fill-opacity="0.28" stroke="#38bdf8" stroke-width="2.2" stroke-dasharray="4 3"/>`;
                }
            };

            stage.onpointerup = (ev) => {
                if (stClin.herramienta === "lupa") { if (ev.pointerType === "touch") loupe?.classList.remove("visible"); return; }
                if (!dragging || !start) return;
                dragging = false;
                const end = getCoords(ev);
                if (liveG) liveG.innerHTML = "";
                const dist = Math.hypot(end.xPct - start.xPct, end.yPct - start.yPct);

                if (stClin.herramienta === "irradiacion") {
                    if (dist < 3) { if (typeof mostrarToast === "function") mostrarToast("➡️ Arrastrá desde el origen hacia donde irradia el dolor."); return; }
                    stClin.hallazgoPendiente = { herramienta: "irradiacion", vista, capa: stClin.capaActiva, x1: start.xPct, y1: start.yPct, x2: end.xPct, y2: end.yPct, radio: 0, zona: detectarZonaAnatomica(vista, start.xPct, start.yPct), zonaFin: detectarZonaAnatomica(vista, end.xPct, end.yPct) };
                } else if (stClin.herramienta === "zona") {
                    stClin.hallazgoPendiente = { herramienta: "zona", vista, capa: stClin.capaActiva, x1: start.xPct, y1: start.yPct, x2: null, y2: null, radio: Math.max(5, Math.min(22, Math.round(dist * 10) / 10)), zona: detectarZonaAnatomica(vista, start.xPct, start.yPct), zonaFin: "" };
                }
                const { db, p } = obtenerPacienteActivo();
                if (p) renderSuiteClinicaModal(db, p);
            };
        });
    }

    window.setAtlasOpt = function (clave, valor) {
        stClin[clave] = valor;
        if (clave === "herramienta") stClin.hallazgoPendiente = null;
        const { db, p } = obtenerPacienteActivo();
        if (p) renderSuiteClinicaModal(db, p);
    };

    window.resaltarHallazgoAtlas = function (idH) {
        const { db, p } = obtenerPacienteActivo();
        if (!p) return;
        const h = p.mapaCorporal.find(x => Number(x.id) === Number(idH));
        stClin.highlightId = Number(idH);
        if (h) {
            const norm = normalizarHallazgoAtlas(h);
            stClin.capaActiva = norm.capa;
            if (stClin.vistaActiva !== "ambos" && stClin.vistaActiva !== norm.vista) stClin.vistaActiva = norm.vista;
        }
        renderSuiteClinicaModal(db, p);
    };

    window.cancelarHallazgoAtlasHD = function () { stClin.hallazgoPendiente = null; const { db, p } = obtenerPacienteActivo(); if (p) renderSuiteClinicaModal(db, p); };

    window.guardarHallazgoAtlasHD = function (e) {
        e.preventDefault();
        const { db, p } = obtenerPacienteActivo();
        if (!p || !stClin.hallazgoPendiente) return;
        const hp = stClin.hallazgoPendiente;
        p.mapaCorporal.push({
            id: Date.now(), herramienta: hp.herramienta, vista: hp.vista, lado: hp.vista, capa: hp.capa,
            x1: hp.x1, y1: hp.y1, xPct: hp.x1, yPct: hp.y1, x2: hp.x2, y2: hp.y2, radio: hp.radio,
            zona: document.getElementById("clAtZona").value.trim(),
            tipo: document.getElementById("clAtTipo").value,
            intensidad: Number(document.getElementById("clAtInt").value) || 6,
            nota: document.getElementById("clAtNota").value.trim(),
            fecha: hoyISO()
        });
        stClin.hallazgoPendiente = null;
        guardarDatosConsultorioCDM(db);
        if (typeof mostrarToast === "function") mostrarToast("✅ Hallazgo guardado en el Atlas HD.");
        renderSuiteClinicaModal(db, p);
    };

    window.eliminarPinMapaCorporal = function (idPin) {
        const { db, p } = obtenerPacienteActivo();
        if (!p) return;
        p.mapaCorporal = p.mapaCorporal.filter(x => Number(x.id) !== Number(idPin));
        guardarDatosConsultorioCDM(db);
        renderSuiteClinicaModal(db, p);
    };

    window.limpiarMapaCorporalPro = function () {
        if (!confirm("🗑️ ¿Borrar todas las marcas del Atlas Corporal?")) return;
        const { db, p } = obtenerPacienteActivo();
        if (!p) return;
        p.mapaCorporal = [];
        guardarDatosConsultorioCDM(db);
        renderSuiteClinicaModal(db, p);
    };

    // =====================================================================
    // 9. CONSENTIMIENTO INFORMADO ADAPTADO A LA DISCIPLINA + FIRMA TÁCTIL
    // =====================================================================
    function textoConsentimientoBase(p, tipo, perfil) {
        const lic = typeof obtenerLicenciaConfigCDM === "function" ? obtenerLicenciaConfigCDM() : { nombreEntidad: "el Consultorio" };
        const extraSecreto = perfil.tipo === "psicologia"
            ? " Se garantiza estricto secreto profesional conforme al Código de Ética y la Ley Nacional de Salud Mental 26.657, con las únicas excepciones legales por riesgo cierto e inminente."
            : perfil.tipo === "nutricion"
            ? " Declaro haber brindado información veraz sobre antecedentes médicos, alergias e intolerancias alimentarias para la confección del plan nutricional."
            : " Declaro haber informado antecedentes clínicos, cirugías previas o contraindicaciones físicas para la aplicación de maniobras y terapias de rehabilitación.";

        if (tipo === "Menor / Tutor") {
            return `En mi carácter de padre, madre o tutor legal de ${p.nombre} ${p.apellido} (DNI ${p.dni || "________"}), presto mi consentimiento informado (Ley 26.529) para que reciba atención profesional en el área de ${p.especialidad || "Salud"} en ${lic.nombreEntidad}.${extraSecreto}`;
        }
        return `Yo, ${p.nombre} ${p.apellido} (DNI ${p.dni || "________"}), presto mi consentimiento informado (Leyes 26.529 y 25.326) para recibir atención en ${p.especialidad || "Salud"} en ${lic.nombreEntidad}.${extraSecreto}`;
    }

    function renderTabConsentimiento(cont, db, p, perfil) {
        const lista = p.consentimientos || [];
        cont.innerHTML = `
            <form class="clin-box" onsubmit="guardarConsentimientoTactil(event)">
                <div class="grid-3" style="margin-bottom:0.55rem;">
                    <div class="field"><label>Tipo de Consentimiento</label>
                        <select id="clConsTipo" onchange="cambiarPlantillaConsentimiento(this.value)">
                            <option value="Adulto">👤 Paciente Adulto</option>
                            <option value="Menor / Tutor">🧒 Menor (Padre/Madre/Tutor)</option>
                        </select>
                    </div>
                    <div class="field"><label>Nombre quien Firma *</label><input type="text" id="clConsFirm" value="${escHtml(p.nombre + " " + p.apellido)}" required></div>
                    <div class="field"><label>DNI quien Firma *</label><input type="text" id="clConsDni" value="${escHtml(p.dni || "")}" required></div>
                </div>
                <div class="field" style="margin-bottom:0.6rem;">
                    <label>Texto del Consentimiento (editable)</label>
                    <textarea id="clConsTxt" rows="3" required>${escHtml(textoConsentimientoBase(p, "Adulto", perfil))}</textarea>
                </div>
                <label style="font-size:0.75rem; font-weight:800; display:block; margin-bottom:4px;">✍️ Firma Táctil en Pantalla (dedo o mouse):</label>
                <div class="clin-sig-wrap">
                    <canvas id="clinSigCanvas" width="620" height="175"></canvas>
                    <span class="clin-sig-hint">Firme dentro del recuadro</span>
                </div>
                <div style="display:flex; justify-content:space-between; gap:0.5rem; flex-wrap:wrap;">
                    <button type="button" class="btn btn-ghost btn-sm" onclick="limpiarCanvasFirmaClin()">🧹 Borrar Firma</button>
                    <button type="submit" class="btn btn-primary btn-sm">💾 Guardar Consentimiento Firmado</button>
                </div>
            </form>

            <div style="display:flex; flex-direction:column; gap:0.5rem;">
                ${lista.length === 0 ? `<div class="empty-box" style="padding:0.9rem; font-size:0.8rem;">Sin consentimientos firmados todavía.</div>` :
                lista.map(c => `
                    <div style="background:var(--surface-solid); border:1px solid var(--line); border-radius:12px; padding:0.7rem 0.85rem; display:flex; justify-content:space-between; align-items:center; gap:0.65rem; flex-wrap:wrap;">
                        <div>
                            <strong style="font-size:0.84rem;">📄 Consentimiento (${escHtml(c.tipo)}) — ${escHtml(c.fecha)}</strong>
                            <small style="display:block; color:var(--ink-500);">Firmante: ${escHtml(c.firmante)} (DNI ${escHtml(c.dniFirmante)})</small>
                        </div>
                        <div style="display:flex; gap:0.35rem;">
                            <button type="button" class="btn btn-primary btn-sm" onclick="imprimirConsentimientoA4(${c.id})">🖨️ PDF A4</button>
                            <button type="button" class="btn btn-danger btn-sm" onclick="eliminarConsentimientoClin(${c.id})">🗑️</button>
                        </div>
                    </div>
                `).join("")}
            </div>
        `;
        setTimeout(inicializarPadFirmaTactil, 30);
    }

    window.cambiarPlantillaConsentimiento = function (tipo) {
        const { p } = obtenerPacienteActivo();
        const ta = document.getElementById("clConsTxt");
        if (p && ta) ta.value = textoConsentimientoBase(p, tipo, obtenerPerfilDisciplina(p.especialidad));
    };

    function inicializarPadFirmaTactil() {
        const cv = document.getElementById("clinSigCanvas");
        if (!cv) return;
        const ctx = cv.getContext("2d");
        ctx.strokeStyle = "#0f172a"; ctx.lineWidth = 2.6; ctx.lineCap = "round"; ctx.lineJoin = "round";
        stClin.sigDibujo = false;
        let pintando = false;
        const pos = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * (cv.width / r.width), y: (e.clientY - r.top) * (cv.height / r.height) }; };
        cv.onpointerdown = (e) => { pintando = true; stClin.sigDibujo = true; cv.setPointerCapture?.(e.pointerId); const pt = pos(e); ctx.beginPath(); ctx.moveTo(pt.x, pt.y); };
        cv.onpointermove = (e) => { if (!pintando) return; const pt = pos(e); ctx.lineTo(pt.x, pt.y); ctx.stroke(); };
        cv.onpointerup = cv.onpointercancel = () => { pintando = false; };
    }

    window.limpiarCanvasFirmaClin = function () {
        const cv = document.getElementById("clinSigCanvas");
        if (!cv) return;
        cv.getContext("2d").clearRect(0, 0, cv.width, cv.height);
        stClin.sigDibujo = false;
    };

    window.guardarConsentimientoTactil = function (e) {
        e.preventDefault();
        if (!stClin.sigDibujo) return alert("✍️ Realizá la firma dentro del recuadro antes de guardar.");
        const cv = document.getElementById("clinSigCanvas");
        const { db, p } = obtenerPacienteActivo();
        if (!p || !cv) return;
        p.consentimientos.unshift({
            id: Date.now(), fecha: hoyISO(),
            tipo: document.getElementById("clConsTipo").value,
            firmante: document.getElementById("clConsFirm").value.trim(),
            dniFirmante: document.getElementById("clConsDni").value.trim(),
            texto: document.getElementById("clConsTxt").value.trim(),
            firmaDataUrl: cv.toDataURL("image/png")
        });
        guardarDatosConsultorioCDM(db);
        if (typeof mostrarToast === "function") mostrarToast("✍️ Consentimiento firmado y archivado.");
        renderSuiteClinicaModal(db, p);
    };

    window.eliminarConsentimientoClin = function (idC) {
        if (!confirm("🗑️ ¿Eliminar este consentimiento?")) return;
        const { db, p } = obtenerPacienteActivo();
        if (!p) return;
        p.consentimientos = p.consentimientos.filter(x => Number(x.id) !== Number(idC));
        guardarDatosConsultorioCDM(db);
        renderSuiteClinicaModal(db, p);
    };

    window.imprimirConsentimientoA4 = function (idC) {
        const { p } = obtenerPacienteActivo();
        const c = p?.consentimientos.find(x => Number(x.id) === Number(idC));
        if (!p || !c) return;
        const lic = typeof obtenerLicenciaConfigCDM === "function" ? obtenerLicenciaConfigCDM() : { nombreEntidad: "Consultorio" };
        imprimirA4(`
            <div style="border-bottom:2.5px solid #0284c7; padding-bottom:0.75rem; margin-bottom:1.1rem; display:flex; justify-content:space-between;">
                <div>
                    <div style="font-size:0.72rem; font-weight:800; color:#0284c7;">CONSENTIMIENTO INFORMADO</div>
                    <h2 style="margin:3px 0; font-size:1.35rem;">${escHtml(lic.nombreEntidad)}</h2>
                    <small>${escHtml(p.especialidad || "Salud")} • ${escHtml(c.tipo)}</small>
                </div>
                <div style="text-align:right; font-size:0.8rem;"><b>Fecha:</b> ${escHtml(c.fecha)}<br><b>Paciente:</b> ${escHtml(p.apellido)}, ${escHtml(p.nombre)}<br><b>DNI:</b> ${escHtml(p.dni || "-")}</div>
            </div>
            <p style="font-size:0.92rem; line-height:1.7; text-align:justify; margin-bottom:1.8rem;">${escHtml(c.texto)}</p>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:2rem; margin-top:2rem; align-items:end;">
                <div style="text-align:center;">
                    <img src="${c.firmaDataUrl}" style="max-width:240px; max-height:95px; border-bottom:1.5px solid #334155; padding-bottom:4px; display:block; margin:0 auto 6px;">
                    <strong style="font-size:0.82rem;">${escHtml(c.firmante)}</strong><br><small style="color:#475569;">DNI ${escHtml(c.dniFirmante)}</small>
                </div>
                <div style="text-align:center;"><div style="height:95px; border-bottom:1.5px solid #334155; margin-bottom:6px;"></div><strong style="font-size:0.82rem;">Profesional Interviniente</strong><br><small style="color:#475569;">${escHtml(lic.nombreEntidad)}</small></div>
            </div>
        `);
    };

 // =====================================================================
    // 10. DOCUMENTOS (INFORMES / RP/ / LABORATORIOS) + ESTUDIOS SUBIDOS POR PACIENTE
    // =====================================================================
    function renderTabDocumentosYEstudios(cont, db, p, perfil) {
        const lic = typeof obtenerLicenciaConfigCDM === "function" ? obtenerLicenciaConfigCDM() : { nombreEntidad: "Consultorio" };
        const esPsico = perfil.tipo === "psicologia";
        const esNutri = perfil.tipo === "nutricion";

        const titDoc = esPsico ? "📄 Emitir Informe / Certificado / Derivación" : esNutri ? "📄 Emitir Indicaciones / Certificado Nutricional" : "💊 Emitir Receta / Indicaciones (RP/)";
        const lblCuerpo = esPsico ? "Contenido del Informe o Derivación *" : esNutri ? "Indicaciones / Recomendaciones *" : "RP/ Indicaciones, Ejercicios o Derivación *";
        const titEst = esPsico ? "📑 Tests, Informes y Archivos del Paciente" : esNutri ? "🧪 Laboratorios Bioquímicos y Estudios" : "🩻 Estudios por Imágenes (RMN / Rx / Eco)";
        const phEst = esPsico ? "Ej: Informe Psicopedagógico / Test WISC" : esNutri ? "Ej: Laboratorio Completo (Glucemia/Perfil Lipídico)" : "Ej: RMN Columna Lumbar / Rx Rodilla";

        cont.innerHTML = `
            <div class="clin-box" style="display:flex; justify-content:space-between; align-items:center; gap:0.65rem; flex-wrap:wrap; background:var(--cdm-50, #f0f9ff); border-color:#7dd3fc;">
                <div>
                    <strong style="font-size:0.85rem;">🔑 Portal del Paciente — Código: <code>${escHtml(p.codigoAcceso)}</code></strong>
                    <small style="display:block; color:var(--ink-600); font-size:0.74rem;">
                        ${p.puedeSubirEstudios ? "🔓 El paciente tiene habilitado subir estudios y datos desde su portal." : "🔒 Subida del paciente bloqueada (usá el botón de arriba para habilitarla)."}
                    </small>
                </div>
                <div style="display:flex; gap:0.4rem;">
                    <button type="button" class="btn btn-secondary btn-sm" onclick="navigator.clipboard.writeText('${escHtml(p.codigoAcceso)}'); if(typeof mostrarToast==='function') mostrarToast('📋 Código copiado: ${escHtml(p.codigoAcceso)}');">📋 Copiar</button>
                    <button type="button" class="btn btn-whatsapp btn-sm" onclick="enviarCodigoPacienteWA()">📲 Enviar por WA</button>
                </div>
            </div>

            <div class="clin-grid-2">
                <div class="clin-box">
                    <strong style="display:block; font-size:0.9rem; margin-bottom:0.55rem;">${titDoc}</strong>
                    <form onsubmit="guardarRecetaRP(event)" style="margin-bottom:0.8rem;">
                        <div class="grid-2" style="margin-bottom:0.5rem;">
                            <div class="field"><label>Profesional</label><input type="text" id="clRpProf" value="${escHtml(lic.nombreEntidad)}" required></div>
                            <div class="field"><label>Matrícula (MP)</label><input type="text" id="clRpMat" placeholder="Ej: MP 4521"></div>
                        </div>
                        <div class="field" style="margin-bottom:0.5rem;"><label>Asunto / Diagnóstico / Destinatario</label><input type="text" id="clRpDiag" placeholder="${esPsico ? "Ej: Constancia de asistencia / Derivación a Psiquiatría" : "Ej: Diagnóstico o motivo"}"></div>
                        <div class="field" style="margin-bottom:0.6rem;"><label>${lblCuerpo}</label><textarea id="clRpTxt" rows="3" required placeholder="Escribí el texto del documento..."></textarea></div>
                        <button type="submit" class="btn btn-primary btn-sm" style="width:100%;">💾 Guardar Documento</button>
                    </form>
                    <div style="display:flex; flex-direction:column; gap:0.45rem; max-height:200px; overflow-y:auto;">
                        ${p.recetas.length === 0 ? `<small style="color:var(--ink-500);">Sin documentos emitidos.</small>` :
                        p.recetas.map(r => `
                            <div style="background:var(--surface-solid); border:1px solid var(--line); border-radius:10px; padding:0.55rem 0.7rem; font-size:0.78rem;">
                                <div style="display:flex; justify-content:space-between; align-items:center; gap:0.4rem;">
                                    <b>📅 ${escHtml(r.fecha)} — ${escHtml(r.diagnostico || "Documento")}</b>
                                    <div style="display:flex; gap:0.3rem;">
                                        <button type="button" class="btn btn-primary btn-sm" style="min-height:24px; font-size:0.7rem;" onclick="imprimirRecetaRPA4(${r.id})">🖨️ PDF</button>
                                        <button type="button" class="btn btn-whatsapp btn-sm" style="min-height:24px; font-size:0.7rem;" onclick="enviarRecetaRPWA(${r.id})">WA</button>
                                        <button type="button" class="btn btn-danger btn-sm" style="min-height:24px; padding:0 6px; font-size:0.7rem;" onclick="eliminarRecetaRP(${r.id})">✕</button>
                                    </div>
                                </div>
                                <div style="color:var(--ink-600); margin-top:3px; white-space:pre-line;">${escHtml(r.textoRP)}</div>
                            </div>
                        `).join("")}
                    </div>
                </div>

                <div class="clin-box">
                    <strong style="display:block; font-size:0.9rem; margin-bottom:0.55rem;">${titEst}</strong>
                    <form onsubmit="guardarEstudioPaciente(event)" style="margin-bottom:0.8rem;">
                        <div class="grid-2" style="margin-bottom:0.5rem;">
                            <div class="field"><label>Título *</label><input type="text" id="clEstTit" required placeholder="${phEst}"></div>
                            <div class="field"><label>Fecha</label><input type="date" id="clEstFec" value="${hoyISO()}"></div>
                        </div>
                        <div class="field" style="margin-bottom:0.5rem;"><label>Link a PDF / Drive / Imagen (opc.)</label><input type="url" id="clEstUrl" placeholder="https://..."></div>
                        <div class="field" style="margin-bottom:0.6rem;"><label>Valores / Hallazgos Clave</label><input type="text" id="clEstNota" placeholder="${esNutri ? "Ej: Glucemia 92, Vit D 28, Ferritina 45..." : "Resumen de resultados..."}"></div>
                        <button type="submit" class="btn btn-secondary btn-sm" style="width:100%;">+ Archivar Estudio</button>
                    </form>
                    <div style="display:flex; flex-direction:column; gap:0.45rem; max-height:220px; overflow-y:auto;">
                        ${p.estudios.length === 0 ? `<small style="color:var(--ink-500);">Sin estudios archivados.</small>` :
                        p.estudios.map(es => `
                            <div style="background:var(--surface-solid); border:1px solid var(--line); border-left:3.5px solid ${es.subidoPor === "paciente" ? "#10b981" : "#0284c7"}; border-radius:10px; padding:0.55rem 0.7rem; font-size:0.78rem; display:flex; justify-content:space-between; align-items:center; gap:0.4rem;">
                                <div>
                                    <b>📄 ${escHtml(es.titulo)}</b> <small>(${escHtml(es.fecha)})</small>
                                    ${es.subidoPor === "paciente" ? `<span class="badge badge-ok" style="font-size:0.62rem; margin-left:4px;">👤 Subido por Paciente</span>` : ""}
                                    ${es.nota ? `<div style="color:var(--ink-600); font-size:0.74rem;">${escHtml(es.nota)}</div>` : ""}
                                </div>
                                <div style="display:flex; gap:0.3rem; flex-shrink:0;">
                                    ${es.archivoDataUrl ? `<a href="${es.archivoDataUrl}" download="${escHtml(es.archivoNombre || es.titulo)}" class="btn btn-primary btn-sm" style="min-height:24px; font-size:0.7rem;">Ver / Bajar</a>` : ""}
                                    ${es.url ? `<a href="${escHtml(es.url)}" target="_blank" class="btn btn-secondary btn-sm" style="min-height:24px; font-size:0.7rem;">Link ↗</a>` : ""}
                                    <button type="button" class="btn btn-danger btn-sm" style="min-height:24px; padding:0 6px; font-size:0.7rem;" onclick="eliminarEstudioPaciente(${es.id})">✕</button>
                                </div>
                            </div>
                        `).join("")}
                    </div>
                </div>
            </div>
        `;
    }

    window.enviarCodigoPacienteWA = function () {
        const { p } = obtenerPacienteActivo();
        if (!p) return;
        const tel = String(p.whatsapp || "").replace(/\D/g, "");
        const lic = typeof obtenerLicenciaConfigCDM === "function" ? obtenerLicenciaConfigCDM() : { nombreEntidad: "Consultorio" };
        const msg = `🩺 *${lic.nombreEntidad}*\nHola *${p.nombre}*, tu código personal de paciente es: *${p.codigoAcceso}*`;
        window.open(tel ? `https://wa.me/${tel}?text=${encodeURIComponent(msg)}` : `https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank");
    };

    window.guardarRecetaRP = function (e) {
        e.preventDefault();
        const { db, p } = obtenerPacienteActivo();
        if (!p) return;
        p.recetas.unshift({
            id: Date.now(), fecha: hoyISO(),
            profesional: document.getElementById("clRpProf").value.trim(),
            matricula: document.getElementById("clRpMat").value.trim(),
            diagnostico: document.getElementById("clRpDiag").value.trim(),
            textoRP: document.getElementById("clRpTxt").value.trim()
        });
        guardarDatosConsultorioCDM(db);
        if (typeof mostrarToast === "function") mostrarToast("📄 Documento guardado.");
        renderSuiteClinicaModal(db, p);
    };

    window.eliminarRecetaRP = function (idR) {
        const { db, p } = obtenerPacienteActivo();
        if (!p) return;
        p.recetas = p.recetas.filter(x => Number(x.id) !== Number(idR));
        guardarDatosConsultorioCDM(db);
        renderSuiteClinicaModal(db, p);
    };

    window.imprimirRecetaRPA4 = function (idR) {
        const { db, p } = obtenerPacienteActivo();
        const r = p?.recetas.find(x => Number(x.id) === Number(idR));
        if (!p || !r) return;
        const perfil = obtenerPerfilDisciplina(p.especialidad);
        const mut = resolverMutualPaciente(db, p);
        const encabDoc = perfil.tipo === "psicologia" ? "INFORME / CONSTANCIA PROFESIONAL" : perfil.tipo === "nutricion" ? "INDICACIONES NUTRICIONALES" : "RP/";
        imprimirA4(`
            <div style="border:2px solid ${perfil.accent}; border-radius:14px; padding:1.6rem; max-width:680px; margin:0 auto;">
                <div style="display:flex; justify-content:space-between; border-bottom:2px solid ${perfil.accent}; padding-bottom:0.7rem; margin-bottom:1rem;">
                    <div><h2 style="margin:0; font-size:1.3rem;">${escHtml(r.profesional)}</h2><small style="color:${perfil.accent}; font-weight:700;">${escHtml(p.especialidad || "Consultorio")}${r.matricula ? ` • ${escHtml(r.matricula)}` : ""}</small></div>
                    <div style="text-align:right; font-size:0.8rem;"><b>Fecha:</b> ${escHtml(r.fecha)}</div>
                </div>
                <div style="background:#f8fafc; border:1px solid #cbd5e1; border-radius:9px; padding:0.6rem 0.85rem; font-size:0.82rem; margin-bottom:1.2rem;">
                    <b>Paciente:</b> ${escHtml(p.apellido)}, ${escHtml(p.nombre)} • <b>DNI:</b> ${escHtml(p.dni || "-")}<br>
                    <b>Obra Social:</b> ${escHtml(mut ? mut.nombre : "Particular")} ${p.nroAfiliado ? `• <b>Afiliado:</b> ${escHtml(p.nroAfiliado)}` : ""}
                    ${r.diagnostico ? `<br><b>Asunto / Motivo:</b> ${escHtml(r.diagnostico)}` : ""}
                </div>
                <div style="font-size:1.05rem; font-weight:900; color:${perfil.accent}; margin-bottom:0.5rem;">${encabDoc}</div>
                <div style="font-size:0.95rem; line-height:1.7; min-height:180px; white-space:pre-line;">${escHtml(r.textoRP)}</div>
                <div style="margin-top:2.4rem; text-align:right; font-size:0.8rem; color:#475569;">______________________________<br><b>${escHtml(r.profesional)}</b>${r.matricula ? ` (${escHtml(r.matricula)})` : ""}<br>Firma y Matrícula</div>
            </div>
        `);
    };

    window.enviarRecetaRPWA = function (idR) {
        const { p } = obtenerPacienteActivo();
        const r = p?.recetas.find(x => Number(x.id) === Number(idR));
        if (!p || !r) return;
        const tel = String(p.whatsapp || "").replace(/\D/g, "");
        const msg = `📄 *${p.especialidad} — ${r.profesional}*\n👤 Paciente: ${p.nombre} ${p.apellido}\n📅 Fecha: ${r.fecha}${r.diagnostico ? `\n📌 ${r.diagnostico}` : ""}\n\n${r.textoRP}`;
        window.open(tel ? `https://wa.me/${tel}?text=${encodeURIComponent(msg)}` : `https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank");
    };

    window.guardarEstudioPaciente = function (e) {
        e.preventDefault();
        const { db, p } = obtenerPacienteActivo();
        if (!p) return;
        p.estudios.unshift({
            id: Date.now(), titulo: document.getElementById("clEstTit").value.trim(),
            fecha: document.getElementById("clEstFec").value || hoyISO(),
            url: document.getElementById("clEstUrl").value.trim(),
            nota: document.getElementById("clEstNota").value.trim(),
            subidoPor: "profesional"
        });
        guardarDatosConsultorioCDM(db);
        if (typeof mostrarToast === "function") mostrarToast("📄 Estudio archivado.");
        renderSuiteClinicaModal(db, p);
    };

    window.eliminarEstudioPaciente = function (idE) {
        const { db, p } = obtenerPacienteActivo();
        if (!p) return;
        p.estudios = p.estudios.filter(x => Number(x.id) !== Number(idE));
        guardarDatosConsultorioCDM(db);
        renderSuiteClinicaModal(db, p);
    };

    // =====================================================================
    // 11. HISTORIA CLÍNICA PDF A4 — ADAPTADA 100% A CADA DISCIPLINA
    // =====================================================================
    window.imprimirResumenClinicoPacientePDF = function () {
        const { db, p } = obtenerPacienteActivo();
        if (!p) return;
        const perfil = obtenerPerfilDisciplina(p.especialidad);
        const lic = typeof obtenerLicenciaConfigCDM === "function" ? obtenerLicenciaConfigCDM() : { nombreEntidad: "Consultorio" };
        const mut = resolverMutualPaciente(db, p);
        const sesiones = (db.sesiones || []).filter(s => Number(s.pacienteId) === Number(p.id)).sort((a, b) => String(b.fecha || "").localeCompare(String(a.fecha || "")));

        let cuerpoEspecifico = "";

        if (perfil.tipo === "psicologia") {
            const a = p.anamnesisPsico;
            cuerpoEspecifico = `
                <h4 style="margin:0 0 6px;">1. Anamnesis y Admisión Psicológica</h4>
                <table style="margin-bottom:0.9rem;">
                    <tbody>
                        <tr><td style="width:28%; font-weight:700;">Motivo de Consulta</td><td>${escHtml(a.motivoManifiesto || "-")}</td></tr>
                        <tr><td style="font-weight:700;">Antecedentes / Medicación</td><td>${escHtml(a.antecedentes || "-")} ${a.medicacion ? `| Med.: ${escHtml(a.medicacion)}` : ""}</td></tr>
                        <tr><td style="font-weight:700;">Objetivos y Escalas</td><td>${escHtml(a.objetivos || "-")} ${a.escalas ? `| Tests: ${escHtml(a.escalas)}` : ""}</td></tr>
                    </tbody>
                </table>
                ${p.genograma.length ? `
                    <h4 style="margin:0 0 6px;">2. Genograma y Red de Vínculos (${p.genograma.length})</h4>
                    <table style="margin-bottom:0.9rem;"><thead><tr><th>Nombre</th><th>Rol</th><th>Edad</th><th>Vínculo</th><th>Observación</th></tr></thead>
                    <tbody>${p.genograma.map(g => `<tr><td><b>${escHtml(g.nombre)}</b></td><td>${escHtml(g.rol)}</td><td>${escHtml(g.edad || "-")}</td><td>${escHtml(g.vinculo)}${g.viveCon ? " (Convive)" : ""}</td><td>${escHtml(g.nota || "-")}</td></tr>`).join("")}</tbody></table>
                ` : ""}
                <h4 style="margin:0 0 6px;">3. Evolución de Sesiones (${sesiones.length})</h4>
                <table><thead><tr><th>Fecha</th><th>Ánimo / Ans. / Sueño</th><th>Evolución y Acuerdos</th></tr></thead>
                <tbody>${sesiones.length === 0 ? `<tr><td colspan="3">Sin sesiones registradas.</td></tr>` :
                    sesiones.map(s => `<tr><td><b>${escHtml(s.fecha)}</b><br><small>${escHtml(s.modalidad || "")}</small></td><td>Á:${s.animo ?? "-"} | An:${s.ansiedad ?? "-"} | S:${s.sueno ?? "-"}</td><td>${escHtml(s.evolucion)}${s.indicaciones ? `<br><i>Tareas: ${escHtml(s.indicaciones)}</i>` : ""}</td></tr>`).join("")}
                </tbody></table>
            `;
        } else if (perfil.tipo === "nutricion") {
            const h = p.habitosNutri, pl = p.planNutri, calc = p.calculoNutri || {};
            const antroDesc = [...p.antropometria].sort((a, b) => String(b.fecha || "").localeCompare(String(a.fecha || "")));
            const isakDesc = [...(p.isak || [])].sort((a, b) => String(b.fecha || "").localeCompare(String(a.fecha || "")));

            cuerpoEspecifico = `
                <h4 style="margin:0 0 6px;">1. Antecedentes y Hábitos Alimentarios</h4>
                <table style="margin-bottom:0.9rem;"><tbody>
                    <tr><td style="width:28%; font-weight:700;">Patologías / Alergias</td><td>${escHtml(h.patologias || "-")} | Alergias: ${escHtml(h.alergias || "-")}</td></tr>
                    <tr><td style="font-weight:700;">Actividad Física / Hidratación</td><td>${escHtml(h.actividadFisica || "-")} | Agua: ${escHtml(h.hidratacion || "-")}</td></tr>
                </tbody></table>

                <h4 style="margin:0 0 6px;">2. Controles Antropométricos (${antroDesc.length})</h4>
                <table style="margin-bottom:0.9rem;"><thead><tr><th>Fecha</th><th>Peso / Talla</th><th>IMC</th><th>Grasa / Visc.</th><th>Músculo</th><th>Cintura / Cadera</th><th>Nota</th></tr></thead>
                <tbody>${antroDesc.length === 0 ? `<tr><td colspan="7">Sin controles registrados.</td></tr>` :
                    antroDesc.map(a => `<tr><td><b>${escHtml(a.fecha)}</b></td><td>${fmtDecAR(a.peso)} kg / ${a.talla} cm</td><td><b>${fmtDecAR(a.imc)}</b></td><td>${numNutri(a.grasa) !== null ? `${fmtDecAR(a.grasa)}%` : "-"} / ${numNutri(a.grasaVisc) !== null ? fmtDecAR(a.grasaVisc) : "-"}</td><td>${numNutri(a.musculo) !== null ? `${fmtDecAR(a.musculo)}%` : "-"}</td><td>${a.cintura || "-"} / ${a.cadera || "-"} cm</td><td>${escHtml(a.nota || "-")}</td></tr>`).join("")}
                </tbody></table>

                ${calc.ultimoResumen ? `
                    <div style="background:#f0fdf4; border:1px solid #86efac; border-radius:8px; padding:0.55rem 0.75rem; font-size:0.8rem; margin-bottom:0.9rem;">
                        <b>🧮 Cálculo Metabólico (TMB / GET / Macros):</b> ${escHtml(calc.ultimoResumen)}
                    </div>
                ` : ""}

                ${isakDesc.length ? `
                    <h4 style="margin:0 0 6px;">3. Evaluaciones ISAK y Somatotipo (${isakDesc.length})</h4>
                    <table style="margin-bottom:0.9rem;"><thead><tr><th>Fecha</th><th>Σ 6 Pliegues</th><th>% Grasa (Yuhasz / Faulk.)</th><th>Somatotipo (En-Me-Ec)</th><th>Clasificación</th></tr></thead>
                    <tbody>${isakDesc.map(it => `<tr><td><b>${escHtml(it.fecha)}</b></td><td>${it.sum6 ? `${fmtDecAR(it.sum6)} mm` : "-"}</td><td>${it.yuhasz ? `${fmtDecAR(it.yuhasz)}%` : "-"} / ${it.faulkner ? `${fmtDecAR(it.faulkner)}%` : "-"}</td><td><b>${it.endo !== null ? `${fmtDecAR(it.endo)} - ${fmtDecAR(it.meso)} - ${fmtDecAR(it.ecto)}` : "-"}</b></td><td>${escHtml(it.categoria || "-")}</td></tr>`).join("")}</tbody></table>
                ` : ""}

                <h4 style="margin:0 0 6px;">${isakDesc.length ? "4." : "3."} Plan Alimentario Vigente (${escHtml(pl.objetivo)})</h4>
                <table><tbody>
                    <tr><td style="width:24%; font-weight:700;">Metas</td><td>Kcal: ${escHtml(pl.kcal || "-")} • P: ${escHtml(pl.prot || "-")} • C: ${escHtml(pl.carb || "-")} • G: ${escHtml(pl.grasas || "-")} • Agua: ${escHtml(pl.agua || "-")}</td></tr>
                    ${pl.desayuno ? `<tr><td style="font-weight:700;">Desayuno</td><td>${escHtml(pl.desayuno)}</td></tr>` : ""}
                    ${pl.colacionAM ? `<tr><td style="font-weight:700;">Colación AM</td><td>${escHtml(pl.colacionAM)}</td></tr>` : ""}
                    ${pl.almuerzo ? `<tr><td style="font-weight:700;">Almuerzo</td><td>${escHtml(pl.almuerzo)}</td></tr>` : ""}
                    ${pl.merienda ? `<tr><td style="font-weight:700;">Merienda</td><td>${escHtml(pl.merienda)}</td></tr>` : ""}
                    ${pl.cena ? `<tr><td style="font-weight:700;">Cena</td><td>${escHtml(pl.cena)}</td></tr>` : ""}
                    ${pl.suplementacion ? `<tr><td style="font-weight:700;">Suplementación</td><td>${escHtml(pl.suplementacion)}</td></tr>` : ""}
                </tbody></table>
            `;
        } else {
            const hallazgos = (p.mapaCorporal || []).map((h, i) => ({ ...normalizarHallazgoAtlas(h), num: i + 1 }));
            const capaPrint = CAPAS_ATLAS[stClin.capaActiva] || CAPAS_ATLAS.muscular;
            let atlasVisual = "";
            if (perfil.tipo === "fisico" && hallazgos.length > 0) {
                const ovF = construirOverlaySVGYPines(hallazgos, "frente", null, true);
                const ovE = construirOverlaySVGYPines(hallazgos, "espalda", null, true);
                atlasVisual = `
                    <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; max-width:440px; margin:0 auto 10px;">
                        <div style="position:relative; border:1px solid #cbd5e1; border-radius:10px; overflow:hidden; line-height:0;"><img src="${capaPrint.imgFrente}" style="width:100%; display:block;">${ovF.svgHTML}${ovF.pinesHTML}</div>
                        <div style="position:relative; border:1px solid #cbd5e1; border-radius:10px; overflow:hidden; line-height:0;"><img src="${capaPrint.imgEspalda}" style="width:100%; display:block;">${ovE.svgHTML}${ovE.pinesHTML}</div>
                    </div>
                `;
            }
            const ef = p.evalFisica;
            cuerpoEspecifico = `
                ${(ef.diagnostico || ef.rom || ef.pruebas) ? `
                    <h4 style="margin:0 0 6px;">1. Evaluación Física</h4>
                    <table style="margin-bottom:0.9rem;"><tbody>
                        <tr><td style="width:26%; font-weight:700;">Diagnóstico / Mecanismo</td><td>${escHtml(ef.diagnostico || "-")} ${ef.mecanismo ? `(${escHtml(ef.mecanismo)})` : ""}</td></tr>
                        <tr><td style="font-weight:700;">ROM y Pruebas</td><td>${escHtml(ef.rom || "-")} | ${escHtml(ef.pruebas || "-")}</td></tr>
                    </tbody></table>
                ` : ""}
                ${hallazgos.length ? `
                    <h4 style="margin:0 0 8px;">2. Atlas Corporal — Hallazgos e Irradiaciones (${hallazgos.length})</h4>
                    ${atlasVisual}
                    <table style="margin-bottom:0.9rem;"><thead><tr><th>#</th><th>Tipo</th><th>Capa / Vista</th><th>Zona / Recorrido</th><th>EVA</th><th>Nota</th></tr></thead>
                    <tbody>${hallazgos.map(h => `<tr><td>${h.num}</td><td>${escHtml(h.tipo)}</td><td>${escHtml(CAPAS_ATLAS[h.capa]?.nombre || h.capa)} (${escHtml(h.vista)})</td><td><b>${escHtml(h.zona)}</b></td><td><b>${h.intensidad}/10</b></td><td>${escHtml(h.nota || "-")}</td></tr>`).join("")}</tbody></table>
                ` : ""}
                <h4 style="margin:0 0 6px;">3. Evolución de Sesiones (${sesiones.length})</h4>
                <table><thead><tr><th>Fecha</th><th>EVA</th><th>Token</th><th>Evolución e Indicaciones</th></tr></thead>
                <tbody>${sesiones.length === 0 ? `<tr><td colspan="4">Sin sesiones registradas.</td></tr>` :
                    sesiones.map(s => `<tr><td><b>${escHtml(s.fecha)}</b></td><td>${s.eva != null ? `${s.eva}/10` : "-"}</td><td>${escHtml(s.token || "-")}</td><td>${escHtml(s.evolucion)}${s.indicaciones ? `<br><i>Indic.: ${escHtml(s.indicaciones)}</i>` : ""}</td></tr>`).join("")}
                </tbody></table>
            `;
        }

        imprimirA4(`
            <div style="display:flex; justify-content:space-between; border-bottom:2.5px solid ${perfil.accent}; padding-bottom:0.75rem; margin-bottom:1rem;">
                <div>
                    <div style="font-size:0.7rem; font-weight:800; color:${perfil.accent};">${perfil.tituloBadge}</div>
                    <h2 style="margin:2px 0; font-size:1.35rem;">${escHtml(p.apellido)}, ${escHtml(p.nombre)}</h2>
                    <small>${escHtml(lic.nombreEntidad)} • ${escHtml(p.especialidad || "Consultorio")}</small>
                </div>
                <div style="text-align:right; font-size:0.78rem;">
                    <b>DNI:</b> ${escHtml(p.dni || "-")} • <b>Edad:</b> ${calcularEdad(p.fechaNacimiento)} años<br>
                    <b>Obra Social:</b> ${escHtml(mut ? mut.nombre : "Particular")} (${escHtml(p.nroAfiliado || "-")})<br>
                    <b>Emisión:</b> ${new Date().toLocaleDateString("es-AR")}
                </div>
            </div>
            ${cuerpoEspecifico}
            <div style="margin-top:2rem; display:flex; justify-content:space-between; font-size:0.76rem; color:#475569;">
                <span>Consentimientos firmados: <b>${p.consentimientos.length}</b> • Documentos: <b>${p.recetas.length}</b></span>
                <span style="text-align:right;">______________________________<br>Firma y Matrícula Profesional</span>
            </div>
        `);
    };
    // =========================================================================
// 12. SUITE NUTRICIÓN PLUS + ADJUNTOS DIRECTOS EN ESTUDIOS
//     - Subida directa de PDF / Fotos en Estudios y Laboratorios (todas las áreas)
//     - Personalización de campos visibles en Antropometría (⚙️ Campos)
//     - Cuestionarios Personalizados + Recordatorio 24 hs + Constructor propio + PDF A4
//     - Modo Pediátrico (Percentiles OMS 2–19 años + Curva SVG) y Embarazo (Curva IOM)
// =========================================================================
(function () {
    if (window.__cdmClinicaNutriPlus12) return;
    window.__cdmClinicaNutriPlus12 = true;

    const extState = {
        pacId: null,
        tabCustom: null, // "cuest_nutri" | "ninos_emb_nutri" | null
        subModoNE: "auto", // "auto" | "ninos" | "embarazo"
        panelCamposAbierto: false,
        verCreadorCuest: false,
        cuestSelId: "base_r24"
    };

    const CAMPOS_ANTRO_OPCIONALES = [
        { key: "grasa", inputId: "nuGrasa", label: "Grasa (%)" },
        { key: "visc", inputId: "nuVisc", label: "Grasa Visceral" },
        { key: "musc", inputId: "nuMusc", label: "Músculo (%)" },
        { key: "cint", inputId: "nuCint", label: "Cintura (cm)" },
        { key: "cad", inputId: "nuCad", label: "Cadera (cm)" }
    ];

    const CUESTIONARIOS_BASE = [
        {
            id: "base_r24",
            nombre: "🍽️ Recordatorio de 24 Horas",
            preguntas: [
                "☕ Desayuno (hora, alimentos y cantidades aproximadas)",
                "🍎 Media mañana / Colación AM",
                "🍽️ Almuerzo (plato principal, guarnición, aceite/aderezos, bebida)",
                "🍵 Merienda",
                "🌙 Cena",
                "🍪 Picoteos, dulces, alcohol o bebidas azucaradas del día",
                "💧 Agua total consumida y nivel de hambre/saciedad general"
            ]
        },
        {
            id: "base_dep",
            nombre: "🏃 Anamnesis Nutrición Deportiva",
            preguntas: [
                "Deporte, puesto/disciplina y objetivo competitivo de la temporada",
                "Días, horarios y duración real de entrenamientos semanales",
                "¿Qué come y bebe antes, durante y después de entrenar?",
                "Suplementación actual (creatina, proteína, cafeína, geles, sales)",
                "Antecedentes de fatiga, calambres, lesiones o malestar GI en competencia",
                "Horas y calidad de sueño promedio"
            ]
        },
        {
            id: "base_dig",
            nombre: "🌿 Síntomas Digestivos y Clínicos",
            preguntas: [
                "Distensión abdominal, gases o pesadez (frecuencia y momento del día)",
                "Tránsito intestinal (frecuencia semanal / consistencia)",
                "Acidez, reflujo o malestar post-comidas",
                "Alimentos que identifica que le caen mal (lácteos, harinas, legumbres, etc.)",
                "Nivel de estrés diario y relación emocional con la comida",
                "Medicación, anticonceptivos o suplementos actuales"
            ]
        }
    ];

    // Tablas resumidas OMS (2 a 19 años) para IMC/Edad [L, M, S] y Talla/Edad [M_cm, SD_cm]
    const OMS_IMC_M = {
        2: [-0.35, 15.7, 0.081], 3: [-0.35, 15.6, 0.082], 4: [-0.35, 15.3, 0.084],
        5: [-0.74, 15.3, 0.084], 6: [-0.95, 15.3, 0.087], 7: [-1.15, 15.5, 0.091],
        8: [-1.30, 15.7, 0.096], 9: [-1.40, 16.0, 0.102], 10: [-1.45, 16.4, 0.107],
        11: [-1.45, 16.9, 0.112], 12: [-1.40, 17.5, 0.116], 13: [-1.30, 18.2, 0.119],
        14: [-1.20, 19.0, 0.120], 15: [-1.10, 19.8, 0.121], 16: [-1.00, 20.5, 0.122],
        17: [-0.95, 21.1, 0.122], 18: [-0.90, 21.7, 0.123], 19: [-0.85, 22.2, 0.124]
    };
    const OMS_IMC_F = {
        2: [-0.38, 15.4, 0.084], 3: [-0.38, 15.4, 0.086], 4: [-0.38, 15.3, 0.089],
        5: [-0.89, 15.2, 0.093], 6: [-1.05, 15.3, 0.098], 7: [-1.15, 15.4, 0.103],
        8: [-1.20, 15.7, 0.109], 9: [-1.20, 16.1, 0.114], 10: [-1.15, 16.6, 0.119],
        11: [-1.10, 17.2, 0.123], 12: [-1.05, 18.0, 0.126], 13: [-1.00, 18.8, 0.127],
        14: [-0.95, 19.6, 0.127], 15: [-0.90, 20.2, 0.126], 16: [-0.85, 20.7, 0.125],
        17: [-0.85, 21.0, 0.124], 18: [-0.85, 21.3, 0.124], 19: [-0.85, 21.4, 0.124]
    };
    const OMS_TALLA_M = {
        2: [87.8, 3.3], 3: [96.1, 3.7], 4: [103.3, 4.1], 5: [110.0, 4.5], 6: [116.0, 4.8],
        7: [121.7, 5.2], 8: [127.3, 5.6], 9: [132.6, 6.0], 10: [137.8, 6.3], 11: [143.1, 6.7],
        12: [149.1, 7.2], 13: [156.0, 7.6], 14: [163.2, 7.7], 15: [169.0, 7.6], 16: [172.9, 7.4],
        17: [175.2, 7.3], 18: [176.1, 7.2], 19: [176.5, 7.2]
    };
    const OMS_TALLA_F = {
        2: [86.4, 3.3], 3: [95.1, 3.7], 4: [102.7, 4.2], 5: [109.4, 4.6], 6: [115.1, 4.9],
        7: [120.8, 5.3], 8: [126.6, 5.7], 9: [132.5, 6.1], 10: [138.6, 6.4], 11: [145.0, 6.7],
        12: [151.2, 6.8], 13: [156.4, 6.7], 14: [159.8, 6.5], 15: [161.7, 6.4], 16: [162.5, 6.4],
        17: [162.9, 6.4], 18: [163.1, 6.4], 19: [163.2, 6.4]
    };

    // --- HELPERS INTERNOS ---
    function esc12(s) {
        return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    }
    function num12(v) {
        if (v === null || v === undefined || v === "") return null;
        const n = parseFloat(String(v).replace(",", "."));
        return isNaN(n) ? null : n;
    }
    function fmt12(n, dec = 1) {
        if (n === null || n === undefined || isNaN(n)) return "-";
        return Number(n).toFixed(dec).replace(".", ",");
    }
    function hoy12() {
        return typeof obtenerHoyISO === "function" ? obtenerHoyISO() : new Date().toISOString().split("T")[0];
    }
    function toast12(msg) {
        if (typeof mostrarToast === "function") mostrarToast(msg);
    }
    function norm12(s) {
        return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
    }
    function esNutricionPac12(p) {
        return Boolean(p && norm12(p.especialidad).includes("nutri"));
    }

    function obtenerDBYPac12() {
        if (typeof obtenerDatosConsultorioCDM !== "function" || !extState.pacId) return { db: null, p: null };
        const db = obtenerDatosConsultorioCDM();
        const p = (db.pacientes || []).find(x => Number(x.id) === Number(extState.pacId)) || null;
        if (db && (!db.configNutricion || typeof db.configNutricion !== "object")) {
            db.configNutricion = { camposOcultos: {}, cuestionariosCustom: [] };
        }
        if (p) {
            if (!Array.isArray(p.cuestionariosNutri)) p.cuestionariosNutri = [];
            if (!Array.isArray(p.pediatriaNutri)) p.pediatriaNutri = [];
            if (!p.embarazoNutri || typeof p.embarazoNutri !== "object") {
                p.embarazoNutri = { pesoPre: "", talla: "", tipo: "unico", controles: [] };
            }
            if (!Array.isArray(p.embarazoNutri.controles)) p.embarazoNutri.controles = [];
        }
        return { db, p };
    }

    function imprimirA4Ext12(html) {
        if (typeof window.imprimirHojaA4Consultorio === "function") {
            window.imprimirHojaA4Consultorio(html);
        } else {
            const w = window.open("", "_blank");
            if (w) {
                w.document.write(`<html><head><title>Informe A4</title><style>body{font-family:Arial,sans-serif;padding:24px;color:#0f172a;}table{width:100%;border-collapse:collapse;}th,td{border:1px solid #cbd5e1;padding:6px;text-align:left;}</style></head><body>${html}</body></html>`);
                w.document.close();
                w.print();
            }
        }
    }

    function calcularEdadAniosExactos12(fn) {
        if (!fn || !/^\d{4}-\d{2}-\d{2}$/.test(fn)) return null;
        const [y, m, d] = fn.split("-").map(Number);
        const nac = new Date(y, m - 1, d);
        const diffDias = (Date.now() - nac.getTime()) / 86400000;
        if (isNaN(diffDias) || diffDias < 0) return null;
        return Math.round((diffDias / 365.25) * 100) / 100;
    }

    function inyectarCSSNutriPlus12() {
        if (document.getElementById("cdmCssNutriPlus12")) return;
        const st = document.createElement("style");
        st.id = "cdmCssNutriPlus12";
        st.textContent = `
            .np12-campos-bar {
                display: flex; flex-wrap: wrap; gap: 0.45rem; align-items: center;
                background: var(--surface-solid, #ffffff);
                border: 1.5px solid var(--line-strong, #cbd5e1);
                border-radius: 12px; padding: 0.55rem 0.75rem; margin-bottom: 0.65rem;
                font-size: 0.76rem;
            }
            .np12-campos-chk {
                display: inline-flex; align-items: center; gap: 0.3rem;
                background: var(--surface-subtle, #f8fafc); border: 1px solid var(--line, #e2e8f0);
                padding: 0.25rem 0.6rem; border-radius: 999px; cursor: pointer; font-weight: 700;
            }
            .np12-campos-chk input { width: 14px; height: 14px; min-height: auto !important; accent-color: #16a34a; }
            .np12-file-drop {
                display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; flex-wrap: wrap;
                background: rgba(2, 132, 199, 0.06); border: 1.5px dashed rgba(2, 132, 199, 0.42);
                border-radius: 11px; padding: 0.48rem 0.65rem; margin-bottom: 0.5rem; font-size: 0.75rem;
            }
            .np12-mode-switch {
                display: grid; grid-template-columns: 1fr 1fr; gap: 0.45rem; margin-bottom: 0.8rem;
            }
            .np12-mode-btn {
                border: 1.5px solid var(--line-strong, #cbd5e1);
                background: var(--surface-solid, #ffffff);
                color: var(--ink-700, #334155);
                border-radius: 13px; padding: 0.6rem 0.75rem;
                font-size: 0.82rem; font-weight: 800; cursor: pointer;
                transition: all 0.14s ease;
            }
            .np12-mode-btn.active { background: #16a34a; border-color: #16a34a; color: #ffffff; box-shadow: 0 4px 12px rgba(22, 163, 74, 0.28); }
            .np12-mode-btn.active-emb { background: #db2777; border-color: #db2777; color: #ffffff; box-shadow: 0 4px 12px rgba(219, 39, 119, 0.28); }
            .np12-q-item {
                background: var(--surface-solid, #ffffff); border: 1px solid var(--line, #e2e8f0);
                border-radius: 11px; padding: 0.55rem 0.7rem; margin-bottom: 0.5rem;
            }
            .np12-q-item label { display: block; font-size: 0.76rem; font-weight: 700; color: var(--ink-800, #1e293b); margin-bottom: 4px; text-transform: none; letter-spacing: 0; }
            .np12-chart-card {
                background: var(--surface-solid, #ffffff); border: 1.5px solid var(--line, #e2e8f0);
                border-radius: 14px; padding: 0.7rem; margin-bottom: 0.8rem;
            }
        `;
        document.head.appendChild(st);
    }

    // =====================================================================
    // A. SUBIDA DIRECTA DE ARCHIVOS (PDF / FOTOS) EN ESTUDIOS Y LABORATORIOS
    // =====================================================================
    function comprimirImagenDataUrl12(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onerror = () => reject(new Error("No se pudo leer la imagen."));
            reader.onload = (ev) => {
                const img = new Image();
                img.onerror = () => reject(new Error("Imagen inválida."));
                img.onload = () => {
                    const maxSide = 1280;
                    let w = img.width, h = img.height;
                    if (w > maxSide || h > maxSide) {
                        if (w >= h) { h = Math.round((h * maxSide) / w); w = maxSide; }
                        else { w = Math.round((w * maxSide) / h); h = maxSide; }
                    }
                    const cv = document.createElement("canvas");
                    cv.width = w; cv.height = h;
                    const ctx = cv.getContext("2d");
                    ctx.fillStyle = "#ffffff";
                    ctx.fillRect(0, 0, w, h);
                    ctx.drawImage(img, 0, 0, w, h);
                    resolve(cv.toDataURL("image/jpeg", 0.82));
                };
                img.src = ev.target.result;
            };
            reader.readAsDataURL(file);
        });
    }

    function leerPdfDataUrl12(file) {
        return new Promise((resolve, reject) => {
            const limiteMB = window.location.protocol === "file:" ? 1.5 : 5;
            if (file.size > (limiteMB + 0.2) * 1024 * 1024) {
                reject(new Error(`El archivo supera los ${limiteMB} MB. Comprimilo o pegá un link de Drive.`));
                return;
            }
            const reader = new FileReader();
            reader.onerror = () => reject(new Error("No se pudo leer el archivo."));
            reader.onload = (ev) => resolve(ev.target.result);
            reader.readAsDataURL(file);
        });
    }

    async function subirArchivoAlServidor12({ pacienteId, nombre, dataUrl }) {
        if (window.location.protocol === "file:") return null;
        const claveClub = typeof obtenerClaveClubActivoCDM === "function"
            ? obtenerClaveClubActivoCDM()
            : (sessionStorage.getItem("cdm_club_activo_id_v1") || "cdm_adelia_maria_principal");
        const resp = await fetch("/api/cdm/archivos", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ claveClub, pacienteId, nombre, dataUrl })
        });
        const data = await resp.json().catch(() => ({}));
        if (!resp.ok || !data.ok) {
            throw new Error(data.error || "No se pudo subir el archivo al servidor.");
        }
        return data; // { archivoId, url, nombre }
    }

    window.verArchivoEstudioNuevaPestana12 = function (idEst) {
        const { p } = obtenerDBYPac12();
        const es = (p?.estudios || []).find(x => Number(x.id) === Number(idEst));
        if (!es) return;
        if (es.archivoUrl) {
            window.open(es.archivoUrl, "_blank");
            return;
        }
        if (!es.archivoDataUrl) return;
        try {
            const [meta, b64] = es.archivoDataUrl.split(",");
            const mime = (meta.match(/data:([^;]+);/) || [])[1] || "application/octet-stream";
            const bin = atob(b64);
            const arr = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
            const blobUrl = URL.createObjectURL(new Blob([arr], { type: mime }));
            window.open(blobUrl, "_blank");
        } catch {
            window.open(es.archivoDataUrl, "_blank");
        }
    };

    window.guardarEstudioPaciente = async function (e) {
        e.preventDefault();
        const { db, p } = obtenerDBYPac12();
        if (!p) return;

        const titulo = (document.getElementById("clEstTit")?.value || "").trim();
        if (!titulo) return;
        const fecha = document.getElementById("clEstFec")?.value || hoy12();
        const url = (document.getElementById("clEstUrl")?.value || "").trim();
        const nota = (document.getElementById("clEstNota")?.value || "").trim();
        const file = document.getElementById("clEstArchivo12")?.files?.[0] || null;

        let archivoId = "";
        let archivoUrl = "";
        let archivoDataUrl = "";
        let archivoNombre = "";

        if (file) {
            try {
                toast12("⏳ Subiendo archivo a la nube...");
                const dataUrlTemp = file.type.startsWith("image/")
                    ? await comprimirImagenDataUrl12(file)
                    : await leerPdfDataUrl12(file);
                archivoNombre = file.name;

                if (window.location.protocol !== "file:") {
                    const subido = await subirArchivoAlServidor12({
                        pacienteId: p.id,
                        nombre: file.name,
                        dataUrl: dataUrlTemp
                    });
                    archivoId = subido.archivoId;
                    archivoUrl = subido.url;
                } else {
                    archivoDataUrl = dataUrlTemp;
                }
            } catch (err) {
                alert("⚠️ " + err.message);
                return;
            }
        }

        if (!Array.isArray(p.estudios)) p.estudios = [];
        p.estudios.unshift({
            id: Date.now(),
            titulo, fecha, url, nota,
            archivoId, archivoUrl, archivoDataUrl, archivoNombre,
            subidoPor: "profesional"
        });
        guardarDatosConsultorioCDM(db);
        toast12((archivoUrl || archivoDataUrl) ? `📎 Estudio "${titulo}" guardado en la nube.` : "📄 Estudio archivado.");
        window.cambiarTabSuiteClinica("documentos");
    };

    // Al borrar un estudio, liberar también su archivo binario en MongoDB
    if (typeof window.eliminarEstudioPaciente === "function" && !window.__cdmHookDelEst12) {
        window.__cdmHookDelEst12 = true;
        const _origDelEst12 = window.eliminarEstudioPaciente;
        window.eliminarEstudioPaciente = function (idE) {
            const { p } = obtenerDBYPac12();
            const target = (p?.estudios || []).find(x => Number(x.id) === Number(idE));
            if (target?.archivoId && window.location.protocol !== "file:") {
                fetch(`/api/cdm/archivos/${encodeURIComponent(target.archivoId)}`, { method: "DELETE" }).catch(() => {});
            }
            return _origDelEst12.apply(this, arguments);
        };
    }

    function inyectarUploaderEnDocumentos12(modal) {
        const formEst = modal.querySelector('form[onsubmit*="guardarEstudioPaciente"]');
        if (formEst && !formEst.querySelector("#clEstArchivo12")) {
            const urlField = formEst.querySelector("#clEstUrl")?.closest(".field");
            const box = document.createElement("div");
            box.className = "np12-file-drop";
            box.innerHTML = `
                <div style="min-width:0; flex:1;">
                    <strong style="display:block; color:var(--ink-900);">📎 Adjuntar PDF o Foto desde PC / Celular</strong>
                    <small id="clEstArchivoLbl12" style="color:var(--ink-500);">Fotos optimizadas • PDF hasta 5 MB en la nube</small>
                </div>
                <label class="btn btn-primary btn-sm" style="cursor:pointer; margin:0; flex-shrink:0;">
                    <i class="ri-upload-2-line"></i> Elegir archivo
                    <input type="file" id="clEstArchivo12" accept="image/*,.pdf" style="display:none;"
                        onchange="const f=this.files?.[0]; const l=document.getElementById('clEstArchivoLbl12'); if(l) l.textContent=f ? ('✅ ' + f.name + ' (' + Math.round(f.size/1024) + ' KB)') : 'Fotos optimizadas • PDF hasta 5 MB en la nube'; const t=document.getElementById('clEstTit'); if(f && t && !t.value) t.value=f.name.replace(/\\.[^.]+$/, '');">
                </label>
            `;
            if (urlField) urlField.insertAdjacentElement("beforebegin", box);
            else formEst.prepend(box);
        }

        const { p } = obtenerDBYPac12();
        if (!p || !Array.isArray(p.estudios)) return;
        modal.querySelectorAll('button[onclick*="eliminarEstudioPaciente("]').forEach(btnDel => {
            const wrap = btnDel.parentElement;
            if (!wrap || wrap.querySelector(".btn-ver-est12")) return;
            const mId = btnDel.getAttribute("onclick")?.match(/\((\d+)\)/);
            if (!mId) return;
            const es = p.estudios.find(x => Number(x.id) === Number(mId[1]));
            if (!es || (!es.archivoUrl && !es.archivoDataUrl)) return;

            if (es.archivoUrl) {
                const aDown = document.createElement("a");
                aDown.href = `${es.archivoUrl}?download=1`;
                aDown.download = es.archivoNombre || es.titulo || "archivo";
                aDown.className = "btn btn-primary btn-sm";
                aDown.style.cssText = "min-height:24px; font-size:0.7rem;";
                aDown.textContent = "Bajar";
                wrap.prepend(aDown);
            }

            const bVer = document.createElement("button");
            bVer.type = "button";
            bVer.className = "btn btn-ok btn-sm btn-ver-est12";
            bVer.style.cssText = "min-height:24px; font-size:0.7rem;";
            bVer.textContent = "👁️ Ver";
            bVer.onclick = () => verArchivoEstudioNuevaPestana12(es.id);
            wrap.prepend(bVer);
        });
    }

    function inyectarUploaderEnDocumentos12(modal) {
        const formEst = modal.querySelector('form[onsubmit*="guardarEstudioPaciente"]');
        if (formEst && !formEst.querySelector("#clEstArchivo12")) {
            const urlField = formEst.querySelector("#clEstUrl")?.closest(".field");
            const box = document.createElement("div");
            box.className = "np12-file-drop";
            box.innerHTML = `
                <div style="min-width:0; flex:1;">
                    <strong style="display:block; color:var(--ink-900);">📎 Adjuntar PDF o Foto desde PC / Celular</strong>
                    <small id="clEstArchivoLbl12" style="color:var(--ink-500);">Fotos se comprimen solas • PDF hasta 2 MB</small>
                </div>
                <label class="btn btn-primary btn-sm" style="cursor:pointer; margin:0; flex-shrink:0;">
                    <i class="ri-upload-2-line"></i> Elegir archivo
                    <input type="file" id="clEstArchivo12" accept="image/*,.pdf" style="display:none;"
                        onchange="const f=this.files?.[0]; const l=document.getElementById('clEstArchivoLbl12'); if(l) l.textContent=f ? ('✅ ' + f.name + ' (' + Math.round(f.size/1024) + ' KB)') : 'Fotos se comprimen solas • PDF hasta 2 MB'; const t=document.getElementById('clEstTit'); if(f && t && !t.value) t.value=f.name.replace(/\\.[^.]+$/, '');">
                </label>
            `;
            if (urlField) urlField.insertAdjacentElement("beforebegin", box);
            else formEst.prepend(box);
        }

        // Agregar botón "👁️ Ver" junto a cada estudio con archivo adjunto
        const { p } = obtenerDBYPac12();
        if (!p || !Array.isArray(p.estudios)) return;
        modal.querySelectorAll('button[onclick*="eliminarEstudioPaciente("]').forEach(btnDel => {
            const wrap = btnDel.parentElement;
            if (!wrap || wrap.querySelector(".btn-ver-est12")) return;
            const mId = btnDel.getAttribute("onclick")?.match(/\((\d+)\)/);
            if (!mId) return;
            const es = p.estudios.find(x => Number(x.id) === Number(mId[1]));
            if (!es || !es.archivoDataUrl) return;
            const bVer = document.createElement("button");
            bVer.type = "button";
            bVer.className = "btn btn-ok btn-sm btn-ver-est12";
            bVer.style.cssText = "min-height:24px; font-size:0.7rem;";
            bVer.textContent = "👁️ Ver";
            bVer.onclick = () => verArchivoEstudioNuevaPestana12(es.id);
            wrap.prepend(bVer);
        });
    }

    // =====================================================================
    // B. PERSONALIZACIÓN DE CAMPOS VISIBLES EN ANTROPOMETRÍA (⚙️ CAMPOS)
    // =====================================================================
    function aplicarCamposVisiblesAntro12(modal) {
        const form = modal.querySelector("#formAntroNutriPro");
        if (!form) return;
        const { db } = obtenerDBYPac12();
        const ocultos = db?.configNutricion?.camposOcultos || {};

        const acciones = form.querySelector("div > div:last-child");
        if (acciones && !acciones.querySelector("#btnConfigCamposNutri12")) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.id = "btnConfigCamposNutri12";
            btn.className = "btn btn-ghost btn-sm";
            btn.textContent = "⚙️ Campos";
            btn.title = "Elegir qué mediciones mostrar en esta tabla";
            btn.onclick = () => {
                extState.panelCamposAbierto = !extState.panelCamposAbierto;
                aplicarCamposVisiblesAntro12(document.getElementById("modalSuiteClinicaProCDM"));
            };
            acciones.prepend(btn);
        }

        let panel = form.querySelector("#np12PanelCampos");
        if (extState.panelCamposAbierto) {
            if (!panel) {
                panel = document.createElement("div");
                panel.id = "np12PanelCampos";
                panel.className = "np12-campos-bar";
                const tableWrap = form.querySelector(".nutri-comp-table")?.parentElement;
                if (tableWrap) tableWrap.insertAdjacentElement("beforebegin", panel);
            }
            panel.innerHTML = `
                <strong style="color:var(--ink-800);">⚙️ Campos visibles:</strong>
                ${CAMPOS_ANTRO_OPCIONALES.map(c => `
                    <label class="np12-campos-chk">
                        <input type="checkbox" ${!ocultos[c.key] ? "checked" : ""} onchange="toggleCampoAntroNutri12('${c.key}', this.checked)">
                        <span>${c.label}</span>
                    </label>
                `).join("")}
            `;
        } else if (panel) {
            panel.remove();
        }

        CAMPOS_ANTRO_OPCIONALES.forEach(c => {
            const row = form.querySelector(`#${c.inputId}`)?.closest("tr");
            if (row) row.style.display = ocultos[c.key] ? "none" : "";
        });
    }

    window.toggleCampoAntroNutri12 = function (key, visible) {
        const { db } = obtenerDBYPac12();
        if (!db) return;
        if (!db.configNutricion.camposOcultos) db.configNutricion.camposOcultos = {};
        db.configNutricion.camposOcultos[key] = !visible;
        guardarDatosConsultorioCDM(db);
        aplicarCamposVisiblesAntro12(document.getElementById("modalSuiteClinicaProCDM"));
    };

    // =====================================================================
    // C. PESTAÑA CUESTIONARIOS PERSONALIZADOS + RECORDATORIO 24HS
    // =====================================================================
    function obtenerPlantillasCuestionarios12(db) {
        const custom = Array.isArray(db?.configNutricion?.cuestionariosCustom) ? db.configNutricion.cuestionariosCustom : [];
        return [...custom, ...CUESTIONARIOS_BASE];
    }

    function renderTabCuestionariosExt12() {
        const cont = document.getElementById("clinBodyContainer");
        const { db, p } = obtenerDBYPac12();
        if (!cont || !p) return;

        const plantillas = obtenerPlantillasCuestionarios12(db);
        const sel = plantillas.find(x => x.id === extState.cuestSelId) || plantillas[0];
        extState.cuestSelId = sel.id;
        const esCustom = String(sel.id).startsWith("cuest_");
        const historial = [...p.cuestionariosNutri].sort((a, b) => String(b.fecha || "").localeCompare(String(a.fecha || "")) || (Number(b.id) - Number(a.id)));

        cont.innerHTML = `
            <div class="clin-box">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.7rem;">
                    <div>
                        <strong style="font-size:0.92rem;">📝 Cuestionarios y Recordatorio de 24 hs</strong>
                        <small style="display:block; color:var(--ink-500); font-size:0.74rem;">Usá las entrevistas listas o creá tus propios cuestionarios reutilizables para todos tus pacientes.</small>
                    </div>
                    <button type="button" class="btn btn-secondary btn-sm" onclick="toggleCreadorCuestionario12()">
                        ${extState.verCreadorCuest ? "✕ Cerrar Creador" : "➕ Crear Cuestionario Propio"}
                    </button>
                </div>

                ${extState.verCreadorCuest ? `
                    <form onsubmit="guardarPlantillaCuestionarioCustom12(event)" style="background:rgba(22,163,74,0.08); border:1.5px solid rgba(22,163,74,0.35); border-radius:14px; padding:0.75rem; margin-bottom:0.8rem;">
                        <strong style="display:block; font-size:0.83rem; color:#15803d; margin-bottom:0.5rem;">✨ Nuevo Cuestionario Personalizado (queda guardado para todo el consultorio)</strong>
                        <div class="field" style="margin-bottom:0.5rem;">
                            <label>Nombre del Cuestionario *</label>
                            <input type="text" id="npCuestNomNew" required placeholder="Ej: Primera Consulta Vegetariana / Control Posparto">
                        </div>
                        <div class="field" style="margin-bottom:0.6rem;">
                            <label>Preguntas (escribí una pregunta por línea) *</label>
                            <textarea id="npCuestPregsNew" rows="4" required placeholder="¿Cuántas comidas realizás por día?&#10;¿Consumís lácteos o huevos?&#10;¿Tomás suplemento de Vitamina B12?&#10;¿Cuál es tu mayor dificultad en la semana?"></textarea>
                        </div>
                        <button type="submit" class="btn btn-ok btn-sm" style="width:100%;">💾 Guardar Plantilla de Cuestionario</button>
                    </form>
                ` : ""}

                <div style="display:flex; gap:0.45rem; align-items:flex-end; flex-wrap:wrap; margin-bottom:0.7rem;">
                    <div class="field" style="flex:1; min-width:220px;">
                        <label>Elegir Cuestionario para completar</label>
                        <select onchange="cambiarCuestionarioSel12(this.value)">
                            ${plantillas.map(pl => `<option value="${esc12(pl.id)}" ${pl.id === sel.id ? "selected" : ""}>${esc12(pl.nombre)} (${pl.preguntas.length} preg.)</option>`).join("")}
                        </select>
                    </div>
                    <div class="field" style="width:150px;">
                        <label>Fecha</label>
                        <input type="date" id="npCuestFecha" value="${hoy12()}">
                    </div>
                    ${esCustom ? `<button type="button" class="btn btn-danger btn-sm" style="min-height:38px;" onclick="eliminarPlantillaCuestionarioCustom12('${esc12(sel.id)}')" title="Borrar esta plantilla">🗑️ Plantilla</button>` : ""}
                </div>

                <form onsubmit="guardarRespuestasCuestionarioPac12(event)">
                    ${sel.preguntas.map((preg, idx) => `
                        <div class="np12-q-item">
                            <label>${idx + 1}. ${esc12(preg)}</label>
                            <textarea class="np12-q-resp" data-preg="${esc12(preg)}" rows="2" placeholder="Anotá la respuesta del paciente..."></textarea>
                        </div>
                    `).join("")}
                    <button type="submit" class="btn btn-ok btn-sm" style="width:100%;">💾 Guardar Cuestionario en la Ficha</button>
                </form>
            </div>

            <div style="display:flex; flex-direction:column; gap:0.55rem; max-height:280px; overflow-y:auto;">
                ${historial.length === 0 ? `<div class="empty-box" style="padding:1rem; font-size:0.8rem;">Sin cuestionarios guardados para ${esc12(p.nombre)}.</div>` :
                historial.map(h => `
                    <div style="background:var(--surface-solid); border:1px solid var(--line); border-left:4px solid #16a34a; border-radius:12px; padding:0.7rem 0.85rem; font-size:0.79rem;">
                        <div style="display:flex; justify-content:space-between; align-items:center; gap:0.4rem; flex-wrap:wrap; margin-bottom:5px;">
                            <strong>${esc12(h.titulo)} <span class="badge badge-celeste" style="margin-left:4px;">📅 ${esc12(h.fecha)}</span></strong>
                            <div style="display:flex; gap:0.3rem;">
                                <button type="button" class="btn btn-secondary btn-sm" style="min-height:25px; font-size:0.71rem;" onclick="imprimirCuestionarioPacA4_12(${h.id})">🖨️ PDF A4</button>
                                <button type="button" class="btn btn-danger btn-sm" style="min-height:25px; padding:0 7px; font-size:0.71rem;" onclick="eliminarCuestionarioPac12(${h.id})">✕</button>
                            </div>
                        </div>
                        <div style="display:flex; flex-direction:column; gap:3px; color:var(--ink-700);">
                            ${(h.respuestas || []).filter(r => r.r).map(r => `<div><b>• ${esc12(r.p)}:</b> ${esc12(r.r)}</div>`).join("")}
                        </div>
                    </div>
                `).join("")}
            </div>
        `;
    }

    window.toggleCreadorCuestionario12 = function () {
        extState.verCreadorCuest = !extState.verCreadorCuest;
        renderTabCuestionariosExt12();
    };

    window.cambiarCuestionarioSel12 = function (id) {
        extState.cuestSelId = id;
        renderTabCuestionariosExt12();
    };

    window.guardarPlantillaCuestionarioCustom12 = function (e) {
        e.preventDefault();
        const { db } = obtenerDBYPac12();
        if (!db) return;
        const nom = (document.getElementById("npCuestNomNew")?.value || "").trim();
        const pregs = (document.getElementById("npCuestPregsNew")?.value || "")
            .split(/\r?\n/).map(s => s.trim()).filter(Boolean);
        if (!nom || !pregs.length) return;

        const nueva = { id: `cuest_${Date.now()}`, nombre: `⭐ ${nom}`, preguntas: pregs };
        if (!Array.isArray(db.configNutricion.cuestionariosCustom)) db.configNutricion.cuestionariosCustom = [];
        db.configNutricion.cuestionariosCustom.unshift(nueva);
        guardarDatosConsultorioCDM(db);
        extState.cuestSelId = nueva.id;
        extState.verCreadorCuest = false;
        toast12(`⭐ Cuestionario "${nom}" creado para todo el consultorio.`);
        renderTabCuestionariosExt12();
    };

    window.eliminarPlantillaCuestionarioCustom12 = function (idPl) {
        if (!confirm("🗑️ ¿Eliminar esta plantilla de cuestionario?")) return;
        const { db } = obtenerDBYPac12();
        if (!db) return;
        db.configNutricion.cuestionariosCustom = (db.configNutricion.cuestionariosCustom || []).filter(x => x.id !== idPl);
        guardarDatosConsultorioCDM(db);
        extState.cuestSelId = "base_r24";
        toast12("🗑️ Plantilla eliminada.");
        renderTabCuestionariosExt12();
    };

    window.guardarRespuestasCuestionarioPac12 = function (e) {
        e.preventDefault();
        const { db, p } = obtenerDBYPac12();
        if (!p) return;
        const plantillas = obtenerPlantillasCuestionarios12(db);
        const sel = plantillas.find(x => x.id === extState.cuestSelId) || plantillas[0];
        const respuestas = Array.from(document.querySelectorAll(".np12-q-resp")).map(el => ({
            p: el.dataset.preg || "",
            r: (el.value || "").trim()
        }));
        if (!respuestas.some(x => x.r)) {
            toast12("⚠️ Completá al menos una respuesta antes de guardar.");
            return;
        }
        p.cuestionariosNutri.unshift({
            id: Date.now(),
            fecha: document.getElementById("npCuestFecha")?.value || hoy12(),
            titulo: sel.nombre,
            respuestas
        });
        guardarDatosConsultorioCDM(db);
        toast12("📝 Cuestionario guardado en la ficha del paciente.");
        actualizarContadoresTabsExtra12();
        renderTabCuestionariosExt12();
    };

    window.eliminarCuestionarioPac12 = function (idC) {
        if (!confirm("🗑️ ¿Eliminar este cuestionario respondido?")) return;
        const { db, p } = obtenerDBYPac12();
        if (!p) return;
        p.cuestionariosNutri = p.cuestionariosNutri.filter(x => Number(x.id) !== Number(idC));
        guardarDatosConsultorioCDM(db);
        actualizarContadoresTabsExtra12();
        renderTabCuestionariosExt12();
    };

    window.imprimirCuestionarioPacA4_12 = function (idC) {
        const { p } = obtenerDBYPac12();
        const h = (p?.cuestionariosNutri || []).find(x => Number(x.id) === Number(idC));
        if (!p || !h) return;
        const lic = typeof obtenerLicenciaConfigCDM === "function" ? obtenerLicenciaConfigCDM() : { nombreEntidad: "Consultorio" };
        imprimirA4Ext12(`
            <div style="border-bottom:2.5px solid #16a34a; padding-bottom:0.7rem; margin-bottom:0.95rem; display:flex; justify-content:space-between;">
                <div>
                    <div style="font-size:0.7rem; font-weight:800; color:#16a34a;">ENTREVISTA / CUESTIONARIO NUTRICIONAL</div>
                    <h2 style="margin:2px 0;">${esc12(h.titulo)}</h2>
                    <small>${esc12(lic.nombreEntidad)} • Paciente: <b>${esc12(p.apellido)}, ${esc12(p.nombre)}</b></small>
                </div>
                <div style="text-align:right; font-size:0.8rem;"><b>Fecha:</b> ${esc12(h.fecha)}</div>
            </div>
            <table>
                <tbody>
                    ${(h.respuestas || []).map(r => `<tr><td style="width:36%; font-weight:700; background:#f8fafc;">${esc12(r.p)}</td><td style="white-space:pre-line;">${esc12(r.r || "-")}</td></tr>`).join("")}
                </tbody>
            </table>
        `);
    };

    // =====================================================================
    // D. PESTAÑA NIÑOS (PERCENTILES OMS 2–19 AÑOS) Y EMBARAZO (CURVA IOM)
    // =====================================================================
    function interpolarTabla12(tabla, edadAnios) {
        const e = Math.max(2, Math.min(19, Number(edadAnios) || 5));
        const lo = Math.floor(e), hi = Math.ceil(e);
        const a = tabla[lo], b = tabla[hi];
        if (!a) return b;
        if (lo === hi || !b) return a;
        const f = e - lo;
        return a.map((v, i) => v + (b[i] - v) * f);
    }

    function zAPercentil12(z) {
        const az = Math.abs(z);
        const t = 1 / (1 + 0.2316419 * az);
        const d = 0.39894228 * Math.exp(-az * az / 2);
        const p = d * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
        const cdf = z >= 0 ? (1 - p) : p;
        return Math.max(0.1, Math.min(99.9, Math.round(cdf * 1000) / 10));
    }

    function calcularOmsPediatria12({ sexo, edadAnios, peso, talla }) {
        if (!edadAnios || !peso || !talla || peso <= 0 || talla <= 0) return null;
        const eClamp = Math.max(2, Math.min(19, edadAnios));
        const imc = Math.round((peso / Math.pow(talla / 100, 2)) * 10) / 10;

        const [L, M, S] = interpolarTabla12(sexo === "M" ? OMS_IMC_M : OMS_IMC_F, eClamp);
        const zImc = Math.round(((Math.abs(L) < 1e-6 ? Math.log(imc / M) / S : (Math.pow(imc / M, L) - 1) / (L * S))) * 100) / 100;
        const pImc = zAPercentil12(zImc);

        const [mTal, sdTal] = interpolarTabla12(sexo === "M" ? OMS_TALLA_M : OMS_TALLA_F, eClamp);
        const zTalla = Math.round(((talla - mTal) / sdTal) * 100) / 100;
        const pTalla = zAPercentil12(zTalla);

        let diagImc = { txt: "Normopeso", col: "#10b981" };
        if (zImc < -2) diagImc = { txt: "Bajo peso (Emaciación)", col: "#0284c7" };
        else if (zImc > 2) diagImc = { txt: "Obesidad (> +2 DE)", col: "#ef4444" };
        else if (zImc > 1) diagImc = { txt: "Sobrepeso (+1 a +2 DE)", col: "#f59e0b" };

        let diagTalla = { txt: "Talla adecuada", col: "#10b981" };
        if (zTalla < -2) diagTalla = { txt: "Baja talla (< -2 DE)", col: "#ef4444" };
        else if (zTalla > 2) diagTalla = { txt: "Talla alta (> +2 DE)", col: "#0284c7" };

        return { edadAnios: eClamp, imc, zImc, pImc, zTalla, pTalla, diagImc, diagTalla };
    }

    function construirCurvaOmsImcSVG12(sexo, controles) {
        const tabla = sexo === "M" ? OMS_IMC_M : OMS_IMC_F;
        const edades = [2, 4, 6, 8, 10, 12, 14, 16, 18, 19];
        const imcParaZ = (e, z) => {
            const [L, M, S] = tabla[e];
            return M * Math.pow(1 + L * S * z, 1 / L);
        };
        const W = 540, H = 195, padL = 38, padR = 26, padT = 16, padB = 26;
        const iW = W - padL - padR, iH = H - padT - padB;
        const minY = 12, maxY = 30;
        const mapX = (e) => padL + ((e - 2) / 17) * iW;
        const mapY = (v) => padT + iH - ((Math.max(minY, Math.min(maxY, v)) - minY) / (maxY - minY)) * iH;

        const curva = (z) => edades.map((e, idx) => `${idx === 0 ? "M" : "L"} ${mapX(e).toFixed(1)} ${mapY(imcParaZ(e, z)).toFixed(1)}`).join(" ");
        const pts = (controles || [])
            .filter(c => c.edadAnios >= 2 && c.edadAnios <= 19 && c.imc > 0)
            .sort((a, b) => a.edadAnios - b.edadAnios);

        return `
            <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:195px; display:block;">
                <rect x="0" y="0" width="${W}" height="${H}" rx="10" fill="#f8fafc"/>
                ${[14, 18, 22, 26, 30].map(v => `
                    <line x1="${padL}" y1="${mapY(v)}" x2="${W - padR}" y2="${mapY(v)}" stroke="#e2e8f0" stroke-dasharray="3 3"/>
                    <text x="6" y="${mapY(v) + 3}" font-size="8.5" fill="#94a3b8">${v}</text>
                `).join("")}
                ${edades.map(e => `<text x="${mapX(e)}" y="${H - 7}" text-anchor="middle" font-size="8.5" fill="#64748b">${e}a</text>`).join("")}

                <path d="${curva(2)}" fill="none" stroke="#ef4444" stroke-width="1.3" stroke-dasharray="4 3"/>
                <path d="${curva(1)}" fill="none" stroke="#f59e0b" stroke-width="1.4" stroke-dasharray="4 3"/>
                <path d="${curva(0)}" fill="none" stroke="#10b981" stroke-width="2"/>
                <path d="${curva(-2)}" fill="none" stroke="#0284c7" stroke-width="1.3" stroke-dasharray="4 3"/>

                <text x="${W - 22}" y="${mapY(imcParaZ(19, 2)) + 3}" font-size="8" font-weight="700" fill="#ef4444">P97</text>
                <text x="${W - 22}" y="${mapY(imcParaZ(19, 1)) + 3}" font-size="8" font-weight="700" fill="#d97706">P85</text>
                <text x="${W - 22}" y="${mapY(imcParaZ(19, 0)) + 3}" font-size="8" font-weight="700" fill="#059669">P50</text>
                <text x="${W - 22}" y="${mapY(imcParaZ(19, -2)) + 3}" font-size="8" font-weight="700" fill="#0284c7">P3</text>

                ${pts.length > 1 ? `<polyline fill="none" stroke="#0f172a" stroke-width="2.2" points="${pts.map(pt => `${mapX(pt.edadAnios).toFixed(1)},${mapY(pt.imc).toFixed(1)}`).join(" ")}"/>` : ""}
                ${pts.map(pt => `
                    <circle cx="${mapX(pt.edadAnios).toFixed(1)}" cy="${mapY(pt.imc).toFixed(1)}" r="4.8" fill="#0f172a" stroke="#ffffff" stroke-width="1.8"/>
                    <text x="${mapX(pt.edadAnios).toFixed(1)}" y="${(mapY(pt.imc) - 8).toFixed(1)}" text-anchor="middle" font-size="8.5" font-weight="800" fill="#0f172a">${fmt12(pt.imc)}</text>
                `).join("")}
            </svg>
        `;
    }

    function obtenerRangosEmbarazoIOM12(imcPre, tipo = "unico") {
        if (tipo === "gemelar") {
            if (imcPre < 25) return { cat: "Gemelar (IMC < 25)", min13: 1.0, max13: 3.0, min40: 17.0, max40: 25.0 };
            if (imcPre < 30) return { cat: "Gemelar (Sobrepeso)", min13: 1.0, max13: 2.5, min40: 14.0, max40: 23.0 };
            return { cat: "Gemelar (Obesidad)", min13: 0.5, max13: 2.0, min40: 11.0, max40: 19.0 };
        }
        if (imcPre < 18.5) return { cat: "Bajo peso pregest.", min13: 0.5, max13: 2.0, min40: 12.5, max40: 18.0 };
        if (imcPre < 25) return { cat: "Normopeso pregest.", min13: 0.5, max13: 2.0, min40: 11.5, max40: 16.0 };
        if (imcPre < 30) return { cat: "Sobrepeso pregest.", min13: 0.5, max13: 2.0, min40: 7.0, max40: 11.5 };
        return { cat: "Obesidad pregest.", min13: 0.5, max13: 2.0, min40: 5.0, max40: 9.0 };
    }

    function rangoGananciaParaSemana12(r, sem) {
        const w = Math.max(0, Math.min(42, Number(sem) || 0));
        if (w <= 13) {
            return {
                min: Math.round((r.min13 * (w / 13)) * 10) / 10,
                max: Math.round((r.max13 * (w / 13)) * 10) / 10
            };
        }
        const f = Math.min(1, (w - 13) / 27);
        return {
            min: Math.round((r.min13 + (r.min40 - r.min13) * f) * 10) / 10,
            max: Math.round((r.max13 + (r.max40 - r.max13) * f) * 10) / 10
        };
    }

    function construirCurvaEmbarazoSVG12(emb) {
        const pesoPre = num12(emb?.pesoPre);
        const talla = num12(emb?.talla);
        if (!pesoPre || !talla) return "";
        const imcPre = pesoPre / Math.pow(talla / 100, 2);
        const r = obtenerRangosEmbarazoIOM12(imcPre, emb.tipo || "unico");

        const W = 540, H = 195, padL = 38, padR = 20, padT = 16, padB = 26;
        const iW = W - padL - padR, iH = H - padT - padB;
        const minY = -2, maxY = Math.max(20, Math.ceil(r.max40 + 3));
        const mapX = (s) => padL + (Math.max(0, Math.min(40, s)) / 40) * iW;
        const mapY = (g) => padT + iH - ((Math.max(minY, Math.min(maxY, g)) - minY) / (maxY - minY)) * iH;

        const poly = [
            `${mapX(0)},${mapY(0)}`,
            `${mapX(13)},${mapY(r.max13)}`,
            `${mapX(40)},${mapY(r.max40)}`,
            `${mapX(40)},${mapY(r.min40)}`,
            `${mapX(13)},${mapY(r.min13)}`,
            `${mapX(0)},${mapY(0)}`
        ].join(" ");

        const pts = (emb.controles || [])
            .filter(c => c.semana > 0 && c.pesoActual > 0)
            .sort((a, b) => a.semana - b.semana)
            .map(c => ({ sem: Number(c.semana), gan: Math.round((Number(c.pesoActual) - pesoPre) * 10) / 10 }));

        return `
            <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:195px; display:block;">
                <rect x="0" y="0" width="${W}" height="${H}" rx="10" fill="#fdf2f8"/>
                ${[0, 5, 10, 15, 20].filter(v => v <= maxY).map(v => `
                    <line x1="${padL}" y1="${mapY(v)}" x2="${W - padR}" y2="${mapY(v)}" stroke="#fbcfe8" stroke-dasharray="3 3"/>
                    <text x="6" y="${mapY(v) + 3}" font-size="8.5" fill="#9d174d">${v > 0 ? "+" + v : v}kg</text>
                `).join("")}
                ${[0, 8, 13, 20, 28, 34, 40].map(s => `<text x="${mapX(s)}" y="${H - 7}" text-anchor="middle" font-size="8.5" fill="#831843">S${s}</text>`).join("")}

                <polygon points="${poly}" fill="rgba(16, 185, 129, 0.22)" stroke="#10b981" stroke-width="1.6"/>
                ${pts.length > 1 ? `<polyline fill="none" stroke="#db2777" stroke-width="2.4" points="${pts.map(pt => `${mapX(pt.sem).toFixed(1)},${mapY(pt.gan).toFixed(1)}`).join(" ")}"/>` : ""}
                ${pts.map(pt => `
                    <circle cx="${mapX(pt.sem).toFixed(1)}" cy="${mapY(pt.gan).toFixed(1)}" r="4.8" fill="#db2777" stroke="#ffffff" stroke-width="1.8"/>
                    <text x="${mapX(pt.sem).toFixed(1)}" y="${(mapY(pt.gan) - 8).toFixed(1)}" text-anchor="middle" font-size="8.5" font-weight="800" fill="#831843">${pt.gan > 0 ? "+" : ""}${fmt12(pt.gan)}</text>
                `).join("")}
            </svg>
        `;
    }

    function renderTabNinosEmbarazoExt12() {
        const cont = document.getElementById("clinBodyContainer");
        const { p } = obtenerDBYPac12();
        if (!cont || !p) return;

        const edadEx = calcularEdadAniosExactos12(p.fechaNacimiento);
        const modo = extState.subModoNE === "auto"
            ? (edadEx !== null && edadEx < 19 ? "ninos" : (p.embarazoNutri.controles.length || p.embarazoNutri.pesoPre ? "embarazo" : "ninos"))
            : extState.subModoNE;

        const switcher = `
            <div class="np12-mode-switch">
                <button type="button" class="np12-mode-btn ${modo === "ninos" ? "active" : ""}" onclick="cambiarSubModoNE12('ninos')">👶 Pediatría — Percentiles OMS (2–19 años)</button>
                <button type="button" class="np12-mode-btn ${modo === "embarazo" ? "active-emb" : ""}" onclick="cambiarSubModoNE12('embarazo')">🤰 Embarazo — Ganancia Gestacional (IOM)</button>
            </div>
        `;

        if (modo === "ninos") {
            const asc = [...p.pediatriaNutri].sort((a, b) => String(a.fecha || "").localeCompare(String(b.fecha || "")));
            const desc = [...asc].reverse();
            const ult = desc[0] || null;
            const edadDef = edadEx !== null && edadEx >= 2 && edadEx <= 19 ? edadEx : 10;

            cont.innerHTML = switcher + `
                <form class="clin-box" onsubmit="guardarControlPediatria12(event)">
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.6rem;">
                        <div>
                            <strong style="font-size:0.9rem;">👶 Evaluación Pediátrica (Referencia OMS 2–19 años)</strong>
                            <small style="display:block; color:var(--ink-500); font-size:0.73rem;">Calcula IMC/Edad, Talla/Edad, Percentiles y Puntaje Z automáticamente.</small>
                        </div>
                        ${ult ? `<button type="button" class="btn btn-secondary btn-sm" onclick="imprimirInformePediatriaA4_12()">🖨️ Informe Pediátrico A4</button>` : ""}
                    </div>

                    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(120px, 1fr)); gap:0.5rem; margin-bottom:0.6rem;">
                        <div class="field"><label>Fecha *</label><input type="date" id="pedFec12" value="${hoy12()}" required></div>
                        <div class="field"><label>Sexo</label>
                            <select id="pedSexo12" onchange="recalcPediatriaLive12()">
                                <option value="F" ${p.sexoBiologico === "F" ? "selected" : ""}>Femenino</option>
                                <option value="M" ${p.sexoBiologico === "M" ? "selected" : ""}>Masculino</option>
                            </select>
                        </div>
                        <div class="field"><label>Edad (años) *</label><input type="number" step="0.1" min="2" max="19" id="pedEdad12" value="${edadDef}" required oninput="recalcPediatriaLive12()"></div>
                        <div class="field"><label>Peso (kg) *</label><input type="number" step="0.1" id="pedPeso12" value="${ult?.peso ?? ""}" required placeholder="Ej: 32.5" oninput="recalcPediatriaLive12()"></div>
                        <div class="field"><label>Talla (cm) *</label><input type="number" step="0.5" id="pedTalla12" value="${ult?.talla ?? ""}" required placeholder="Ej: 138" oninput="recalcPediatriaLive12()"></div>
                    </div>

                    <div id="pedPreviewLive12" class="nutri-idx-grid" style="margin-bottom:0.65rem;"></div>

                    <div class="field" style="margin-bottom:0.65rem;"><label>Nota Clínica / Observaciones</label><input type="text" id="pedNota12" placeholder="Ej: Buen crecimiento lineal, ajustar colaciones escolares..."></div>
                    <button type="submit" class="btn btn-ok btn-sm" style="width:100%;">💾 Guardar Control Pediátrico</button>
                </form>

                <div class="np12-chart-card">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.4rem; font-size:0.77rem;">
                        <strong>📈 Curva OMS de IMC para la Edad (${p.sexoBiologico === "M" ? "Niños" : "Niñas"} 2–19 años)</strong>
                        <small style="color:var(--ink-500);">P3 • P50 • P85 • P97 (orientativo)</small>
                    </div>
                    ${construirCurvaOmsImcSVG12(p.sexoBiologico, asc)}
                </div>

                <div class="table-wrap" style="max-height:210px; overflow-y:auto;">
                    <table class="app-table" style="font-size:0.78rem;">
                        <thead><tr><th>Fecha</th><th>Edad</th><th>Peso / Talla</th><th>IMC (Perc. / Z)</th><th>Talla/Edad (Perc.)</th><th>Diagnóstico</th><th></th></tr></thead>
                        <tbody>
                            ${desc.length === 0 ? `<tr><td colspan="7"><div class="empty-box" style="padding:0.85rem;">Sin controles pediátricos registrados.</div></td></tr>` :
                            desc.map(c => `
                                <tr>
                                    <td><b>${esc12(c.fecha)}</b></td>
                                    <td>${fmt12(c.edadAnios)} a</td>
                                    <td><b>${fmt12(c.peso)} kg</b> • ${c.talla} cm</td>
                                    <td><b>${fmt12(c.imc)}</b> (P${fmt12(c.pImc)} / Z ${c.zImc > 0 ? "+" : ""}${fmt12(c.zImc, 2)})</td>
                                    <td>P${fmt12(c.pTalla)} (Z ${c.zTalla > 0 ? "+" : ""}${fmt12(c.zTalla, 2)})</td>
                                    <td><span class="badge" style="background:${c.diagImc?.col || "#10b981"}; color:#fff; font-size:0.68rem;">${esc12(c.diagImc?.txt || "-")}</span></td>
                                    <td><button type="button" class="btn btn-danger btn-sm" style="min-height:24px; padding:0 6px;" onclick="eliminarControlPediatria12(${c.id})">✕</button></td>
                                </tr>
                            `).join("")}
                        </tbody>
                    </table>
                </div>
            `;
            recalcPediatriaLive12();
        } else {
            const emb = p.embarazoNutri;
            const ascAnt = [...(p.antropometria || [])].sort((a, b) => String(a.fecha || "").localeCompare(String(b.fecha || "")));
            const ultAnt = ascAnt[ascAnt.length - 1] || {};
            const pesoPreVal = emb.pesoPre || ultAnt.peso || "";
            const tallaVal = emb.talla || ultAnt.talla || "";
            const controlesDesc = [...emb.controles].sort((a, b) => Number(b.semana) - Number(a.semana));
            const ultEmb = controlesDesc[0] || null;
            const imcPre = (num12(pesoPreVal) && num12(tallaVal)) ? Math.round((num12(pesoPreVal) / Math.pow(num12(tallaVal) / 100, 2)) * 10) / 10 : null;
            const rngInfo = imcPre ? obtenerRangosEmbarazoIOM12(imcPre, emb.tipo) : null;

            cont.innerHTML = switcher + `
                <form class="clin-box" onsubmit="guardarControlEmbarazo12(event)">
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.6rem;">
                        <div>
                            <strong style="font-size:0.9rem;">🤰 Seguimiento Nutricional en Embarazo (Guía IOM)</strong>
                            <small style="display:block; color:var(--ink-500); font-size:0.73rem;">Evaluación semanal de ganancia de peso y calorías extra por trimestre.</small>
                        </div>
                        ${ultEmb ? `<button type="button" class="btn btn-secondary btn-sm" onclick="imprimirInformeEmbarazoA4_12()">🖨️ Informe Gestacional A4</button>` : ""}
                    </div>

                    <div class="grid-3" style="margin-bottom:0.6rem; background:rgba(219,39,119,0.06); padding:0.6rem; border-radius:12px; border:1px solid rgba(219,39,119,0.22);">
                        <div class="field"><label>Peso Pregestacional (kg) *</label><input type="number" step="0.1" id="embPesoPre12" value="${esc12(pesoPreVal)}" required oninput="recalcEmbarazoLive12()"></div>
                        <div class="field"><label>Talla (cm) *</label><input type="number" step="0.5" id="embTalla12" value="${esc12(tallaVal)}" required oninput="recalcEmbarazoLive12()"></div>
                        <div class="field"><label>Tipo de Embarazo</label>
                            <select id="embTipo12" onchange="recalcEmbarazoLive12()">
                                <option value="unico" ${emb.tipo !== "gemelar" ? "selected" : ""}>Único</option>
                                <option value="gemelar" ${emb.tipo === "gemelar" ? "selected" : ""}>Gemelar / Múltiple</option>
                            </select>
                        </div>
                    </div>

                    <div class="grid-3" style="margin-bottom:0.6rem;">
                        <div class="field"><label>Fecha Control *</label><input type="date" id="embFec12" value="${hoy12()}" required></div>
                        <div class="field"><label>Semana Gestacional (1–42) *</label><input type="number" min="1" max="42" id="embSem12" value="${ultEmb ? Math.min(42, Number(ultEmb.semana) + 4) : 16}" required oninput="recalcEmbarazoLive12()"></div>
                        <div class="field"><label>Peso Actual (kg) *</label><input type="number" step="0.1" id="embPesoAct12" required placeholder="Ej: 66.5" oninput="recalcEmbarazoLive12()"></div>
                    </div>

                    <div id="embPreviewLive12" class="nutri-idx-grid" style="margin-bottom:0.65rem;"></div>

                    <div class="field" style="margin-bottom:0.65rem;"><label>Observaciones / Suplementación (Ácido fólico, Hierro, Calcio)</label><input type="text" id="embNota12" placeholder="Ej: Náuseas controladas, suplementando hierro y ácido fólico..."></div>
                    <button type="submit" class="btn btn-primary btn-sm" style="width:100%; background:#db2777; border-color:#db2777;">💾 Guardar Control Gestacional</button>
                </form>

                ${rngInfo ? `
                    <div class="np12-chart-card">
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.4rem; font-size:0.77rem; flex-wrap:wrap; gap:0.4rem;">
                            <strong>📈 Curva de Ganancia de Peso (${esc12(rngInfo.cat)})</strong>
                            <span class="badge badge-ok">Meta total: +${fmt12(rngInfo.min40)} a +${fmt12(rngInfo.max40)} kg</span>
                        </div>
                        ${construirCurvaEmbarazoSVG12({ ...emb, pesoPre: pesoPreVal, talla: tallaVal })}
                    </div>
                ` : ""}

                <div class="table-wrap" style="max-height:210px; overflow-y:auto;">
                    <table class="app-table" style="font-size:0.78rem;">
                        <thead><tr><th>Fecha</th><th>Semana</th><th>Peso Actual</th><th>Ganancia</th><th>Rango Esperado</th><th>Estado</th><th>Nota</th><th></th></tr></thead>
                        <tbody>
                            ${controlesDesc.length === 0 ? `<tr><td colspan="8"><div class="empty-box" style="padding:0.85rem;">Sin controles gestacionales cargados.</div></td></tr>` :
                            controlesDesc.map(c => `
                                <tr>
                                    <td><b>${esc12(c.fecha)}</b></td>
                                    <td><b>Sem. ${c.semana}</b></td>
                                    <td>${fmt12(c.pesoActual)} kg</td>
                                    <td><b>${c.ganancia > 0 ? "+" : ""}${fmt12(c.ganancia)} kg</b></td>
                                    <td>+${fmt12(c.minEsp)} a +${fmt12(c.maxEsp)} kg</td>
                                    <td><span class="badge" style="background:${c.colEstado || "#10b981"}; color:#fff; font-size:0.67rem;">${esc12(c.estadoTxt || "-")}</span></td>
                                    <td>${esc12(c.nota || "-")}</td>
                                    <td><button type="button" class="btn btn-danger btn-sm" style="min-height:24px; padding:0 6px;" onclick="eliminarControlEmbarazo12(${c.id})">✕</button></td>
                                </tr>
                            `).join("")}
                        </tbody>
                    </table>
                </div>
            `;
            recalcEmbarazoLive12();
        }
    }

    window.cambiarSubModoNE12 = function (m) {
        extState.subModoNE = m;
        renderTabNinosEmbarazoExt12();
    };

    window.recalcPediatriaLive12 = function () {
        const box = document.getElementById("pedPreviewLive12");
        if (!box) return;
        const r = calcularOmsPediatria12({
            sexo: document.getElementById("pedSexo12")?.value || "F",
            edadAnios: num12(document.getElementById("pedEdad12")?.value),
            peso: num12(document.getElementById("pedPeso12")?.value),
            talla: num12(document.getElementById("pedTalla12")?.value)
        });
        if (!r) {
            box.innerHTML = `<div class="nutri-idx-item">Ingresá edad, peso y talla para ver percentiles OMS al instante.</div>`;
            return;
        }
        box.innerHTML = `
            <div class="nutri-idx-item"><small style="display:block; color:var(--ink-500); font-weight:700;">IMC / Edad</small><b style="color:${r.diagImc.col};">${fmt12(r.imc)} • P${fmt12(r.pImc)} (Z ${r.zImc > 0 ? "+" : ""}${fmt12(r.zImc, 2)})</b></div>
            <div class="nutri-idx-item"><small style="display:block; color:var(--ink-500); font-weight:700;">Clasificación OMS</small><b style="color:${r.diagImc.col};">${r.diagImc.txt}</b></div>
            <div class="nutri-idx-item"><small style="display:block; color:var(--ink-500); font-weight:700;">Talla / Edad</small><b style="color:${r.diagTalla.col};">P${fmt12(r.pTalla)} (Z ${r.zTalla > 0 ? "+" : ""}${fmt12(r.zTalla, 2)}) • ${r.diagTalla.txt}</b></div>
        `;
    };

    window.guardarControlPediatria12 = function (e) {
        e.preventDefault();
        const { db, p } = obtenerDBYPac12();
        if (!p) return;
        const sexo = document.getElementById("pedSexo12")?.value || p.sexoBiologico || "F";
        const edadAnios = num12(document.getElementById("pedEdad12")?.value);
        const peso = num12(document.getElementById("pedPeso12")?.value);
        const talla = num12(document.getElementById("pedTalla12")?.value);
        const r = calcularOmsPediatria12({ sexo, edadAnios, peso, talla });
        if (!r) return;

        p.sexoBiologico = sexo;
        p.pediatriaNutri.push({
            id: Date.now(),
            fecha: document.getElementById("pedFec12")?.value || hoy12(),
            peso, talla,
            ...r,
            nota: (document.getElementById("pedNota12")?.value || "").trim()
        });
        guardarDatosConsultorioCDM(db);
        toast12(`👶 Control pediátrico guardado (IMC P${fmt12(r.pImc)}).`);
        renderTabNinosEmbarazoExt12();
    };

    window.eliminarControlPediatria12 = function (idC) {
        if (!confirm("🗑️ ¿Eliminar este control pediátrico?")) return;
        const { db, p } = obtenerDBYPac12();
        if (!p) return;
        p.pediatriaNutri = p.pediatriaNutri.filter(x => Number(x.id) !== Number(idC));
        guardarDatosConsultorioCDM(db);
        renderTabNinosEmbarazoExt12();
    };

    window.imprimirInformePediatriaA4_12 = function () {
        const { p } = obtenerDBYPac12();
        if (!p || !p.pediatriaNutri.length) return;
        const lic = typeof obtenerLicenciaConfigCDM === "function" ? obtenerLicenciaConfigCDM() : { nombreEntidad: "Consultorio" };
        const asc = [...p.pediatriaNutri].sort((a, b) => String(a.fecha || "").localeCompare(String(b.fecha || "")));
        imprimirA4Ext12(`
            <div style="border-bottom:2.5px solid #16a34a; padding-bottom:0.7rem; margin-bottom:0.9rem; display:flex; justify-content:space-between;">
                <div>
                    <div style="font-size:0.7rem; font-weight:800; color:#16a34a;">EVALUACIÓN PEDIÁTRICA — REFERENCIA OMS</div>
                    <h2 style="margin:2px 0;">${esc12(p.apellido)}, ${esc12(p.nombre)}</h2>
                    <small>${esc12(lic.nombreEntidad)}</small>
                </div>
                <div style="text-align:right; font-size:0.8rem;"><b>Emisión:</b> ${new Date().toLocaleDateString("es-AR")}</div>
            </div>
            <div style="margin-bottom:0.9rem;">${construirCurvaOmsImcSVG12(p.sexoBiologico, asc)}</div>
            <table>
                <thead><tr><th>Fecha</th><th>Edad</th><th>Peso / Talla</th><th>IMC (Percentil / Z)</th><th>Talla/Edad (Percentil)</th><th>Diagnóstico</th></tr></thead>
                <tbody>
                    ${[...asc].reverse().map(c => `<tr><td><b>${esc12(c.fecha)}</b></td><td>${fmt12(c.edadAnios)} años</td><td>${fmt12(c.peso)} kg / ${c.talla} cm</td><td><b>${fmt12(c.imc)}</b> (P${fmt12(c.pImc)} / Z ${fmt12(c.zImc, 2)})</td><td>P${fmt12(c.pTalla)} (Z ${fmt12(c.zTalla, 2)})</td><td>${esc12(c.diagImc?.txt || "-")}</td></tr>`).join("")}
                </tbody>
            </table>
        `);
    };

    window.recalcEmbarazoLive12 = function () {
        const box = document.getElementById("embPreviewLive12");
        if (!box) return;
        const pesoPre = num12(document.getElementById("embPesoPre12")?.value);
        const talla = num12(document.getElementById("embTalla12")?.value);
        const tipo = document.getElementById("embTipo12")?.value || "unico";
        const sem = num12(document.getElementById("embSem12")?.value);
        const pesoAct = num12(document.getElementById("embPesoAct12")?.value);

        if (!pesoPre || !talla) {
            box.innerHTML = `<div class="nutri-idx-item">Cargá Peso pregestacional y Talla para ver los rangos IOM.</div>`;
            return;
        }
        const imcPre = Math.round((pesoPre / Math.pow(talla / 100, 2)) * 10) / 10;
        const rng = obtenerRangosEmbarazoIOM12(imcPre, tipo);
        const extraKcal = sem <= 13 ? "+0 kcal (1° trim.)" : (sem <= 27 ? "+340 kcal/día (2° trim.)" : "+452 kcal/día (3° trim.)");

        let htmlEstado = `<div class="nutri-idx-item"><small style="display:block; color:var(--ink-500); font-weight:700;">Ganancia actual</small><span>Cargá peso actual</span></div>`;
        if (sem && pesoAct) {
            const gan = Math.round((pesoAct - pesoPre) * 10) / 10;
            const esp = rangoGananciaParaSemana12(rng, sem);
            let txt = "Adecuada ✓", col = "#10b981";
            if (gan < esp.min) { txt = "Por debajo"; col = "#0284c7"; }
            else if (gan > esp.max) { txt = "Por encima"; col = "#f59e0b"; }
            htmlEstado = `<div class="nutri-idx-item"><small style="display:block; color:var(--ink-500); font-weight:700;">Sem. ${sem}: ${gan > 0 ? "+" : ""}${fmt12(gan)} kg</small><b style="color:${col};">${txt} (esp: +${fmt12(esp.min)} a +${fmt12(esp.max)} kg)</b></div>`;
        }

        box.innerHTML = `
            <div class="nutri-idx-item"><small style="display:block; color:var(--ink-500); font-weight:700;">IMC Pregestacional</small><b>${fmt12(imcPre)} (${rng.cat})</b></div>
            <div class="nutri-idx-item"><small style="display:block; color:var(--ink-500); font-weight:700;">Meta Total 40 sem.</small><b style="color:#db2777;">+${fmt12(rng.min40)} a +${fmt12(rng.max40)} kg</b></div>
            ${htmlEstado}
            <div class="nutri-idx-item"><small style="display:block; color:var(--ink-500); font-weight:700;">Adicional energético</small><b>${extraKcal}</b></div>
        `;
    };

    window.guardarControlEmbarazo12 = function (e) {
        e.preventDefault();
        const { db, p } = obtenerDBYPac12();
        if (!p) return;
        const pesoPre = num12(document.getElementById("embPesoPre12")?.value);
        const talla = num12(document.getElementById("embTalla12")?.value);
        const tipo = document.getElementById("embTipo12")?.value || "unico";
        const sem = Math.round(num12(document.getElementById("embSem12")?.value) || 0);
        const pesoAct = num12(document.getElementById("embPesoAct12")?.value);
        if (!pesoPre || !talla || !sem || !pesoAct) return;

        const imcPre = Math.round((pesoPre / Math.pow(talla / 100, 2)) * 10) / 10;
        const rng = obtenerRangosEmbarazoIOM12(imcPre, tipo);
        const esp = rangoGananciaParaSemana12(rng, sem);
        const gan = Math.round((pesoAct - pesoPre) * 10) / 10;
        let estadoTxt = "Adecuada ✓", colEstado = "#10b981";
        if (gan < esp.min) { estadoTxt = "Por debajo"; colEstado = "#0284c7"; }
        else if (gan > esp.max) { estadoTxt = "Por encima"; colEstado = "#f59e0b"; }

        p.embarazoNutri.pesoPre = pesoPre;
        p.embarazoNutri.talla = talla;
        p.embarazoNutri.tipo = tipo;
        p.embarazoNutri.controles.push({
            id: Date.now(),
            fecha: document.getElementById("embFec12")?.value || hoy12(),
            semana: sem,
            pesoActual: pesoAct,
            ganancia: gan,
            minEsp: esp.min,
            maxEsp: esp.max,
            estadoTxt, colEstado,
            nota: (document.getElementById("embNota12")?.value || "").trim()
        });
        guardarDatosConsultorioCDM(db);
        toast12(`🤰 Control de semana ${sem} guardado (${estadoTxt}).`);
        renderTabNinosEmbarazoExt12();
    };

    window.eliminarControlEmbarazo12 = function (idC) {
        if (!confirm("🗑️ ¿Eliminar este control gestacional?")) return;
        const { db, p } = obtenerDBYPac12();
        if (!p) return;
        p.embarazoNutri.controles = p.embarazoNutri.controles.filter(x => Number(x.id) !== Number(idC));
        guardarDatosConsultorioCDM(db);
        renderTabNinosEmbarazoExt12();
    };

    window.imprimirInformeEmbarazoA4_12 = function () {
        const { p } = obtenerDBYPac12();
        if (!p || !p.embarazoNutri?.controles?.length) return;
        const emb = p.embarazoNutri;
        const lic = typeof obtenerLicenciaConfigCDM === "function" ? obtenerLicenciaConfigCDM() : { nombreEntidad: "Consultorio" };
        imprimirA4Ext12(`
            <div style="border-bottom:2.5px solid #db2777; padding-bottom:0.7rem; margin-bottom:0.9rem; display:flex; justify-content:space-between;">
                <div>
                    <div style="font-size:0.7rem; font-weight:800; color:#db2777;">CONTROL NUTRICIONAL GESTACIONAL (IOM)</div>
                    <h2 style="margin:2px 0;">${esc12(p.apellido)}, ${esc12(p.nombre)}</h2>
                    <small>${esc12(lic.nombreEntidad)} • Peso pregest.: <b>${fmt12(emb.pesoPre)} kg</b> • Talla: <b>${emb.talla} cm</b></small>
                </div>
                <div style="text-align:right; font-size:0.8rem;"><b>Emisión:</b> ${new Date().toLocaleDateString("es-AR")}</div>
            </div>
            <div style="margin-bottom:0.9rem;">${construirCurvaEmbarazoSVG12(emb)}</div>
            <table>
                <thead><tr><th>Fecha</th><th>Semana</th><th>Peso Actual</th><th>Ganancia</th><th>Rango Esperado</th><th>Estado</th><th>Nota</th></tr></thead>
                <tbody>
                    ${[...emb.controles].sort((a, b) => b.semana - a.semana).map(c => `<tr><td><b>${esc12(c.fecha)}</b></td><td>Sem. ${c.semana}</td><td>${fmt12(c.pesoActual)} kg</td><td><b>${c.ganancia > 0 ? "+" : ""}${fmt12(c.ganancia)} kg</b></td><td>+${fmt12(c.minEsp)} a +${fmt12(c.maxEsp)} kg</td><td>${esc12(c.estadoTxt)}</td><td>${esc12(c.nota || "-")}</td></tr>`).join("")}
                </tbody>
            </table>
        `);
    };

    // =====================================================================
    // E. INYECCIÓN AUTOMÁTICA EN EL MODAL CLÍNICO (SIN TOCAR EL CÓDIGO BASE)
    // =====================================================================
    window.abrirTabNutriPlus12 = function (tabKey) {
        extState.tabCustom = tabKey;
        const modal = document.getElementById("modalSuiteClinicaProCDM");
        if (!modal) return;
        modal.querySelectorAll(".clin-tabs .clin-tab").forEach(b => {
            const esEste = b.dataset.npTab === tabKey;
            b.classList.toggle("active", esEste);
            b.style.background = esEste ? "#16a34a" : "";
        });
        if (tabKey === "cuest_nutri") renderTabCuestionariosExt12();
        else if (tabKey === "ninos_emb_nutri") renderTabNinosEmbarazoExt12();
    };

    function actualizarContadoresTabsExtra12() {
        const { p } = obtenerDBYPac12();
        if (!p) return;
        const bC = document.querySelector('#modalSuiteClinicaProCDM .clin-tab[data-np-tab="cuest_nutri"]');
        if (bC) bC.textContent = `📝 Cuestionarios (${p.cuestionariosNutri.length})`;
    }

    let aplicando12 = false;
    function aplicarMejorasModalClinica12() {
        if (aplicando12) return;
        const modal = document.getElementById("modalSuiteClinicaProCDM");
        if (!modal || modal.classList.contains("hidden")) return;

        aplicando12 = true;
        try {
            inyectarCSSNutriPlus12();
            const { p } = obtenerDBYPac12();

            // 1. Subida directa de archivos en Estudios (todas las especialidades)
            inyectarUploaderEnDocumentos12(modal);

            // 2. Funciones exclusivas de Nutrición
            if (esNutricionPac12(p)) {
                const tabsBar = modal.querySelector(".clin-tabs");
                if (tabsBar && !tabsBar.querySelector('[data-np-tab="cuest_nutri"]')) {
                    const btnHab = tabsBar.querySelector('button[onclick*="habitos_nutri"]');

                    const bCuest = document.createElement("button");
                    bCuest.type = "button";
                    bCuest.className = "clin-tab";
                    bCuest.dataset.npTab = "cuest_nutri";
                    bCuest.textContent = `📝 Cuestionarios (${p.cuestionariosNutri.length})`;
                    bCuest.onclick = () => abrirTabNutriPlus12("cuest_nutri");

                    const bNE = document.createElement("button");
                    bNE.type = "button";
                    bNE.className = "clin-tab";
                    bNE.dataset.npTab = "ninos_emb_nutri";
                    bNE.textContent = `👶 Niños / 🤰 Embarazo`;
                    bNE.onclick = () => abrirTabNutriPlus12("ninos_emb_nutri");

                    if (btnHab) {
                        btnHab.insertAdjacentElement("afterend", bNE);
                        btnHab.insertAdjacentElement("afterend", bCuest);
                    } else {
                        tabsBar.appendChild(bCuest);
                        tabsBar.appendChild(bNE);
                    }
                }

                aplicarCamposVisiblesAntro12(modal);
            }
        } finally {
            aplicando12 = false;
        }
    }

    function instalarHooksClinicaPlus12() {
        if (typeof window.abrirSuiteClinicaPacientePro === "function" && !window.__cdmHookAbrirPlus12) {
            window.__cdmHookAbrirPlus12 = true;
            const _origAbrir = window.abrirSuiteClinicaPacientePro;
            window.abrirSuiteClinicaPacientePro = function (idPac, tabOpt) {
                extState.pacId = Number(idPac);
                extState.tabCustom = null;
                extState.subModoNE = "auto";
                const res = _origAbrir.apply(this, arguments);
                aplicarMejorasModalClinica12();
                observarModalClinica12();
                return res;
            };
        }

        if (typeof window.cambiarTabSuiteClinica === "function" && !window.__cdmHookCambiarPlus12) {
            window.__cdmHookCambiarPlus12 = true;
            const _origCambiar = window.cambiarTabSuiteClinica;
            window.cambiarTabSuiteClinica = function (tab) {
                extState.tabCustom = null;
                const res = _origCambiar.apply(this, arguments);
                aplicarMejorasModalClinica12();
                return res;
            };
        }
    }

    let __obsClinica12 = null;
    function observarModalClinica12() {
        const modal = document.getElementById("modalSuiteClinicaProCDM");
        if (!modal || __obsClinica12) return;
        __obsClinica12 = new MutationObserver(() => {
            if (!aplicando12 && !extState.tabCustom) {
                aplicarMejorasModalClinica12();
            }
        });
        __obsClinica12.observe(modal, { childList: true, subtree: false });
    }

    instalarHooksClinicaPlus12();
    document.addEventListener("DOMContentLoaded", instalarHooksClinicaPlus12);
})();
})();
// =========================================================================
// 13. NAVEGACIÓN PRO (4 GRUPOS + SUB-BARRA EN PC/MÓVIL) Y GUÍA DE COMIDAS 100% EDITABLE
//     - Cada profesional edita título, categorías y TODAS las comidas (incluidas las base)
//     - Guardado por comercio en db.configNutricion (sincronizado con MongoDB)
//     - Compatible con modo "profesional" y modo "paciente" (Portal del Usuario)
// =========================================================================
(function () {
    if (window.__cdmGuiaComidasNutri13) return;
    window.__cdmGuiaComidasNutri13 = true;

    const CATS_BASE_13 = [
        { key: "proteinas", label: "🥩 Proteínas", color: "#0284c7" },
        { key: "carbohidratos", label: "🍚 Carbohidratos", color: "#16a34a" },
        { key: "grasas", label: "🥑 Grasas Saludables", color: "#d97706" },
        { key: "desayuno", label: "☕ Desayunos / Meriendas", color: "#7c3aed" },
        { key: "platos", label: "🍽️ Almuerzos / Cenas", color: "#0d9488" },
        { key: "snacks", label: "🍎 Snacks / Entreno", color: "#db2777" }
    ];

    const TAGS_COMIDAS_13 = ["Sin TACC", "Vegetariano", "Alto en Proteína", "Rápido", "Pre/Post Entreno"];

    const COMIDAS_BASE_13 = [
        // PROTEÍNAS
        { id: "b_p1", cat: "proteinas", nombre: "Pechuga de pollo a la plancha", porcion: "150 g cocidos", kcal: 245, prot: 46, carb: 0, gras: 5, tags: ["Sin TACC", "Alto en Proteína", "Rápido"], desc: "Proteína magra de alto valor biológico. Ideal condimentada con limón, pimentón y hierbas.", visiblePaciente: true },
        { id: "b_p2", cat: "proteinas", nombre: "Huevos enteros + claras", porcion: "2 huevos + 2 claras", kcal: 175, prot: 20, carb: 1, gras: 10, tags: ["Sin TACC", "Vegetariano", "Alto en Proteína", "Rápido"], desc: "Versátil para revueltos, omelette o duro. Aporta colina, vitamina D y proteína completa.", visiblePaciente: true },
        { id: "b_p3", cat: "proteinas", nombre: "Carne vacuna magra (peceto / lomo / cuadril)", porcion: "150 g cocidos", kcal: 255, prot: 41, carb: 0, gras: 9, tags: ["Sin TACC", "Alto en Proteína"], desc: "Fuente excelente de hierro hemo, zinc y vitamina B12.", visiblePaciente: true },
        { id: "b_p4", cat: "proteinas", nombre: "Filet de merluza / pescado blanco", porcion: "180 g cocidos", kcal: 180, prot: 36, carb: 0, gras: 3, tags: ["Sin TACC", "Alto en Proteína", "Rápido"], desc: "Muy liviano y de fácil digestión. Ideal para la cena al horno con vegetales.", visiblePaciente: true },
        { id: "b_p5", cat: "proteinas", nombre: "Atún al natural (lata escurrida)", porcion: "1 lata (120 g)", kcal: 135, prot: 30, carb: 0, gras: 1, tags: ["Sin TACC", "Alto en Proteína", "Rápido"], desc: "Recurso práctico para resolver ensaladas, tartas o sándwiches sin cocinar.", visiblePaciente: true },
        { id: "b_p6", cat: "proteinas", nombre: "Yogur natural o griego descremado", porcion: "200 g (1 pote)", kcal: 120, prot: 14, carb: 10, gras: 2, tags: ["Sin TACC", "Vegetariano", "Rápido"], desc: "Aporta probióticos, calcio y proteína de buena saciedad para desayunos o colaciones.", visiblePaciente: true },
        { id: "b_p7", cat: "proteinas", nombre: "Queso Port Salut light / Ricota magra", porcion: "60 g (1 porción)", kcal: 125, prot: 14, carb: 2, gras: 7, tags: ["Sin TACC", "Vegetariano", "Rápido"], desc: "Fácil de sumar en tostadas, omelettes, rellenos de tartas o ensaladas.", visiblePaciente: true },
        { id: "b_p8", cat: "proteinas", nombre: "Tofu firme / Soja texturizada hidratada", porcion: "150 g", kcal: 165, prot: 18, carb: 5, gras: 8, tags: ["Sin TACC", "Vegetariano", "Alto en Proteína"], desc: "Proteína vegetal completa. Saltear con salsa de soja, ajo y jengibre.", visiblePaciente: true },

        // CARBOHIDRATOS
        { id: "b_c1", cat: "carbohidratos", nombre: "Avena arrollada tradicional", porcion: "40 g (4 cdas)", kcal: 150, prot: 5, carb: 27, gras: 3, tags: ["Vegetariano", "Rápido", "Pre/Post Entreno"], desc: "Rica en fibra soluble (betaglucanos). Excelente para saciedad y energía sostenida.", visiblePaciente: true },
        { id: "b_c2", cat: "carbohidratos", nombre: "Arroz yamaní o integral cocido", porcion: "150 g cocidos", kcal: 185, prot: 4, carb: 39, gras: 1.5, tags: ["Sin TACC", "Vegetariano", "Pre/Post Entreno"], desc: "Carbohidrato complejo de absorción gradual, ideal para acompañar proteínas en almuerzos.", visiblePaciente: true },
        { id: "b_c3", cat: "carbohidratos", nombre: "Papa o batata al horno / hervida", porcion: "180 g cocidos", kcal: 160, prot: 3, carb: 37, gras: 0.2, tags: ["Sin TACC", "Vegetariano", "Pre/Post Entreno"], desc: "Muy saciante, rica en potasio y de excelente tolerancia digestiva.", visiblePaciente: true },
        { id: "b_c4", cat: "carbohidratos", nombre: "Lentejas o garbanzos cocidos", porcion: "150 g cocidos", kcal: 195, prot: 13, carb: 33, gras: 1.5, tags: ["Sin TACC", "Vegetariano"], desc: "Combinan carbohidratos de bajo índice glucémico, fibra y proteína vegetal.", visiblePaciente: true },
        { id: "b_c5", cat: "carbohidratos", nombre: "Pan integral / masa madre", porcion: "2 rebanadas (60 g)", kcal: 150, prot: 6, carb: 28, gras: 2, tags: ["Vegetariano", "Rápido"], desc: "Elegir versiones con harina integral como primer ingrediente.", visiblePaciente: true },
        { id: "b_c6", cat: "carbohidratos", nombre: "Quinoa cocida", porcion: "150 g cocidos", kcal: 180, prot: 6.5, carb: 32, gras: 3, tags: ["Sin TACC", "Vegetariano"], desc: "Pseudocereal libre de gluten con buena densidad nutricional para bowls y ensaladas.", visiblePaciente: true },
        { id: "b_c7", cat: "carbohidratos", nombre: "Fruta fresca de estación (banana / manzana)", porcion: "1 unidad mediana", kcal: 95, prot: 1, carb: 24, gras: 0.3, tags: ["Sin TACC", "Vegetariano", "Rápido", "Pre/Post Entreno"], desc: "Aporta agua, fibra, vitaminas y energía rápida antes de entrenar.", visiblePaciente: true },

        // GRASAS SALUDABLES
        { id: "b_g1", cat: "grasas", nombre: "Palta fresca", porcion: "½ unidad chica (60 g)", kcal: 100, prot: 1.2, carb: 5, gras: 9, tags: ["Sin TACC", "Vegetariano", "Rápido"], desc: "Grasas monoinsaturadas cardio-saludables, potasio y fibra.", visiblePaciente: true },
        { id: "b_g2", cat: "grasas", nombre: "Aceite de oliva extra virgen (en crudo)", porcion: "1 cda sopera (10 ml)", kcal: 90, prot: 0, carb: 0, gras: 10, tags: ["Sin TACC", "Vegetariano", "Rápido"], desc: "Ideal para condimentar ensaladas y vegetales cocidos en crudo.", visiblePaciente: true },
        { id: "b_g3", cat: "grasas", nombre: "Frutos secos (nueces / almendras)", porcion: "20 g (1 puñado chico)", kcal: 125, prot: 4, carb: 4, gras: 11, tags: ["Sin TACC", "Vegetariano", "Rápido"], desc: "Aportan omega-3 vegetal, magnesio y gran poder saciante.", visiblePaciente: true },
        { id: "b_g4", cat: "grasas", nombre: "Pasta de maní 100% natural (sin azúcar)", porcion: "1 cda (15 g)", kcal: 95, prot: 4, carb: 3, gras: 8, tags: ["Sin TACC", "Vegetariano", "Rápido", "Pre/Post Entreno"], desc: "Verificar en ingredientes que diga únicamente 'maní tostado'.", visiblePaciente: true },
        { id: "b_g5", cat: "grasas", nombre: "Mix de semillas (chía, lino, girasol)", porcion: "1 cda (12 g)", kcal: 65, prot: 2.5, carb: 4, gras: 5, tags: ["Sin TACC", "Vegetariano", "Rápido"], desc: "Sumar molidas o hidratadas en yogur, ensaladas o avena para mejorar la absorción de omega-3.", visiblePaciente: true },
        { id: "b_g6", cat: "grasas", nombre: "Aceitunas verdes o negras", porcion: "8 unidades (30 g)", kcal: 45, prot: 0.4, carb: 1, gras: 4.5, tags: ["Sin TACC", "Vegetariano", "Rápido"], desc: "Excelente opción baja en calorías para sumar sabor y grasas buenas a ensaladas.", visiblePaciente: true },

        // DESAYUNOS Y MERIENDAS
        { id: "b_d1", cat: "desayuno", nombre: "Tostadas integrales con palta y huevo", porcion: "2 rebanadas + ¼ palta + 2 huevos", kcal: 390, prot: 20, carb: 31, gras: 20, tags: ["Vegetariano", "Alto en Proteína", "Rápido"], desc: "Desayuno completo y súper saciante. Se puede usar pan sin TACC si es necesario.", visiblePaciente: true },
        { id: "b_d2", cat: "desayuno", nombre: "Bowl de yogur, avena, fruta y semillas", porcion: "1 yogur + 3 cdas avena + 1 fruta + 1 cda semillas", kcal: 340, prot: 19, carb: 48, gras: 8, tags: ["Sin TACC", "Vegetariano", "Rápido", "Pre/Post Entreno"], desc: "Equilibrio ideal de proteína, carbohidrato y fibra. Usar avena certificada para Sin TACC.", visiblePaciente: true },
        { id: "b_d3", cat: "desayuno", nombre: "Panqueque proteico de avena y banana", porcion: "1 banana + 2 huevos + 40 g avena", kcal: 395, prot: 19, carb: 53, gras: 12, tags: ["Vegetariano", "Pre/Post Entreno", "Rápido"], desc: "Procesar todo y cocinar vuelta y vuelta en sartén antiadherente con canela.", visiblePaciente: true },
        { id: "b_d4", cat: "desayuno", nombre: "Licuado proteico post-entreno", porcion: "250 ml leche descr. + 1 banana + 3 cdas avena + 1 cda pasta maní", kcal: 390, prot: 17, carb: 56, gras: 11, tags: ["Vegetariano", "Rápido", "Pre/Post Entreno"], desc: "Recuperador rápido y práctico cuando no hay tiempo de sentarse a merendar.", visiblePaciente: true },

        // ALMUERZOS Y CENAS
        { id: "b_m1", cat: "platos", nombre: "Bowl de pollo, arroz yamaní, palta y vegetales", porcion: "150 g pollo + 120 g arroz + ¼ palta + ½ plato verdes", kcal: 510, prot: 50, carb: 40, gras: 16, tags: ["Sin TACC", "Alto en Proteína", "Pre/Post Entreno"], desc: "Plato modelo completo: proteína magra, energía limpia, fibra y grasa saludable.", visiblePaciente: true },
        { id: "b_m2", cat: "platos", nombre: "Carne magra al horno con calabaza y ensalada", porcion: "150 g carne + 200 g calabaza + ensalada + 1 cda oliva", kcal: 445, prot: 43, carb: 25, gras: 19, tags: ["Sin TACC", "Alto en Proteína"], desc: "Ideal para descenso de peso por su alto volumen de vegetales y gran saciedad.", visiblePaciente: true },
        { id: "b_m3", cat: "platos", nombre: "Merluza al horno con papas y brócoli", porcion: "180 g pescado + 150 g papa + brócoli + 1 cda oliva", kcal: 410, prot: 40, carb: 36, gras: 13, tags: ["Sin TACC", "Alto en Proteína"], desc: "Cena liviana y completa. Cocinar todo junto en placa con limón, ajo y perejil.", visiblePaciente: true },
        { id: "b_m4", cat: "platos", nombre: "Ensalada tibia de lentejas, huevo y palta", porcion: "150 g lentejas + 2 huevos + ¼ palta + tomate/rúcula", kcal: 455, prot: 27, carb: 42, gras: 20, tags: ["Sin TACC", "Vegetariano"], desc: "Opción vegetariana completa con excelente aporte de hierro, fibra y proteína.", visiblePaciente: true },
        { id: "b_m5", cat: "platos", nombre: "Omelette de espinaca y queso con tostada", porcion: "2 huevos + 2 claras + 50 g queso light + espinaca + 1 pan", kcal: 375, prot: 34, carb: 18, gras: 17, tags: ["Vegetariano", "Alto en Proteína", "Rápido"], desc: "Se prepara en menos de 10 minutos para cenas rápidas sin recurrir a delivery.", visiblePaciente: true },
        { id: "b_m6", cat: "platos", nombre: "Wok de tofu y vegetales con quinoa", porcion: "150 g tofu + 120 g quinoa + morrón/zucchini + 1 cda oliva", kcal: 435, prot: 24, carb: 38, gras: 20, tags: ["Sin TACC", "Vegetariano"], desc: "Salteado vegetal completo y colorido, apto celíacos y vegetarianos.", visiblePaciente: true },

        // SNACKS / ENTRENO
        { id: "b_s1", cat: "snacks", nombre: "Tortitas de arroz con queso y tomate", porcion: "2 tortitas + 2 cdas queso untable light + cherry", kcal: 165, prot: 8, carb: 22, gras: 5, tags: ["Sin TACC", "Vegetariano", "Rápido"], desc: "Colación salada liviana para cortar la tarde.", visiblePaciente: true },
        { id: "b_s2", cat: "snacks", nombre: "Banana con pasta de maní", porcion: "1 banana + 1 cda pasta de maní natural", kcal: 195, prot: 5, carb: 30, gras: 8, tags: ["Sin TACC", "Vegetariano", "Rápido", "Pre/Post Entreno"], desc: "Clásico pre-entreno 45–60 min antes de entrenar fuerza o deporte.", visiblePaciente: true },
        { id: "b_s3", cat: "snacks", nombre: "Yogur natural con almendras", porcion: "1 yogur natural + 15 g almendras", kcal: 210, prot: 16, carb: 12, gras: 10, tags: ["Sin TACC", "Vegetariano", "Rápido", "Alto en Proteína"], desc: "Alta saciedad para media mañana o media tarde.", visiblePaciente: true }
    ];

    const stGuia13 = {
        pacId: null,
        cat: "TODAS",
        tag: "TODAS",
        busq: "",
        soloFavs: false,
        verFormAdd: false,
        verConfigGuia: false,
        editId: null,
        contenedorActual: null,
        modoActual: "profesional"
    };

    function esc13(s) {
        return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    }
    function escJs13(s) {
        return esc13(String(s ?? "").replace(/\\/g, "\\\\").replace(/'/g, "\\'"));
    }
    function norm13(s) {
        return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
    }
    function toast13(msg) {
        if (typeof mostrarToast === "function") mostrarToast(msg);
    }

    function obtenerDB13() {
        if (typeof obtenerDatosConsultorioCDM !== "function") return null;
        const db = obtenerDatosConsultorioCDM();
        if (!db.configNutricion || typeof db.configNutricion !== "object") db.configNutricion = {};

        // Metadatos editables de la guía
        if (!db.configNutricion.guiaComidasMeta || typeof db.configNutricion.guiaComidasMeta !== "object") {
            db.configNutricion.guiaComidasMeta = {
                titulo: "Guía de Comidas y Alimentos Recomendados",
                subtitulo: "Opciones recomendadas con porción y macros para armar y variar tus comidas."
            };
        }

        // Categorías editables por comercio
        if (!Array.isArray(db.configNutricion.categoriasComidas) || db.configNutricion.categoriasComidas.length === 0) {
            db.configNutricion.categoriasComidas = CATS_BASE_13.map(c => ({ ...c }));
        }

        // Catálogo unificado 100% editable (base + previas custom)
        if (!Array.isArray(db.configNutricion.catalogoComidas)) {
            const ocultas = new Set(db.configNutricion.comidasOcultas || []);
            const prevCustom = Array.isArray(db.configNutricion.comidasCustom) ? db.configNutricion.comidasCustom : [];
            const baseCopia = COMIDAS_BASE_13.map(b => ({
                ...b,
                tags: [...b.tags],
                visiblePaciente: !ocultas.has(b.id)
            }));
            const customCopia = prevCustom.map(c => ({
                ...c,
                tags: Array.isArray(c.tags) ? [...c.tags] : [],
                visiblePaciente: c.visiblePaciente !== false,
                esPropia: true
            }));
            db.configNutricion.catalogoComidas = [...customCopia, ...baseCopia];
        }

        return db;
    }

    function obtenerFavsLocal13() {
        try {
            const arr = JSON.parse(localStorage.getItem("cdm_comidas_favs_v1") || "[]");
            return new Set(Array.isArray(arr) ? arr : []);
        } catch { return new Set(); }
    }

    function guardarFavsLocal13(setFavs) {
        try { localStorage.setItem("cdm_comidas_favs_v1", JSON.stringify(Array.from(setFavs))); } catch {}
    }

    function inyectarCSSGuiaComidas13() {
        if (document.getElementById("cdmCssGuiaComidas13")) return;
        const st = document.createElement("style");
        st.id = "cdmCssGuiaComidas13";
        st.textContent = `
            /* === NAVEGACIÓN CLÍNICA MODERNA: 4 GRUPOS + SUB-BARRA (PC Y MÓVIL) === */
            #modalSuiteClinicaProCDM .clin-tabs.has-pro-nav13 {
                display: none !important;
            }
            .clin-pronav13 {
                display: flex;
                flex-direction: column;
                gap: 0.45rem;
                margin-bottom: 0.85rem;
            }
            .clin-pronav13-main {
                display: grid;
                grid-template-columns: repeat(4, minmax(0, 1fr));
                gap: 5px;
                padding: 5px;
                background: var(--surface-subtle, #f1f5f9);
                border: 1.5px solid var(--line, #e2e8f0);
                border-radius: 15px;
            }
            .clin-pronav13-main.cols-flat {
                grid-template-columns: repeat(auto-fit, minmax(110px, 1fr));
            }
            .clin-pronav13-mbtn {
                border: none;
                background: transparent;
                color: var(--ink-600, #475569);
                border-radius: 11px;
                padding: 0.54rem 0.6rem;
                font-size: 0.8rem;
                font-weight: 800;
                cursor: pointer;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                gap: 0.42rem;
                transition: all 0.16s ease;
                white-space: nowrap;
                min-width: 0;
            }
            .clin-pronav13-mbtn i {
                font-size: 1.05rem;
                line-height: 1;
                flex-shrink: 0;
            }
            .clin-pronav13-mbtn:hover:not(.active) {
                background: rgba(15, 23, 42, 0.05);
                color: var(--ink-900, #0f172a);
            }
            .clin-pronav13-mbtn.active {
                background: var(--cons-p, #16a34a);
                color: var(--cons-on-p, #ffffff);
                box-shadow: 0 5px 14px -4px rgba(15, 23, 42, 0.32);
            }
            .clin-pronav13-mbtn .lbl-short { display: none; }

            .clin-pronav13-sub {
                display: flex;
                align-items: center;
                gap: 0.35rem;
                flex-wrap: wrap;
                padding: 0.15rem 0.2rem 0.55rem;
                border-bottom: 1.5px solid var(--line, #e2e8f0);
            }
            .clin-pronav13-sbtn {
                border: 1.5px solid transparent;
                background: transparent;
                color: var(--ink-600, #475569);
                border-radius: 999px;
                padding: 0.34rem 0.78rem;
                font-size: 0.76rem;
                font-weight: 700;
                cursor: pointer;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                gap: 0.36rem;
                transition: all 0.15s ease;
            }
            .clin-pronav13-sbtn i { font-size: 0.92rem; line-height: 1; }
            .clin-pronav13-sbtn:hover:not(.active) {
                background: var(--surface-subtle, #f1f5f9);
                color: var(--ink-900, #0f172a);
            }
            .clin-pronav13-sbtn.active {
                background: var(--surface-solid, #ffffff);
                border-color: var(--cons-p, #16a34a);
                color: var(--cons-p, #16a34a);
                font-weight: 800;
                box-shadow: 0 2px 8px rgba(15, 23, 42, 0.08);
            }
            .clin-pronav13-cnt {
                font-size: 0.66rem;
                font-weight: 800;
                padding: 1px 6px;
                border-radius: 999px;
                background: var(--surface-subtle, #e2e8f0);
                color: var(--ink-700, #334155);
                line-height: 1.3;
            }
            .clin-pronav13-sbtn.active .clin-pronav13-cnt {
                background: var(--cons-p, #16a34a);
                color: var(--cons-on-p, #ffffff);
            }
            .clin-pronav13-mbtn.active .clin-pronav13-cnt {
                background: rgba(255, 255, 255, 0.22);
                color: var(--cons-on-p, #ffffff);
            }

            @media (max-width: 720px) {
                .clin-pronav13-main { gap: 3px; padding: 4px; border-radius: 13px; }
                .clin-pronav13-main.cols-flat {
                    grid-template-columns: repeat(auto-fit, minmax(60px, 1fr));
                }
                .clin-pronav13-mbtn {
                    flex-direction: column;
                    gap: 3px;
                    padding: 0.45rem 0.2rem;
                    font-size: 0.66rem;
                    line-height: 1.1;
                    border-radius: 9px;
                }
                .clin-pronav13-mbtn i { font-size: 1.12rem; }
                .clin-pronav13-mbtn .lbl-full { display: none; }
                .clin-pronav13-mbtn .lbl-short {
                    display: block;
                    max-width: 100%;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }
                .clin-pronav13-sub {
                    display: grid;
                    grid-template-columns: repeat(2, minmax(0, 1fr));
                    gap: 0.35rem;
                    padding: 0.1rem 0 0.5rem;
                }
                .clin-pronav13-sbtn {
                    width: 100%;
                    padding: 0.42rem 0.45rem;
                    font-size: 0.73rem;
                    border-radius: 10px;
                    background: var(--surface-subtle, #f8fafc);
                    border-color: var(--line, #e2e8f0);
                }
            }

            /* === ESTILOS GUÍA DE COMIDAS 100% EDITABLE === */
            .gc13-wrap { display: flex; flex-direction: column; gap: 0.75rem; }
            .gc13-cats { display: flex; gap: 0.35rem; flex-wrap: wrap; }
            .gc13-cat-btn {
                border: 1.5px solid var(--line-strong, #cbd5e1);
                background: var(--surface-solid, #ffffff);
                color: var(--ink-700, #334155);
                border-radius: 999px; padding: 0.32rem 0.72rem;
                font-size: 0.74rem; font-weight: 800; cursor: pointer;
                transition: all 0.14s ease;
            }
            .gc13-cat-btn.active { background: #16a34a; border-color: #16a34a; color: #ffffff; box-shadow: 0 3px 10px rgba(22, 163, 74, 0.25); }
            .gc13-tools { display: flex; gap: 0.45rem; flex-wrap: wrap; align-items: center; }
            .gc13-grid {
                display: grid;
                grid-template-columns: repeat(auto-fill, minmax(min(100%, 290px), 1fr));
                gap: 0.75rem;
            }
            .gc13-card {
                background: var(--surface-solid, #ffffff);
                border: 1.5px solid var(--line, #e2e8f0);
                border-top: 4px solid #16a34a;
                border-radius: 15px; padding: 0.8rem 0.9rem;
                display: flex; flex-direction: column; gap: 0.48rem;
                transition: transform 0.16s ease, box-shadow 0.16s ease;
            }
            .gc13-card:hover { transform: translateY(-2px); box-shadow: 0 8px 20px -10px rgba(15, 23, 42, 0.18); }
            .gc13-card.is-hidden-pac { opacity: 0.6; border-style: dashed; }
            .gc13-macros-row {
                display: flex; gap: 0.32rem; flex-wrap: wrap; align-items: center;
                font-size: 0.71rem; font-weight: 800;
            }
            .gc13-m-pill { padding: 2px 7px; border-radius: 7px; display: inline-flex; align-items: center; gap: 3px; }
            .gc13-m-kcal { background: var(--surface-subtle, #f1f5f9); color: var(--ink-800, #1e293b); border: 1px solid var(--line, #e2e8f0); }
            .gc13-m-p { background: rgba(2, 132, 199, 0.12); color: #0369a1; }
            .gc13-m-c { background: rgba(22, 163, 74, 0.12); color: #15803d; }
            .gc13-m-g { background: rgba(245, 158, 11, 0.15); color: #b45309; }
            body[data-theme="dark"] .gc13-m-p { color: #38bdf8; }
            body[data-theme="dark"] .gc13-m-c { color: #4ade80; }
            body[data-theme="dark"] .gc13-m-g { color: #fbbf24; }
            .gc13-tags { display: flex; gap: 0.28rem; flex-wrap: wrap; }
            .gc13-tag {
                font-size: 0.64rem; font-weight: 700; padding: 1px 6px; border-radius: 999px;
                background: var(--surface-subtle, #f1f5f9); color: var(--ink-500, #64748b);
                border: 1px solid var(--line, #e2e8f0);
            }
            .gc13-card-foot {
                margin-top: auto; padding-top: 0.5rem; border-top: 1px solid var(--line, #e2e8f0);
                display: flex; gap: 0.32rem; flex-wrap: wrap; align-items: center; justify-content: space-between;
            }
            .gc13-add-box {
                background: rgba(22, 163, 74, 0.07);
                border: 1.5px solid rgba(22, 163, 74, 0.35);
                border-radius: 15px; padding: 0.85rem;
            }
            .gc13-cfg-box {
                background: rgba(2, 132, 199, 0.06);
                border: 1.5px solid rgba(2, 132, 199, 0.32);
                border-radius: 15px; padding: 0.85rem;
            }
            .gc13-cat-edit-row {
                display: flex; gap: 0.4rem; align-items: center; margin-bottom: 0.4rem;
            }
            .gc13-tag-chk {
                display: inline-flex; align-items: center; gap: 0.3rem;
                background: var(--surface-solid, #ffffff); border: 1px solid var(--line-strong, #cbd5e1);
                border-radius: 999px; padding: 0.22rem 0.6rem; font-size: 0.72rem; font-weight: 700; cursor: pointer;
            }
            .gc13-tag-chk input { width: 14px; height: 14px; min-height: auto !important; accent-color: #16a34a; }
        `;
        document.head.appendChild(st);
    }

    // =====================================================================
    // RENDER PRINCIPAL REUTILIZABLE (MODO "profesional" Y MODO "paciente")
    // =====================================================================
    window.renderizarGuiaComidasNutricionCDM = function (contenedor, opts = {}) {
        if (!contenedor) return;
        inyectarCSSGuiaComidas13();

        const modo = opts.modo === "paciente" ? "paciente" : "profesional";
        const esPro = modo === "profesional";
        const pacienteId = opts.pacienteId ?? stGuia13.pacId ?? null;
        stGuia13.contenedorActual = contenedor;
        stGuia13.modoActual = modo;
        if (pacienteId !== null) stGuia13.pacId = Number(pacienteId);

        const db = obtenerDB13();
        const meta = db?.configNutricion?.guiaComidasMeta || { titulo: "Guía de Comidas", subtitulo: "" };
        const cats = db?.configNutricion?.categoriasComidas || CATS_BASE_13;
        const todas = db?.configNutricion?.catalogoComidas || [];
        const favs = obtenerFavsLocal13();
        const q = norm13(stGuia13.busq);

        if (stGuia13.cat !== "TODAS" && !cats.some(c => c.key === stGuia13.cat)) {
            stGuia13.cat = "TODAS";
        }

        const visibles = todas.filter(item => {
            if (!esPro && item.visiblePaciente === false) return false;
            if (stGuia13.cat !== "TODAS" && item.cat !== stGuia13.cat) return false;
            if (stGuia13.tag !== "TODAS" && !(item.tags || []).includes(stGuia13.tag)) return false;
            if (!esPro && stGuia13.soloFavs && !favs.has(item.id)) return false;
            if (q && !norm13(`${item.nombre} ${item.desc} ${item.porcion} ${(item.tags || []).join(" ")}`).includes(q)) return false;
            return true;
        });

        const itemEdit = stGuia13.editId ? todas.find(x => x.id === stGuia13.editId) : null;
        const catColor = (k) => (cats.find(c => c.key === k)?.color || "#16a34a");
        const catLabel = (k) => (cats.find(c => c.key === k)?.label || k);

        contenedor.innerHTML = `
            <div class="gc13-wrap">
                <div class="clin-box" style="margin-bottom:0;">
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:0.55rem; flex-wrap:wrap; margin-bottom:0.65rem;">
                        <div>
                            <strong style="font-size:0.94rem;">🍽️ ${esc13(meta.titulo)} (${visibles.length})</strong>
                            <small style="display:block; color:var(--ink-500); font-size:0.74rem;">
                                ${esc13(meta.subtitulo || (esPro ? "Editá cualquier alimento, categoría o sumá tus propias recetas." : "Ideas recomendadas por tu profesional."))}
                            </small>
                        </div>
                        <div style="display:flex; gap:0.35rem; flex-wrap:wrap;">
                            ${esPro ? `
                                <button type="button" class="btn btn-ok btn-sm" onclick="gc13ToggleFormAdd()">
                                    ${stGuia13.verFormAdd ? "✕ Cerrar" : "➕ Agregar Comida"}
                                </button>
                                <button type="button" class="btn ${stGuia13.verConfigGuia ? "btn-primary" : "btn-ghost"} btn-sm" onclick="gc13ToggleConfigGuia()">
                                    ⚙️ Personalizar Guía
                                </button>
                                <button type="button" class="btn btn-secondary btn-sm" onclick="gc13ImprimirGuiaA4()">🖨️ PDF</button>
                                ${pacienteId ? `<button type="button" class="btn btn-whatsapp btn-sm" onclick="gc13EnviarGuiaCompletaWA()">📲 WA</button>` : ""}
                            ` : `
                                <button type="button" class="btn ${stGuia13.soloFavs ? "btn-primary" : "btn-ghost"} btn-sm" onclick="gc13ToggleSoloFavs()">
                                    ⭐ ${stGuia13.soloFavs ? "Viendo Favoritas" : `Favoritas (${favs.size})`}
                                </button>
                            `}
                        </div>
                    </div>

                    <!-- PANEL PERSONALIZAR TÍTULO Y CATEGORÍAS DE LA GUÍA -->
                    ${esPro && stGuia13.verConfigGuia ? `
                        <div class="gc13-cfg-box" style="margin-bottom:0.75rem;">
                            <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.6rem;">
                                <strong style="font-size:0.84rem; color:#0369a1;">⚙️ Personalizar Título y Categorías de tu Guía</strong>
                                <button type="button" class="btn btn-ghost btn-sm" style="font-size:0.72rem;" onclick="gc13RestaurarEjemplosBase()">↺ Restaurar ejemplos base</button>
                            </div>
                            <form onsubmit="gc13GuardarConfigGuia(event)">
                                <div class="grid-2" style="margin-bottom:0.6rem;">
                                    <div class="field"><label>Título de tu Guía *</label><input type="text" id="gcMetaTit13" required value="${esc13(meta.titulo)}"></div>
                                    <div class="field"><label>Descripción / Subtítulo</label><input type="text" id="gcMetaSub13" value="${esc13(meta.subtitulo || "")}"></div>
                                </div>

                                <small style="display:block; font-size:0.71rem; font-weight:800; color:var(--ink-600); margin-bottom:0.4rem;">CATEGORÍAS QUE OFRECÉS (podés cambiar los nombres, colores o agregar nuevas):</small>
                                <div id="gcCatsEditorList13" style="margin-bottom:0.55rem;">
                                    ${cats.map(c => `
                                        <div class="gc13-cat-edit-row" data-cat-key="${esc13(c.key)}">
                                            <input type="color" class="gc13-cat-col" value="${esc13(c.color || "#16a34a")}" style="width:38px; height:34px; padding:2px; cursor:pointer; flex-shrink:0;">
                                            <input type="text" class="gc13-cat-lbl" value="${esc13(c.label)}" required style="flex:1; min-height:34px; font-size:0.8rem;">
                                            ${cats.length > 1 ? `<button type="button" class="btn btn-danger btn-sm" style="min-height:34px; padding:0 8px;" onclick="gc13EliminarCategoria('${escJs13(c.key)}')" title="Quitar categoría">✕</button>` : ""}
                                        </div>
                                    `).join("")}
                                </div>

                                <div style="display:flex; gap:0.4rem; margin-bottom:0.65rem; flex-wrap:wrap;">
                                    <input type="text" id="gcNuevaCatNom13" placeholder="Nueva categoría (ej: 🌾 Sin TACC / 🥗 Viandas)..." style="flex:1; min-width:190px; min-height:34px; font-size:0.8rem;">
                                    <button type="button" class="btn btn-secondary btn-sm" onclick="gc13AgregarCategoria()">+ Sumar categoría</button>
                                </div>

                                <div style="display:flex; justify-content:flex-end; gap:0.4rem;">
                                    <button type="button" class="btn btn-ghost btn-sm" onclick="gc13ToggleConfigGuia()">Cancelar</button>
                                    <button type="submit" class="btn btn-primary btn-sm">💾 Guardar Personalización</button>
                                </div>
                            </form>
                        </div>
                    ` : ""}

                    <!-- FORMULARIO AGREGAR / EDITAR CUALQUIER COMIDA -->
                    ${esPro && stGuia13.verFormAdd ? `
                        <form id="gcFormEditComida13" class="gc13-add-box" style="margin-bottom:0.75rem;" onsubmit="gc13GuardarComida(event)">
                            <strong style="display:block; font-size:0.84rem; color:#15803d; margin-bottom:0.55rem;">
                                ${itemEdit ? `✏️ Editando: ${esc13(itemEdit.nombre)}` : "✨ Nueva Comida o Alimento (se guarda para tu consultorio y tus pacientes)"}
                            </strong>
                            <div class="grid-3" style="margin-bottom:0.55rem;">
                                <div class="field"><label>Nombre *</label><input type="text" id="gcNom13" required value="${esc13(itemEdit?.nombre || "")}" placeholder="Ej: Tarta de calabaza y ricota"></div>
                                <div class="field"><label>Categoría *</label>
                                    <select id="gcCat13">
                                        ${cats.map(c => `<option value="${esc13(c.key)}" ${(itemEdit?.cat || cats[0]?.key) === c.key ? "selected" : ""}>${esc13(c.label)}</option>`).join("")}
                                    </select>
                                </div>
                                <div class="field"><label>Porción de referencia *</label><input type="text" id="gcPor13" required value="${esc13(itemEdit?.porcion || "")}" placeholder="Ej: 1 porción / 150 g cocidos"></div>
                            </div>

                            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(110px, 1fr)); gap:0.5rem; margin-bottom:0.55rem;">
                                <div class="field"><label>Proteínas (g)</label><input type="number" step="0.5" min="0" id="gcProt13" value="${itemEdit?.prot ?? ""}" placeholder="Ej: 28" oninput="gc13AutoKcal()"></div>
                                <div class="field"><label>Carbos (g)</label><input type="number" step="0.5" min="0" id="gcCarb13" value="${itemEdit?.carb ?? ""}" placeholder="Ej: 35" oninput="gc13AutoKcal()"></div>
                                <div class="field"><label>Grasas (g)</label><input type="number" step="0.5" min="0" id="gcGras13" value="${itemEdit?.gras ?? ""}" placeholder="Ej: 12" oninput="gc13AutoKcal()"></div>
                                <div class="field"><label>Kcal (auto o manual)</label><input type="number" min="0" id="gcKcal13" value="${itemEdit?.kcal ?? ""}" placeholder="Auto"></div>
                            </div>

                            <div class="field" style="margin-bottom:0.55rem;">
                                <label>Preparación / Tip del profesional</label>
                                <input type="text" id="gcDesc13" value="${esc13(itemEdit?.desc || "")}" placeholder="Ej: Combinar con ensalada verde o 1 cda de semillas...">
                            </div>

                            <div style="display:flex; gap:0.35rem; flex-wrap:wrap; align-items:center; margin-bottom:0.6rem;">
                                <small style="font-size:0.71rem; font-weight:800; color:var(--ink-600);">Etiquetas:</small>
                                ${TAGS_COMIDAS_13.map(tg => `
                                    <label class="gc13-tag-chk">
                                        <input type="checkbox" class="gc13-tag-inp" value="${esc13(tg)}" ${(itemEdit?.tags || []).includes(tg) ? "checked" : ""}>
                                        <span>${tg}</span>
                                    </label>
                                `).join("")}
                            </div>

                            <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap;">
                                <label style="display:inline-flex; align-items:center; gap:0.4rem; font-size:0.78rem; font-weight:700; cursor:pointer;">
                                    <input type="checkbox" id="gcVisPac13" ${itemEdit ? (itemEdit.visiblePaciente !== false ? "checked" : "") : "checked"} style="width:16px; height:16px; min-height:auto;">
                                    👁️ Visible también para los usuarios / pacientes
                                </label>
                                <div style="display:flex; gap:0.4rem;">
                                    <button type="button" class="btn btn-ghost btn-sm" onclick="gc13ToggleFormAdd(true)">Cancelar</button>
                                    <button type="submit" class="btn btn-ok btn-sm">💾 ${itemEdit ? "Guardar Cambios" : "Guardar Comida"}</button>
                                </div>
                            </div>
                        </form>
                    ` : ""}

                    <!-- FILTROS POR CATEGORÍA -->
                    <div class="gc13-cats" style="margin-bottom:0.55rem;">
                        <button type="button" class="gc13-cat-btn ${stGuia13.cat === "TODAS" ? "active" : ""}" onclick="gc13SetFiltro('cat','TODAS')">🍽️ Todas</button>
                        ${cats.map(c => `
                            <button type="button" class="gc13-cat-btn ${stGuia13.cat === c.key ? "active" : ""}"
                                style="${stGuia13.cat === c.key ? `background:${c.color}; border-color:${c.color};` : ""}"
                                onclick="gc13SetFiltro('cat','${escJs13(c.key)}')">${esc13(c.label)}</button>
                        `).join("")}
                    </div>

                    <!-- BUSCADOR Y FILTRO DE ETIQUETAS -->
                    <div class="gc13-tools">
                        <input type="text" id="gcBusqInp13" value="${esc13(stGuia13.busq)}" placeholder="🔍 Buscar alimento, comida o ingrediente..."
                            style="flex:1; min-width:190px; min-height:35px; font-size:0.8rem;"
                            oninput="gc13SetFiltro('busq', this.value, true)">
                        <select style="width:auto; min-height:35px; font-size:0.78rem;" onchange="gc13SetFiltro('tag', this.value)">
                            <option value="TODAS">🏷️ Todas las etiquetas</option>
                            ${TAGS_COMIDAS_13.map(t => `<option value="${esc13(t)}" ${stGuia13.tag === t ? "selected" : ""}>${t}</option>`).join("")}
                        </select>
                    </div>
                </div>

                <!-- GRILLA DE COMIDAS (TODAS EDITABLES) -->
                ${visibles.length === 0 ? `
                    <div class="empty-box" style="padding:1.4rem;">No se encontraron comidas con ese filtro.</div>
                ` : `
                    <div class="gc13-grid">
                        ${visibles.map(it => {
                            const col = catColor(it.cat);
                            const oculta = it.visiblePaciente === false;
                            const esFav = favs.has(it.id);
                            return `
                                <div class="gc13-card ${oculta ? "is-hidden-pac" : ""}" style="border-top-color:${col};">
                                    <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:0.4rem;">
                                        <div>
                                            <div style="display:flex; gap:0.3rem; flex-wrap:wrap; margin-bottom:2px;">
                                                <span style="font-size:0.65rem; font-weight:800; color:${col};">${esc13(catLabel(it.cat))}</span>
                                                ${it.esPropia ? `<span class="badge badge-ok" style="font-size:0.6rem; padding:1px 6px;">⭐ ${esPro ? "Personalizada" : "De tu nutri"}</span>` : ""}
                                                ${esPro && oculta ? `<span class="badge badge-warn" style="font-size:0.6rem; padding:1px 6px;">🙈 Oculta a pacientes</span>` : ""}
                                            </div>
                                            <strong style="font-size:0.9rem; color:var(--ink-900); line-height:1.25; display:block;">${esc13(it.nombre)}</strong>
                                            <small style="color:var(--ink-500); font-size:0.73rem;">⚖️ ${esc13(it.porcion)}</small>
                                        </div>
                                        ${!esPro ? `
                                            <button type="button" class="btn btn-ghost btn-sm" style="min-height:28px; padding:0 7px; font-size:0.9rem;"
                                                onclick="gc13ToggleFav('${escJs13(it.id)}')" title="Guardar en favoritas">
                                                ${esFav ? "⭐" : "☆"}
                                            </button>
                                        ` : ""}
                                    </div>

                                    <div class="gc13-macros-row">
                                        <span class="gc13-m-pill gc13-m-kcal">🔥 ${Math.round(Number(it.kcal) || 0)} kcal</span>
                                        <span class="gc13-m-pill gc13-m-p">P: ${it.prot ?? 0}g</span>
                                        <span class="gc13-m-pill gc13-m-c">C: ${it.carb ?? 0}g</span>
                                        <span class="gc13-m-pill gc13-m-g">G: ${it.gras ?? 0}g</span>
                                    </div>

                                    ${it.desc ? `<div style="font-size:0.75rem; color:var(--ink-600); line-height:1.4;">${esc13(it.desc)}</div>` : ""}

                                    ${(it.tags || []).length ? `
                                        <div class="gc13-tags">
                                            ${it.tags.map(tg => `<span class="gc13-tag">${esc13(tg)}</span>`).join("")}
                                        </div>
                                    ` : ""}

                                    ${esPro ? `
                                        <div class="gc13-card-foot">
                                            ${pacienteId ? `
                                                <div style="display:flex; gap:0.25rem; align-items:center; flex:1; min-width:155px;">
                                                    <select id="gcSlot_${esc13(it.id)}" style="min-height:27px; font-size:0.7rem; padding:1px 5px; flex:1;">
                                                        <option value="desayuno" ${it.cat === "desayuno" ? "selected" : ""}>Desayuno</option>
                                                        <option value="colacionAM" ${it.cat === "snacks" ? "selected" : ""}>Colación AM</option>
                                                        <option value="almuerzo" ${it.cat !== "desayuno" && it.cat !== "snacks" ? "selected" : ""}>Almuerzo</option>
                                                        <option value="merienda">Merienda</option>
                                                        <option value="cena">Cena</option>
                                                    </select>
                                                    <button type="button" class="btn btn-ok btn-sm" style="min-height:27px; font-size:0.7rem; padding:0 8px;" onclick="gc13PasarAlPlan('${escJs13(it.id)}')">+ Plan</button>
                                                </div>
                                            ` : `<span></span>`}
                                            <div style="display:flex; gap:0.25rem;">
                                                <button type="button" class="btn btn-whatsapp btn-sm" style="min-height:27px; padding:0 7px; font-size:0.7rem;" onclick="gc13EnviarUnaWA('${escJs13(it.id)}')" title="Enviar por WhatsApp">WA</button>
                                                <button type="button" class="btn btn-ghost btn-sm" style="min-height:27px; padding:0 6px; font-size:0.72rem;" onclick="gc13EditarComida('${escJs13(it.id)}')" title="Editar nombre, porción, macros o tip">✏️</button>
                                                <button type="button" class="btn btn-ghost btn-sm" style="min-height:27px; padding:0 6px; font-size:0.72rem;" onclick="gc13ToggleVisiblePac('${escJs13(it.id)}')" title="${oculta ? "Mostrar a pacientes" : "Ocultar a pacientes"}">${oculta ? "👁️" : "🙈"}</button>
                                                <button type="button" class="btn btn-danger btn-sm" style="min-height:27px; padding:0 6px; font-size:0.72rem;" onclick="gc13EliminarComida('${escJs13(it.id)}')" title="Eliminar">🗑️</button>
                                            </div>
                                        </div>
                                    ` : ""}
                                </div>
                            `;
                        }).join("")}
                    </div>
                `}
            </div>
        `;
    };

    function refrescarGuiaActual13(mantenerFocoBusq = false) {
        if (!stGuia13.contenedorActual) return;
        const pos = mantenerFocoBusq ? document.getElementById("gcBusqInp13")?.selectionStart : null;
        window.renderizarGuiaComidasNutricionCDM(stGuia13.contenedorActual, {
            modo: stGuia13.modoActual,
            pacienteId: stGuia13.pacId
        });
        if (mantenerFocoBusq) {
            const inp = document.getElementById("gcBusqInp13");
            if (inp) { inp.focus(); if (typeof pos === "number") inp.setSelectionRange(pos, pos); }
        }
    }

    // --- ACCIONES DE PERSONALIZACIÓN Y EDICIÓN ---
    window.gc13SetFiltro = function (campo, val, mantenerFoco = false) {
        stGuia13[campo] = val;
        refrescarGuiaActual13(mantenerFoco);
    };

    window.gc13ToggleFormAdd = function (forzarCerrar = false) {
        if (forzarCerrar) { stGuia13.verFormAdd = false; stGuia13.editId = null; }
        else { stGuia13.verFormAdd = !stGuia13.verFormAdd; if (!stGuia13.verFormAdd) stGuia13.editId = null; }
        if (stGuia13.verFormAdd) stGuia13.verConfigGuia = false;
        refrescarGuiaActual13();
    };

    window.gc13ToggleConfigGuia = function () {
        stGuia13.verConfigGuia = !stGuia13.verConfigGuia;
        if (stGuia13.verConfigGuia) { stGuia13.verFormAdd = false; stGuia13.editId = null; }
        refrescarGuiaActual13();
    };

    window.gc13GuardarConfigGuia = function (e) {
        e.preventDefault();
        const db = obtenerDB13();
        if (!db) return;

        db.configNutricion.guiaComidasMeta = {
            titulo: (document.getElementById("gcMetaTit13")?.value || "").trim() || "Guía de Comidas y Alimentos Recomendados",
            subtitulo: (document.getElementById("gcMetaSub13")?.value || "").trim()
        };

        const nuevasCats = [];
        document.querySelectorAll("#gcCatsEditorList13 .gc13-cat-edit-row").forEach(row => {
            const key = row.dataset.catKey;
            const label = (row.querySelector(".gc13-cat-lbl")?.value || "").trim();
            const color = row.querySelector(".gc13-cat-col")?.value || "#16a34a";
            if (key && label) nuevasCats.push({ key, label, color });
        });
        if (nuevasCats.length) db.configNutricion.categoriasComidas = nuevasCats;

        guardarDatosConsultorioCDM(db);
        stGuia13.verConfigGuia = false;
        toast13("⚙️ Título y categorías de tu guía guardados.");
        refrescarGuiaActual13();
    };

    window.gc13AgregarCategoria = function () {
        const inp = document.getElementById("gcNuevaCatNom13");
        const label = (inp?.value || "").trim();
        if (!label) { toast13("⚠️ Escribí un nombre para la nueva categoría."); return; }
        const db = obtenerDB13();
        if (!db) return;
        const key = "cat_" + Date.now();
        db.configNutricion.categoriasComidas.push({ key, label, color: "#0284c7" });
        guardarDatosConsultorioCDM(db);
        toast13(`✅ Categoría "${label}" agregada.`);
        refrescarGuiaActual13();
    };

    window.gc13EliminarCategoria = function (key) {
        const db = obtenerDB13();
        if (!db) return;
        const cats = db.configNutricion.categoriasComidas;
        if (cats.length <= 1) return;
        if (!confirm("🗑️ ¿Quitar esta categoría? Las comidas que estaban ahí pasarán a la primera categoría.")) return;
        db.configNutricion.categoriasComidas = cats.filter(c => c.key !== key);
        const fallbackKey = db.configNutricion.categoriasComidas[0].key;
        db.configNutricion.catalogoComidas.forEach(it => { if (it.cat === key) it.cat = fallbackKey; });
        guardarDatosConsultorioCDM(db);
        refrescarGuiaActual13();
    };

    window.gc13RestaurarEjemplosBase = function () {
        if (!confirm("↺ ¿Volver a agregar los alimentos de ejemplo que hayas borrado? (Tus comidas propias NO se borran)")) return;
        const db = obtenerDB13();
        if (!db) return;
        const existentes = new Set(db.configNutricion.catalogoComidas.map(x => x.id));
        COMIDAS_BASE_13.forEach(b => {
            if (!existentes.has(b.id)) {
                db.configNutricion.catalogoComidas.push({ ...b, tags: [...b.tags], visiblePaciente: true });
            }
        });
        const catKeys = new Set(db.configNutricion.categoriasComidas.map(c => c.key));
        CATS_BASE_13.forEach(c => { if (!catKeys.has(c.key)) db.configNutricion.categoriasComidas.push({ ...c }); });
        guardarDatosConsultorioCDM(db);
        toast13("↺ Ejemplos base restaurados.");
        refrescarGuiaActual13();
    };

    window.gc13AutoKcal = function () {
        const p = parseFloat(document.getElementById("gcProt13")?.value) || 0;
        const c = parseFloat(document.getElementById("gcCarb13")?.value) || 0;
        const g = parseFloat(document.getElementById("gcGras13")?.value) || 0;
        const kEl = document.getElementById("gcKcal13");
        if (kEl && (p > 0 || c > 0 || g > 0)) {
            kEl.value = Math.round(p * 4 + c * 4 + g * 9);
        }
    };

    window.gc13GuardarComida = function (e) {
        e.preventDefault();
        const db = obtenerDB13();
        if (!db) return;

        const nombre = (document.getElementById("gcNom13")?.value || "").trim();
        const cat = document.getElementById("gcCat13")?.value || db.configNutricion.categoriasComidas[0]?.key || "platos";
        const porcion = (document.getElementById("gcPor13")?.value || "").trim();
        const prot = parseFloat(document.getElementById("gcProt13")?.value) || 0;
        const carb = parseFloat(document.getElementById("gcCarb13")?.value) || 0;
        const gras = parseFloat(document.getElementById("gcGras13")?.value) || 0;
        const kcalRaw = parseFloat(document.getElementById("gcKcal13")?.value);
        const kcal = !isNaN(kcalRaw) && kcalRaw > 0 ? Math.round(kcalRaw) : Math.round(prot * 4 + carb * 4 + gras * 9);
        const desc = (document.getElementById("gcDesc13")?.value || "").trim();
        const visiblePaciente = Boolean(document.getElementById("gcVisPac13")?.checked);
        const tags = Array.from(document.querySelectorAll(".gc13-tag-inp:checked")).map(x => x.value);

        if (!nombre) return;

        const obj = {
            id: stGuia13.editId || `com_${Date.now()}`,
            cat, nombre, porcion, kcal, prot, carb, gras, tags, desc, visiblePaciente,
            esPropia: true
        };

        if (stGuia13.editId) {
            const idx = db.configNutricion.catalogoComidas.findIndex(x => x.id === stGuia13.editId);
            if (idx >= 0) db.configNutricion.catalogoComidas[idx] = obj;
        } else {
            db.configNutricion.catalogoComidas.unshift(obj);
        }

        guardarDatosConsultorioCDM(db);
        stGuia13.verFormAdd = false;
        stGuia13.editId = null;
        toast13(`🍽️ "${nombre}" guardada en tu guía.`);
        refrescarGuiaActual13();
    };

    window.gc13EditarComida = function (id) {
        stGuia13.editId = id;
        stGuia13.verFormAdd = true;
        stGuia13.verConfigGuia = false;
        refrescarGuiaActual13();
        setTimeout(() => document.getElementById("gcFormEditComida13")?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 40);
    };

    window.gc13EliminarComida = function (id) {
        if (!confirm("🗑️ ¿Eliminar esta comida de tu guía?")) return;
        const db = obtenerDB13();
        if (!db) return;
        db.configNutricion.catalogoComidas = db.configNutricion.catalogoComidas.filter(x => x.id !== id);
        if (stGuia13.editId === id) { stGuia13.editId = null; stGuia13.verFormAdd = false; }
        guardarDatosConsultorioCDM(db);
        toast13("🗑️ Comida eliminada.");
        refrescarGuiaActual13();
    };

    window.gc13ToggleVisiblePac = function (id) {
        const db = obtenerDB13();
        if (!db) return;
        const item = db.configNutricion.catalogoComidas.find(x => x.id === id);
        if (!item) return;
        item.visiblePaciente = item.visiblePaciente === false;
        guardarDatosConsultorioCDM(db);
        toast13(item.visiblePaciente ? "👁️ Visible para pacientes." : "🙈 Oculta para pacientes.");
        refrescarGuiaActual13();
    };

    window.gc13ToggleFav = function (id) {
        const set = obtenerFavsLocal13();
        if (set.has(id)) set.delete(id);
        else set.add(id);
        guardarFavsLocal13(set);
        refrescarGuiaActual13();
    };

    window.gc13ToggleSoloFavs = function () {
        stGuia13.soloFavs = !stGuia13.soloFavs;
        refrescarGuiaActual13();
    };

    window.gc13PasarAlPlan = function (idComida) {
        const db = obtenerDB13();
        const p = db?.pacientes?.find(x => Number(x.id) === Number(stGuia13.pacId));
        if (!p) return;
        const item = db.configNutricion.catalogoComidas.find(x => x.id === idComida);
        if (!item) return;

        const slot = document.getElementById(`gcSlot_${idComida}`)?.value || "almuerzo";
        if (!p.planNutri || typeof p.planNutri !== "object") p.planNutri = {};
        const linea = `• ${item.nombre} (${item.porcion} — ${item.kcal} kcal | P:${item.prot}g C:${item.carb}g G:${item.gras}g)`;
        p.planNutri[slot] = p.planNutri[slot] ? `${p.planNutri[slot]}\n${linea}` : linea;

        guardarDatosConsultorioCDM(db);
        const nombresSlot = { desayuno: "Desayuno", colacionAM: "Colación AM", almuerzo: "Almuerzo", merienda: "Merienda", cena: "Cena" };
        toast13(`✅ "${item.nombre}" agregada a ${nombresSlot[slot] || slot} de ${p.nombre}.`);
    };

    window.gc13EnviarUnaWA = function (idComida) {
        const db = obtenerDB13();
        const item = db?.configNutricion?.catalogoComidas?.find(x => x.id === idComida);
        if (!item) return;
        const p = db?.pacientes?.find(x => Number(x.id) === Number(stGuia13.pacId));
        const tel = String(p?.whatsapp || "").replace(/\D/g, "");
        const msg = [
            `🍽️ *COMIDA RECOMENDADA: ${item.nombre}*`,
            `⚖️ Porción: ${item.porcion}`,
            `🔥 ${item.kcal} kcal | 🥩 P: ${item.prot}g | 🍚 C: ${item.carb}g | 🥑 G: ${item.gras}g`,
            item.desc ? `\n💡 ${item.desc}` : ""
        ].filter(Boolean).join("\n");
        window.open(tel ? `https://wa.me/${tel}?text=${encodeURIComponent(msg)}` : `https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank");
    };

    window.gc13EnviarGuiaCompletaWA = function () {
        const db = obtenerDB13();
        if (!db) return;
        const p = db.pacientes?.find(x => Number(x.id) === Number(stGuia13.pacId));
        const lic = typeof obtenerLicenciaConfigCDM === "function" ? obtenerLicenciaConfigCDM() : { nombreEntidad: "Nutrición" };
        const tel = String(p?.whatsapp || "").replace(/\D/g, "");
        const cats = db.configNutricion.categoriasComidas;
        const lista = db.configNutricion.catalogoComidas.filter(x => x.visiblePaciente !== false && (stGuia13.cat === "TODAS" || x.cat === stGuia13.cat)).slice(0, 14);
        if (!lista.length) return;

        const tituloCat = cats.find(c => c.key === stGuia13.cat)?.label || "Comidas";
        const msg = [
            `🥗 *${(db.configNutricion.guiaComidasMeta?.titulo || "GUÍA DE COMIDAS").toUpperCase()} (${tituloCat}) — ${lic.nombreEntidad}*`,
            p ? `Para: *${p.nombre} ${p.apellido}*\n` : "",
            ...lista.map(it => `• *${it.nombre}* (${it.porcion}) — ${it.kcal} kcal | P:${it.prot}g C:${it.carb}g G:${it.gras}g`)
        ].filter(Boolean).join("\n");
        window.open(tel ? `https://wa.me/${tel}?text=${encodeURIComponent(msg)}` : `https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank");
    };

    window.gc13ImprimirGuiaA4 = function () {
        const db = obtenerDB13();
        if (!db) return;
        const p = db.pacientes?.find(x => Number(x.id) === Number(stGuia13.pacId));
        const lic = typeof obtenerLicenciaConfigCDM === "function" ? obtenerLicenciaConfigCDM() : { nombreEntidad: "Consultorio Nutricional" };
        const meta = db.configNutricion.guiaComidasMeta;
        const cats = db.configNutricion.categoriasComidas;
        const activas = db.configNutricion.catalogoComidas.filter(x => x.visiblePaciente !== false);

        const bloques = cats.map(cat => {
            const deCat = activas.filter(x => x.cat === cat.key);
            if (!deCat.length) return "";
            return `
                <h4 style="margin:0.85rem 0 0.35rem; color:${cat.color};">${esc13(cat.label)}</h4>
                <table>
                    <thead><tr><th>Alimento / Comida</th><th>Porción</th><th>Kcal</th><th>P / C / G</th><th>Sugerencia</th></tr></thead>
                    <tbody>
                        ${deCat.map(it => `<tr><td><b>${esc13(it.nombre)}</b></td><td>${esc13(it.porcion)}</td><td>${it.kcal}</td><td>${it.prot}g / ${it.carb}g / ${it.gras}g</td><td>${esc13(it.desc || "-")}</td></tr>`).join("")}
                    </tbody>
                </table>
            `;
        }).join("");

        const html = `
            <div style="border-bottom:2.5px solid #16a34a; padding-bottom:0.7rem; margin-bottom:0.8rem; display:flex; justify-content:space-between;">
                <div>
                    <div style="font-size:0.7rem; font-weight:800; color:#16a34a;">${esc13(meta.titulo).toUpperCase()}</div>
                    <h2 style="margin:2px 0;">${esc13(lic.nombreEntidad)}</h2>
                    ${p ? `<small>Paciente: <b>${esc13(p.apellido)}, ${esc13(p.nombre)}</b></small>` : ""}
                </div>
                <div style="text-align:right; font-size:0.8rem;"><b>Fecha:</b> ${new Date().toLocaleDateString("es-AR")}</div>
            </div>
            ${bloques}
        `;
        if (typeof window.imprimirHojaA4Consultorio === "function") window.imprimirHojaA4Consultorio(html);
        else {
            const w = window.open("", "_blank");
            if (w) { w.document.write(`<html><head><title>Guía de Comidas</title><style>body{font-family:Arial,sans-serif;padding:20px;}table{width:100%;border-collapse:collapse;font-size:12px;}th,td{border:1px solid #cbd5e1;padding:5px;text-align:left;}</style></head><body>${html}</body></html>`); w.document.close(); w.print(); }
        }
    };

    // =====================================================================
    // NAVEGACIÓN CLÍNICA AGRUPADA (4 GRUPOS + SUB-BARRA PRO EN PC Y MÓVIL)
    // =====================================================================
    const GRUPOS_NUTRI_13 = [
        {
            id: "mediciones",
            icon: "ri-scales-3-line",
            label: "Mediciones",
            short: "Mediciones",
            items: [
                { key: "principal", icon: "ri-line-chart-line", label: "Control Comparativo", short: "Control" },
                { key: "calc_nutri", icon: "ri-calculator-line", label: "Fórmulas TMB / GET", short: "TMB / GET" },
                { key: "isak_nutri", icon: "ri-ruler-2-line", label: "ISAK / Somatocarta", short: "ISAK / Soma." },
                { key: "ninos_emb_nutri", icon: "ri-parent-line", label: "Niños y Embarazo", short: "Niños / Emb." }
            ]
        },
        {
            id: "plan",
            icon: "ri-restaurant-2-line",
            label: "Plan y Comidas",
            short: "Plan",
            items: [
                { key: "plan_nutri", icon: "ri-file-list-2-line", label: "Plan Alimentario", short: "Plan" },
                { key: "comidas_nutri", icon: "ri-book-open-line", label: "Guía de Comidas", short: "Comidas" }
            ]
        },
        {
            id: "entrevista",
            icon: "ri-chat-check-line",
            label: "Entrevista",
            short: "Entrevista",
            items: [
                { key: "habitos_nutri", icon: "ri-heart-pulse-line", label: "Hábitos y Alergias", short: "Hábitos" },
                { key: "cuest_nutri", icon: "ri-questionnaire-line", label: "Cuestionarios y 24hs", short: "Cuestionarios" }
            ]
        },
        {
            id: "archivo",
            icon: "ri-folder-user-line",
            label: "Archivo",
            short: "Archivo",
            items: [
                { key: "documentos", icon: "ri-flask-line", label: "Estudios y Portal", short: "Estudios" },
                { key: "consentimiento", icon: "ri-quill-pen-line", label: "Consentimiento", short: "Consent." }
            ]
        }
    ];

    const META_OTRAS_TABS_13 = {
        principal: { icon: "ri-stethoscope-line", label: "Sesiones", short: "Sesiones" },
        mapa: { icon: "ri-body-scan-line", label: "Atlas HD", short: "Atlas HD" },
        eval_fisica: { icon: "ri-ruler-line", label: "Eval. Física", short: "Eval." },
        anamnesis_psico: { icon: "ri-file-text-line", label: "Anamnesis", short: "Anamnesis" },
        genograma: { icon: "ri-node-tree", label: "Genograma", short: "Genograma" },
        consentimiento: { icon: "ri-quill-pen-line", label: "Consentimiento", short: "Consent." },
        documentos: { icon: "ri-folder-open-line", label: "Estudios / RP", short: "Estudios" }
    };

    const ultimoSubPorGrupo13 = {};

    function obtenerClaveTab13(btn) {
        if (!btn) return "";
        if (btn.dataset.npTab) return btn.dataset.npTab;
        const oc = btn.getAttribute("onclick") || "";
        const m = oc.match(/cambiarTabSuiteClinica\('([^']+)'\)/);
        return m ? m[1] : "";
    }

    function extraerContadorTab13(btn) {
        const m = (btn?.textContent || "").match(/\((\d+)\)/);
        return m ? m[1] : null;
    }

    window.clinNav13IrA = function (key) {
        const modal = document.getElementById("modalSuiteClinicaProCDM");
        if (!modal) return;
        const botones = Array.from(modal.querySelectorAll(".clin-tabs .clin-tab"));
        const target = botones.find(b => obtenerClaveTab13(b) === key);
        if (target) target.click();
    };

    window.clinNav13AbrirGrupo = function (grupoId) {
        const grupo = GRUPOS_NUTRI_13.find(g => g.id === grupoId);
        if (!grupo) return;
        const modal = document.getElementById("modalSuiteClinicaProCDM");
        const keysDisp = new Set(Array.from(modal?.querySelectorAll(".clin-tabs .clin-tab") || []).map(obtenerClaveTab13));
        const preferida = ultimoSubPorGrupo13[grupoId];
        const destino = (preferida && keysDisp.has(preferida))
            ? preferida
            : (grupo.items.find(it => keysDisp.has(it.key))?.key || "");
        if (destino) window.clinNav13IrA(destino);
    };

    function sincronizarNavClinicaPro13() {
        const modal = document.getElementById("modalSuiteClinicaProCDM");
        if (!modal || modal.classList.contains("hidden")) return;
        const tabsBar = modal.querySelector(".clin-tabs");
        if (!tabsBar) return;

        const botones = Array.from(tabsBar.querySelectorAll(".clin-tab"));
        if (!botones.length) return;

        const mapaBtns = new Map();
        let activeKey = "";
        botones.forEach(b => {
            const k = obtenerClaveTab13(b);
            if (!k) return;
            mapaBtns.set(k, b);
            if (b.classList.contains("active")) activeKey = k;
        });
        if (!activeKey) activeKey = obtenerClaveTab13(botones[0]);

        const db = obtenerDB13();
        const p = db?.pacientes?.find(x => Number(x.id) === Number(stGuia13.pacId));
        const esNutri = Boolean(p && norm13(p.especialidad).includes("nutri"));

        tabsBar.classList.add("has-pro-nav13");

        let nav = modal.querySelector("#clinProNav13");
        if (!nav) {
            nav = document.createElement("div");
            nav.id = "clinProNav13";
            nav.className = "clin-pronav13";
            tabsBar.insertAdjacentElement("afterend", nav);
        }

        if (esNutri) {
            const gruposVisibles = GRUPOS_NUTRI_13
                .map(g => ({ ...g, items: g.items.filter(it => mapaBtns.has(it.key)) }))
                .filter(g => g.items.length > 0);

            const grupoActivo = gruposVisibles.find(g => g.items.some(it => it.key === activeKey)) || gruposVisibles[0];
            if (grupoActivo && activeKey) ultimoSubPorGrupo13[grupoActivo.id] = activeKey;

            const mainHTML = gruposVisibles.map(g => {
                const act = g.id === grupoActivo.id;
                return `
                    <button type="button" class="clin-pronav13-mbtn ${act ? "active" : ""}" onclick="clinNav13AbrirGrupo('${g.id}')">
                        <i class="${g.icon}"></i>
                        <span class="lbl-full">${g.label}</span>
                        <span class="lbl-short">${g.short}</span>
                    </button>
                `;
            }).join("");

            const subHTML = grupoActivo.items.length > 1 ? `
                <div class="clin-pronav13-sub">
                    ${grupoActivo.items.map(it => {
                        const act = it.key === activeKey;
                        const cnt = it.key === "cuest_nutri" && Array.isArray(p?.cuestionariosNutri)
                            ? String(p.cuestionariosNutri.length)
                            : extraerContadorTab13(mapaBtns.get(it.key));
                        return `
                            <button type="button" class="clin-pronav13-sbtn ${act ? "active" : ""}" onclick="clinNav13IrA('${it.key}')">
                                <i class="${it.icon}"></i>
                                <span>${it.label}</span>
                                ${cnt !== null ? `<span class="clin-pronav13-cnt">${cnt}</span>` : ""}
                            </button>
                        `;
                    }).join("")}
                </div>
            ` : "";

            nav.innerHTML = `<div class="clin-pronav13-main">${mainHTML}</div>${subHTML}`;
        } else {
            const flatHTML = botones.map(b => {
                const k = obtenerClaveTab13(b);
                const meta = META_OTRAS_TABS_13[k] || { icon: "ri-file-list-line", label: b.textContent.trim(), short: b.textContent.trim() };
                const cnt = extraerContadorTab13(b);
                const act = k === activeKey;
                return `
                    <button type="button" class="clin-pronav13-mbtn ${act ? "active" : ""}" onclick="clinNav13IrA('${escJs13(k)}')">
                        <i class="${meta.icon}"></i>
                        <span class="lbl-full">${esc13(meta.label)}</span>
                        <span class="lbl-short">${esc13(meta.short)}</span>
                        ${cnt !== null ? `<span class="clin-pronav13-cnt">${cnt}</span>` : ""}
                    </button>
                `;
            }).join("");
            nav.innerHTML = `<div class="clin-pronav13-main cols-flat">${flatHTML}</div>`;
        }
    }

    // =====================================================================
    // ENGANCHE EN LA FICHA DE NUTRICIÓN (PESTAÑA "Comidas")
    // =====================================================================
    window.abrirTabGuiaComidasNutri13 = function () {
        const modal = document.getElementById("modalSuiteClinicaProCDM");
        const cont = document.getElementById("clinBodyContainer");
        if (!modal || !cont) return;
        modal.querySelectorAll(".clin-tabs .clin-tab").forEach(b => {
            const esEste = b.dataset.npTab === "comidas_nutri";
            b.classList.toggle("active", esEste);
        });
        sincronizarNavClinicaPro13();
        window.renderizarGuiaComidasNutricionCDM(cont, { modo: "profesional", pacienteId: stGuia13.pacId });
    };

    let aplicandoUI13 = false;
    function inyectarTabComidasYNav13() {
        if (aplicandoUI13) return;
        const modal = document.getElementById("modalSuiteClinicaProCDM");
        if (!modal || modal.classList.contains("hidden")) return;

        aplicandoUI13 = true;
        try {
            inyectarCSSGuiaComidas13();
            const db = obtenerDB13();
            const p = db?.pacientes?.find(x => Number(x.id) === Number(stGuia13.pacId));

            if (p && norm13(p.especialidad).includes("nutri")) {
                const tabsBar = modal.querySelector(".clin-tabs");
                if (tabsBar && !tabsBar.querySelector('[data-np-tab="comidas_nutri"]')) {
                    const btnPlan = tabsBar.querySelector('button[onclick*="plan_nutri"]');
                    const bCom = document.createElement("button");
                    bCom.type = "button";
                    bCom.className = "clin-tab";
                    bCom.dataset.npTab = "comidas_nutri";
                    bCom.textContent = "Comidas";
                    bCom.onclick = () => abrirTabGuiaComidasNutri13();
                    if (btnPlan) btnPlan.insertAdjacentElement("afterend", bCom);
                    else tabsBar.appendChild(bCom);
                }
            }

            sincronizarNavClinicaPro13();
        } finally {
            aplicandoUI13 = false;
        }
    }

    let __obsComidas13 = null;
    function conectarHooksComidas13() {
        if (typeof window.abrirSuiteClinicaPacientePro === "function" && !window.__cdmHookComidas13) {
            window.__cdmHookComidas13 = true;
            const _origAbrir = window.abrirSuiteClinicaPacientePro;
            window.abrirSuiteClinicaPacientePro = function (idPac) {
                stGuia13.pacId = Number(idPac);
                stGuia13.verFormAdd = false;
                stGuia13.verConfigGuia = false;
                stGuia13.editId = null;
                const res = _origAbrir.apply(this, arguments);
                setTimeout(inyectarTabComidasYNav13, 0);
                const modal = document.getElementById("modalSuiteClinicaProCDM");
                if (modal && !__obsComidas13) {
                    __obsComidas13 = new MutationObserver(() => {
                        if (!aplicandoUI13) setTimeout(inyectarTabComidasYNav13, 0);
                    });
                    __obsComidas13.observe(modal, { childList: true, subtree: false });
                }
                return res;
            };
        }
        if (typeof window.cambiarTabSuiteClinica === "function" && !window.__cdmHookTabCom13) {
            window.__cdmHookTabCom13 = true;
            const _origTab = window.cambiarTabSuiteClinica;
            window.cambiarTabSuiteClinica = function () {
                const res = _origTab.apply(this, arguments);
                setTimeout(inyectarTabComidasYNav13, 0);
                return res;
            };
        }
        if (typeof window.abrirTabNutriPlus12 === "function" && !window.__cdmHookTabPlus13) {
            window.__cdmHookTabPlus13 = true;
            const _origPlus = window.abrirTabNutriPlus12;
            window.abrirTabNutriPlus12 = function () {
                const res = _origPlus.apply(this, arguments);
                setTimeout(sincronizarNavClinicaPro13, 0);
                return res;
            };
        }
        if (typeof window.guardarRespuestasCuestionarioPac12 === "function" && !window.__cdmHookCuest13) {
            window.__cdmHookCuest13 = true;
            const _origG = window.guardarRespuestasCuestionarioPac12;
            window.guardarRespuestasCuestionarioPac12 = function () {
                const res = _origG.apply(this, arguments);
                setTimeout(sincronizarNavClinicaPro13, 20);
                return res;
            };
            const _origE = window.eliminarCuestionarioPac12;
            if (typeof _origE === "function") {
                window.eliminarCuestionarioPac12 = function () {
                    const res = _origE.apply(this, arguments);
                    setTimeout(sincronizarNavClinicaPro13, 20);
                    return res;
                };
            }
        }
    }

    conectarHooksComidas13();
    document.addEventListener("DOMContentLoaded", conectarHooksComidas13);
})();