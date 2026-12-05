/**
 * js/portal-paciente.js — Portal del Paciente Moderno (Layout Bento 2 Columnas en PC + Móvil Compacto)
 * 100% Aislado de Deportes y Gimnasio. Adaptado a Psicología, Nutrición PRO, Kinesiología/Quiropraxia y General.
 * Incluye: Sincronización en vivo con MongoDB, Guía de Comidas editable por el profesional (con Favoritas y PDF),
 * Evolución Antropométrica comparativa (% y kg), Plan con Equivalencias y Estudios en /api/cdm/archivos.
 * CDM Pro Suite — Desarrollado por Gonzalo Adanchú
 */

(function () {
    // =====================================================================
    // 1. ESTILOS LIMPIOS + GUÍA DE COMIDAS + MODO DÍA/NOCHE
    // =====================================================================
    function inyectarCSSPortalPaciente() {
        document.getElementById("cdmCssPortalPacientePro")?.remove();
        const st = document.createElement("style");
        st.id = "cdmCssPortalPacientePro";
        st.textContent = `
            /* Aislamiento total de módulos deportivos y de administración */
            body[data-modo-portal="paciente"] .app-sidebar,
            body[data-modo-portal="paciente"] .module-tabs,
            body[data-modo-portal="paciente"] .jug-seccion,
            body[data-modo-portal="paciente"] #fichaCabeceraJugador,
            body[data-modo-portal="paciente"] #cdmUserMobileBottomDock,
            body[data-modo-portal="paciente"] #cdmFloatingDropletClock,
            body[data-modo-portal="paciente"] #topbarMenuWrap33,
            body[data-modo-portal="paciente"] #topbarMenuDrop33,
            body[data-modo-portal="paciente"] #btnMobileSidebar33,
            body[data-modo-portal="paciente"] #cdmBottomNav38,
            body[data-modo-portal="paciente"] #btnNotasRapidasTopbar {
                display: none !important;
            }
            body[data-modo-portal="paciente"] .app-main {
                margin-left: 0 !important;
                width: 100% !important;
                padding-bottom: 2.5rem !important;
            }
            body[data-modo-portal="paciente"] .app-content {
                padding: 1.25rem 1.75rem !important;
            }

            /* Contenedor amplio estilo Dashboard SaaS */
            #portalPacienteRootCDM {
                max-width: 1340px;
                margin: 0 auto;
                display: flex;
                flex-direction: column;
                gap: 1.15rem;
            }

            /* HERO BANNER MODERNO CON AVATAR Y GLASSMORPHISM */
            .pp-hero {
                position: relative;
                overflow: hidden;
                color: #ffffff;
                border-radius: 24px;
                padding: 1.45rem 1.75rem;
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 1.2rem;
                flex-wrap: wrap;
                box-shadow: 0 20px 40px -16px rgba(15, 23, 42, 0.35);
            }
            .pp-hero::after {
                content: "";
                position: absolute;
                right: -60px;
                top: -60px;
                width: 260px;
                height: 260px;
                border-radius: 50%;
                background: radial-gradient(circle, rgba(255,255,255,0.18) 0%, transparent 70%);
                pointer-events: none;
            }
            .pp-hero-left { display: flex; align-items: center; gap: 1.05rem; z-index: 1; }
            .pp-avatar {
                width: 62px;
                height: 62px;
                border-radius: 18px;
                background: rgba(255, 255, 255, 0.18);
                border: 1.5px solid rgba(255, 255, 255, 0.35);
                backdrop-filter: blur(8px);
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 1.35rem;
                font-weight: 900;
                color: #ffffff;
                flex-shrink: 0;
                letter-spacing: 0.03em;
            }
            .pp-hero-pill {
                display: inline-flex;
                align-items: center;
                gap: 0.35rem;
                background: rgba(255, 255, 255, 0.16);
                border: 1px solid rgba(255, 255, 255, 0.25);
                padding: 0.2rem 0.65rem;
                border-radius: 999px;
                font-size: 0.68rem;
                font-weight: 800;
                letter-spacing: 0.04em;
                text-transform: uppercase;
            }
            .pp-hero h2 { margin: 5px 0 3px; font-size: 1.55rem; font-weight: 900; color: #ffffff; letter-spacing: -0.02em; }
            .pp-hero small { color: rgba(255, 255, 255, 0.86); font-size: 0.8rem; display: block; }
            .pp-hero-actions { display: flex; gap: 0.5rem; flex-wrap: wrap; z-index: 1; }

            /* LAYOUT PRINCIPAL 2 COLUMNAS EN PC (BENTO) */
            .pp-shell-grid {
                display: grid;
                grid-template-columns: minmax(0, 1.58fr) minmax(320px, 0.85fr);
                gap: 1.15rem;
                align-items: start;
            }
            .pp-main-col, .pp-aside-col {
                display: flex;
                flex-direction: column;
                gap: 1rem;
                min-width: 0;
            }
            .pp-aside-col {
                position: sticky;
                top: 76px;
            }

            /* NAVEGACIÓN SEGMENTADA */
            .pp-tabs {
                display: grid;
                grid-auto-flow: column;
                grid-auto-columns: minmax(0, 1fr);
                gap: 0.32rem;
                padding: 0.38rem;
                background: var(--surface-solid, #ffffff);
                border: 1px solid var(--line, #e2e8f0);
                border-radius: 16px;
                box-shadow: 0 4px 16px -8px rgba(15, 23, 42, 0.08);
            }
            .pp-tab {
                border: none;
                background: transparent;
                color: var(--ink-600, #475569);
                font-size: 0.8rem;
                font-weight: 800;
                padding: 0.62rem 0.5rem;
                border-radius: 12px;
                cursor: pointer;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                gap: 0.38rem;
                transition: all 0.16s ease;
                white-space: nowrap;
                min-width: 0;
            }
            .pp-tab:hover:not(.active) { background: var(--surface-subtle, #f1f5f9); color: var(--ink-900, #0f172a); }
            .pp-tab.active { color: #ffffff; box-shadow: 0 8px 18px -6px rgba(15, 23, 42, 0.35); }
            .pp-tab .pp-lbl-short { display: none; }

            /* TARJETAS MODERNAS */
            .pp-card {
                background: var(--surface-solid, #ffffff);
                border: 1px solid var(--line, #e2e8f0);
                border-radius: 20px;
                padding: 1.2rem 1.35rem;
                box-shadow: 0 10px 28px -16px rgba(15, 23, 42, 0.12);
            }
            .pp-card-head {
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 0.6rem;
                flex-wrap: wrap;
                margin-bottom: 0.95rem;
                padding-bottom: 0.65rem;
                border-bottom: 1px solid var(--line, #e2e8f0);
            }
            .pp-card-head h3 {
                margin: 0;
                font-size: 1rem;
                font-weight: 800;
                color: var(--ink-900, #0f172a);
                display: inline-flex;
                align-items: center;
                gap: 0.45rem;
            }

            /* KPIs CON ÍCONO SUAVE */
            .pp-stats-row {
                display: grid;
                grid-template-columns: repeat(3, minmax(0, 1fr));
                gap: 0.85rem;
            }
            .pp-stat-card {
                background: var(--surface-solid, #ffffff);
                border: 1px solid var(--line, #e2e8f0);
                border-radius: 18px;
                padding: 0.95rem 1.05rem;
                display: flex;
                align-items: center;
                gap: 0.8rem;
                cursor: pointer;
                box-shadow: 0 8px 22px -14px rgba(15, 23, 42, 0.1);
                transition: transform 0.16s ease, border-color 0.16s ease;
            }
            .pp-stat-card:hover { transform: translateY(-2px); border-color: #38bdf8; }
            .pp-stat-ico {
                width: 44px;
                height: 44px;
                border-radius: 13px;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 1.25rem;
                flex-shrink: 0;
            }
            .pp-stat-card small { display: block; font-size: 0.68rem; font-weight: 800; text-transform: uppercase; color: var(--ink-500, #64748b); letter-spacing: 0.03em; }
            .pp-stat-card strong { display: block; font-size: 1.02rem; font-weight: 900; color: var(--ink-900, #0f172a); margin-top: 1px; }

            .pp-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.9rem; align-items: start; }
            .pp-grid-3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0.75rem; }
            .pp-kpi-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 0.65rem; margin-bottom: 0.9rem; }
            .pp-kpi {
                background: var(--surface-subtle, #f8fafc);
                border: 1px solid var(--line, #e2e8f0);
                border-top: 3.5px solid #0284c7;
                border-radius: 14px;
                padding: 0.7rem 0.85rem;
            }
            .pp-kpi small { display: block; font-size: 0.65rem; font-weight: 800; text-transform: uppercase; color: var(--ink-500, #64748b); }
            .pp-kpi strong { display: block; font-size: 1.12rem; font-weight: 900; color: var(--ink-900, #0f172a); margin-top: 2px; }
            .pp-kpi .pp-kpi-sub { display: block; font-size: 0.69rem; font-weight: 700; color: var(--ink-500, #64748b); margin-top: 2px; text-transform: none; }

            .pp-item {
                background: var(--surface-subtle, #f8fafc);
                border: 1px solid var(--line, #e2e8f0);
                border-left: 4px solid #0284c7;
                border-radius: 14px;
                padding: 0.8rem 0.95rem;
                display: flex;
                flex-direction: column;
                gap: 0.35rem;
            }

            /* Tarjeta destacada de Próximo Turno en el Aside */
            .pp-next-turn-box {
                background: linear-gradient(135deg, rgba(2, 132, 199, 0.08), rgba(13, 148, 136, 0.06));
                border: 1.5px solid rgba(2, 132, 199, 0.25);
                border-radius: 16px;
                padding: 0.95rem;
                display: flex;
                align-items: center;
                gap: 0.85rem;
            }
            .pp-date-badge {
                min-width: 58px;
                padding: 0.45rem 0.4rem;
                border-radius: 13px;
                color: #ffffff;
                text-align: center;
                flex-shrink: 0;
            }
            .pp-date-badge span { display: block; font-size: 0.64rem; font-weight: 800; text-transform: uppercase; opacity: 0.9; }
            .pp-date-badge strong { display: block; font-size: 1.35rem; font-weight: 900; line-height: 1.1; }

            /* Tarjeta de datos personales / transferencia */
            .pp-info-row {
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 0.5rem;
                padding: 0.5rem 0;
                border-bottom: 1px dashed var(--line, #e2e8f0);
                font-size: 0.8rem;
            }
            .pp-info-row:last-child { border-bottom: none; padding-bottom: 0; }
            .pp-info-row span { color: var(--ink-500, #64748b); font-weight: 600; }
            .pp-info-row strong { color: var(--ink-900, #0f172a); font-weight: 800; text-align: right; }

            .pp-meal-card {
                background: var(--surface-subtle, #f8fafc);
                border: 1px solid var(--line, #e2e8f0);
                border-radius: 15px;
                padding: 0.85rem 1rem;
            }
            .pp-meal-card strong { display: block; font-size: 0.84rem; color: #15803d; margin-bottom: 4px; }
            body[data-theme="dark"] .pp-meal-card strong { color: #4ade80; }
            .pp-meal-card div { font-size: 0.82rem; color: var(--ink-800, #1e293b); white-space: pre-line; line-height: 1.5; }

            /* GUÍA DE COMIDAS PARA EL PACIENTE */
            .pp-pills-row { display: flex; gap: 0.35rem; flex-wrap: wrap; align-items: center; }
            .pp-pill-btn {
                border: 1.5px solid var(--line-strong, #cbd5e1);
                background: var(--surface-solid, #ffffff);
                color: var(--ink-700, #334155);
                border-radius: 999px;
                padding: 0.3rem 0.72rem;
                font-size: 0.74rem;
                font-weight: 800;
                cursor: pointer;
                transition: all 0.14s ease;
            }
            .pp-pill-btn.active {
                background: #16a34a;
                border-color: #16a34a;
                color: #ffffff;
                box-shadow: 0 3px 10px rgba(22, 163, 74, 0.24);
            }
            .pp-food-grid {
                display: grid;
                grid-template-columns: repeat(auto-fill, minmax(min(100%, 260px), 1fr));
                gap: 0.75rem;
            }
            .pp-food-card {
                background: var(--surface-subtle, #f8fafc);
                border: 1.5px solid var(--line, #e2e8f0);
                border-top: 4px solid #16a34a;
                border-radius: 16px;
                padding: 0.85rem 0.95rem;
                display: flex;
                flex-direction: column;
                gap: 0.45rem;
                transition: transform 0.15s ease, box-shadow 0.15s ease;
            }
            .pp-food-card:hover { transform: translateY(-2px); box-shadow: 0 8px 18px -10px rgba(15, 23, 42, 0.18); }
            .pp-macro-row { display: flex; gap: 0.3rem; flex-wrap: wrap; align-items: center; font-size: 0.71rem; font-weight: 800; }
            .pp-m-pill { padding: 2px 7px; border-radius: 7px; }
            .pp-m-kcal { background: var(--surface-solid, #ffffff); color: var(--ink-800, #1e293b); border: 1px solid var(--line, #e2e8f0); }
            .pp-m-p { background: rgba(2, 132, 199, 0.12); color: #0369a1; }
            .pp-m-c { background: rgba(22, 163, 74, 0.12); color: #15803d; }
            .pp-m-g { background: rgba(245, 158, 11, 0.15); color: #b45309; }
            body[data-theme="dark"] .pp-m-p { color: #38bdf8; }
            body[data-theme="dark"] .pp-m-c { color: #4ade80; }
            body[data-theme="dark"] .pp-m-g { color: #fbbf24; }
            .pp-food-tags { display: flex; gap: 0.25rem; flex-wrap: wrap; margin-top: auto; padding-top: 4px; }
            .pp-food-tag {
                font-size: 0.64rem; font-weight: 700; padding: 1px 7px; border-radius: 999px;
                background: var(--surface-solid, #ffffff); color: var(--ink-500, #64748b);
                border: 1px solid var(--line, #e2e8f0);
            }

            .pp-slider-row { display: flex; align-items: center; gap: 0.55rem; }
            .pp-slider-pill {
                min-width: 50px; text-align: center; font-size: 0.76rem; font-weight: 900;
                padding: 3px 8px; border-radius: 999px; color: #ffffff;
            }

            /* Zona de subida moderna (dropzone visual) */
            .pp-upload-zone {
                border: 2px dashed var(--line-strong, #cbd5e1);
                background: var(--surface-subtle, #f8fafc);
                border-radius: 14px;
                padding: 0.65rem 0.85rem;
                transition: border-color 0.15s ease;
            }
            .pp-upload-zone:hover { border-color: #0284c7; }

            #cdmPrintZonePacienteA4 { display: none; }
            @media print {
                @page { size: A4; margin: 12mm; }
                body[data-modo-portal="paciente"] { display: block !important; }
                body.pp-printing > *:not(#cdmPrintZonePacienteA4) { display: none !important; }
                body.pp-printing #cdmPrintZonePacienteA4 { display: block !important; background: #fff; color: #0f172a; font-family: 'Poppins', Arial, sans-serif; }
                body.pp-printing #cdmPrintZonePacienteA4 table { width: 100%; border-collapse: collapse; font-size: 0.8rem; }
                body.pp-printing #cdmPrintZonePacienteA4 th, body.pp-printing #cdmPrintZonePacienteA4 td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; }
            }

            @media (max-width: 1024px) {
                .pp-shell-grid { grid-template-columns: 1fr; }
                .pp-aside-col { position: static; }
                body[data-modo-portal="paciente"] .app-content { padding: 0.9rem !important; }
            }
            @media (max-width: 768px) {
                .pp-stats-row, .pp-grid-2, .pp-grid-3 { grid-template-columns: 1fr; }
                .pp-kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
                .pp-tab { flex-direction: column; gap: 2px; font-size: 0.65rem; padding: 0.48rem 0.15rem; }
                .pp-tab i { font-size: 1.05rem; }
                .pp-tab .pp-lbl-full { display: none; }
                .pp-tab .pp-lbl-short { display: inline; }
                .pp-hero { padding: 1.05rem; border-radius: 18px; }
                .pp-avatar { width: 48px; height: 48px; font-size: 1.05rem; border-radius: 14px; }
                .pp-hero h2 { font-size: 1.2rem; }
            }
        `;
        document.head.appendChild(st);
    }

    // =====================================================================
    // 2. DATOS BASE DE NUTRICIÓN (RESPALDO SI EL PROFESIONAL AÚN NO EDITÓ)
    // =====================================================================
    const CATS_BASE_PP = [
        { key: "proteinas", label: "🥩 Proteínas", color: "#0284c7" },
        { key: "carbohidratos", label: "🍚 Carbohidratos", color: "#16a34a" },
        { key: "grasas", label: "🥑 Grasas Saludables", color: "#d97706" },
        { key: "desayuno", label: "☕ Desayunos / Meriendas", color: "#7c3aed" },
        { key: "platos", label: "🍽️ Almuerzos / Cenas", color: "#0d9488" },
        { key: "snacks", label: "🍎 Snacks / Entreno", color: "#db2777" }
    ];

    const TAGS_COMIDAS_PP = ["Sin TACC", "Vegetariano", "Alto en Proteína", "Rápido", "Pre/Post Entreno"];

    const GUIA_EQUIVALENCIAS_PP = [
        { grupo: "🥩 Proteínas (1 porción)", opciones: "150 g pollo/pescado/carne magra = 3 huevos = 150 g tofu/soja texturizada = 1 lata atún al natural + 1 huevo." },
        { grupo: "🍚 Carbohidratos (1 porción)", opciones: "100 g cocidos arroz/fideos/quinoa = 150 g papa/batata = 120 g legumbres cocidas = 2 rebanadas pan integral." },
        { grupo: "🥑 Grasas saludables (1 porción)", opciones: "1 cda aceite de oliva = ¼ palta mediana = 15 g frutos secos = 1 cda semillas o pasta de maní sin azúcar." }
    ];

    const COMIDAS_BASE_PP = [
        { id: "b_p1", cat: "proteinas", nombre: "Pechuga de pollo a la plancha", porcion: "150 g cocidos", kcal: 245, prot: 46, carb: 0, gras: 5, tags: ["Sin TACC", "Alto en Proteína", "Rápido"], desc: "Proteína magra de alto valor biológico. Ideal condimentada con limón, pimentón y hierbas.", visiblePaciente: true },
        { id: "b_p2", cat: "proteinas", nombre: "Huevos enteros + claras", porcion: "2 huevos + 2 claras", kcal: 175, prot: 20, carb: 1, gras: 10, tags: ["Sin TACC", "Vegetariano", "Alto en Proteína", "Rápido"], desc: "Versátil para revueltos, omelette o duro. Aporta colina, vitamina D y proteína completa.", visiblePaciente: true },
        { id: "b_p3", cat: "proteinas", nombre: "Carne vacuna magra (peceto / lomo / cuadril)", porcion: "150 g cocidos", kcal: 255, prot: 41, carb: 0, gras: 9, tags: ["Sin TACC", "Alto en Proteína"], desc: "Fuente excelente de hierro hemo, zinc y vitamina B12.", visiblePaciente: true },
        { id: "b_p4", cat: "proteinas", nombre: "Filet de merluza / pescado blanco", porcion: "180 g cocidos", kcal: 180, prot: 36, carb: 0, gras: 3, tags: ["Sin TACC", "Alto en Proteína", "Rápido"], desc: "Muy liviano y de fácil digestión. Ideal para la cena al horno con vegetales.", visiblePaciente: true },
        { id: "b_p5", cat: "proteinas", nombre: "Atún al natural (lata escurrida)", porcion: "1 lata (120 g)", kcal: 135, prot: 30, carb: 0, gras: 1, tags: ["Sin TACC", "Alto en Proteína", "Rápido"], desc: "Recurso práctico para resolver ensaladas, tartas o sándwiches sin cocinar.", visiblePaciente: true },
        { id: "b_p6", cat: "proteinas", nombre: "Yogur natural o griego descremado", porcion: "200 g (1 pote)", kcal: 120, prot: 14, carb: 10, gras: 2, tags: ["Sin TACC", "Vegetariano", "Rápido"], desc: "Aporta probióticos, calcio y proteína de buena saciedad para desayunos o colaciones.", visiblePaciente: true },
        { id: "b_p7", cat: "proteinas", nombre: "Queso Port Salut light / Ricota magra", porcion: "60 g (1 porción)", kcal: 125, prot: 14, carb: 2, gras: 7, tags: ["Sin TACC", "Vegetariano", "Rápido"], desc: "Fácil de sumar en tostadas, omelettes, rellenos de tartas o ensaladas.", visiblePaciente: true },
        { id: "b_p8", cat: "proteinas", nombre: "Tofu firme / Soja texturizada hidratada", porcion: "150 g", kcal: 165, prot: 18, carb: 5, gras: 8, tags: ["Sin TACC", "Vegetariano", "Alto en Proteína"], desc: "Proteína vegetal completa. Saltear con salsa de soja, ajo y jengibre.", visiblePaciente: true },

        { id: "b_c1", cat: "carbohidratos", nombre: "Avena arrollada tradicional", porcion: "40 g (4 cdas)", kcal: 150, prot: 5, carb: 27, gras: 3, tags: ["Vegetariano", "Rápido", "Pre/Post Entreno"], desc: "Rica en fibra soluble (betaglucanos). Excelente para saciedad y energía sostenida.", visiblePaciente: true },
        { id: "b_c2", cat: "carbohidratos", nombre: "Arroz yamaní o integral cocido", porcion: "150 g cocidos", kcal: 185, prot: 4, carb: 39, gras: 1.5, tags: ["Sin TACC", "Vegetariano", "Pre/Post Entreno"], desc: "Carbohidrato complejo de absorción gradual, ideal para acompañar proteínas en almuerzos.", visiblePaciente: true },
        { id: "b_c3", cat: "carbohidratos", nombre: "Papa o batata al horno / hervida", porcion: "180 g cocidos", kcal: 160, prot: 3, carb: 37, gras: 0.2, tags: ["Sin TACC", "Vegetariano", "Pre/Post Entreno"], desc: "Muy saciante, rica en potasio y de excelente tolerancia digestiva.", visiblePaciente: true },
        { id: "b_c4", cat: "carbohidratos", nombre: "Lentejas o garbanzos cocidos", porcion: "150 g cocidos", kcal: 195, prot: 13, carb: 33, gras: 1.5, tags: ["Sin TACC", "Vegetariano"], desc: "Combinan carbohidratos de bajo índice glucémico, fibra y proteína vegetal.", visiblePaciente: true },
        { id: "b_c5", cat: "carbohidratos", nombre: "Pan integral / masa madre", porcion: "2 rebanadas (60 g)", kcal: 150, prot: 6, carb: 28, gras: 2, tags: ["Vegetariano", "Rápido"], desc: "Elegir versiones con harina integral como primer ingrediente.", visiblePaciente: true },
        { id: "b_c6", cat: "carbohidratos", nombre: "Quinoa cocida", porcion: "150 g cocidos", kcal: 180, prot: 6.5, carb: 32, gras: 3, tags: ["Sin TACC", "Vegetariano"], desc: "Pseudocereal libre de gluten con buena densidad nutricional para bowls y ensaladas.", visiblePaciente: true },
        { id: "b_c7", cat: "carbohidratos", nombre: "Fruta fresca de estación (banana / manzana)", porcion: "1 unidad mediana", kcal: 95, prot: 1, carb: 24, gras: 0.3, tags: ["Sin TACC", "Vegetariano", "Rápido", "Pre/Post Entreno"], desc: "Aporta agua, fibra, vitaminas y energía rápida antes de entrenar.", visiblePaciente: true },

        { id: "b_g1", cat: "grasas", nombre: "Palta fresca", porcion: "½ unidad chica (60 g)", kcal: 100, prot: 1.2, carb: 5, gras: 9, tags: ["Sin TACC", "Vegetariano", "Rápido"], desc: "Grasas monoinsaturadas cardio-saludables, potasio y fibra.", visiblePaciente: true },
        { id: "b_g2", cat: "grasas", nombre: "Aceite de oliva extra virgen (en crudo)", porcion: "1 cda sopera (10 ml)", kcal: 90, prot: 0, carb: 0, gras: 10, tags: ["Sin TACC", "Vegetariano", "Rápido"], desc: "Ideal para condimentar ensaladas y vegetales cocidos en crudo.", visiblePaciente: true },
        { id: "b_g3", cat: "grasas", nombre: "Frutos secos (nueces / almendras)", porcion: "20 g (1 puñado chico)", kcal: 125, prot: 4, carb: 4, gras: 11, tags: ["Sin TACC", "Vegetariano", "Rápido"], desc: "Aportan omega-3 vegetal, magnesio y gran poder saciante.", visiblePaciente: true },
        { id: "b_g4", cat: "grasas", nombre: "Pasta de maní 100% natural (sin azúcar)", porcion: "1 cda (15 g)", kcal: 95, prot: 4, carb: 3, gras: 8, tags: ["Sin TACC", "Vegetariano", "Rápido", "Pre/Post Entreno"], desc: "Verificar en ingredientes que diga únicamente 'maní tostado'.", visiblePaciente: true },
        { id: "b_g5", cat: "grasas", nombre: "Mix de semillas (chía, lino, girasol)", porcion: "1 cda (12 g)", kcal: 65, prot: 2.5, carb: 4, gras: 5, tags: ["Sin TACC", "Vegetariano", "Rápido"], desc: "Sumar molidas o hidratadas en yogur, ensaladas o avena para mejorar la absorción de omega-3.", visiblePaciente: true },
        { id: "b_g6", cat: "grasas", nombre: "Aceitunas verdes o negras", porcion: "8 unidades (30 g)", kcal: 45, prot: 0.4, carb: 1, gras: 4.5, tags: ["Sin TACC", "Vegetariano", "Rápido"], desc: "Excelente opción baja en calorías para sumar sabor y grasas buenas a ensaladas.", visiblePaciente: true },

        { id: "b_d1", cat: "desayuno", nombre: "Tostadas integrales con palta y huevo", porcion: "2 rebanadas + ¼ palta + 2 huevos", kcal: 390, prot: 20, carb: 31, gras: 20, tags: ["Vegetariano", "Alto en Proteína", "Rápido"], desc: "Desayuno completo y súper saciante. Se puede usar pan sin TACC si es necesario.", visiblePaciente: true },
        { id: "b_d2", cat: "desayuno", nombre: "Bowl de yogur, avena, fruta y semillas", porcion: "1 yogur + 3 cdas avena + 1 fruta + 1 cda semillas", kcal: 340, prot: 19, carb: 48, gras: 8, tags: ["Sin TACC", "Vegetariano", "Rápido", "Pre/Post Entreno"], desc: "Equilibrio ideal de proteína, carbohidrato y fibra. Usar avena certificada para Sin TACC.", visiblePaciente: true },
        { id: "b_d3", cat: "desayuno", nombre: "Panqueque proteico de avena y banana", porcion: "1 banana + 2 huevos + 40 g avena", kcal: 395, prot: 19, carb: 53, gras: 12, tags: ["Vegetariano", "Pre/Post Entreno", "Rápido"], desc: "Procesar todo y cocinar vuelta y vuelta en sartén antiadherente con canela.", visiblePaciente: true },
        { id: "b_d4", cat: "desayuno", nombre: "Licuado proteico post-entreno", porcion: "250 ml leche descr. + 1 banana + 3 cdas avena + 1 cda pasta maní", kcal: 390, prot: 17, carb: 56, gras: 11, tags: ["Vegetariano", "Rápido", "Pre/Post Entreno"], desc: "Recuperador rápido y práctico cuando no hay tiempo de sentarse a merendar.", visiblePaciente: true },

        { id: "b_m1", cat: "platos", nombre: "Bowl de pollo, arroz yamaní, palta y vegetales", porcion: "150 g pollo + 120 g arroz + ¼ palta + ½ plato verdes", kcal: 510, prot: 50, carb: 40, gras: 16, tags: ["Sin TACC", "Alto en Proteína", "Pre/Post Entreno"], desc: "Plato modelo completo: proteína magra, energía limpia, fibra y grasa saludable.", visiblePaciente: true },
        { id: "b_m2", cat: "platos", nombre: "Carne magra al horno con calabaza y ensalada", porcion: "150 g carne + 200 g calabaza + ensalada + 1 cda oliva", kcal: 445, prot: 43, carb: 25, gras: 19, tags: ["Sin TACC", "Alto en Proteína"], desc: "Ideal para descenso de peso por su alto volumen de vegetales y gran saciedad.", visiblePaciente: true },
        { id: "b_m3", cat: "platos", nombre: "Merluza al horno con papas y brócoli", porcion: "180 g pescado + 150 g papa + brócoli + 1 cda oliva", kcal: 410, prot: 40, carb: 36, gras: 13, tags: ["Sin TACC", "Alto en Proteína"], desc: "Cena liviana y completa. Cocinar todo junto en placa con limón, ajo y perejil.", visiblePaciente: true },
        { id: "b_m4", cat: "platos", nombre: "Ensalada tibia de lentejas, huevo y palta", porcion: "150 g lentejas + 2 huevos + ¼ palta + tomate/rúcula", kcal: 455, prot: 27, carb: 42, gras: 20, tags: ["Sin TACC", "Vegetariano"], desc: "Opción vegetariana completa con excelente aporte de hierro, fibra y proteína.", visiblePaciente: true },
        { id: "b_m5", cat: "platos", nombre: "Omelette de espinaca y queso con tostada", porcion: "2 huevos + 2 claras + 50 g queso light + espinaca + 1 pan", kcal: 375, prot: 34, carb: 18, gras: 17, tags: ["Vegetariano", "Alto en Proteína", "Rápido"], desc: "Se prepara en menos de 10 minutos para cenas rápidas sin recurrir a delivery.", visiblePaciente: true },
        { id: "b_m6", cat: "platos", nombre: "Wok de tofu y vegetales con quinoa", porcion: "150 g tofu + 120 g quinoa + morrón/zucchini + 1 cda oliva", kcal: 435, prot: 24, carb: 38, gras: 20, tags: ["Sin TACC", "Vegetariano"], desc: "Salteado vegetal completo y colorido, apto celíacos y vegetarianos.", visiblePaciente: true },

        { id: "b_s1", cat: "snacks", nombre: "Tortitas de arroz con queso y tomate", porcion: "2 tortitas + 2 cdas queso untable light + cherry", kcal: 165, prot: 8, carb: 22, gras: 5, tags: ["Sin TACC", "Vegetariano", "Rápido"], desc: "Colación salada liviana para cortar la tarde.", visiblePaciente: true },
        { id: "b_s2", cat: "snacks", nombre: "Banana con pasta de maní", porcion: "1 banana + 1 cda pasta de maní natural", kcal: 195, prot: 5, carb: 30, gras: 8, tags: ["Sin TACC", "Vegetariano", "Rápido", "Pre/Post Entreno"], desc: "Clásico pre-entreno 45–60 min antes de entrenar fuerza o deporte.", visiblePaciente: true },
        { id: "b_s3", cat: "snacks", nombre: "Yogur natural con almendras", porcion: "1 yogur natural + 15 g almendras", kcal: 210, prot: 16, carb: 12, gras: 10, tags: ["Sin TACC", "Vegetariano", "Rápido", "Alto en Proteína"], desc: "Alta saciedad para media mañana o media tarde.", visiblePaciente: true }
    ];

    const stPortal = {
        tab: "inicio",
        paciente: null,
        db: null,
        lic: null,
        perfil: null,
        clubKey: "",
        nubeSyncHecha: false,
        curvaNutri: "peso",
        foodCat: "TODAS",
        foodTag: "TODAS",
        foodBusq: "",
        foodSoloFavs: false
    };

    // =====================================================================
    // 3. HELPERS
    // =====================================================================
    function escH(s) {
        return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    }

    function escJs(s) {
        return escH(String(s ?? "").replace(/\\/g, "\\\\").replace(/'/g, "\\'"));
    }

    function normTxt(s) {
        return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
    }

    function numPP(v) {
        if (v === null || v === undefined || v === "") return null;
        const n = parseFloat(String(v).replace(",", "."));
        return isNaN(n) ? null : n;
    }

    function fmtAR(n, dec = 1) {
        if (n === null || n === undefined || isNaN(n)) return "-";
        return Number(n).toFixed(dec).replace(".", ",");
    }

    function inicialesPac(p) {
        const a = String(p?.nombre || "").trim().charAt(0);
        const b = String(p?.apellido || "").trim().charAt(0);
        return (a + b).toUpperCase() || "PA";
    }

    function clasificarIMCPP(imc) {
        const v = parseFloat(imc);
        if (isNaN(v) || v <= 0) return { txt: "-", col: "#64748b" };
        if (v < 18.5) return { txt: "Bajo peso", col: "#0284c7" };
        if (v < 25) return { txt: "Normopeso", col: "#10b981" };
        if (v < 30) return { txt: "Sobrepeso", col: "#f59e0b" };
        return { txt: "Obesidad", col: "#ef4444" };
    }

    function formatearDiffPP({ actual, anterior, unidad = "", idealBajar = true, pesoAct = null, pesoAnt = null, esPctDePeso = false }) {
        const a = numPP(actual), b = numPP(anterior);
        if (a === null || b === null) return "";
        const d = Math.round((a - b) * 10) / 10;
        if (d === 0) return `<span style="color:#64748b;">= 0,0 ${unidad}</span>`;
        const flecha = d > 0 ? "▲" : "▼";
        const signo = d > 0 ? "+" : "";
        let extraKg = "";
        if (esPctDePeso && pesoAct && pesoAnt) {
            const dKg = Math.round(((pesoAct * a / 100) - (pesoAnt * b / 100)) * 10) / 10;
            extraKg = ` (${dKg > 0 ? "+" : ""}${fmtAR(dKg)} kg)`;
        }
        const esBueno = idealBajar ? d < 0 : d > 0;
        const col = esBueno ? "#059669" : "#dc2626";
        return `<span style="color:${col}; font-weight:800;">${flecha} ${signo}${fmtAR(d)} ${unidad}${extraKg}</span>`;
    }

    function perfilPorEspecialidad(esp) {
        const k = normTxt(esp);
        const customColor = typeof window.colorEspecialidadConsultorio === "function"
            ? window.colorEspecialidadConsultorio(esp)
            : null;
        const customGrad = typeof window.gradienteEspecialidadConsultorio === "function"
            ? window.gradienteEspecialidadConsultorio(esp)
            : null;

        if (k.includes("psico")) return { tipo: "psicologia", icono: "ri-mental-health-fill", emoji: "🧠", color: customColor || "#7c3aed", soft: "rgba(124,58,237,0.12)", grad: customGrad || "linear-gradient(135deg, #1e1b4b 0%, #5b21b6 55%, #7c3aed 100%)" };
        if (k.includes("nutri")) return { tipo: "nutricion", icono: "ri-leaf-fill", emoji: "🥗", color: customColor || "#16a34a", soft: "rgba(22,163,74,0.12)", grad: customGrad || "linear-gradient(135deg, #064e3b 0%, #15803d 55%, #0d9488 100%)" };
        if (k.includes("kine") || k.includes("quiro") || k.includes("trauma") || k.includes("fisio") || k.includes("osteo")) return { tipo: "fisico", icono: "ri-heart-pulse-fill", emoji: "🦴", color: customColor || "#0284c7", soft: "rgba(2,132,199,0.12)", grad: customGrad || "linear-gradient(135deg, #0c192c 0%, #0369a1 58%, #0d9488 100%)" };
        return { tipo: "general", icono: "ri-stethoscope-fill", emoji: "🩺", color: customColor || "#0284c7", soft: "rgba(2,132,199,0.12)", grad: customGrad || "linear-gradient(135deg, #0f172a 0%, #0369a1 62%, #0284c7 100%)" };
    }

    function formatearFechaAR(iso) {
        if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso || "-";
        const [y, m, d] = iso.split("-");
        return `${d}/${m}/${y}`;
    }

    function mesCortoAR(iso) {
        const meses = ["ENE", "FEB", "MAR", "ABR", "MAY", "JUN", "JUL", "AGO", "SEP", "OCT", "NOV", "DIC"];
        const m = parseInt(String(iso || "").split("-")[1], 10);
        return meses[(m || 1) - 1] || "MES";
    }

    function obtenerFavsComidasPP() {
        try {
            const arr = JSON.parse(localStorage.getItem("cdm_comidas_favs_v1") || "[]");
            return new Set(Array.isArray(arr) ? arr : []);
        } catch { return new Set(); }
    }

    function guardarFavsComidasPP(setFavs) {
        try { localStorage.setItem("cdm_comidas_favs_v1", JSON.stringify(Array.from(setFavs))); } catch {}
    }

    function obtenerGuiaComidasActiva(db) {
        const cfg = db?.configNutricion || {};
        const meta = cfg.guiaComidasMeta && typeof cfg.guiaComidasMeta === "object"
            ? cfg.guiaComidasMeta
            : {
                titulo: "Guía de Comidas y Alimentos Recomendados",
                subtitulo: "Ideas recomendadas por tu profesional con porción y macros para variar tus comidas."
            };
        const cats = Array.isArray(cfg.categoriasComidas) && cfg.categoriasComidas.length
            ? cfg.categoriasComidas
            : CATS_BASE_PP;

        let catalogo = [];
        if (Array.isArray(cfg.catalogoComidas)) {
            catalogo = cfg.catalogoComidas;
        } else {
            const ocultas = new Set(cfg.comidasOcultas || []);
            const custom = Array.isArray(cfg.comidasCustom) ? cfg.comidasCustom.map(c => ({ ...c, esPropia: true })) : [];
            const base = COMIDAS_BASE_PP.map(b => ({ ...b, visiblePaciente: !ocultas.has(b.id) }));
            catalogo = [...custom, ...base];
        }

        const visiblesPaciente = catalogo.filter(it => it && it.visiblePaciente !== false);
        return { meta, cats, items: visiblesPaciente };
    }

    function imprimirDocPacienteA4(html) {
        let z = document.getElementById("cdmPrintZonePacienteA4");
        if (!z) {
            z = document.createElement("div");
            z.id = "cdmPrintZonePacienteA4";
            document.body.appendChild(z);
        }
        z.innerHTML = `<div style="padding:1rem;">${html}</div>`;
        document.body.classList.add("pp-printing");
        const fin = () => {
            document.body.classList.remove("pp-printing");
            z.innerHTML = "";
            window.removeEventListener("afterprint", fin);
        };
        window.addEventListener("afterprint", fin);
        setTimeout(() => window.print(), 60);
        setTimeout(fin, 2500);
    }

    function obtenerDatosPacienteVivo(claveHint) {
        let club = typeof obtenerClaveClubActivoCDM === "function" ? obtenerClaveClubActivoCDM() : (sessionStorage.getItem("cdm_club_activo_id_v1") || "cdm_adelia_maria_principal");
        const ses = typeof obtenerSesionActivaCDM === "function" ? obtenerSesionActivaCDM() : null;
        const params = new URLSearchParams(window.location.search);
        const idBusq = Number(params.get("id") || ses?.personaId || 0);
        const codBusq = String(ses?.codigo || claveHint || "").toUpperCase();

        let db = null;
        try { db = JSON.parse(localStorage.getItem(`cdm_consultorio_suite_v2_${club}`) || "null"); } catch {}
        let p = (db?.pacientes || []).find(x => (idBusq && Number(x.id) === idBusq) || (codBusq && String(x.codigoAcceso || "").toUpperCase() === codBusq));

        if (!p) {
            for (let i = 0; i < localStorage.length; i++) {
                const k = localStorage.key(i);
                if (!k || !k.startsWith("cdm_consultorio_suite_v2_")) continue;
                try {
                    const d = JSON.parse(localStorage.getItem(k) || "null");
                    const hit = (d?.pacientes || []).find(x => (idBusq && Number(x.id) === idBusq) || (codBusq && String(x.codigoAcceso || "").toUpperCase() === codBusq));
                    if (hit) {
                        db = d;
                        p = hit;
                        club = k.replace("cdm_consultorio_suite_v2_", "");
                        break;
                    }
                } catch {}
            }
        }
        if (p) {
            if (!Array.isArray(p.estudios)) p.estudios = [];
            if (!Array.isArray(p.recetas)) p.recetas = [];
            if (!Array.isArray(p.antropometria)) p.antropometria = [];
            if (!Array.isArray(p.checkinsPaciente)) p.checkinsPaciente = [];
            if (!Array.isArray(p.pediatriaNutri)) p.pediatriaNutri = [];
        }
        return { db: db || { pacientes: [], turnos: [], sesiones: [], mutuales: [] }, p, club };
    }

    function guardarDBPacienteLocal() {
        if (!stPortal.db || !stPortal.clubKey) return;
        try { localStorage.setItem(`cdm_consultorio_suite_v2_${stPortal.clubKey}`, JSON.stringify(stPortal.db)); } catch {}
    }

    async function sincronizarConsultorioDesdeNubePP(clubKey, avisarToast = false) {
        if (window.location.protocol === "file:" || !clubKey) return false;
        try {
            const resp = await fetch(`/api/cdm/consultorio?club=${encodeURIComponent(clubKey)}`, { cache: "no-store" });
            if (!resp.ok) return false;
            const data = await resp.json();
            if (!data?.ok || !data.consultorio) return false;

            // Preservar check-ins locales del dispositivo si el servidor aún no los tiene
            let localPrev = null;
            try { localPrev = JSON.parse(localStorage.getItem(`cdm_consultorio_suite_v2_${clubKey}`) || "null"); } catch {}
            if (localPrev?.pacientes && Array.isArray(data.consultorio.pacientes)) {
                data.consultorio.pacientes.forEach(pRem => {
                    const pLoc = localPrev.pacientes.find(x => Number(x.id) === Number(pRem.id));
                    if (pLoc && Array.isArray(pLoc.checkinsPaciente) && pLoc.checkinsPaciente.length && (!Array.isArray(pRem.checkinsPaciente) || pRem.checkinsPaciente.length < pLoc.checkinsPaciente.length)) {
                        pRem.checkinsPaciente = pLoc.checkinsPaciente;
                    }
                });
            }

            localStorage.setItem(`cdm_consultorio_suite_v2_${clubKey}`, JSON.stringify(data.consultorio));
            if (avisarToast && typeof mostrarToast === "function") mostrarToast("🔄 Datos actualizados desde la nube.");
            return true;
        } catch {
            return false;
        }
    }

    window.portalPacRefrescarNube = async function () {
        if (!stPortal.clubKey) return;
        const ok = await sincronizarConsultorioDesdeNubePP(stPortal.clubKey, true);
        if (ok) window.renderizarPortalPacienteProCDM();
    };

    function construirCurvaMiniSVG(titulo, pts, color, sufijo = "", invertirColor = false) {
        if (!pts || pts.length < 2) return "";
        const ult = pts.slice(-8);
        const vals = ult.map(x => x.v);
        const minY = Math.floor(Math.min(...vals) - 1);
        const maxY = Math.ceil(Math.max(...vals) + 1);
        const W = 520, H = 118, pL = 36, pR = 14, pT = 18, pB = 22;
        const iW = W - pL - pR, iH = H - pT - pB, rg = Math.max(0.1, maxY - minY);
        const coords = ult.map((pt, idx) => ({
            x: pL + (idx / (ult.length - 1)) * iW,
            y: pT + iH - ((pt.v - minY) / rg) * iH,
            v: pt.v, lbl: pt.lbl
        }));
        const d = coords.map((c, i) => `${i === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(" ");
        const area = `${d} L ${coords[coords.length - 1].x.toFixed(1)} ${pT + iH} L ${coords[0].x.toFixed(1)} ${pT + iH} Z`;
        const diff = Math.round((coords[coords.length - 1].v - coords[0].v) * 10) / 10;
        const bueno = invertirColor ? diff <= 0 : diff >= 0;

        return `
            <div style="background:var(--surface-subtle); border:1px solid var(--line); border-radius:14px; padding:0.75rem; margin-bottom:0.85rem;">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:0.4rem; flex-wrap:wrap; font-size:0.76rem; margin-bottom:4px;">
                    <b>${titulo}</b>
                    <span class="badge ${bueno ? "badge-ok" : "badge-warn"}">
                        Inicio: ${fmtAR(coords[0].v)}${sufijo} ➔ Actual: ${fmtAR(coords[coords.length - 1].v)}${sufijo} (${diff > 0 ? "+" : ""}${fmtAR(diff)}${sufijo})
                    </span>
                </div>
                <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:114px; display:block;">
                    <path d="${area}" fill="${color}1D"/>
                    <path d="${d}" fill="none" stroke="${color}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
                    ${coords.map(c => `
                        <circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="4.5" fill="${color}" stroke="#fff" stroke-width="1.5"/>
                        <text x="${c.x.toFixed(1)}" y="${(c.y - 7).toFixed(1)}" text-anchor="middle" font-size="9" font-weight="700" fill="#0f172a">${fmtAR(c.v)}</text>
                        <text x="${c.x.toFixed(1)}" y="${H - 4}" text-anchor="middle" font-size="8.5" fill="#64748b">${c.lbl}</text>
                    `).join("")}
                </svg>
            </div>
        `;
    }

    // =====================================================================
    // 4. RENDER PRINCIPAL (DASHBOARD 2 COLUMNAS EN PC)
    // =====================================================================
    window.renderizarPortalPacienteProCDM = function (claveHint = null) {
        inyectarCSSPortalPaciente();
        document.body.setAttribute("data-modo-portal", "paciente");
        document.getElementById("cdmFloatingDropletClock")?.remove();

        const { db, p, club } = obtenerDatosPacienteVivo(claveHint);
        const lic = typeof obtenerLicenciaConfigCDM === "function" ? obtenerLicenciaConfigCDM() : { nombreEntidad: "Consultorio" };
        const main = document.querySelector(".app-content");
        if (!main) return;

        // Sincronización silenciosa en vivo con MongoDB la primera vez que abre el portal
        if (!stPortal.nubeSyncHecha && club && window.location.protocol !== "file:") {
            stPortal.nubeSyncHecha = true;
            sincronizarConsultorioDesdeNubePP(club, false).then(actualizado => {
                if (actualizado) window.renderizarPortalPacienteProCDM(claveHint);
            });
        }

        const topH2 = document.querySelector(".app-topbar .topbar-title h2");
        if (topH2) topH2.textContent = `${lic.nombreEntidad || "Consultorio"} • Portal del Paciente`;
        document.title = `Portal del Paciente | ${lic.nombreEntidad || "Consultorio"}`;

        let root = document.getElementById("portalPacienteRootCDM");
        if (!root) {
            root = document.createElement("div");
            root.id = "portalPacienteRootCDM";
            main.prepend(root);
        }

        if (!p) {
            root.innerHTML = `
                <div class="pp-card" style="text-align:center; padding:2.2rem;">
                    <h3>No encontramos tu ficha de paciente</h3>
                    <p style="color:var(--ink-500); font-size:0.86rem;">Consultá tu código personal con tu profesional e intentá ingresar nuevamente.</p>
                    <button type="button" class="btn btn-primary btn-sm" onclick="cerrarSesionCDM()">Volver al Ingreso</button>
                </div>
            `;
            return;
        }

        const perfil = perfilPorEspecialidad(p.especialidad);
        stPortal.paciente = p;
        stPortal.db = db;
        stPortal.lic = lic;
        stPortal.perfil = perfil;
        stPortal.clubKey = club;

        const puedeSubir = p.puedeSubirEstudios !== false;
        const mut = (db.mutuales || []).find(m => m.id === p.mutualId);
        const hoy = new Date().toISOString().split("T")[0];
        const misTurnos = (db.turnos || [])
            .filter(t => Number(t.pacienteId) === Number(p.id) && t.estado !== "cancelado")
            .sort((a, b) => `${a.fecha} ${a.hora}`.localeCompare(`${b.fecha} ${b.hora}`));
        const proxTurnos = misTurnos.filter(t => t.fecha >= hoy && t.estado !== "atendido");
        const prox = proxTurnos[0] || null;

        const tabEsp = perfil.tipo === "nutricion"
            ? { id: "especial", ico: "ri-file-list-2-line", lbl: "Mi Plan y Peso", short: "Mi Plan" }
            : perfil.tipo === "psicologia"
            ? { id: "especial", ico: "ri-task-line", lbl: "Tareas y Acuerdos", short: "Tareas" }
            : perfil.tipo === "fisico"
            ? { id: "especial", ico: "ri-run-line", lbl: "Ejercicios y EVA", short: "Ejercicios" }
            : { id: "especial", ico: "ri-file-list-3-line", lbl: "Indicaciones", short: "Indicac." };

        const tabs = [
            { id: "inicio", ico: "ri-home-5-line", lbl: "Inicio", short: "Inicio" },
            { id: "turnos", ico: "ri-calendar-check-line", lbl: `Turnos (${proxTurnos.length})`, short: "Turnos" },
            tabEsp,
            ...(perfil.tipo === "nutricion" ? [{ id: "comidas", ico: "ri-restaurant-2-line", lbl: "Guía de Comidas", short: "Comidas" }] : []),
            { id: "documentos", ico: "ri-upload-cloud-2-line", lbl: `Estudios (${p.estudios.length + p.recetas.length})`, short: "Estudios" }
        ];

        if (!tabs.some(t => t.id === stPortal.tab)) stPortal.tab = "inicio";

        root.innerHTML = `
            <!-- HERO SUPERIOR FULL WIDTH -->
            <div class="pp-hero" style="background:${perfil.grad};">
                <div class="pp-hero-left">
                    <div class="pp-avatar">${inicialesPac(p)}</div>
                    <div>
                        <span class="pp-hero-pill"><i class="${perfil.icono}"></i> Portal del Paciente • ${escH(p.especialidad || "Consultorio")}</span>
                        <h2>${escH(p.nombre)} ${escH(p.apellido)}</h2>
                        <small>${escH(lic.nombreEntidad || "Consultorio")} • DNI ${escH(p.dni || "-")} • ${escH(mut ? mut.nombre : "Particular")}</small>
                    </div>
                </div>
                <div class="pp-hero-actions">
                    ${window.location.protocol !== "file:" ? `<button type="button" class="btn btn-sm" style="background:rgba(255,255,255,0.14); color:#fff; border:1px solid rgba(255,255,255,0.32);" onclick="window.portalPacRefrescarNube()" title="Sincronizar últimos cambios del profesional"><i class="ri-refresh-line"></i></button>` : ""}
                    ${puedeSubir ? `<button type="button" class="btn btn-sm" style="background:#ffffff; color:#0f172a; font-weight:800;" onclick="window.portalPacCambiarTab('documentos')"><i class="ri-upload-cloud-2-line"></i> Subir Estudio</button>` : ""}
                    <button type="button" class="btn btn-sm" style="background:rgba(255,255,255,0.18); color:#fff; border:1px solid rgba(255,255,255,0.38);" onclick="window.portalPacConsultarWA()"><i class="ri-whatsapp-line"></i> Consultar WA</button>
                </div>
            </div>

            <!-- GRILLA BENTO 2 COLUMNAS EN PC -->
            <div class="pp-shell-grid">
                <!-- COLUMNA IZQUIERDA: PESTAÑAS + CONTENIDO ACTIVO -->
                <div class="pp-main-col">
                    <div class="pp-tabs">
                        ${tabs.map(t => `
                            <button type="button" class="pp-tab ${stPortal.tab === t.id ? "active" : ""}"
                                style="${stPortal.tab === t.id ? `background:${perfil.color};` : ""}"
                                onclick="window.portalPacCambiarTab('${t.id}')">
                                <i class="${t.ico}"></i>
                                <span class="pp-lbl-full">${t.lbl}</span>
                                <span class="pp-lbl-short">${t.short}</span>
                            </button>
                        `).join("")}
                    </div>

                    <div id="ppContenidoTab"></div>
                </div>

                <!-- COLUMNA DERECHA FIJA EN PC: PRÓXIMO TURNO + CREDENCIAL/ALIAS + ÚLTIMOS ARCHIVOS -->
                <aside class="pp-aside-col">
                    <!-- 1. Próximo Turno -->
                    <div class="pp-card">
                        <div class="pp-card-head" style="margin-bottom:0.75rem; padding-bottom:0.5rem;">
                            <h3><i class="ri-calendar-event-fill" style="color:${perfil.color};"></i> Próximo Turno</h3>
                            <span class="badge ${prox ? "badge-ok" : "badge-celeste"}">${prox ? "Agendado" : "Disponible"}</span>
                        </div>
                        ${prox ? `
                            <div class="pp-next-turn-box">
                                <div class="pp-date-badge" style="background:${perfil.color};">
                                    <span>${mesCortoAR(prox.fecha)}</span>
                                    <strong>${prox.fecha.slice(8, 10)}</strong>
                                </div>
                                <div style="min-width:0; flex:1;">
                                    <strong style="display:block; font-size:0.95rem; color:var(--ink-900);">${prox.hora} hs</strong>
                                    <small style="display:block; color:var(--ink-600);">${escH(prox.especialidad)}</small>
                                    <small style="display:block; color:var(--ink-500);">${escH(prox.mutualNombre || "Particular")}</small>
                                </div>
                            </div>
                        ` : `
                            <div style="text-align:center; padding:0.75rem 0.5rem;">
                                <p style="font-size:0.8rem; color:var(--ink-500); margin:0 0 0.7rem;">No tenés turnos próximos agendados por el momento.</p>
                                <button type="button" class="btn btn-whatsapp btn-sm" style="width:100%;" onclick="window.portalPacConsultarWA('Hola, soy ${escJs(p.nombre)} ${escJs(p.apellido)}. Quisiera coordinar un turno de ${escJs(p.especialidad)}.')">
                                    <i class="ri-whatsapp-line"></i> Solicitar Turno por WA
                                </button>
                            </div>
                        `}
                    </div>

                    <!-- 2. Mi Credencial y Datos de Pago -->
                    <div class="pp-card">
                        <div class="pp-card-head" style="margin-bottom:0.65rem; padding-bottom:0.5rem;">
                            <h3><i class="ri-shield-user-fill" style="color:${perfil.color};"></i> Mi Credencial</h3>
                        </div>
                        <div class="pp-info-row">
                            <span>Código Personal</span>
                            <strong style="cursor:pointer; color:${perfil.color};" title="Copiar código" onclick="navigator.clipboard?.writeText('${escJs(p.codigoAcceso)}'); if(typeof mostrarToast==='function') mostrarToast('📋 Código copiado');">
                                ${escH(p.codigoAcceso)} <i class="ri-file-copy-line"></i>
                            </strong>
                        </div>
                        <div class="pp-info-row"><span>Obra Social</span><strong>${escH(mut ? mut.nombre.replace(/\s*\(Sin Obra Social\)/i, "") : "Particular")}</strong></div>
                        ${p.nroAfiliado ? `<div class="pp-info-row"><span>N° Afiliado</span><strong>${escH(p.nroAfiliado)}</strong></div>` : ""}
                        <div class="pp-info-row"><span>Subida de Estudios</span><strong>${puedeSubir ? "🟢 Habilitada" : "🔒 Bloqueada"}</strong></div>
                        ${lic.aliasTransferencia ? `
                            <div style="margin-top:0.75rem; padding:0.65rem 0.75rem; background:rgba(16,185,129,0.09); border:1px solid rgba(16,185,129,0.3); border-radius:12px;">
                                <small style="display:block; font-size:0.66rem; font-weight:800; color:#047857; text-transform:uppercase;">🏦 Alias / CBU para Transferir</small>
                                <div style="display:flex; justify-content:space-between; align-items:center; gap:0.4rem; margin-top:3px;">
                                    <code style="font-size:0.78rem; font-weight:800;">${escH(lic.aliasTransferencia)}</code>
                                    <button type="button" class="btn btn-secondary btn-sm" style="min-height:24px; padding:0 8px; font-size:0.7rem;" onclick="navigator.clipboard?.writeText('${escJs(lic.aliasTransferencia)}'); if(typeof mostrarToast==='function') mostrarToast('📋 Alias copiado');">Copiar</button>
                                </div>
                            </div>
                        ` : ""}
                    </div>

                    <!-- 3. Acceso Rápido a Estudios Recientes -->
                    <div class="pp-card">
                        <div class="pp-card-head" style="margin-bottom:0.65rem; padding-bottom:0.5rem;">
                            <h3><i class="ri-folder-upload-fill" style="color:${perfil.color};"></i> Estudios (${p.estudios.length})</h3>
                            ${puedeSubir ? `<button type="button" class="btn btn-ghost btn-sm" style="min-height:26px; font-size:0.72rem;" onclick="window.portalPacCambiarTab('documentos')">+ Subir</button>` : ""}
                        </div>
                        ${p.estudios.length === 0 ? `
                            <small style="color:var(--ink-500); font-size:0.77rem; display:block;">
                                Todavía no hay estudios cargados. ${puedeSubir ? "Podés subir fotos o PDFs desde la pestaña Estudios." : ""}
                            </small>
                        ` : `
                            <div style="display:flex; flex-direction:column; gap:0.4rem;">
                                ${p.estudios.slice(0, 3).map(es => `
                                    <div style="display:flex; justify-content:space-between; align-items:center; gap:0.4rem; padding:0.45rem 0.6rem; background:var(--surface-subtle); border-radius:10px; font-size:0.76rem; cursor:pointer;"
                                        onclick="${(es.archivoUrl || es.archivoDataUrl) ? `window.portalPacVerArchivo(${es.id})` : (es.url ? `window.open('${escJs(es.url)}','_blank')` : `window.portalPacCambiarTab('documentos')`)}">
                                        <span style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; font-weight:700;">📄 ${escH(es.titulo)}</span>
                                        <small style="color:var(--ink-500); flex-shrink:0;">${String(es.fecha || "").slice(5)}</small>
                                    </div>
                                `).join("")}
                            </div>
                        `}
                    </div>
                </aside>
            </div>
        `;

        const body = document.getElementById("ppContenidoTab");
        if (!body) return;

        if (stPortal.tab === "inicio") renderInicioDashboard(body, db, p, perfil, proxTurnos, puedeSubir);
        else if (stPortal.tab === "turnos") renderMisTurnos(body, proxTurnos, misTurnos, perfil, p);
        else if (stPortal.tab === "comidas") renderGuiaComidasPaciente(body, db, perfil);
        else if (stPortal.tab === "especial") {
            if (perfil.tipo === "nutricion") renderNutriCompleto(body, p, perfil);
            else if (perfil.tipo === "psicologia") renderPsicoTareas(body, db, p, perfil);
            else if (perfil.tipo === "fisico") renderFisicoCompleto(body, db, p, perfil);
            else renderDocumentosYEstudios(body, p, perfil, puedeSubir);
        } else if (stPortal.tab === "documentos") {
            renderDocumentosYEstudios(body, p, perfil, puedeSubir);
        }
    };

    window.renderizarPortalPacienteUniversalEnJugadorHTML19 = window.renderizarPortalPacienteProCDM;

    window.portalPacCambiarTab = function (tab) {
        stPortal.tab = tab;
        window.renderizarPortalPacienteProCDM();
    };

    window.portalPacConsultarWA = function (textoExtra = "") {
        const p = stPortal.paciente, lic = stPortal.lic;
        if (!p) return;
        const msg = textoExtra || `Hola, soy *${p.nombre} ${p.apellido}* (Paciente de ${p.especialidad} en ${lic?.nombreEntidad || "el consultorio"}). Te escribo para consultar o coordinar mi próximo turno.`;
        const telCons = String(lic?.whatsapp || lic?.telefono || "").replace(/\D/g, "");
        window.open(telCons ? `https://wa.me/${telCons}?text=${encodeURIComponent(msg)}` : `https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank");
    };

    // =====================================================================
    // 5. TAB INICIO (TARJETAS MÉTRICAS + CHECK-IN INTERACTIVO)
    // =====================================================================
    function renderInicioDashboard(cont, db, p, perfil, proxTurnos) {
        const checkins = (p.checkinsPaciente || []).slice(0, 5);
        const cantSes = (db.sesiones || []).filter(s => Number(s.pacienteId) === Number(p.id)).length;
        const cantControles = (p.antropometria || []).length;

        let formCheckin = "";
        if (perfil.tipo === "psicologia") {
            formCheckin = `
                <div class="pp-grid-3" style="margin-bottom:0.7rem;">
                    <div class="field"><label>Ánimo hoy (1–10)</label>
                        <div class="pp-slider-row">
                            <input type="range" id="ppCk1" min="1" max="10" value="7" style="flex:1; accent-color:#7c3aed;" oninput="document.getElementById('ppCk1V').textContent=this.value">
                            <span id="ppCk1V" class="pp-slider-pill" style="background:#7c3aed;">7</span>
                        </div>
                    </div>
                    <div class="field"><label>Ansiedad (1–10)</label>
                        <div class="pp-slider-row">
                            <input type="range" id="ppCk2" min="1" max="10" value="4" style="flex:1; accent-color:#f59e0b;" oninput="document.getElementById('ppCk2V').textContent=this.value">
                            <span id="ppCk2V" class="pp-slider-pill" style="background:#f59e0b;">4</span>
                        </div>
                    </div>
                    <div class="field"><label>Sueño (1–10)</label>
                        <div class="pp-slider-row">
                            <input type="range" id="ppCk3" min="1" max="10" value="7" style="flex:1; accent-color:#0284c7;" oninput="document.getElementById('ppCk3V').textContent=this.value">
                            <span id="ppCk3V" class="pp-slider-pill" style="background:#0284c7;">7</span>
                        </div>
                    </div>
                </div>
                <div class="field" style="margin-bottom:0.75rem;">
                    <label>Nota para mi próxima sesión (opcional)</label>
                    <input type="text" id="ppCkNota" placeholder="Ej: Algo que me pasó esta semana y quiero conversar...">
                </div>
            `;
        } else if (perfil.tipo === "nutricion") {
            formCheckin = `
                <div class="pp-grid-2" style="margin-bottom:0.7rem;">
                    <div class="field"><label>Agua tomada hoy (litros)</label><input type="number" step="0.25" id="ppCk1" value="2" placeholder="Ej: 2.5"></div>
                    <div class="field"><label>Adherencia al plan (1–10)</label>
                        <div class="pp-slider-row">
                            <input type="range" id="ppCk2" min="1" max="10" value="8" style="flex:1; accent-color:#16a34a;" oninput="document.getElementById('ppCk2V').textContent=this.value+'/10'">
                            <span id="ppCk2V" class="pp-slider-pill" style="background:#16a34a;">8/10</span>
                        </div>
                    </div>
                </div>
                <div class="field" style="margin-bottom:0.75rem;">
                    <label>Comentario de comidas / saciedad</label>
                    <input type="text" id="ppCkNota" placeholder="Ej: Me sentí con energía, reemplacé merienda...">
                </div>
            `;
        } else {
            formCheckin = `
                <div class="pp-grid-2" style="margin-bottom:0.7rem;">
                    <div class="field"><label>Dolor / Molestia hoy (EVA 0–10)</label>
                        <div class="pp-slider-row">
                            <input type="range" id="ppCk1" min="0" max="10" value="3" style="flex:1; accent-color:#0284c7;" oninput="document.getElementById('ppCk1V').textContent=this.value+'/10'">
                            <span id="ppCk1V" class="pp-slider-pill" style="background:#0284c7;">3/10</span>
                        </div>
                    </div>
                    <div class="field"><label>¿Hiciste los ejercicios en casa?</label>
                        <select id="ppCk2"><option value="Sí, completos">✅ Sí, completos</option><option value="Parciales">🟡 Parciales</option><option value="Hoy no pude">⚪ Hoy no pude</option></select>
                    </div>
                </div>
                <div class="field" style="margin-bottom:0.75rem;">
                    <label>¿Cómo te sentiste hoy?</label>
                    <input type="text" id="ppCkNota" placeholder="Ej: Menos tirantez al levantarme...">
                </div>
            `;
        }

        const titCheckin = perfil.tipo === "psicologia" ? "Diario Emocional / Pre-Sesión" : perfil.tipo === "nutricion" ? "Seguimiento Diario" : "Registro de Dolor y Ejercicios";
        const tercerCard = perfil.tipo === "nutricion"
            ? `<div class="pp-stat-card" onclick="window.portalPacCambiarTab('comidas')">
                   <div class="pp-stat-ico" style="background:rgba(245,158,11,0.12); color:#d97706;"><i class="ri-restaurant-2-fill"></i></div>
                   <div><small>Guía de Comidas</small><strong>Ver opciones →</strong></div>
               </div>`
            : `<div class="pp-stat-card" onclick="window.portalPacCambiarTab('especial')">
                   <div class="pp-stat-ico" style="background:rgba(245,158,11,0.12); color:#d97706;"><i class="ri-pulse-fill"></i></div>
                   <div><small>Seguimiento</small><strong>${cantSes} sesión(es)</strong></div>
               </div>`;

        cont.innerHTML = `
            <div class="pp-stats-row">
                <div class="pp-stat-card" onclick="window.portalPacCambiarTab('turnos')">
                    <div class="pp-stat-ico" style="background:${perfil.soft}; color:${perfil.color};"><i class="ri-calendar-check-fill"></i></div>
                    <div><small>Próximos Turnos</small><strong>${proxTurnos.length} agendado(s)</strong></div>
                </div>
                <div class="pp-stat-card" onclick="window.portalPacCambiarTab('${perfil.tipo === "nutricion" ? "especial" : "documentos"}')">
                    <div class="pp-stat-ico" style="background:rgba(16,185,129,0.12); color:#059669;"><i class="${perfil.tipo === "nutricion" ? "ri-scales-3-fill" : "ri-upload-cloud-2-fill"}"></i></div>
                    <div><small>${perfil.tipo === "nutricion" ? "Mis Controles" : "Estudios y Docs"}</small><strong>${perfil.tipo === "nutricion" ? `${cantControles} control(es)` : `${p.estudios.length + p.recetas.length} archivo(s)`}</strong></div>
                </div>
                ${tercerCard}
            </div>

            <div class="pp-card">
                <div class="pp-card-head">
                    <div>
                        <h3><i class="ri-edit-2-fill" style="color:${perfil.color};"></i> ${titCheckin}</h3>
                        <small style="color:var(--ink-500); font-size:0.75rem;">Anotá cómo venís entre consultas para llevar tu seguimiento al día</small>
                    </div>
                </div>
                <form onsubmit="window.portalPacGuardarCheckin(event)">
                    ${formCheckin}
                    <button type="submit" class="btn btn-primary btn-sm" style="width:100%; background:${perfil.color}; border-color:${perfil.color};">
                        <i class="ri-save-3-line"></i> Guardar Mi Registro de Hoy
                    </button>
                </form>

                ${checkins.length ? `
                    <div style="margin-top:1rem; padding-top:0.85rem; border-top:1px solid var(--line); display:flex; flex-direction:column; gap:0.45rem;">
                        <small style="font-weight:800; color:var(--ink-500); text-transform:uppercase; font-size:0.68rem;">Historial reciente de tus registros:</small>
                        ${checkins.map(c => `
                            <div class="pp-item" style="border-left-color:${perfil.color}; padding:0.6rem 0.8rem; font-size:0.8rem;">
                                <div style="display:flex; justify-content:space-between; gap:0.4rem; flex-wrap:wrap;">
                                    <b>📅 ${formatearFechaAR(c.fecha)}</b>
                                    <span class="badge badge-celeste" style="font-size:0.69rem;">${escH(c.resumen)}</span>
                                </div>
                                ${c.nota ? `<div style="color:var(--ink-700);">${escH(c.nota)}</div>` : ""}
                            </div>
                        `).join("")}
                    </div>
                ` : ""}
            </div>
        `;
    }

    window.portalPacGuardarCheckin = function (e) {
        e.preventDefault();
        const p = stPortal.paciente, perfil = stPortal.perfil;
        if (!p) return;

        let resumen = "";
        if (perfil.tipo === "psicologia") {
            const v1 = document.getElementById("ppCk1")?.value || "7";
            const v2 = document.getElementById("ppCk2")?.value || "4";
            const v3 = document.getElementById("ppCk3")?.value || "7";
            resumen = `Ánimo ${v1}/10 • Ansiedad ${v2}/10 • Sueño ${v3}/10`;
        } else if (perfil.tipo === "nutricion") {
            const v1 = document.getElementById("ppCk1")?.value || "2";
            const v2 = document.getElementById("ppCk2")?.value || "8";
            resumen = `Agua: ${v1} L • Adherencia: ${v2}/10`;
        } else {
            const v1 = document.getElementById("ppCk1")?.value || "3";
            const v2 = document.getElementById("ppCk2")?.value || "";
            resumen = `Dolor EVA ${v1}/10 • Ejercicios: ${v2}`;
        }

        const nota = (document.getElementById("ppCkNota")?.value || "").trim();
        p.checkinsPaciente.unshift({
            id: Date.now(),
            fecha: new Date().toISOString().split("T")[0],
            resumen,
            nota
        });
        guardarDBPacienteLocal();

        if (typeof mostrarToast === "function") mostrarToast("✅ Registro guardado en tu portal.");
        window.renderizarPortalPacienteProCDM();
    };

    // =====================================================================
    // 6. TAB MIS TURNOS
    // =====================================================================
    function renderMisTurnos(cont, proxTurnos, todosTurnos, perfil, p) {
        const pasados = todosTurnos.filter(t => !proxTurnos.includes(t)).reverse().slice(0, 5);
        cont.innerHTML = `
            <div class="pp-card">
                <div class="pp-card-head">
                    <h3><i class="ri-calendar-check-fill" style="color:${perfil.color};"></i> Mis Próximos Turnos (${proxTurnos.length})</h3>
                    <button type="button" class="btn btn-whatsapp btn-sm" onclick="window.portalPacConsultarWA('Hola, soy ${escJs(p.nombre)} ${escJs(p.apellido)}. Quisiera solicitar un nuevo turno de ${escJs(p.especialidad)}.')"><i class="ri-whatsapp-line"></i> Pedir Turno</button>
                </div>
                <div style="display:flex; flex-direction:column; gap:0.55rem;">
                    ${proxTurnos.length === 0 ? `<div class="empty-box" style="padding:1.3rem;">No tenés turnos próximos agendados. Podés solicitar uno tocando <b>Pedir Turno</b>.</div>` :
                    proxTurnos.map(t => `
                        <div class="pp-item" style="border-left-color:${perfil.color};">
                            <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap;">
                                <strong style="font-size:0.95rem;">📅 ${formatearFechaAR(t.fecha)} — ⏰ ${t.hora} hs</strong>
                                <span class="badge badge-ok" style="text-transform:capitalize;">${escH(t.estado)}</span>
                            </div>
                            <small style="color:var(--ink-600);">
                                ${escH(t.especialidad)}${t.profesional ? ` • 👨‍⚕️ ${escH(t.profesional)}` : ""} • ${escH(t.mutualNombre || "Particular")}
                                ${t.token ? ` • 🔑 Token: <b>${escH(t.token)}</b>` : ""}
                            </small>
                        </div>
                    `).join("")}
                </div>
            </div>

            ${pasados.length ? `
                <div class="pp-card" style="margin-top:0.85rem;">
                    <div class="pp-card-head"><h3><i class="ri-history-line"></i> Consultas Anteriores</h3></div>
                    <div style="display:flex; flex-direction:column; gap:0.4rem;">
                        ${pasados.map(t => `
                            <div style="display:flex; justify-content:space-between; align-items:center; padding:0.5rem 0.7rem; background:var(--surface-subtle); border-radius:10px; font-size:0.8rem;">
                                <span><b>${formatearFechaAR(t.fecha)}</b> (${t.hora} hs) — ${escH(t.especialidad)}</span>
                                <span class="badge badge-celeste" style="text-transform:capitalize;">${escH(t.estado)}</span>
                            </div>
                        `).join("")}
                    </div>
                </div>
            ` : ""}
        `;
    }

    // =====================================================================
    // 7. TAB GUÍA DE COMIDAS RECOMENDADAS (MODO PACIENTE + FAVORITAS + PDF)
    // =====================================================================
    function renderGuiaComidasPaciente(cont, db, perfil) {
        const { meta, cats, items } = obtenerGuiaComidasActiva(db);
        const favs = obtenerFavsComidasPP();
        const q = normTxt(stPortal.foodBusq);

        if (stPortal.foodCat !== "TODAS" && !cats.some(c => c.key === stPortal.foodCat)) {
            stPortal.foodCat = "TODAS";
        }

        const visibles = items.filter(it => {
            if (stPortal.foodCat !== "TODAS" && it.cat !== stPortal.foodCat) return false;
            if (stPortal.foodTag !== "TODAS" && !(it.tags || []).includes(stPortal.foodTag)) return false;
            if (stPortal.foodSoloFavs && !favs.has(it.id)) return false;
            if (q && !normTxt(`${it.nombre} ${it.desc} ${it.porcion} ${(it.tags || []).join(" ")}`).includes(q)) return false;
            return true;
        });

        const catColor = (k) => (cats.find(c => c.key === k)?.color || perfil.color || "#16a34a");
        const catLabel = (k) => (cats.find(c => c.key === k)?.label || k);

        cont.innerHTML = `
            <div class="pp-card">
                <div class="pp-card-head">
                    <div>
                        <h3><i class="ri-restaurant-2-fill" style="color:${perfil.color};"></i> ${escH(meta.titulo)} (${visibles.length})</h3>
                        <small style="color:var(--ink-500); font-size:0.75rem;">${escH(meta.subtitulo || "Opciones recomendadas por tu profesional con porción y macros.")}</small>
                    </div>
                    <div style="display:flex; gap:0.35rem; flex-wrap:wrap;">
                        <button type="button" class="btn ${stPortal.foodSoloFavs ? "btn-primary" : "btn-ghost"} btn-sm"
                            style="${stPortal.foodSoloFavs ? `background:${perfil.color}; border-color:${perfil.color};` : ""}"
                            onclick="window.portalPacFoodToggleFavs()">
                            ⭐ ${stPortal.foodSoloFavs ? "Viendo Favoritas" : `Favoritas (${favs.size})`}
                        </button>
                        <button type="button" class="btn btn-secondary btn-sm" onclick="window.portalPacImprimirGuiaComidas()">🖨️ PDF</button>
                    </div>
                </div>

                <!-- Filtros por categoría -->
                <div class="pp-pills-row" style="margin-bottom:0.65rem;">
                    <button type="button" class="pp-pill-btn ${stPortal.foodCat === "TODAS" ? "active" : ""}"
                        style="${stPortal.foodCat === "TODAS" ? `background:${perfil.color}; border-color:${perfil.color};` : ""}"
                        onclick="window.portalPacFoodFiltro('foodCat','TODAS')">🍽️ Todas</button>
                    ${cats.map(c => `
                        <button type="button" class="pp-pill-btn ${stPortal.foodCat === c.key ? "active" : ""}"
                            style="${stPortal.foodCat === c.key ? `background:${c.color}; border-color:${c.color};` : ""}"
                            onclick="window.portalPacFoodFiltro('foodCat','${escJs(c.key)}')">${escH(c.label)}</button>
                    `).join("")}
                </div>

                <!-- Buscador + filtro de etiquetas -->
                <div style="display:flex; gap:0.45rem; flex-wrap:wrap; margin-bottom:0.9rem;">
                    <input type="text" id="ppFoodBusqInp" value="${escH(stPortal.foodBusq)}" placeholder="🔍 Buscar comida, alimento o ingrediente..."
                        style="flex:1; min-width:190px; min-height:36px; font-size:0.82rem;"
                        oninput="window.portalPacFoodFiltro('foodBusq', this.value, true)">
                    <select style="width:auto; min-height:36px; font-size:0.79rem;" onchange="window.portalPacFoodFiltro('foodTag', this.value)">
                        <option value="TODAS">🏷️ Todas las etiquetas</option>
                        ${TAGS_COMIDAS_PP.map(tg => `<option value="${escH(tg)}" ${stPortal.foodTag === tg ? "selected" : ""}>${tg}</option>`).join("")}
                    </select>
                </div>

                <!-- Grilla de comidas -->
                ${visibles.length === 0 ? `
                    <div class="empty-box" style="padding:1.4rem;">
                        ${stPortal.foodSoloFavs ? "Todavía no marcaste ninguna comida con ⭐. Tocá la estrella en tus comidas preferidas para guardarlas acá." : "No se encontraron comidas con ese filtro."}
                    </div>
                ` : `
                    <div class="pp-food-grid">
                        ${visibles.map(it => {
                            const col = catColor(it.cat);
                            const esFav = favs.has(it.id);
                            return `
                                <div class="pp-food-card" style="border-top-color:${col};">
                                    <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:0.4rem;">
                                        <div>
                                            <div style="display:flex; gap:0.3rem; flex-wrap:wrap; margin-bottom:2px;">
                                                <span style="font-size:0.65rem; font-weight:800; color:${col};">${escH(catLabel(it.cat))}</span>
                                                ${it.esPropia ? `<span class="badge badge-ok" style="font-size:0.6rem; padding:1px 6px;">⭐ De tu nutri</span>` : ""}
                                            </div>
                                            <strong style="font-size:0.9rem; color:var(--ink-900); line-height:1.25; display:block;">${escH(it.nombre)}</strong>
                                            <small style="color:var(--ink-500); font-size:0.73rem;">⚖️ ${escH(it.porcion)}</small>
                                        </div>
                                        <button type="button" class="btn btn-ghost btn-sm" style="min-height:28px; padding:0 7px; font-size:0.95rem;"
                                            onclick="window.portalPacFoodToggleEstrella('${escJs(it.id)}')" title="${esFav ? "Quitar de favoritas" : "Guardar en favoritas"}">
                                            ${esFav ? "⭐" : "☆"}
                                        </button>
                                    </div>

                                    <div class="pp-macro-row">
                                        <span class="pp-m-pill pp-m-kcal">🔥 ${Math.round(Number(it.kcal) || 0)} kcal</span>
                                        <span class="pp-m-pill pp-m-p">P: ${it.prot ?? 0}g</span>
                                        <span class="pp-m-pill pp-m-c">C: ${it.carb ?? 0}g</span>
                                        <span class="pp-m-pill pp-m-g">G: ${it.gras ?? 0}g</span>
                                    </div>

                                    ${it.desc ? `<div style="font-size:0.76rem; color:var(--ink-600); line-height:1.42;">${escH(it.desc)}</div>` : ""}

                                    ${(it.tags || []).length ? `
                                        <div class="pp-food-tags">
                                            ${it.tags.map(tg => `<span class="pp-food-tag">${escH(tg)}</span>`).join("")}
                                        </div>
                                    ` : ""}
                                </div>
                            `;
                        }).join("")}
                    </div>
                `}
            </div>
        `;
    }

    function refrescarSoloComidasPP(mantenerFoco = false) {
        const body = document.getElementById("ppContenidoTab");
        if (!body || !stPortal.db || !stPortal.perfil) return;
        const pos = mantenerFoco ? document.getElementById("ppFoodBusqInp")?.selectionStart : null;
        renderGuiaComidasPaciente(body, stPortal.db, stPortal.perfil);
        if (mantenerFoco) {
            const inp = document.getElementById("ppFoodBusqInp");
            if (inp) { inp.focus(); if (typeof pos === "number") inp.setSelectionRange(pos, pos); }
        }
    }

    window.portalPacFoodFiltro = function (campo, val, mantenerFoco = false) {
        stPortal[campo] = val;
        refrescarSoloComidasPP(mantenerFoco);
    };

    window.portalPacFoodToggleFavs = function () {
        stPortal.foodSoloFavs = !stPortal.foodSoloFavs;
        refrescarSoloComidasPP();
    };

    window.portalPacFoodToggleEstrella = function (idComida) {
        const set = obtenerFavsComidasPP();
        if (set.has(idComida)) set.delete(idComida);
        else set.add(idComida);
        guardarFavsComidasPP(set);
        refrescarSoloComidasPP();
    };

    window.portalPacImprimirGuiaComidas = function () {
        if (!stPortal.db || !stPortal.paciente) return;
        const { meta, cats, items } = obtenerGuiaComidasActiva(stPortal.db);
        const lic = stPortal.lic || {};
        const p = stPortal.paciente;

        const bloques = cats.map(cat => {
            const deCat = items.filter(it => it.cat === cat.key);
            if (!deCat.length) return "";
            return `
                <h4 style="margin:0.85rem 0 0.35rem; color:${cat.color};">${escH(cat.label)}</h4>
                <table>
                    <thead><tr><th>Alimento / Comida</th><th>Porción</th><th>Kcal</th><th>P / C / G</th><th>Sugerencia</th></tr></thead>
                    <tbody>
                        ${deCat.map(it => `<tr><td><b>${escH(it.nombre)}</b></td><td>${escH(it.porcion)}</td><td>${Math.round(Number(it.kcal) || 0)}</td><td>${it.prot ?? 0}g / ${it.carb ?? 0}g / ${it.gras ?? 0}g</td><td>${escH(it.desc || "-")}</td></tr>`).join("")}
                    </tbody>
                </table>
            `;
        }).join("");

        imprimirDocPacienteA4(`
            <div style="border-bottom:2.5px solid #16a34a; padding-bottom:0.65rem; margin-bottom:0.85rem; display:flex; justify-content:space-between;">
                <div>
                    <div style="font-size:0.7rem; font-weight:800; color:#16a34a;">${escH(meta.titulo).toUpperCase()}</div>
                    <h2 style="margin:2px 0;">${escH(lic.nombreEntidad || "Nutrición")}</h2>
                    <small>Paciente: <b>${escH(p.nombre)} ${escH(p.apellido)}</b></small>
                </div>
                <div style="text-align:right; font-size:0.8rem;"><b>Fecha:</b> ${new Date().toLocaleDateString("es-AR")}</div>
            </div>
            ${bloques}
        `);
    };

    // =====================================================================
    // 8. TAB ESPECÍFICO POR DISCIPLINA (PSICO / NUTRI PRO / FÍSICO)
    // =====================================================================
    function renderPsicoTareas(cont, db, p, perfil) {
        const tareas = (db.sesiones || [])
            .filter(s => Number(s.pacienteId) === Number(p.id) && String(s.indicaciones || "").trim())
            .sort((a, b) => String(b.fecha || "").localeCompare(String(a.fecha || "")));

        cont.innerHTML = `
            <div class="pp-card">
                <div class="pp-card-head">
                    <h3><i class="ri-task-fill" style="color:${perfil.color};"></i> Acuerdos y Actividades entre Sesiones</h3>
                    <span class="badge badge-purple">${tareas.length} registro(s)</span>
                </div>
                <div style="display:flex; flex-direction:column; gap:0.55rem;">
                    ${tareas.length === 0 ? `<div class="empty-box" style="padding:1.3rem;">Tu profesional aún no cargó actividades o acuerdos para trabajar entre sesiones.</div>` :
                    tareas.map(s => `
                        <div class="pp-item" style="border-left-color:${perfil.color};">
                            <strong style="font-size:0.82rem; color:${perfil.color};">📅 Sesión del ${formatearFechaAR(s.fecha)}</strong>
                            <div style="font-size:0.86rem; color:var(--ink-800); white-space:pre-line;">${escH(s.indicaciones)}</div>
                        </div>
                    `).join("")}
                </div>
            </div>
        `;
    }

    function renderNutriCompleto(cont, p, perfil) {
        const pl = p.planNutri || {};
        const tieneComidas = Boolean(pl.desayuno || pl.colacionAM || pl.almuerzo || pl.merienda || pl.cena || pl.suplementacion);
        const comida = (tit, txt) => txt ? `<div class="pp-meal-card"><strong>${tit}</strong><div>${escH(txt)}</div></div>` : "";

        const asc = [...(p.antropometria || [])].sort((a, b) => String(a.fecha || "").localeCompare(String(b.fecha || "")) || (Number(a.id) - Number(b.id)));
        const desc = [...asc].reverse();
        const ult = desc[0] || null;
        const ant = desc[1] || null;
        const imcInfo = ult ? clasificarIMCPP(ult.imc) : { txt: "Sin datos", col: "#64748b" };
        const grasaKg = (ult?.peso && numPP(ult.grasa) !== null) ? (ult.peso * numPP(ult.grasa) / 100) : null;
        const muscKg = (ult?.peso && numPP(ult.musculo) !== null) ? (ult.peso * numPP(ult.musculo) / 100) : null;

        const cfgCurva = {
            peso: { tit: "📉 Mi Evolución de Peso (kg)", col: "#16a34a", inv: true, suf: " kg", get: a => numPP(a.peso) },
            grasa: { tit: "📉 Mi Evolución de Grasa (%)", col: "#f59e0b", inv: true, suf: "%", get: a => numPP(a.grasa) },
            musculo: { tit: "📈 Mi Evolución de Músculo (%)", col: "#0284c7", inv: false, suf: "%", get: a => numPP(a.musculo) }
        }[stPortal.curvaNutri] || { tit: "📉 Mi Evolución de Peso (kg)", col: "#16a34a", inv: true, suf: " kg", get: a => numPP(a.peso) };

        const ptsCurva = asc.map(a => ({ v: cfgCurva.get(a), lbl: String(a.fecha || "").slice(5) })).filter(x => x.v !== null && x.v > 0);
        const tieneGrasa2 = asc.filter(a => numPP(a.grasa) > 0).length >= 2;
        const tieneMusc2 = asc.filter(a => numPP(a.musculo) > 0).length >= 2;

        const embControles = Array.isArray(p.embarazoNutri?.controles) ? [...p.embarazoNutri.controles].sort((a, b) => Number(b.semana) - Number(a.semana)) : [];
        const pedControles = Array.isArray(p.pediatriaNutri) ? [...p.pediatriaNutri].sort((a, b) => String(b.fecha || "").localeCompare(String(a.fecha || ""))) : [];

        cont.innerHTML = `
            <!-- 1. PLAN ALIMENTARIO -->
            <div class="pp-card">
                <div class="pp-card-head">
                    <div>
                        <h3><i class="ri-file-list-2-fill" style="color:${perfil.color};"></i> Mi Plan Alimentario</h3>
                        <small style="color:var(--ink-500);">Objetivo: <b>${escH(pl.objetivo || p.objetivoNutricion || "Educación Alimentaria")}</b></small>
                    </div>
                    <div style="display:flex; gap:0.35rem; flex-wrap:wrap;">
                        <button type="button" class="btn btn-ghost btn-sm" onclick="window.portalPacCambiarTab('comidas')">🍽️ Ver Guía de Comidas</button>
                        ${tieneComidas ? `<button type="button" class="btn btn-ok btn-sm" onclick="window.portalPacImprimirPlanNutri()">🖨️ Descargar PDF</button>` : ""}
                    </div>
                </div>
                <div class="pp-kpi-grid">
                    <div class="pp-kpi" style="border-top-color:#16a34a;"><small>Energía Diaria</small><strong>${escH(pl.kcal || "-")}</strong></div>
                    <div class="pp-kpi" style="border-top-color:#0284c7;"><small>Proteínas</small><strong>${escH(pl.prot || "-")}</strong></div>
                    <div class="pp-kpi" style="border-top-color:#f59e0b;"><small>Carbos / Grasas</small><strong>${escH(pl.carb || "-")} / ${escH(pl.grasas || "-")}</strong></div>
                    <div class="pp-kpi" style="border-top-color:#0d9488;"><small>Hidratación</small><strong>${escH(pl.agua || "2.5 L")}</strong></div>
                </div>
                ${!tieneComidas ? `<div class="empty-box" style="padding:1rem;">Tu nutricionista todavía no publicó el detalle de comidas. Mientras tanto podés explorar la <b>Guía de Comidas</b>.</div>` : `
                    <div class="pp-grid-2">
                        ${comida("☕ Desayuno", pl.desayuno)}${comida("🍎 Colación Mañana", pl.colacionAM)}
                        ${comida("🍽️ Almuerzo", pl.almuerzo)}${comida("🍵 Merienda", pl.merienda)}
                        ${comida("🌙 Cena", pl.cena)}${comida("💊 Suplementación / PM", pl.suplementacion)}
                    </div>
                    ${pl.incluirEquivalencias !== false ? `
                        <div style="margin-top:0.95rem; padding:0.8rem 0.95rem; background:rgba(22,163,74,0.06); border:1px solid rgba(22,163,74,0.25); border-radius:14px;">
                            <strong style="display:block; font-size:0.8rem; color:#15803d; margin-bottom:0.4rem;">📋 Guía Rápida de Equivalencias / Reemplazos</strong>
                            <div style="display:flex; flex-direction:column; gap:0.3rem; font-size:0.77rem; color:var(--ink-700);">
                                ${GUIA_EQUIVALENCIAS_PP.map(eq => `<div><b>${eq.grupo}:</b> ${eq.opciones}</div>`).join("")}
                            </div>
                        </div>
                    ` : ""}
                `}
            </div>

            <!-- 2. MI EVOLUCIÓN ANTROPOMÉTRICA -->
            ${ult ? `
                <div class="pp-card">
                    <div class="pp-card-head">
                        <div>
                            <h3><i class="ri-scales-3-fill" style="color:${perfil.color};"></i> Mi Evolución Corporal</h3>
                            <small style="color:var(--ink-500);">Último control: <b>${formatearFechaAR(ult.fecha)}</b>${ant ? ` • Comparado vs. ${formatearFechaAR(ant.fecha)}` : ""}</small>
                        </div>
                    </div>

                    <div class="pp-kpi-grid">
                        <div class="pp-kpi" style="border-top-color:#16a34a;">
                            <small>Peso Actual</small>
                            <strong>${ult.peso ? `${fmtAR(ult.peso)} kg` : "-"}</strong>
                            <span class="pp-kpi-sub">${ant ? formatearDiffPP({ actual: ult.peso, anterior: ant.peso, unidad: "kg", idealBajar: true }) : "Control inicial"}</span>
                        </div>
                        <div class="pp-kpi" style="border-top-color:${imcInfo.col};">
                            <small>IMC (${imcInfo.txt})</small>
                            <strong>${ult.imc ? fmtAR(ult.imc) : "-"}</strong>
                            <span class="pp-kpi-sub">${ult.talla ? `Talla: ${ult.talla} cm` : "-"}</span>
                        </div>
                        <div class="pp-kpi" style="border-top-color:#f59e0b;">
                            <small>Grasa %${numPP(ult.grasaVisc) !== null ? " / Visc." : ""}</small>
                            <strong>${numPP(ult.grasa) !== null ? `${fmtAR(ult.grasa)}%` : "-"}${numPP(ult.grasaVisc) !== null ? ` • V:${fmtAR(ult.grasaVisc)}` : ""}</strong>
                            <span class="pp-kpi-sub">${grasaKg !== null ? `${fmtAR(grasaKg)} kg` : "-"}${ant && numPP(ult.grasa) !== null && numPP(ant.grasa) !== null ? ` • ${formatearDiffPP({ actual: ult.grasa, anterior: ant.grasa, unidad: "%", idealBajar: true, pesoAct: ult.peso, pesoAnt: ant.peso, esPctDePeso: true })}` : ""}</span>
                        </div>
                        <div class="pp-kpi" style="border-top-color:#0284c7;">
                            <small>Músculo %${numPP(ult.cintura) !== null ? " / Cint." : ""}</small>
                            <strong>${numPP(ult.musculo) !== null ? `${fmtAR(ult.musculo)}%` : "-"}${numPP(ult.cintura) !== null ? ` • ${ult.cintura}cm` : ""}</strong>
                            <span class="pp-kpi-sub">${muscKg !== null ? `${fmtAR(muscKg)} kg` : "-"}${ant && numPP(ult.musculo) !== null && numPP(ant.musculo) !== null ? ` • ${formatearDiffPP({ actual: ult.musculo, anterior: ant.musculo, unidad: "%", idealBajar: false, pesoAct: ult.peso, pesoAnt: ant.peso, esPctDePeso: true })}` : ""}</span>
                        </div>
                    </div>

                    ${asc.length >= 2 ? `
                        <div class="pp-pills-row" style="margin-bottom:0.55rem;">
                            <button type="button" class="pp-pill-btn ${stPortal.curvaNutri === "peso" ? "active" : ""}" onclick="window.portalPacCambiarCurvaNutri('peso')">⚖️ Peso (kg)</button>
                            ${tieneGrasa2 ? `<button type="button" class="pp-pill-btn ${stPortal.curvaNutri === "grasa" ? "active" : ""}" style="${stPortal.curvaNutri === "grasa" ? "background:#f59e0b; border-color:#f59e0b;" : ""}" onclick="window.portalPacCambiarCurvaNutri('grasa')">🔥 Grasa (%)</button>` : ""}
                            ${tieneMusc2 ? `<button type="button" class="pp-pill-btn ${stPortal.curvaNutri === "musculo" ? "active" : ""}" style="${stPortal.curvaNutri === "musculo" ? "background:#0284c7; border-color:#0284c7;" : ""}" onclick="window.portalPacCambiarCurvaNutri('musculo')">💪 Músculo (%)</button>` : ""}
                        </div>
                        ${construirCurvaMiniSVG(cfgCurva.tit, ptsCurva, cfgCurva.col, cfgCurva.suf, cfgCurva.inv)}
                    ` : ""}

                    <div class="table-wrap" style="max-height:220px; overflow-y:auto;">
                        <table class="app-table" style="font-size:0.78rem;">
                            <thead><tr><th>Fecha</th><th>Peso</th><th>IMC</th><th>Grasa / Visc.</th><th>Músculo</th><th>Cintura</th><th>Nota</th></tr></thead>
                            <tbody>
                                ${desc.map(a => `
                                    <tr>
                                        <td><b>${formatearFechaAR(a.fecha)}</b></td>
                                        <td><b>${fmtAR(a.peso)} kg</b></td>
                                        <td>${fmtAR(a.imc)}</td>
                                        <td>${numPP(a.grasa) !== null ? `${fmtAR(a.grasa)}%` : "-"}${numPP(a.grasaVisc) !== null ? ` / ${fmtAR(a.grasaVisc)}` : ""}</td>
                                        <td>${numPP(a.musculo) !== null ? `${fmtAR(a.musculo)}%` : "-"}</td>
                                        <td>${a.cintura ? `${a.cintura} cm` : "-"}</td>
                                        <td>${escH(a.nota || "-")}</td>
                                    </tr>
                                `).join("")}
                            </tbody>
                        </table>
                    </div>
                </div>
            ` : ""}

            <!-- 3. CONTROLES GESTACIONALES (SI TIENE) -->
            ${embControles.length ? `
                <div class="pp-card">
                    <div class="pp-card-head">
                        <h3><i class="ri-heart-2-fill" style="color:#db2777;"></i> Seguimiento de Embarazo (${embControles.length})</h3>
                        <span class="badge badge-ok">Peso pregest.: ${fmtAR(p.embarazoNutri?.pesoPre)} kg</span>
                    </div>
                    <div style="display:flex; flex-direction:column; gap:0.45rem;">
                        ${embControles.slice(0, 6).map(c => `
                            <div class="pp-item" style="border-left-color:#db2777; padding:0.65rem 0.85rem; font-size:0.8rem;">
                                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.4rem;">
                                    <b>🤰 Semana ${c.semana} — ${formatearFechaAR(c.fecha)}</b>
                                    <span class="badge" style="background:${c.colEstado || "#10b981"}; color:#fff;">${c.ganancia > 0 ? "+" : ""}${fmtAR(c.ganancia)} kg (${escH(c.estadoTxt || "OK")})</span>
                                </div>
                                <small style="color:var(--ink-500);">Peso: ${fmtAR(c.pesoActual)} kg • Rango esperado: +${fmtAR(c.minEsp)} a +${fmtAR(c.maxEsp)} kg</small>
                                ${c.nota ? `<div>${escH(c.nota)}</div>` : ""}
                            </div>
                        `).join("")}
                    </div>
                </div>
            ` : ""}

            <!-- 4. CONTROLES PEDIÁTRICOS (SI TIENE) -->
            ${pedControles.length ? `
                <div class="pp-card">
                    <div class="pp-card-head">
                        <h3><i class="ri-parent-fill" style="color:${perfil.color};"></i> Seguimiento Pediátrico OMS (${pedControles.length})</h3>
                    </div>
                    <div style="display:flex; flex-direction:column; gap:0.45rem;">
                        ${pedControles.slice(0, 6).map(c => `
                            <div class="pp-item" style="border-left-color:${c.diagImc?.col || "#16a34a"}; padding:0.65rem 0.85rem; font-size:0.8rem;">
                                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.4rem;">
                                    <b>📅 ${formatearFechaAR(c.fecha)} (${fmtAR(c.edadAnios)} años)</b>
                                    <span class="badge" style="background:${c.diagImc?.col || "#10b981"}; color:#fff;">${escH(c.diagImc?.txt || "-")}</span>
                                </div>
                                <small style="color:var(--ink-600);">Peso: <b>${fmtAR(c.peso)} kg</b> • Talla: <b>${c.talla} cm</b> (P${fmtAR(c.pTalla)}) • IMC: <b>${fmtAR(c.imc)}</b> (P${fmtAR(c.pImc)})</small>
                                ${c.nota ? `<div>${escH(c.nota)}</div>` : ""}
                            </div>
                        `).join("")}
                    </div>
                </div>
            ` : ""}
        `;
    }

    window.portalPacCambiarCurvaNutri = function (metrica) {
        stPortal.curvaNutri = metrica;
        const body = document.getElementById("ppContenidoTab");
        if (body && stPortal.paciente && stPortal.perfil) {
            renderNutriCompleto(body, stPortal.paciente, stPortal.perfil);
        }
    };

    window.portalPacImprimirPlanNutri = function () {
        const p = stPortal.paciente, pl = p?.planNutri || {}, lic = stPortal.lic || {};
        if (!p) return;
        const fila = (t, v) => v ? `<tr><td style="width:26%; font-weight:700; background:#f8fafc;">${t}</td><td style="white-space:pre-line;">${escH(v)}</td></tr>` : "";
        const eqHTML = pl.incluirEquivalencias !== false ? `
            <h4 style="margin:1rem 0 0.4rem; color:#15803d;">📋 Guía Rápida de Equivalencias / Reemplazos</h4>
            <table><tbody>
                ${GUIA_EQUIVALENCIAS_PP.map(eq => `<tr><td style="width:28%; font-weight:700; background:#f0fdf4;">${eq.grupo}</td><td>${eq.opciones}</td></tr>`).join("")}
            </tbody></table>
        ` : "";

        imprimirDocPacienteA4(`
            <h2 style="margin:0 0 4px; color:#15803d;">🥗 Plan Alimentario — ${escH(p.nombre)} ${escH(p.apellido)}</h2>
            <p style="margin:0 0 10px; font-size:0.82rem; color:#475569;">
                ${escH(lic.nombreEntidad || "Nutrición")} • Objetivo: <b>${escH(pl.objetivo || "-")}</b> • Agua: ${escH(pl.agua || "-")}
                ${pl.kcal ? ` • Meta: <b>${escH(pl.kcal)}</b>` : ""}
            </p>
            ${(pl.prot || pl.carb || pl.grasas) ? `<p style="margin:0 0 10px; font-size:0.8rem;"><b>Macros:</b> Proteínas ${escH(pl.prot || "-")} • Carbohidratos ${escH(pl.carb || "-")} • Grasas ${escH(pl.grasas || "-")}</p>` : ""}
            <table><tbody>
                ${fila("☕ Desayuno", pl.desayuno)}${fila("🍎 Colación AM", pl.colacionAM)}
                ${fila("🍽️ Almuerzo", pl.almuerzo)}${fila("🍵 Merienda", pl.merienda)}
                ${fila("🌙 Cena", pl.cena)}${fila("💊 Suplementación", pl.suplementacion)}
            </tbody></table>
            ${eqHTML}
        `);
    };

    function renderFisicoCompleto(cont, db, p, perfil) {
        const indSes = (db.sesiones || [])
            .filter(s => Number(s.pacienteId) === Number(p.id) && String(s.indicaciones || "").trim())
            .sort((a, b) => String(b.fecha || "").localeCompare(String(a.fecha || "")));
        const ascEva = (db.sesiones || [])
            .filter(s => Number(s.pacienteId) === Number(p.id) && s.eva != null)
            .sort((a, b) => String(a.fecha || "").localeCompare(String(b.fecha || "")));
        const pts = ascEva.map(s => ({ v: Number(s.eva), lbl: String(s.fecha || "").slice(5) }));

        cont.innerHTML = `
            <div class="pp-card">
                <div class="pp-card-head"><h3><i class="ri-run-fill" style="color:${perfil.color};"></i> Ejercicios e Indicaciones para Casa</h3></div>
                <div style="display:flex; flex-direction:column; gap:0.55rem;">
                    ${indSes.length === 0 ? `<div class="empty-box" style="padding:1.2rem;">Todavía no tenés ejercicios cargados por tu profesional.</div>` :
                    indSes.map(s => `
                        <div class="pp-item" style="border-left-color:${perfil.color};">
                            <strong style="font-size:0.8rem; color:${perfil.color};">📅 Sesión del ${formatearFechaAR(s.fecha)}</strong>
                            <div style="font-size:0.85rem; white-space:pre-line;">${escH(s.indicaciones)}</div>
                        </div>
                    `).join("")}
                </div>
            </div>
            ${pts.length >= 2 ? `<div class="pp-card" style="margin-top:0.85rem;">${construirCurvaMiniSVG("📉 Evolución del Dolor (EVA 0–10)", pts, perfil.color, "/10", true)}</div>` : ""}
        `;
    }

    // =====================================================================
    // 9. TAB ESTUDIOS Y DOCUMENTOS (CONECTADO A /api/cdm/archivos EN MONGODB)
    // =====================================================================
    window.portalPacVerArchivo = function (idEst) {
        const p = stPortal.paciente;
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

    function renderDocumentosYEstudios(cont, p, perfil, puedeSubir) {
        const recetas = p.recetas || [];
        const estudios = p.estudios || [];

        cont.innerHTML = `
            ${puedeSubir ? `
                <div class="pp-card" style="margin-bottom:0.95rem;">
                    <div class="pp-card-head">
                        <div>
                            <h3><i class="ri-upload-cloud-2-fill" style="color:${perfil.color};"></i> Subir Estudio, Foto o Dato para mi Profesional</h3>
                            <small style="color:var(--ink-500); font-size:0.75rem;">Adjuntá una foto, PDF (máx. 5 MB), pegá un link o dejá una nota</small>
                        </div>
                        <span class="badge badge-ok">🔓 Habilitado</span>
                    </div>
                    <form onsubmit="window.portalPacSubirEstudio(event)">
                        <div class="pp-grid-2" style="margin-bottom:0.65rem;">
                            <div class="field"><label>Título del Estudio o Dato *</label><input type="text" id="ppSubTit" required placeholder="Ej: Análisis de sangre / Orden médica / Radiografía"></div>
                            <div class="field"><label>Archivo (Foto o PDF — opcional)</label><div class="pp-upload-zone"><input type="file" id="ppSubFile" accept="image/*,.pdf" style="border:none; padding:0; min-height:auto;" onchange="const f=this.files?.[0]; const t=document.getElementById('ppSubTit'); if(f && t && !t.value) t.value=f.name.replace(/\\.[^.]+$/, '');"></div></div>
                        </div>
                        <div class="pp-grid-2" style="margin-bottom:0.75rem;">
                            <div class="field"><label>Link externo (Drive / Laboratorio — opcional)</label><input type="url" id="ppSubUrl" placeholder="https://..."></div>
                            <div class="field"><label>Comentario / Dato para el Profesional</label><input type="text" id="ppSubNota" placeholder="Ej: Resultados del lunes, consulta o comentario..."></div>
                        </div>
                        <button type="submit" id="btnPPSubirEst" class="btn btn-primary btn-sm" style="width:100%; background:${perfil.color}; border-color:${perfil.color};">
                            <i class="ri-send-plane-fill"></i> Enviar a mi Profesional
                        </button>
                    </form>
                </div>
            ` : `
                <div class="pp-card" style="margin-bottom:0.95rem; text-align:center; font-size:0.82rem; color:var(--ink-500);">
                    🔒 Tu profesional tiene desactivada temporalmente la subida de archivos para esta cuenta.
                </div>
            `}

            <div class="pp-grid-2">
                <div class="pp-card">
                    <div class="pp-card-head"><h3><i class="ri-file-text-fill" style="color:${perfil.color};"></i> Informes e Indicaciones (${recetas.length})</h3></div>
                    <div style="display:flex; flex-direction:column; gap:0.5rem;">
                        ${recetas.length === 0 ? `<div class="empty-box" style="padding:1rem; font-size:0.8rem;">Sin documentos emitidos todavía.</div>` :
                        recetas.map(r => `
                            <div class="pp-item" style="border-left-color:${perfil.color};">
                                <div style="display:flex; justify-content:space-between; align-items:center; gap:0.4rem;">
                                    <strong style="font-size:0.83rem;">${escH(r.diagnostico || "Documento")}</strong>
                                    <button type="button" class="btn btn-primary btn-sm" style="min-height:26px; font-size:0.72rem;" onclick="window.portalPacImprimirDoc(${r.id})">🖨️ PDF</button>
                                </div>
                                <small style="color:var(--ink-500);">${formatearFechaAR(r.fecha)} • ${escH(r.profesional || "")}</small>
                                <div style="font-size:0.8rem; white-space:pre-line;">${escH(r.textoRP)}</div>
                            </div>
                        `).join("")}
                    </div>
                </div>

                <div class="pp-card">
                    <div class="pp-card-head"><h3><i class="ri-folder-3-fill" style="color:#0d9488;"></i> Mis Estudios y Adjuntos (${estudios.length})</h3></div>
                    <div style="display:flex; flex-direction:column; gap:0.5rem;">
                        ${estudios.length === 0 ? `<div class="empty-box" style="padding:1rem; font-size:0.8rem;">Sin estudios cargados todavía.</div>` :
                        estudios.map(es => {
                            const tieneAdj = Boolean(es.archivoUrl || es.archivoDataUrl);
                            const hrefBajar = es.archivoUrl ? `${es.archivoUrl}?download=1` : es.archivoDataUrl;
                            return `
                                <div class="pp-item" style="border-left-color:${es.subidoPor === "paciente" ? "#10b981" : "#0d9488"};">
                                    <div style="display:flex; justify-content:space-between; align-items:center; gap:0.4rem; flex-wrap:wrap;">
                                        <strong style="font-size:0.83rem;">📄 ${escH(es.titulo)} ${es.subidoPor === "paciente" ? `<span class="badge badge-ok" style="font-size:0.62rem;">Enviado por vos</span>` : ""}</strong>
                                        <div style="display:flex; gap:0.3rem; flex-shrink:0;">
                                            ${tieneAdj ? `<button type="button" class="btn btn-ok btn-sm" style="min-height:26px; font-size:0.72rem;" onclick="window.portalPacVerArchivo(${es.id})">👁️ Ver</button>` : ""}
                                            ${tieneAdj ? `<a href="${hrefBajar}" download="${escH(es.archivoNombre || es.titulo)}" class="btn btn-primary btn-sm" style="min-height:26px; font-size:0.72rem;">Bajar</a>` : ""}
                                            ${es.url ? `<a href="${escH(es.url)}" target="_blank" class="btn btn-secondary btn-sm" style="min-height:26px; font-size:0.72rem;">Link ↗</a>` : ""}
                                        </div>
                                    </div>
                                    <small style="color:var(--ink-500);">${formatearFechaAR(es.fecha)}</small>
                                    ${es.nota ? `<div style="font-size:0.79rem;">${escH(es.nota)}</div>` : ""}
                                </div>
                            `;
                        }).join("")}
                    </div>
                </div>
            </div>
        `;
    }

    function leerArchivoPacienteDataURL(file) {
        return new Promise((resolve, reject) => {
            if (!file) return resolve({ dataUrl: "", nombre: "" });
            const limiteMB = window.location.protocol === "file:" ? 1.5 : 5;
            if (file.size > (limiteMB + 0.2) * 1024 * 1024 && !file.type.startsWith("image/")) {
                return reject(new Error(`El archivo supera los ${limiteMB} MB. Podés subirlo a Google Drive y pegar el link.`));
            }
            const reader = new FileReader();
            reader.onerror = () => reject(new Error("No se pudo leer el archivo."));
            reader.onload = (ev) => {
                if (!file.type.startsWith("image/")) {
                    return resolve({ dataUrl: ev.target.result, nombre: file.name });
                }
                const img = new Image();
                img.onload = () => {
                    const max = 1280;
                    const sc = Math.min(1, max / Math.max(img.width, img.height));
                    const cv = document.createElement("canvas");
                    cv.width = Math.round(img.width * sc);
                    cv.height = Math.round(img.height * sc);
                    const ctx = cv.getContext("2d");
                    ctx.fillStyle = "#ffffff";
                    ctx.fillRect(0, 0, cv.width, cv.height);
                    ctx.drawImage(img, 0, 0, cv.width, cv.height);
                    resolve({ dataUrl: cv.toDataURL("image/jpeg", 0.82), nombre: file.name });
                };
                img.onerror = () => resolve({ dataUrl: ev.target.result, nombre: file.name });
                img.src = ev.target.result;
            };
            reader.readAsDataURL(file);
        });
    }

    window.portalPacSubirEstudio = async function (e) {
        e.preventDefault();
        const p = stPortal.paciente;
        if (!p || p.puedeSubirEstudios === false) return;

        const btn = document.getElementById("btnPPSubirEst");
        if (btn) { btn.disabled = true; btn.textContent = "⏳ Subiendo a la nube..."; }

        try {
            const file = document.getElementById("ppSubFile")?.files?.[0] || null;
            const { dataUrl, nombre } = await leerArchivoPacienteDataURL(file);

            const nuevo = {
                id: Date.now(),
                titulo: document.getElementById("ppSubTit").value.trim(),
                fecha: new Date().toISOString().split("T")[0],
                url: (document.getElementById("ppSubUrl")?.value || "").trim(),
                archivoDataUrl: dataUrl,
                archivoNombre: nombre,
                nota: (document.getElementById("ppSubNota")?.value || "").trim(),
                subidoPor: "paciente"
            };

            if (window.location.protocol !== "file:") {
                const resp = await fetch(`/api/cdm/paciente/${encodeURIComponent(p.id)}/estudio`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ claveClub: stPortal.clubKey, estudio: nuevo })
                });
                const resJson = await resp.json().catch(() => ({}));
                if (!resp.ok || !resJson.ok) {
                    throw new Error(resJson.error || "El servidor no pudo guardar el estudio.");
                }
                // Usar la lista devuelta por el servidor (ya reemplaza el Base64 por archivoUrl)
                p.estudios = Array.isArray(resJson.estudios) ? resJson.estudios : [nuevo, ...(p.estudios || [])];
            } else {
                if (!Array.isArray(p.estudios)) p.estudios = [];
                p.estudios.unshift(nuevo);
            }

            guardarDBPacienteLocal();

            if (typeof mostrarToast === "function") mostrarToast("✅ Estudio enviado correctamente a tu profesional.");
            window.renderizarPortalPacienteProCDM();
        } catch (err) {
            alert("⚠️ " + err.message);
            if (btn) { btn.disabled = false; btn.textContent = "📤 Enviar a mi Profesional"; }
        }
    };

    window.portalPacImprimirDoc = function (idDoc) {
        const p = stPortal.paciente, perfil = stPortal.perfil;
        const r = (p?.recetas || []).find(x => Number(x.id) === Number(idDoc));
        if (!p || !r) return;
        imprimirDocPacienteA4(`
            <div style="border:2px solid ${perfil.color}; border-radius:12px; padding:1.4rem;">
                <div style="display:flex; justify-content:space-between; border-bottom:2px solid ${perfil.color}; padding-bottom:0.6rem; margin-bottom:1rem;">
                    <div><h2 style="margin:0;">${escH(r.profesional || stPortal.lic?.nombreEntidad || "Consultorio")}</h2><small>${escH(p.especialidad || "")} ${r.matricula ? `• ${escH(r.matricula)}` : ""}</small></div>
                    <div style="text-align:right; font-size:0.8rem;"><b>Fecha:</b> ${formatearFechaAR(r.fecha)}</div>
                </div>
                <p style="font-size:0.84rem; margin-bottom:1rem;"><b>Paciente:</b> ${escH(p.apellido)}, ${escH(p.nombre)} • <b>DNI:</b> ${escH(p.dni || "-")}${r.diagnostico ? `<br><b>Motivo / Asunto:</b> ${escH(r.diagnostico)}` : ""}</p>
                <div style="font-size:0.94rem; line-height:1.7; white-space:pre-line; min-height:150px;">${escH(r.textoRP)}</div>
            </div>
        `);
    };

    document.addEventListener("DOMContentLoaded", () => {
        const ses = typeof obtenerSesionActivaCDM === "function" ? obtenerSesionActivaCDM() : null;
        const params = new URLSearchParams(window.location.search);
        if ((ses && ses.esPacienteConsultorio) || params.get("modo") === "paciente") {
            setTimeout(() => window.renderizarPortalPacienteProCDM(), 60);
        }
    });
})();