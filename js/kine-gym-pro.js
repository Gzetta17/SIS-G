/**
 * js/kine-gym-pro.js — Suite Unificada Kinesiología / Quiropraxia + Gimnasio PRO + Modo Adaptable
 * - Unifica el motor REAL de js/gimnasio.js (3 Capas con Fotos, Videoteca, Base de Ejercicios,
 *   Constructor PRO con Selector Visual y Hombrecito 60 FPS) dentro del área física
 * - Control de modo Simple / Full / Clásico exclusivo de SuperAdmin (sincronizado con licenciaConfig)
 * - Un solo padrón de personas (Área Física / Gimnasio / Ambos) + migración de socios Gym
 * - Token SÍ / NO de un toque (Agenda, Modal de Turno, Cobranzas y Sesiones)
 * - Contador único de sesiones (Usadas / Total • Quedan X) con descuento automático + Presente rápido (-1)
 * - Reloj original del gimnasio habilitado en áreas físicas + filtro multi-profesional en misma sesión
 * - Portal del Paciente (PAC-XXXX) con Rutinas + Hombrecito 60 FPS + Videos + PDF + Mis Sesiones
 * CDM Pro Suite — Desarrollado por Gonzalo Adanchú
 */

(function () {
    if (window.__cdmKineGymProMod) return;
    window.__cdmKineGymProMod = true;

    // =====================================================================
    // 0. RESPALDO SEGURO DE CAJA (DESTRABA EL CALENDARIO SI FALTA EN CONSULTORIO.JS)
    // =====================================================================
    if (typeof window.reconstruirAsientosConsultorioEnCaja17 !== "function") {
        window.reconstruirAsientosConsultorioEnCaja17 = function () {
            try {
                if (typeof obtenerDatosConsultorioCDM !== "function") return;
                const db = obtenerDatosConsultorioCDM();
                if (!db || !Array.isArray(db.turnos)) return;
                const club = typeof obtenerClaveClubActivoCDM === "function"
                    ? obtenerClaveClubActivoCDM()
                    : (sessionStorage.getItem("cdm_club_activo_id_v1") || "cdm_adelia_maria_principal");
                const kFin = `cdm_finanzas_unif_v35_${club}`;
                let movs = [];
                try { movs = JSON.parse(localStorage.getItem(kFin) || "[]") || []; } catch { movs = []; }
                if (!Array.isArray(movs)) movs = [];

                const manuales = movs.filter(m => m && m.origen !== "consultorio_auto");
                const autos = [];
                const hoy = typeof obtenerHoyISO === "function" ? obtenerHoyISO() : new Date().toISOString().split("T")[0];

                db.turnos.forEach(t => {
                    if (!t || t.estado === "cancelado" || t.sinCargo) return;
                    const esPart = Number(t.valorParticular || 0) > 0 && Number(t.valorMutual || 0) === 0;
                    const montoCons = esPart ? (Number(t.valorParticular) || 0) : (Number(t.coseguro) || 0);
                    const valOS = esPart ? 0 : (Number(t.valorMutual) || 0);
                    const descPct = esPart ? 0 : (Number(t.descuentoColegioPct) || 0);
                    const netoOS = Math.max(0, valOS - Math.round(valOS * (descPct / 100)));

                    if (t.coseguroCobrado && montoCons > 0) {
                        autos.push({
                            id: `cons_cos_${t.id}`,
                            origen: "consultorio_auto",
                            turnoId: t.id,
                            tipo: "ingreso",
                            fecha: t.fechaPagoCoseguro || t.fecha || hoy,
                            categoria: esPart ? `Consulta Particular (${t.especialidad})` : `Coseguro ${t.mutualNombre || "OS"} (${t.especialidad})`,
                            descripcion: `${t.pacienteNombre} — ${esPart ? "Sesión Particular" : "Coseguro"} (${t.fecha})`,
                            medio: t.medioPagoCoseguro || "Efectivo",
                            monto: montoCons
                        });
                    }
                    if (!esPart && t.mutualCobrada && netoOS > 0) {
                        autos.push({
                            id: `cons_os_${t.id}`,
                            origen: "consultorio_auto",
                            turnoId: t.id,
                            tipo: "ingreso",
                            fecha: t.fechaPagoMutual || hoy,
                            categoria: `Obra Social ${t.mutualNombre || ""} (${t.especialidad})`,
                            descripcion: `${t.pacienteNombre} — ${t.liquidacionRef || "Liquidación OS"} (Trab: ${t.fecha})`,
                            medio: t.medioPagoMutual || "Transferencia",
                            monto: netoOS
                        });
                    }
                });

                const nuevos = [...autos, ...manuales].sort((a, b) => String(b.fecha || "").localeCompare(String(a.fecha || "")));
                const strNew = JSON.stringify(nuevos);
                if (JSON.stringify(movs) !== strNew) {
                    localStorage.setItem(kFin, strNew);
                    if (typeof window.guardarMovimientosFinanzasCDM === "function") {
                        window.guardarMovimientosFinanzasCDM(nuevos);
                    }
                }
            } catch {}
        };
    }

    // =====================================================================
    // 1. CONFIGURACIÓN, PLANTILLAS REHAB Y ESTADO
    // =====================================================================
    const DEFAULT_CFG_KG = {
        modoKineGym: false,
        tokenSiNo: false,
        contadorSesiones: true,
        ocultarAtlas: false,
        ocultarEvalFisica: false,
        ocultarConsentimiento: false,
        ocultarMutuales: false,
        ocultarCobranzas: false,
        ocultarEquipo: false
    };

    const EJERCICIOS_REHAB_SEED_KG = [
        { nombre: "Sentadilla Isométrica en Pared", grupo: "Movilidad y Rehab", patron: "squat" },
        { nombre: "Step Up Controlado en Cajón", grupo: "Movilidad y Rehab", patron: "lunge" },
        { nombre: "Elevación de Talones (Gemelos / Sóleo)", grupo: "Movilidad y Rehab", patron: "squat" },
        { nombre: "Rotación Externa de Hombro con Banda", grupo: "Movilidad y Rehab", patron: "row" },
        { nombre: "Retracción Escapular / Face Pull", grupo: "Movilidad y Rehab", patron: "row" },
        { nombre: "Bird-Dog (Estabilidad Lumbar)", grupo: "Core y Funcional", patron: "plank" },
        { nombre: "Dead Bug (Control Abdominal)", grupo: "Core y Funcional", patron: "plank" },
        { nombre: "Press Pallof Antirrotación", grupo: "Core y Funcional", patron: "plank" },
        { nombre: "Movilidad Torácica (Libro Abierto)", grupo: "Movilidad y Rehab", patron: "plank" },
        { nombre: "Sentadilla Goblet con Mancuerna", grupo: "Tren Inferior", patron: "squat" }
    ];

    const PLANTILLAS_REHAB_EXTRA_KG = {
        rehab_rodilla: {
            boton: "🏥 Rodilla",
            catId: "rehabilitacion",
            enfoque: "Rehabilitación / Lesión",
            titulo: "Readaptación de Rodilla y Estabilidad",
            dias: "Lun, Mié y Vie",
            ejercicios: [
                { nombre: "Sentadilla Isométrica en Pared", series: 3, reps: "35s", peso: "Corporal", pausa: "60s", forma: "Rodillas alineadas con pies, sin dolor > 3/10" },
                { nombre: "Hip Thrust con Barra (Empuje de Cadera)", series: 3, reps: "12", peso: "Banda / Suave", pausa: "60s", forma: "Sostener 2s arriba sin arquear lumbar" },
                { nombre: "Step Up Controlado en Cajón", series: 3, reps: "10 c/pierna", peso: "Corporal", pausa: "60s", forma: "Bajada controlada en 3 segundos" },
                { nombre: "Elevación de Talones (Gemelos / Sóleo)", series: 3, reps: "15", peso: "Corporal", pausa: "45s", forma: "Rango completo y control excéntrico" }
            ]
        },
        rehab_lumbar: {
            boton: "🏥 Lumbar / Core",
            catId: "rehabilitacion",
            enfoque: "Rehabilitación / Lesión",
            titulo: "Estabilidad Lumbar y Zona Media",
            dias: "3 a 4 días / sem",
            ejercicios: [
                { nombre: "Bird-Dog (Estabilidad Lumbar)", series: 3, reps: "10 c/lado", peso: "Colchoneta", pausa: "45s", forma: "Extender sin rotar la pelvis" },
                { nombre: "Dead Bug (Control Abdominal)", series: 3, reps: "10 c/lado", peso: "Colchoneta", pausa: "45s", forma: "Mantener zona lumbar apoyada" },
                { nombre: "Press Pallof Antirrotación", series: 3, reps: "12 c/lado", peso: "Banda / Polea", pausa: "45s", forma: "Resistir la rotación del tronco" },
                { nombre: "Plancha Abdominal RKC y Core", series: 3, reps: "30s", peso: "Corporal", pausa: "45s", forma: "Respiración controlada, sin tensión lumbar" }
            ]
        },
        rehab_hombro: {
            boton: "🏥 Hombro",
            catId: "rehabilitacion",
            enfoque: "Rehabilitación / Lesión",
            titulo: "Fortalecimiento de Hombro y Escápula",
            dias: "Lun, Mié y Vie",
            ejercicios: [
                { nombre: "Movilidad Torácica (Libro Abierto)", series: 2, reps: "10 c/lado", peso: "Colchoneta", pausa: "30s", forma: "Abrir pecho con exhalación" },
                { nombre: "Rotación Externa de Hombro con Banda", series: 3, reps: "15 c/lado", peso: "Banda liviana", pausa: "45s", forma: "Codo pegado al costado a 90°" },
                { nombre: "Retracción Escapular / Face Pull", series: 3, reps: "12", peso: "Banda / Polea", pausa: "60s", forma: "Juntar escápulas sin subir hombros" },
                { nombre: "Remo Unilateral con Mancuerna", series: 3, reps: "10 c/lado", peso: "Moderado", pausa: "60s", forma: "Codo en dirección a la cadera" }
            ]
        }
    };

    const stKG = {
        tabRutinasActiva: false,
        subTabGym: "rutinas", // "rutinas" | "videoteca" | "ejercicios"
        filtroPacRut: "TODOS",
        filtroModPac: "TODOS", // "TODOS" | "kine" | "gym" | "ambos" | "pocas"
        pacActivoModal: null,
        editPacContext: null, // { pacId, rutId }
        busqEjBase: "",
        seedEjHecho: false
    };

    // =====================================================================
    // 2. HELPERS Y ELEVACIÓN DINÁMICA DE MODALES (SIEMPRE AL FRENTE)
    // =====================================================================
    function escKG(s) {
        return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    }
    function escJsKG(s) {
        return escKG(String(s ?? "").replace(/\\/g, "\\\\").replace(/'/g, "\\'"));
    }
    function normKG(s) {
        return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
    }
    function toastKG(msg) {
        if (typeof mostrarToast === "function") mostrarToast(msg);
    }
    function hoyKG() {
        return typeof obtenerHoyISO === "function" ? obtenerHoyISO() : new Date().toISOString().split("T")[0];
    }

    function esSuperAdminKG() {
        try {
            const ses = typeof obtenerSesionActivaCDM === "function"
                ? obtenerSesionActivaCDM()
                : JSON.parse(sessionStorage.getItem("cdm_sesion_activa_v1") || "null");
            return Boolean(ses && ses.esSuperAdmin);
        } catch {
            return false;
        }
    }

    function obtenerLicenciaSeguraKG() {
        try {
            if (typeof obtenerLicenciaConfigCDM === "function") return obtenerLicenciaConfigCDM() || {};
            return JSON.parse(localStorage.getItem("cdm_licencia_config_v1") || "{}") || {};
        } catch {
            return {};
        }
    }

    function obtenerEspActivaKG() {
        const profs = typeof obtenerEspecialidadesHabilitadasConsultorioCDM === "function"
            ? obtenerEspecialidadesHabilitadasConsultorioCDM()
            : [];
        const act = window.especialidadFiltroConsultorioCDM;
        if (act && act !== "TODAS" && profs.some(pr => normKG(pr.clave) === normKG(act))) {
            return profs.find(pr => normKG(pr.clave) === normKG(act)).clave;
        }
        return profs[0]?.clave || "Consultorio";
    }

    function etiquetaEspCortaKG(espOpt = null) {
        const esp = espOpt || obtenerEspActivaKG();
        const k = normKG(esp);
        if (k.includes("kine")) return "Kine";
        if (k.includes("quiro")) return "Quiro";
        if (k.includes("fisio")) return "Fisio";
        return esp;
    }

    function esAreaFisicaKG(espOpt = null) {
        const k = normKG(espOpt || obtenerEspActivaKG());
        return k.includes("kine") || k.includes("quiro") || k.includes("fisio") || k.includes("trauma") || k.includes("osteo") || k.includes("rehab");
    }

    function esComercioSoloKineOGymKG() {
        const lic = obtenerLicenciaSeguraKG();
        const mod = lic?.modulos || {};
        const tieneDeportesClub = Boolean(mod.futbol || mod.hockey || (Array.isArray(lic?.deportesExtra) && lic.deportesExtra.length > 0));
        return !tieneDeportesClub;
    }

    function obtenerDBKG() {
        if (typeof obtenerDatosConsultorioCDM !== "function") return null;
        const db = obtenerDatosConsultorioCDM();
        if (!db.configKineGym || typeof db.configKineGym !== "object") {
            const lic = obtenerLicenciaSeguraKG();
            const licSalud = lic?.funciones?.salud || {};
            const tieneGymYKine = Boolean(
                lic?.modulos?.gym &&
                esComercioSoloKineOGymKG() &&
                Array.isArray(lic?.profesionesHabilitadas) &&
                lic.profesionesHabilitadas.some(pr => esAreaFisicaKG(pr))
            );
            const esSimple = lic?.modoComplejidad === "simple";
            db.configKineGym = {
                ...DEFAULT_CFG_KG,
                modoKineGym: Boolean(licSalud.modoKineGym || tieneGymYKine),
                tokenSiNo: Boolean(licSalud.tokenSiNo || (tieneGymYKine && esSimple)),
                ocultarAtlas: Boolean(tieneGymYKine && esSimple),
                ocultarEvalFisica: Boolean(tieneGymYKine && esSimple),
                ocultarConsentimiento: Boolean(tieneGymYKine && esSimple),
                ocultarEquipo: Boolean(tieneGymYKine && esSimple)
            };
        }
        return db;
    }

    function obtenerCfgKG(dbOpt = null) {
        const lic = obtenerLicenciaSeguraKG();
        if (lic?.configKineGym && typeof lic.configKineGym === "object") {
            return { ...DEFAULT_CFG_KG, ...lic.configKineGym };
        }
        const db = dbOpt || obtenerDBKG();
        return { ...DEFAULT_CFG_KG, ...(db?.configKineGym || {}) };
    }

    function obtenerEstadoPackKG(p) {
        const total = Math.max(0, Number(p?.packSesionesTotal) || 0);
        const usadas = Math.max(0, Number(p?.packSesionesUsadas) || 0);
        const quedan = Math.max(0, total - usadas);
        const activo = total > 0;
        let badgeCls = "badge-ok";
        if (activo && quedan === 0) badgeCls = "badge-danger";
        else if (activo && quedan <= 2) badgeCls = "badge-warn";
        const pct = total > 0 ? Math.min(100, Math.round((usadas / total) * 100)) : 0;
        return { activo, total, usadas, quedan, pct, badgeCls, nota: p?.packSesionesNota || "" };
    }

    function infoModalidadPacKG(mod) {
        const esp = obtenerEspActivaKG();
        const corta = etiquetaEspCortaKG(esp);
        if (mod === "gym") return { key: "gym", label: "🏋️ Gimnasio", cls: "badge-purple" };
        if (mod === "ambos") return { key: "ambos", label: `⚡ ${corta} + Gym`, cls: "badge-ok" };
        return { key: "kine", label: `🏥 ${esp}`, cls: "badge-celeste" };
    }

    function estaEnConsultorioVisibleKG() {
        const sec = document.getElementById("cdmSeccionConsultorioGlobal");
        return Boolean(sec && !sec.classList.contains("hidden"));
    }

    // Garantiza matemáticamente que un modal SIEMPRE se muestre por delante de Historia Clínica o cualquier otro modal
    function elevarModalAlFrenteKG(modalEl, prioridadExtra = 50) {
        if (!modalEl) return;
        let maxZ = 200000;
        document.querySelectorAll(".modal-backdrop:not(.hidden)").forEach(el => {
            if (el === modalEl) return;
            const z = parseInt(window.getComputedStyle(el).zIndex, 10);
            if (!isNaN(z) && z >= maxZ) maxZ = z;
        });
        document.body.appendChild(modalEl);
        modalEl.style.setProperty("z-index", String(maxZ + prioridadExtra), "important");
    }

    function asegurarModalKG() {
        inyectarCSSKG();
        let m = document.getElementById("modalKineGymProKG");
        if (!m) {
            m = document.createElement("div");
            m.id = "modalKineGymProKG";
            m.className = "modal-backdrop hidden";
            m.onclick = (e) => { if (e.target === m) cerrarModalKG(); };
            document.body.appendChild(m);
        }
        elevarModalAlFrenteKG(m, 40);
        return m;
    }

    window.cerrarModalKG = function () {
        document.getElementById("modalKineGymProKG")?.classList.add("hidden");
    };

    function sincronizarAtributosBodyKG(cfgOpt = null) {
        if (!document.body) return;
        const cfg = cfgOpt || obtenerCfgKG();
        const unif = Boolean(cfg.modoKineGym && esComercioSoloKineOGymKG());
        document.body.setAttribute("data-kg-unified", unif ? "1" : "0");
        document.body.setAttribute("data-kg-no-atlas", cfg.ocultarAtlas ? "1" : "0");
        document.body.setAttribute("data-kg-no-eval", cfg.ocultarEvalFisica ? "1" : "0");
        document.body.setAttribute("data-kg-no-cons", cfg.ocultarConsentimiento ? "1" : "0");
        document.body.setAttribute("data-kg-pack-on", cfg.contadorSesiones ? "1" : "0");
        document.body.setAttribute("data-kg-no-mut", cfg.ocultarMutuales ? "1" : "0");
        document.body.setAttribute("data-kg-no-cob", cfg.ocultarCobranzas ? "1" : "0");
        document.body.setAttribute("data-kg-no-eq", cfg.ocultarEquipo ? "1" : "0");

        // Cuando Kine+Gym está unificado (sin deportes de club), evitar que Block 18 active "Modo Gabinete" y apague Obras Sociales/Cobranzas
        if (unif && typeof window.esModoGabineteClubGym18 === "function" && !window.__cdmGabOverrideKG) {
            window.__cdmGabOverrideKG = true;
            const _origGab = window.esModoGabineteClubGym18;
            window.esModoGabineteClubGym18 = function () {
                const c = obtenerCfgKG();
                if (c.modoKineGym && esComercioSoloKineOGymKG()) return false;
                return _origGab.apply(this, arguments);
            };
        }
    }

    function inyectarEjerciciosYPlantillasRehabKG() {
        if (typeof PLANTILLAS_RUTINA_MODAL_CDM !== "undefined" && PLANTILLAS_RUTINA_MODAL_CDM) {
            Object.entries(PLANTILLAS_REHAB_EXTRA_KG).forEach(([k, val]) => {
                if (!PLANTILLAS_RUTINA_MODAL_CDM[k]) PLANTILLAS_RUTINA_MODAL_CDM[k] = val;
            });
        }
        if (!stKG.seedEjHecho && typeof agregarEjercicioInventadoAlCatalogoCDM === "function" && typeof baseCatalogoEjercicios !== "undefined") {
            stKG.seedEjHecho = true;
            const ya = new Set((baseCatalogoEjercicios || []).map(e => normKG(e?.nombre)));
            let hubo = false;
            EJERCICIOS_REHAB_SEED_KG.forEach(ej => {
                if (!ya.has(normKG(ej.nombre))) {
                    agregarEjercicioInventadoAlCatalogoCDM(ej.nombre, "fuerza_kg", true, { grupo: ej.grupo, patron: ej.patron });
                    hubo = true;
                }
            });
            if (hubo && typeof sincronizarDatalistsEjerciciosCDM === "function") sincronizarDatalistsEjerciciosCDM();
        }
    }

    function sanearVideotecaSinUndefinedKG() {
        if (typeof baseVideoteca === "undefined" || !Array.isArray(baseVideoteca)) return;
        baseVideoteca.forEach(v => {
            if (!v || typeof v !== "object") return;
            if (!v.equipo || v.equipo === "undefined") v.equipo = "Sala / Libre";
            if (!v.seriesSugeridas || v.seriesSugeridas === "undefined") v.seriesSugeridas = 3;
            if (!v.repsSugeridas || v.repsSugeridas === "undefined") v.repsSugeridas = "10-12";
            if (!v.pausaSugerida || v.pausaSugerida === "undefined") v.pausaSugerida = "60s";
            if (!v.clavesTecnicas || v.clavesTecnicas === "undefined") v.clavesTecnicas = "Controlar la postura y el rango de movimiento sin dolor.";
            if (!v.erroresComunes || v.erroresComunes === "undefined") v.erroresComunes = "Evitar compensaciones lumbares.";
        });
    }

    // =====================================================================
    // 3. CSS UNIFICADO (Z-INDEX BLINDADO + OCULTAMIENTO SIN PARPADEO)
    // =====================================================================
    function inyectarCSSKG() {
        if (document.getElementById("cdmCssKineGymProKG")) return;
        const st = document.createElement("style");
        st.id = "cdmCssKineGymProKG";
        st.textContent = `
            /* Jerarquía blindada: ningún modal secundario queda atrás de la Historia Clínica */
            #modalKineGymProKG { z-index: 200100 !important; }
            #modalCrearRutinaCDM { z-index: 200200 !important; }
            #modalVideoEjercicio { z-index: 200300 !important; }
            #modalPickerBaseCDM7 { z-index: 200400 !important; }

            /* Ocultamiento instantáneo según switches (clínica + pestañas principales sin parpadeo) */
            body[data-kg-no-atlas="1"] #modalSuiteClinicaProCDM button[onclick*="'mapa'"] { display: none !important; }
            body[data-kg-no-eval="1"] #modalSuiteClinicaProCDM button[onclick*="'eval_fisica'"] { display: none !important; }
            body[data-kg-no-cons="1"] #modalSuiteClinicaProCDM button[onclick*="'consentimiento'"] { display: none !important; }
            body[data-kg-pack-on="1"] #modalSuiteClinicaProCDM .c17-clin-cupo { display: none !important; }
            body[data-kg-no-mut="1"] #cdmSeccionConsultorioGlobal .cons-tab[onclick*="'mutuales'"] { display: none !important; }
            body[data-kg-no-cob="1"] #cdmSeccionConsultorioGlobal .cons-tab[onclick*="'lote'"] { display: none !important; }
            body[data-kg-no-eq="1"] #cdmSeccionConsultorioGlobal .cons-tab[onclick*="'profesionales'"] { display: none !important; }

            /* Unificación visual real: oculta el Gimnasio separado y tarjetas de portada cuando está unificado */
            body[data-kg-unified="1"] .app-sidebar a[data-nav="gym"],
            body[data-kg-unified="1"] .app-sidebar a[href="gym.html"],
            body[data-kg-unified="1"] .sports-showcase-grid a[href="gym.html"],
            body[data-kg-unified="1"] #cdmBottomNav38 a[href="gym.html"],
            body[data-kg-unified="1"] .app-sidebar a[data-nav="base_general"],
            body[data-kg-unified="1"] .app-sidebar [onclick*="abrirModuloBaseGeneral"],
            body[data-kg-unified="1"] #cdmSeccionConsultorioGlobal button[onclick*="volverAlInicioDesdeConsultorio"] {
                display: none !important;
            }

            .kg-subnav {
                display: flex; gap: 0.45rem; flex-wrap: wrap; align-items: center;
                justify-content: space-between; margin-bottom: 0.9rem;
                background: var(--surface-subtle, #f1f5f9);
                border: 1.5px solid var(--line, #e2e8f0);
                border-radius: 14px; padding: 0.4rem 0.55rem;
            }
            .kg-subnav-tabs { display: flex; gap: 0.3rem; flex-wrap: wrap; }
            .kg-subnav-btn {
                border: none; background: transparent; color: var(--ink-600, #475569);
                font-size: 0.79rem; font-weight: 800; padding: 0.46rem 0.85rem;
                border-radius: 10px; cursor: pointer; display: inline-flex; align-items: center; gap: 0.38rem;
                transition: all 0.14s ease;
            }
            .kg-subnav-btn.active {
                background: var(--cons-p, #0d9488); color: var(--cons-on-p, #ffffff);
                box-shadow: 0 4px 12px rgba(13, 148, 136, 0.28);
            }

            .kg-pac-bar {
                display: flex; gap: 0.35rem; flex-wrap: wrap; align-items: center;
                margin-bottom: 0.75rem;
            }
            .kg-pac-pill {
                border: 1.5px solid var(--line-strong, #cbd5e1);
                background: var(--surface-solid, #ffffff); color: var(--ink-700, #334155);
                border-radius: 999px; padding: 0.26rem 0.7rem;
                font-size: 0.73rem; font-weight: 800; cursor: pointer;
                transition: all 0.14s ease;
            }
            .kg-pac-pill.active {
                background: var(--cons-p, #0d9488); border-color: var(--cons-p, #0d9488); color: #ffffff;
            }

            .kg-tok-switch { display: grid; grid-template-columns: 1fr 1fr; gap: 0.4rem; }
            .kg-tok-btn {
                border: 1.5px solid var(--line-strong, #cbd5e1);
                background: var(--surface-solid, #ffffff); color: var(--ink-700, #334155);
                border-radius: 10px; padding: 0.44rem 0.5rem;
                font-size: 0.78rem; font-weight: 800; cursor: pointer;
            }
            .kg-tok-btn.is-si { background: #10b981; border-color: #059669; color: #ffffff; }
            .kg-tok-btn.is-no { background: #f59e0b; border-color: #d97706; color: #ffffff; }

            .kg-tok-mini {
                border: 1.5px solid transparent; border-radius: 8px;
                padding: 0.22rem 0.58rem; font-size: 0.71rem; font-weight: 800;
                cursor: pointer; white-space: nowrap; transition: all 0.12s ease;
            }
            .kg-tok-mini.is-si { background: rgba(16, 185, 129, 0.14); border-color: #10b981; color: #047857; }
            .kg-tok-mini.is-no { background: rgba(245, 158, 11, 0.16); border-color: #f59e0b; color: #b45309; }
            body[data-theme="dark"] .kg-tok-mini.is-si { color: #34d399; }
            body[data-theme="dark"] .kg-tok-mini.is-no { color: #fbbf24; }

            .kg-pack-box { display: inline-flex; align-items: center; gap: 0.3rem; flex-wrap: wrap; margin-top: 3px; }
            .kg-rut-grid {
                display: grid;
                grid-template-columns: repeat(auto-fill, minmax(min(100%, 340px), 1fr));
                gap: 0.85rem;
            }
            .kg-rut-card {
                background: var(--surface-subtle, #f8fafc);
                border: 1.5px solid var(--line-strong, #cbd5e1);
                border-top: 4px solid var(--cons-p, #0d9488);
                border-radius: 16px; padding: 0.9rem 1rem;
                display: flex; flex-direction: column; gap: 0.55rem;
            }
            .kg-ex-item {
                background: var(--surface-solid, #ffffff);
                border: 1px solid var(--line, #e2e8f0);
                border-radius: 12px; padding: 0.52rem 0.68rem;
                display: flex; align-items: flex-start; gap: 0.65rem;
                font-size: 0.78rem;
            }
            .kg-sw-row {
                display: flex; justify-content: space-between; align-items: center; gap: 0.6rem;
                padding: 0.5rem 0.7rem; border-radius: 11px;
                background: var(--surface-subtle, #f8fafc);
                border: 1px solid var(--line, #e2e8f0);
                font-size: 0.79rem; cursor: pointer;
            }
            .kg-sw-row input { width: 18px; height: 18px; min-height: auto !important; accent-color: #0d9488; flex-shrink: 0; }
            .kg-preset-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0.45rem; margin-bottom: 0.85rem; }
            .kg-preset-card {
                border: 1.5px solid var(--line-strong, #cbd5e1);
                background: var(--surface-subtle, #f8fafc);
                border-radius: 13px; padding: 0.62rem 0.65rem;
                text-align: left; cursor: pointer; transition: all 0.14s ease;
            }
            .kg-preset-card:hover { border-color: #0d9488; background: rgba(13, 148, 136, 0.08); }
            .kg-preset-card strong { display: block; font-size: 0.78rem; color: var(--ink-900, #0f172a); margin-bottom: 2px; }
            .kg-preset-card small { display: block; font-size: 0.69rem; color: var(--ink-500, #64748b); line-height: 1.3; }
            @media (max-width: 640px) { .kg-preset-grid { grid-template-columns: 1fr; } }
        `;
        document.head.appendChild(st);
    }

    // =====================================================================
    // 4. MODAL "⚙️ ADAPTAR SISTEMA" (EXCLUSIVO SUPERADMIN — 3 PRESETS + SWITCHES)
    // =====================================================================
    window.abrirModalConfigSimpleKG = function () {
        if (!esSuperAdminKG()) return;
        const db = obtenerDBKG();
        if (!db) return;
        const c = obtenerCfgKG(db);
        const esp = obtenerEspActivaKG();
        const corta = etiquetaEspCortaKG(esp);
        const modal = asegurarModalKG();

        modal.innerHTML = `
            <div class="modal-window" style="max-width:600px;">
                <div class="modal-top">
                    <div>
                        <span class="badge badge-ok">⚙️ ADAPTAR SISTEMA (SOLO SUPERADMIN)</span>
                        <h3 style="margin-top:4px;">Unificar ${escKG(corta)} + Gym y Modo Simple</h3>
                    </div>
                    <button type="button" class="btn btn-ghost btn-sm" onclick="cerrarModalKG()">✕</button>
                </div>

                <small style="display:block; font-size:0.69rem; font-weight:800; color:var(--ink-500); text-transform:uppercase; margin-bottom:0.4rem;">ELEGÍ UNA CONFIGURACIÓN RÁPIDA (1 CLIC):</small>
                <div class="kg-preset-grid">
                    <button type="button" class="kg-preset-card" style="border-color:#0d9488; background:rgba(13,148,136,0.08);" onclick="aplicarPresetKG('simple')">
                        <strong>⚡ ${escKG(corta)} + Gym Simple</strong>
                        <small>Unifica Gym + ${escKG(corta)}, Token SÍ/NO, Sesiones y oculta lo clínico complejo.</small>
                    </button>
                    <button type="button" class="kg-preset-card" onclick="aplicarPresetKG('completo')">
                        <strong>🏋️ ${escKG(corta)} + Gym Full</strong>
                        <small>Unifica Gym + ${escKG(corta)} + mantiene Atlas HD, Eval. Física y Consentimientos.</small>
                    </button>
                    <button type="button" class="kg-preset-card" onclick="aplicarPresetKG('clasico')">
                        <strong>🩺 Consultorio Clásico</strong>
                        <small>Sin Gym unificado, token numérico tradicional y todas las secciones.</small>
                    </button>
                </div>

                <form onsubmit="guardarConfigSimpleKG(event)" style="display:flex; flex-direction:column; gap:0.42rem;">
                    <small style="font-size:0.69rem; font-weight:800; color:var(--ink-500); text-transform:uppercase;">PERSONALIZACIÓN FINA (PRENDÉ O APAGÁ LO QUE NECESITES)</small>
                    <label class="kg-sw-row">
                        <span><b>🏋️ Unificar Gimnasio + ${escKG(esp)}</b><small style="display:block; color:var(--ink-500); font-size:0.71rem;">Un solo padrón + pestaña Rutinas y Gym (3 capas con fotos, Videoteca, Ejercicios y Hombrecito 60 FPS).</small></span>
                        <input type="checkbox" id="kgSwModo" ${c.modoKineGym ? "checked" : ""}>
                    </label>
                    <label class="kg-sw-row">
                        <span><b>🔑 Token SÍ / NO (en vez de escribir el número)</b><small style="display:block; color:var(--ink-500); font-size:0.71rem;">Botón de un toque en Agenda, Turnos, Sesiones y Cobranzas.</small></span>
                        <input type="checkbox" id="kgSwToken" ${c.tokenSiNo ? "checked" : ""}>
                    </label>
                    <label class="kg-sw-row">
                        <span><b>🎯 Contador de sesiones (Usadas / Total • Quedan X)</b><small style="display:block; color:var(--ink-500); font-size:0.71rem;">Descuenta automáticamente 1 sesión al marcar Atendido + botón rápido -1 y Renovar.</small></span>
                        <input type="checkbox" id="kgSwPack" ${c.contadorSesiones ? "checked" : ""}>
                    </label>

                    <small style="font-size:0.69rem; font-weight:800; color:var(--ink-500); text-transform:uppercase; margin-top:0.3rem;">OCULTAR SECCIONES PARA VERSIÓN SIMPLE</small>
                    <div class="grid-2" style="gap:0.4rem;">
                        <label class="kg-sw-row"><span>Ocultar Atlas HD</span><input type="checkbox" id="kgSwNoAtlas" ${c.ocultarAtlas ? "checked" : ""}></label>
                        <label class="kg-sw-row"><span>Ocultar Eval. Física</span><input type="checkbox" id="kgSwNoEval" ${c.ocultarEvalFisica ? "checked" : ""}></label>
                        <label class="kg-sw-row"><span>Ocultar Consentimientos</span><input type="checkbox" id="kgSwNoCons" ${c.ocultarConsentimiento ? "checked" : ""}></label>
                        <label class="kg-sw-row"><span>Ocultar Profesionales</span><input type="checkbox" id="kgSwNoEq" ${c.ocultarEquipo ? "checked" : ""}></label>
                        <label class="kg-sw-row"><span>Ocultar Obras Sociales</span><input type="checkbox" id="kgSwNoMut" ${c.ocultarMutuales ? "checked" : ""}></label>
                        <label class="kg-sw-row"><span>Ocultar Cobranzas/Lote</span><input type="checkbox" id="kgSwNoCob" ${c.ocultarCobranzas ? "checked" : ""}></label>
                    </div>

                    <div style="display:flex; justify-content:flex-end; gap:0.45rem; margin-top:0.6rem;">
                        <button type="button" class="btn btn-ghost btn-sm" onclick="cerrarModalKG()">Cancelar</button>
                        <button type="submit" class="btn btn-primary btn-sm">💾 Guardar y Aplicar</button>
                    </div>
                </form>
            </div>
        `;
        modal.classList.remove("hidden");
    };

    window.aplicarPresetKG = function (tipo) {
        const setC = (id, v) => { const el = document.getElementById(id); if (el) el.checked = v; };
        const corta = etiquetaEspCortaKG();
        if (tipo === "simple") {
            setC("kgSwModo", true); setC("kgSwToken", true); setC("kgSwPack", true);
            setC("kgSwNoAtlas", true); setC("kgSwNoEval", true); setC("kgSwNoCons", true);
            setC("kgSwNoEq", false); setC("kgSwNoMut", false); setC("kgSwNoCob", false);
            toastKG(`⚡ Preset '${corta} + Gym Simple' cargado. Tocá Guardar y Aplicar.`);
        } else if (tipo === "completo") {
            setC("kgSwModo", true); setC("kgSwToken", true); setC("kgSwPack", true);
            setC("kgSwNoAtlas", false); setC("kgSwNoEval", false); setC("kgSwNoCons", false);
            setC("kgSwNoEq", false); setC("kgSwNoMut", false); setC("kgSwNoCob", false);
            toastKG(`🏋️ Preset '${corta} + Gym Full' cargado. Tocá Guardar y Aplicar.`);
        } else {
            setC("kgSwModo", false); setC("kgSwToken", false); setC("kgSwPack", true);
            setC("kgSwNoAtlas", false); setC("kgSwNoEval", false); setC("kgSwNoCons", false);
            setC("kgSwNoEq", false); setC("kgSwNoMut", false); setC("kgSwNoCob", false);
            toastKG("🩺 Preset 'Consultorio Clásico' cargado. Tocá Guardar y Aplicar.");
        }
    };

    window.guardarConfigSimpleKG = function (e) {
        e.preventDefault();
        if (!esSuperAdminKG()) return;
        const db = obtenerDBKG();
        if (!db) return;
        const nuevaCfg = {
            modoKineGym: Boolean(document.getElementById("kgSwModo")?.checked),
            tokenSiNo: Boolean(document.getElementById("kgSwToken")?.checked),
            contadorSesiones: Boolean(document.getElementById("kgSwPack")?.checked),
            ocultarAtlas: Boolean(document.getElementById("kgSwNoAtlas")?.checked),
            ocultarEvalFisica: Boolean(document.getElementById("kgSwNoEval")?.checked),
            ocultarConsentimiento: Boolean(document.getElementById("kgSwNoCons")?.checked),
            ocultarEquipo: Boolean(document.getElementById("kgSwNoEq")?.checked),
            ocultarMutuales: Boolean(document.getElementById("kgSwNoMut")?.checked),
            ocultarCobranzas: Boolean(document.getElementById("kgSwNoCob")?.checked)
        };
        db.configKineGym = nuevaCfg;
        if (!nuevaCfg.modoKineGym) stKG.tabRutinasActiva = false;
        guardarDatosConsultorioCDM(db);

        if (typeof guardarLicenciaConfigCDM === "function") {
            const lic = obtenerLicenciaSeguraKG();
            lic.configKineGym = nuevaCfg;
            guardarLicenciaConfigCDM(lic);
        }

        sincronizarAtributosBodyKG(nuevaCfg);
        cerrarModalKG();
        toastKG("⚙️ Sistema adaptado y sincronizado en la nube.");
        if (typeof renderizarConsultorioCompleto === "function") renderizarConsultorioCompleto();
    };

    // =====================================================================
    // 5. IMPORTAR SOCIOS EXISTENTES DE GIMNASIO AL PADRÓN UNIFICADO (SIN DUPLICAR)
    // =====================================================================
    window.kgImportarSociosDeGimnasio = function () {
        if (typeof basePersonas === "undefined" || !Array.isArray(basePersonas)) return;
        const db = obtenerDBKG();
        if (!db) return;
        const esp = obtenerEspActivaKG();
        const sociosGym = basePersonas.filter(p => p && p.activo !== false && normKG(p.deporte) === "gimnasio");
        if (!sociosGym.length) {
            toastKG("ℹ️ No hay socios pendientes de importar desde Gimnasio.");
            return;
        }

        const mutPart = (db.mutuales || []).find(m => normKG(m.especialidad) === normKG(esp) && (m.esParticular || normKG(m.nombre).includes("particular")));
        const dnisYa = new Set((db.pacientes || []).filter(p => normKG(p.especialidad) === normKG(esp)).map(p => String(p.dni || "").replace(/\D/g, "")).filter(Boolean));
        const nomsYa = new Set((db.pacientes || []).filter(p => normKG(p.especialidad) === normKG(esp)).map(p => normKG(`${p.nombre} ${p.apellido}`)));

        let agregados = 0;
        sociosGym.forEach((s, idx) => {
            const dniClean = String(s.dni || "").replace(/\D/g, "");
            const nomKey = normKG(`${s.nombre} ${s.apellido}`);
            if ((dniClean && dnisYa.has(dniClean)) || nomsYa.has(nomKey)) return;

            const susRutinas = (typeof baseRutinas !== "undefined" ? baseRutinas : [])
                .filter(r => r && !r.esPlantillaBiblioteca && Number(r.personaId) === Number(s.id))
                .map(r => ({
                    id: `kg_imp_${r.id}`,
                    nombre: r.nombre,
                    objetivo: r.objetivo || "Gimnasio / Entrenamiento",
                    categoriaVisualId: r.categoriaVisualId || "fuerza",
                    nivel: r.nivel || "Intermedio",
                    dias: r.dias || "Semanal",
                    notas: r.notas || "",
                    fecha: r.fecha || hoyKG(),
                    ejercicios: (r.ejercicios || []).map(e => ({ ...e }))
                }));

            db.pacientes.push({
                id: Date.now() + idx + 1,
                codigoAcceso: s.codigoAcceso || `PAC-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
                especialidad: esp,
                modalidadKG: "gym",
                nombre: s.nombre || "",
                apellido: s.apellido || "",
                dni: s.dni || "",
                fechaNacimiento: s.fechaNacimiento || "",
                whatsapp: s.whatsapp || "",
                mutualId: mutPart?.id || "",
                nroAfiliado: "",
                diagnostico: s.puesto || "Entrenamiento / Gimnasio",
                actividadFisica: s.puesto || "Gimnasio",
                antecedentes: "",
                packSesionesTotal: (Number(s.frecuenciaSemanal) || 3) * 4,
                packSesionesUsadas: 0,
                packSesionesNota: `Plan ${s.frecuenciaSemanal || 3} días/sem (importado de Gym)`,
                rutinasKine: susRutinas
            });
            agregados++;
        });

        if (agregados === 0) {
            toastKG("✅ Todos los socios del Gimnasio ya están unificados en esta lista.");
            return;
        }
        guardarDatosConsultorioCDM(db);
        toastKG(`✅ ${agregados} socio(s) del Gimnasio unificados con sus rutinas.`);
        if (typeof renderizarConsultorioCompleto === "function") renderizarConsultorioCompleto();
    };

    // =====================================================================
    // 6. TOKEN SÍ / NO DE UN TOQUE
    // =====================================================================
    window.kgToggleTokenTurnoDirecto = function (idTurno) {
        const db = obtenerDBKG();
        if (!db) return;
        const t = (db.turnos || []).find(x => Number(x.id) === Number(idTurno));
        if (!t) return;
        const tieneAhora = Boolean(t.tokenEntregado || String(t.token || "").trim());
        const nuevo = !tieneAhora;
        t.tokenEntregado = nuevo;
        t.token = nuevo ? "SÍ" : "";
        guardarDatosConsultorioCDM(db);
        toastKG(nuevo ? "✅ Token: SÍ (recibido)." : "⏳ Token: NO (pendiente).");
        if (typeof renderizarConsultorioCompleto === "function") renderizarConsultorioCompleto();
        if (typeof window.refrescarFinanzasSiVisible === "function") window.refrescarFinanzasSiVisible();
    };

    function transformarInputTokenEnSiNoKG(inputEl) {
        if (!inputEl || inputEl.dataset.kgSiNoDone === "1") return;
        inputEl.dataset.kgSiNoDone = "1";
        const valAct = String(inputEl.value || "").trim().toUpperCase();
        const esSi = Boolean(valAct && valAct !== "NO");
        inputEl.value = esSi ? "SÍ" : "";
        inputEl.type = "hidden";

        const wrap = document.createElement("div");
        wrap.className = "kg-tok-switch";
        wrap.innerHTML = `
            <button type="button" class="kg-tok-btn ${esSi ? "is-si" : ""}" data-val="SI">✅ SÍ</button>
            <button type="button" class="kg-tok-btn ${!esSi ? "is-no" : ""}" data-val="NO">⏳ NO</button>
        `;
        const btnSi = wrap.querySelector('[data-val="SI"]');
        const btnNo = wrap.querySelector('[data-val="NO"]');

        const setEstado = (si) => {
            inputEl.value = si ? "SÍ" : "";
            btnSi.classList.toggle("is-si", si);
            btnNo.classList.toggle("is-no", !si);
            inputEl.dispatchEvent(new Event("change", { bubbles: true }));
        };
        btnSi.onclick = () => setEstado(true);
        btnNo.onclick = () => setEstado(false);

        const lbl = inputEl.closest(".field")?.querySelector("label");
        if (lbl) lbl.textContent = "🔑 ¿Recibió Token?";
        inputEl.insertAdjacentElement("afterend", wrap);
    }

    // =====================================================================
    // 7. CONTADOR DE SESIONES (ORDEN OS O PACK GYM) + DESCUENTO + RENOVAR
    // =====================================================================
    window.abrirModalRenovarPackKG = function (idPac) {
        const db = obtenerDBKG();
        const p = (db?.pacientes || []).find(x => Number(x.id) === Number(idPac));
        if (!p) return;
        const pk = obtenerEstadoPackKG(p);
        const modal = asegurarModalKG();

        modal.innerHTML = `
            <div class="modal-window" style="max-width:480px;">
                <div class="modal-top">
                    <div>
                        <span class="badge badge-celeste">🎯 SESIONES / PACK DEL PACIENTE</span>
                        <h3 style="margin-top:4px;">${escKG(p.nombre)} ${escKG(p.apellido)}</h3>
                    </div>
                    <button type="button" class="btn btn-ghost btn-sm" onclick="cerrarModalKG()">✕</button>
                </div>

                <div style="background:var(--surface-subtle); border:1px solid var(--line); border-radius:12px; padding:0.7rem; margin-bottom:0.8rem; font-size:0.82rem; display:flex; justify-content:space-between; align-items:center;">
                    <span>Estado actual: <b>${pk.usadas} / ${pk.total}</b></span>
                    <span class="badge ${pk.badgeCls}">${pk.activo ? `Quedan ${pk.quedan}` : "Sin sesiones cargadas"}</span>
                </div>

                <form onsubmit="guardarPackSesionesModalKG(event, ${p.id})">
                    <div style="display:flex; gap:0.35rem; flex-wrap:wrap; margin-bottom:0.7rem;">
                        <small style="width:100%; font-size:0.7rem; font-weight:800; color:var(--ink-500);">RENOVAR ORDEN / PACK NUEVO (REINICIA USADAS A 0):</small>
                        ${[5, 8, 10, 12, 15, 20].map(n => `
                            <button type="button" class="btn btn-secondary btn-sm" onclick="document.getElementById('kgPkTot').value=${n}; document.getElementById('kgPkUsa').value=0;">Nuevo de ${n}</button>
                        `).join("")}
                    </div>

                    <div class="grid-2" style="margin-bottom:0.65rem;">
                        <div class="field"><label>Total de Sesiones *</label><input type="number" id="kgPkTot" min="0" max="500" value="${pk.total}" required></div>
                        <div class="field"><label>Ya Usadas</label><input type="number" id="kgPkUsa" min="0" max="500" value="${pk.usadas}" required></div>
                    </div>
                    <div class="field" style="margin-bottom:0.85rem;">
                        <label>Referencia / Nota (opc.)</label>
                        <input type="text" id="kgPkNota" value="${escKG(pk.nota)}" placeholder="Ej: Orden 10 ses. Swiss Medical / Pack 12 clases Gym">
                    </div>
                    <div style="display:flex; gap:0.45rem;">
                        <button type="submit" class="btn btn-ok" style="flex:1;">💾 Guardar Sesiones</button>
                        ${pk.activo && pk.quedan > 0 ? `<button type="button" class="btn btn-secondary" onclick="sumarUsoPackRapidoKG(${p.id}, 1); cerrarModalKG();">✓ Asistió hoy (-1)</button>` : ""}
                    </div>
                </form>
            </div>
        `;
        modal.classList.remove("hidden");
    };

    window.guardarPackSesionesModalKG = function (e, idPac) {
        e.preventDefault();
        const db = obtenerDBKG();
        const p = (db?.pacientes || []).find(x => Number(x.id) === Number(idPac));
        if (!p) return;
        p.packSesionesTotal = Math.max(0, Number(document.getElementById("kgPkTot")?.value) || 0);
        p.packSesionesUsadas = Math.max(0, Number(document.getElementById("kgPkUsa")?.value) || 0);
        p.packSesionesNota = (document.getElementById("kgPkNota")?.value || "").trim();
        guardarDatosConsultorioCDM(db);
        cerrarModalKG();
        const pk = obtenerEstadoPackKG(p);
        toastKG(`🎯 Sesiones actualizadas: ${pk.usadas}/${pk.total} (Quedan ${pk.quedan}).`);
        if (typeof renderizarConsultorioCompleto === "function") renderizarConsultorioCompleto();
        if (stKG.pacActivoModal && Number(stKG.pacActivoModal) === Number(idPac) && !document.getElementById("modalSuiteClinicaProCDM")?.classList.contains("hidden")) {
            window.abrirSuiteClinicaPacientePro(idPac);
        }
    };

    window.sumarUsoPackRapidoKG = function (idPac, delta = 1) {
        const db = obtenerDBKG();
        const p = (db?.pacientes || []).find(x => Number(x.id) === Number(idPac));
        if (!p) return;
        p.packSesionesUsadas = Math.max(0, (Number(p.packSesionesUsadas) || 0) + delta);
        guardarDatosConsultorioCDM(db);
        const pk = obtenerEstadoPackKG(p);
        toastKG(pk.quedan === 0 && pk.activo
            ? `⚠️ ${p.nombre} completó sus ${pk.total} sesiones (Quedan 0 — renovar).`
            : `🎯 Presente registrado para ${p.nombre}: ${pk.usadas}/${pk.total} (Quedan ${pk.quedan}).`);
        if (typeof renderizarConsultorioCompleto === "function") renderizarConsultorioCompleto();
    };

    // =====================================================================
    // 8. MOTOR UNIFICADO DE RUTINAS (CONECTADO 100% A JS/GIMNASIO.JS)
    // =====================================================================
    function armarTextoWARutinaKG(r, nombreDestino) {
        const esp = obtenerEspActivaKG();
        const lic = obtenerLicenciaSeguraKG();
        const lineas = [
            `🏋️ *${(lic.nombreEntidad || esp).toUpperCase()}*`,
            nombreDestino ? `👤 *Paciente:* ${nombreDestino}` : "",
            `📋 *Rutina:* ${r.nombre}`,
            r.dias ? `🗓️ *Frecuencia:* ${r.dias}` : "",
            "────────────────────",
            ...(r.ejercicios || []).map((ex, i) => {
                const vid = typeof buscarVideoDeEjercicioPorNombreCDM === "function" ? buscarVideoDeEjercicioPorNombreCDM(ex.nombre) : null;
                const urlV = ex.videoUrl || (vid && !vid.esVideoLocal && vid.videoUrl !== "biomech://simulador" ? vid.videoUrl : "");
                let txt = `*${i + 1}. ${ex.nombre}*\n   • ${ex.series} × ${ex.reps}${ex.peso || ex.carga ? ` | ${ex.peso || ex.carga}` : ""}${ex.pausa ? ` | Pausa ${ex.pausa}` : ""}`;
                if (ex.forma) txt += `\n   💡 ${ex.forma}`;
                if (urlV) txt += `\n   🎥 ${urlV}`;
                return txt;
            }),
            r.notas ? `\n📌 *Indicaciones:* ${r.notas}` : ""
        ].filter(Boolean);
        return lineas.join("\n");
    }

    window.kgEnviarRutinaPacWA = function (rutId, pacId) {
        const db = obtenerDBKG();
        const pac = (db?.pacientes || []).find(p => Number(p.id) === Number(pacId));
        const r = (pac?.rutinasKine || []).find(x => String(x.id) === String(rutId));
        if (!pac || !r) return;
        const tel = String(pac.whatsapp || "").replace(/\D/g, "");
        const msg = armarTextoWARutinaKG(r, `${pac.nombre} ${pac.apellido}`);
        const waBase = "https://wa.me/";
        window.open(tel ? `${waBase}${tel}?text=${encodeURIComponent(msg)}` : `${waBase}?text=${encodeURIComponent(msg)}`, "_blank");
    };

    window.kgImprimirRutinaPacPDF = function (rutId, pacId) {
        const db = obtenerDBKG();
        const pac = (db?.pacientes || []).find(p => Number(p.id) === Number(pacId));
        const r = (pac?.rutinasKine || []).find(x => String(x.id) === String(rutId));
        if (!pac || !r) return;
        const esp = pac.especialidad || obtenerEspActivaKG();
        const lic = obtenerLicenciaSeguraKG();
        const html = `
            <div style="border-bottom:2.5px solid #0d9488; padding-bottom:0.65rem; margin-bottom:0.9rem; display:flex; justify-content:space-between;">
                <div>
                    <div style="font-size:0.7rem; font-weight:800; color:#0d9488;">PLAN DE EJERCICIOS — ${escKG(esp).toUpperCase()} & GIMNASIO</div>
                    <h2 style="margin:2px 0;">${escKG(r.nombre)}</h2>
                    <small>${escKG(lic.nombreEntidad || `${esp} y Gimnasio`)} • Paciente: <b>${escKG(pac.apellido)}, ${escKG(pac.nombre)}</b></small>
                </div>
                <div style="text-align:right; font-size:0.8rem;">
                    <b>Fecha:</b> ${new Date().toLocaleDateString("es-AR")}<br>
                    ${r.dias ? `<b>Frecuencia:</b> ${escKG(r.dias)}` : ""}
                </div>
            </div>
            <table>
                <thead><tr><th>#</th><th>Ejercicio</th><th>Series × Reps</th><th>Carga / Elem.</th><th>Pausa</th><th>Indicación Técnica</th></tr></thead>
                <tbody>
                    ${(r.ejercicios || []).map((ex, i) => `
                        <tr>
                            <td><b>${i + 1}</b></td>
                            <td><b>${escKG(ex.nombre)}</b></td>
                            <td>${escKG(ex.series)} × ${escKG(ex.reps)}</td>
                            <td>${escKG(ex.peso || ex.carga || "-")}</td>
                            <td>${escKG(ex.pausa || "-")}</td>
                            <td>${escKG(ex.forma || "-")}</td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>
            ${r.notas ? `<div style="margin-top:0.9rem; background:#f0fdfa; border:1px solid #99f6e4; border-radius:9px; padding:0.6rem 0.8rem; font-size:0.82rem;"><b>📌 Indicaciones:</b> ${escKG(r.notas)}</div>` : ""}
        `;
        if (typeof window.imprimirHojaA4Consultorio === "function") {
            window.imprimirHojaA4Consultorio(html);
        } else {
            const w = window.open("", "_blank");
            if (w) {
                w.document.write(`<html><head><title>${escKG(r.nombre)}</title><style>body{font-family:Arial,sans-serif;padding:22px;}table{width:100%;border-collapse:collapse;font-size:13px;}th,td{border:1px solid #cbd5e1;padding:6px;text-align:left;}</style></head><body>${html}</body></html>`);
                w.document.close();
                w.print();
            }
        }
    };

    window.kgAsignarRutinaBiblioAPaciente = function (rutId, pacId) {
        const db = obtenerDBKG();
        const pac = (db?.pacientes || []).find(p => Number(p.id) === Number(pacId));
        const rOrig = (typeof baseRutinas !== "undefined" ? baseRutinas : []).find(x => String(x.id) === String(rutId));
        if (!pac || !rOrig) return;

        if (!Array.isArray(pac.rutinasKine)) pac.rutinasKine = [];
        pac.rutinasKine.unshift({
            id: `kg_p_${Date.now()}`,
            origenId: rOrig.id,
            nombre: rOrig.nombre,
            objetivo: rOrig.objetivo || "Rehabilitación / Entrenamiento",
            categoriaVisualId: rOrig.categoriaVisualId || "rehabilitacion",
            nivel: rOrig.nivel || "Intermedio",
            dias: rOrig.dias || "Semanal",
            notas: rOrig.notas || "",
            fecha: hoyKG(),
            ejercicios: (rOrig.ejercicios || []).map(ex => ({
                nombre: ex.nombre,
                series: ex.series || 3,
                reps: ex.reps || "10-12",
                peso: ex.peso || ex.carga || "A ajustar",
                pausa: ex.pausa || "60s",
                forma: ex.forma || ""
            }))
        });
        guardarDatosConsultorioCDM(db);
        toastKG(`✅ "${rOrig.nombre}" asignada a ${pac.nombre} ${pac.apellido} (ya visible en su portal).`);

        if (!document.getElementById("modalSuiteClinicaProCDM")?.classList.contains("hidden") && Number(stKG.pacActivoModal) === Number(pacId)) {
            renderTabRutinasDentroDePacienteKG(pacId);
        } else if (typeof renderizarConsultorioCompleto === "function") {
            renderizarConsultorioCompleto();
        }
    };

    window.kgEliminarRutinaPac = function (rutId, pacId) {
        if (!confirm("🗑️ ¿Quitar esta rutina del paciente?")) return;
        const db = obtenerDBKG();
        const pac = (db?.pacientes || []).find(p => Number(p.id) === Number(pacId));
        if (!pac || !Array.isArray(pac.rutinasKine)) return;
        pac.rutinasKine = pac.rutinasKine.filter(x => String(x.id) !== String(rutId));
        guardarDatosConsultorioCDM(db);
        toastKG("🗑️ Rutina quitada.");
        if (!document.getElementById("modalSuiteClinicaProCDM")?.classList.contains("hidden") && Number(stKG.pacActivoModal) === Number(pacId)) {
            renderTabRutinasDentroDePacienteKG(pacId);
        } else if (typeof renderizarConsultorioCompleto === "function") {
            renderizarConsultorioCompleto();
        }
    };

    // Abrir el CONSTRUCTOR PRO DE JS/GIMNASIO.JS por DELANTE de la Historia Clínica
    window.kgAbrirConstructorRutinaParaPaciente = function (pacId, rutIdEditar = null) {
        inyectarCSSKG();
        inyectarEjerciciosYPlantillasRehabKG();
        if (typeof window.abrirModalCrearRutinaCDM !== "function") {
            toastKG("⚠️ Agregá <script src=\"js/gimnasio.js\"></script> en index.html para usar el Constructor PRO.");
            return;
        }

        const db = obtenerDBKG();
        const pac = (db?.pacientes || []).find(p => Number(p.id) === Number(pacId));
        if (!pac) return;
        const corta = etiquetaEspCortaKG(pac.especialidad);

        stKG.editPacContext = { pacId: Number(pac.id), rutId: rutIdEditar ? String(rutIdEditar) : null };
        window.abrirModalCrearRutinaCDM(null, null, "rehabilitacion");

        const modal = document.getElementById("modalCrearRutinaCDM");
        if (!modal) return;
        elevarModalAlFrenteKG(modal, 120);

        const topBadge = modal.querySelector(".modal-top .badge");
        const topH3 = modal.querySelector(".modal-top h3");
        if (topBadge) topBadge.textContent = `👤 RUTINA PARA ${pac.nombre.toUpperCase()} ${pac.apellido.toUpperCase()}`;
        if (topH3) topH3.textContent = rutIdEditar ? "Editar Rutina del Paciente" : `Armar Rutina ${corta} + Gym`;

        modal.querySelector(".rutina-dest-tabs")?.classList.add("hidden");
        document.getElementById("bloqueDestPersonaModalCDM")?.classList.add("hidden");
        document.getElementById("bloqueDestCategoriaModalCDM")?.classList.add("hidden");

        if (rutIdEditar) {
            const r = (pac.rutinasKine || []).find(x => String(x.id) === String(rutIdEditar));
            if (r) {
                if (document.getElementById("modalRutinaNombre")) document.getElementById("modalRutinaNombre").value = r.nombre || "";
                if (document.getElementById("modalRutinaDias")) document.getElementById("modalRutinaDias").value = r.dias || "";
                if (document.getElementById("modalRutinaNotas")) document.getElementById("modalRutinaNotas").value = r.notas || "";
                if (document.getElementById("modalRutinaObjetivo") && r.objetivo) document.getElementById("modalRutinaObjetivo").value = r.objetivo;
                if (document.getElementById("modalRutinaCatVisual") && r.categoriaVisualId) document.getElementById("modalRutinaCatVisual").value = r.categoriaVisualId;
                const contFilas = document.getElementById("modalFilasRutinaCDM");
                if (contFilas && Array.isArray(r.ejercicios) && r.ejercicios.length) {
                    contFilas.innerHTML = "";
                    r.ejercicios.forEach(ex => {
                        if (typeof agregarFilaRutinaModalCDM === "function") agregarFilaRutinaModalCDM(ex);
                    });
                }
            }
        }
    };

    function abrirModalAsignarBiblioAKinePacKG(rutId) {
        const r = (typeof baseRutinas !== "undefined" ? baseRutinas : []).find(x => Number(x.id) === Number(rutId));
        const db = obtenerDBKG();
        if (!r || !db) return;
        const esp = obtenerEspActivaKG();
        const pacs = (db.pacientes || [])
            .filter(p => normKG(p.especialidad) === normKG(esp))
            .sort((a, b) => String(a.apellido || "").localeCompare(String(b.apellido || "")));

        const modal = asegurarModalKG();
        modal.innerHTML = `
            <div class="modal-window" style="max-width:520px;">
                <div class="modal-top">
                    <div>
                        <span class="badge badge-ok">👤 ASIGNAR RUTINA A PACIENTES / ALUMNOS</span>
                        <h3 style="margin-top:4px;">${escKG(r.nombre)}</h3>
                    </div>
                    <button type="button" class="btn btn-ghost btn-sm" onclick="cerrarModalKG()">✕</button>
                </div>
                <form onsubmit="kgConfirmarAsignarDesdeBiblio(event, ${r.id})">
                    <div style="margin-bottom:0.8rem;">
                        <label style="display:block; font-size:0.78rem; font-weight:800; margin-bottom:0.4rem;">Tildá a quiénes querés asignar esta rutina (${pacs.length}):</label>
                        <div style="max-height:240px; overflow-y:auto; display:flex; flex-direction:column; gap:0.38rem;">
                            ${pacs.length === 0
                                ? `<div class="empty-box" style="padding:1rem;">Cargá primero un paciente/alumno en la pestaña Pacientes.</div>`
                                : pacs.map(p => {
                                    const mod = infoModalidadPacKG(p.modalidadKG);
                                    return `
                                        <label class="kg-sw-row" style="justify-content:flex-start;">
                                            <input type="checkbox" class="kg-chk-asig-pac" value="${p.id}">
                                            <span style="flex:1;"><b>${escKG(p.apellido)}, ${escKG(p.nombre)}</b> <small style="color:var(--ink-500);">• DNI ${escKG(p.dni || "-")}</small></span>
                                            <span class="badge ${mod.cls}" style="font-size:0.64rem;">${mod.label}</span>
                                        </label>
                                    `;
                                }).join("")}
                        </div>
                    </div>
                    <label style="display:flex; align-items:center; gap:0.45rem; font-size:0.78rem; font-weight:700; margin-bottom:0.85rem; cursor:pointer;">
                        <input type="checkbox" id="kgEnviarWaAlAsignar" style="width:16px; height:16px; min-height:auto;">
                        📲 Abrir WhatsApp al asignar (si elegiste 1 persona)
                    </label>
                    <div style="display:flex; justify-content:flex-end; gap:0.45rem;">
                        <button type="button" class="btn btn-ghost" onclick="cerrarModalKG()">Cancelar</button>
                        <button type="submit" class="btn btn-ok" ${!pacs.length ? "disabled" : ""}>✅ Asignar Ahora</button>
                    </div>
                </form>
            </div>
        `;
        modal.classList.remove("hidden");
    }

    window.kgConfirmarAsignarDesdeBiblio = function (e, rutId) {
        e.preventDefault();
        const ids = Array.from(document.querySelectorAll(".kg-chk-asig-pac:checked")).map(c => Number(c.value));
        if (!ids.length) { toastKG("⚠️ Tildá al menos una persona."); return; }
        const enviarWa = Boolean(document.getElementById("kgEnviarWaAlAsignar")?.checked);

        ids.forEach(pid => kgAsignarRutinaBiblioAPaciente(rutId, pid));
        cerrarModalKG();

        if (enviarWa && ids.length === 1) {
            const db = obtenerDBKG();
            const pac = (db?.pacientes || []).find(p => Number(p.id) === ids[0]);
            const ultima = pac?.rutinasKine?.[0];
            if (ultima) kgEnviarRutinaPacWA(ultima.id, ids[0]);
        }
    };

    // =====================================================================
    // 9. PESTAÑA UNIFICADA "🏋️ RUTINAS Y GYM" (3 CAPAS + VIDEOTECA + BASE EJ.)
    // =====================================================================
    window.kgCambiarSubTabGym = function (sub) {
        stKG.subTabGym = sub;
        const cuerpo = document.getElementById("consCuerpoTab");
        if (cuerpo && stKG.tabRutinasActiva) renderTabRutinasUnificadoKG(cuerpo);
    };

    window.kgCambiarFiltroPacRut = function (pacId) {
        stKG.filtroPacRut = pacId || "TODOS";
        const cuerpo = document.getElementById("consCuerpoTab");
        if (cuerpo && stKG.tabRutinasActiva) renderTabRutinasUnificadoKG(cuerpo);
    };

    window.kgGuardarEjBaseRapido = function (e) {
        e.preventDefault();
        const nom = (document.getElementById("kgEjNewNom")?.value || "").trim();
        const grp = (document.getElementById("kgEjNewGrp")?.value || "Movilidad y Rehab").trim();
        const pat = document.getElementById("kgEjNewPat")?.value || "squat";
        const vid = (document.getElementById("kgEjNewVid")?.value || "").trim();
        if (!nom) return;

        if (typeof agregarEjercicioInventadoAlCatalogoCDM === "function") {
            agregarEjercicioInventadoAlCatalogoCDM(nom, "fuerza_kg", true, { grupo: grp, patron: pat, video: vid });
        }
        if (typeof baseVideoteca !== "undefined" && Array.isArray(baseVideoteca)) {
            const n = normKG(nom);
            if (!baseVideoteca.some(v => normKG(v.nombre) === n)) {
                baseVideoteca.unshift({
                    id: Date.now(), nombre: nom, grupo: grp, grupoSecundario: grp,
                    nivel: "Todos los niveles", equipo: "Sala / Rehab",
                    seriesSugeridas: 3, repsSugeridas: "10-12", pausaSugerida: "60s",
                    patron: pat, videoUrl: vid || "biomech://simulador",
                    imagenPreview: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=700&q=80",
                    clavesTecnicas: "Controlar postura y rango sin dolor.",
                    erroresComunes: "Evitar compensaciones."
                });
            }
        }
        if (typeof guardarDatosCDM === "function") guardarDatosCDM();
        toastKG(`🏋️ Ejercicio "${nom}" guardado y disponible para tus rutinas.`);
        kgCambiarSubTabGym("ejercicios");
    };

    function renderTabRutinasUnificadoKG(cont) {
        inyectarEjerciciosYPlantillasRehabKG();
        if (typeof asegurarVideotecaCargada === "function") asegurarVideotecaCargada();
        sanearVideotecaSinUndefinedKG();

        const db = obtenerDBKG();
        const esp = obtenerEspActivaKG();
        const corta = etiquetaEspCortaKG(esp);
        const pacsEsp = (db?.pacientes || [])
            .filter(p => normKG(p.especialidad) === normKG(esp))
            .sort((a, b) => String(a.apellido || "").localeCompare(String(b.apellido || "")));

        const tieneGymEngine = typeof window.renderizarListaRutinasAdminGym === "function";
        const cantVid = typeof baseVideoteca !== "undefined" ? baseVideoteca.length : 0;
        const cantEj = typeof baseCatalogoEjercicios !== "undefined" ? baseCatalogoEjercicios.length : 0;

        const pacSel = stKG.filtroPacRut !== "TODOS"
            ? pacsEsp.find(p => String(p.id) === String(stKG.filtroPacRut))
            : null;

        cont.innerHTML = `
            <div class="cons-card">
                <div class="kg-subnav">
                    <div class="kg-subnav-tabs">
                        <button type="button" class="kg-subnav-btn ${stKG.subTabGym === "rutinas" ? "active" : ""}" onclick="kgCambiarSubTabGym('rutinas')">
                            <i class="ri-layout-grid-fill"></i> Rutinas (Categorías con Fotos)
                        </button>
                        <button type="button" class="kg-subnav-btn ${stKG.subTabGym === "videoteca" ? "active" : ""}" onclick="kgCambiarSubTabGym('videoteca')">
                            <i class="ri-vidicon-fill"></i> Videoteca (${cantVid})
                        </button>
                        <button type="button" class="kg-subnav-btn ${stKG.subTabGym === "ejercicios" ? "active" : ""}" onclick="kgCambiarSubTabGym('ejercicios')">
                            <i class="ri-dumbbell-line"></i> Base de Ejercicios (${cantEj})
                        </button>
                    </div>
                    <div style="display:flex; gap:0.4rem; flex-wrap:wrap; align-items:center;">
                        ${stKG.subTabGym === "rutinas" ? `
                            <select style="width:auto; min-height:34px; font-size:0.78rem; font-weight:700;" onchange="kgCambiarFiltroPacRut(this.value)">
                                <option value="TODOS">👤 Filtrar por Paciente / Alumno...</option>
                                ${pacsEsp.map(p => `<option value="${p.id}" ${String(stKG.filtroPacRut) === String(p.id) ? "selected" : ""}>${escKG(p.apellido)}, ${escKG(p.nombre)} (${(p.rutinasKine || []).length})</option>`).join("")}
                            </select>
                            <button type="button" class="btn btn-primary btn-sm" onclick="stKG_LimpiarEditPac(); abrirModalCrearRutinaCDM();"><i class="ri-add-circle-line"></i> + Nueva Rutina</button>
                        ` : ""}
                        ${stKG.subTabGym === "videoteca" ? `<button type="button" class="btn btn-primary btn-sm" onclick="abrirModalVideotecaProCDM()"><i class="ri-video-add-line"></i> + Subir Video</button>` : ""}
                    </div>
                </div>

                ${pacSel && stKG.subTabGym === "rutinas" ? `
                    <div style="background:rgba(13,148,136,0.08); border:1.5px solid rgba(13,148,136,0.35); border-radius:15px; padding:0.85rem 1rem; margin-bottom:0.9rem;">
                        <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.6rem;">
                            <strong style="font-size:0.88rem; color:#0f766e;">👤 Rutinas asignadas a ${escKG(pacSel.nombre)} ${escKG(pacSel.apellido)} (${(pacSel.rutinasKine || []).length})</strong>
                            <div style="display:flex; gap:0.35rem; flex-wrap:wrap;">
                                <button type="button" class="btn btn-ok btn-sm" onclick="kgAbrirConstructorRutinaParaPaciente(${pacSel.id})">+ Armar Rutina para ${escKG(pacSel.nombre)}</button>
                                <button type="button" class="btn btn-ghost btn-sm" onclick="kgCambiarFiltroPacRut('TODOS')">Ver todas</button>
                            </div>
                        </div>
                        ${(pacSel.rutinasKine || []).length === 0 ? `<small style="color:var(--ink-600);">Todavía no tiene rutinas asignadas. Entrá a cualquier categoría de abajo y tocá <b>👤 Asignar</b> o armale una nueva arriba.</small>` : `
                            <div style="display:flex; gap:0.45rem; flex-wrap:wrap;">
                                ${(pacSel.rutinasKine || []).map(r => `
                                    <div style="display:inline-flex; align-items:center; gap:0.35rem; background:var(--surface-solid); border:1px solid var(--line-strong); border-radius:11px; padding:0.35rem 0.6rem; font-size:0.77rem;">
                                        <b>🏋️ ${escKG(r.nombre)}</b>
                                        <button type="button" class="btn btn-whatsapp btn-sm" style="min-height:24px; padding:0 6px; font-size:0.7rem;" onclick="kgEnviarRutinaPacWA('${escJsKG(r.id)}', ${pacSel.id})">WA</button>
                                        <button type="button" class="btn btn-secondary btn-sm" style="min-height:24px; padding:0 6px; font-size:0.7rem;" onclick="kgImprimirRutinaPacPDF('${escJsKG(r.id)}', ${pacSel.id})">PDF</button>
                                        <button type="button" class="btn btn-ghost btn-sm" style="min-height:24px; padding:0 5px; font-size:0.7rem;" onclick="kgAbrirConstructorRutinaParaPaciente(${pacSel.id}, '${escJsKG(r.id)}')">✏️</button>
                                        <button type="button" class="btn btn-danger btn-sm" style="min-height:24px; padding:0 5px; font-size:0.7rem;" onclick="kgEliminarRutinaPac('${escJsKG(r.id)}', ${pacSel.id})">✕</button>
                                    </div>
                                `).join("")}
                            </div>
                        `}
                    </div>
                ` : ""}

                <div id="kgSubTabGymBody"></div>
            </div>
        `;

        const body = document.getElementById("kgSubTabGymBody");
        if (!body) return;

        if (!tieneGymEngine) {
            body.innerHTML = `<div class="empty-box">⚠️ Falta cargar <code>&lt;script src="js/gimnasio.js"&gt;&lt;/script&gt;</code> en <b>index.html</b> (antes de <code>js/kine-gym-pro.js</code>).</div>`;
            return;
        }

        if (stKG.subTabGym === "rutinas") {
            if (typeof baseRutinas !== "undefined" && Array.isArray(baseRutinas) && baseRutinas.filter(r => r?.esPlantillaBiblioteca).length === 0) {
                if (typeof cargarBibliotecaBaseRutinasCDM === "function") cargarBibliotecaBaseRutinasCDM();
            }
            body.innerHTML = `<div id="contenedorTarjetasRutinasAdminGym"></div>`;
            window.renderizarListaRutinasAdminGym();
            if (typeof iniciarLoopBiomecanico60FPS === "function") iniciarLoopBiomecanico60FPS();
        } else if (stKG.subTabGym === "videoteca") {
            body.innerHTML = `
                <div style="display:flex; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.85rem;">
                    <input type="text" id="inputBuscarVideoteca" placeholder="🔍 Buscar ejercicio o equipo..." style="flex:1; min-width:200px;" oninput="renderizarVideotecaGym()">
                    <select id="filtroGrupoVideoteca" style="width:auto;" onchange="renderizarVideotecaGym()">
                        <option value="TODOS">Todos los grupos</option>
                        <option value="Tren Inferior">🦵 Tren Inferior</option>
                        <option value="Empuje / Torso">💪 Empuje / Torso</option>
                        <option value="Tracción / Espalda">🏋️ Tracción / Espalda</option>
                        <option value="Core y Funcional">🔥 Core y Funcional</option>
                        <option value="Potencia y Pliometría">⚡ Potencia</option>
                        <option value="Movilidad y Rehab">🏥 Movilidad / Rehab</option>
                    </select>
                </div>
                <div id="contenedorGridVideotecaGym" class="videoteca-grid"></div>
            `;
            window.renderizarVideotecaGym();
        } else {
            const lista = (typeof baseCatalogoEjercicios !== "undefined" ? baseCatalogoEjercicios : [])
                .filter(e => !stKG.busqEjBase || normKG(`${e.nombre} ${e.grupo}`).includes(normKG(stKG.busqEjBase)));
            body.innerHTML = `
                <div class="split-view" style="gap:1rem;">
                    <form onsubmit="kgGuardarEjBaseRapido(event)" style="background:var(--surface-subtle); border:1px solid var(--line); border-radius:16px; padding:0.9rem;">
                        <strong style="display:block; font-size:0.9rem; margin-bottom:0.6rem;">➕ Nuevo Ejercicio (${escKG(corta)} o Gym)</strong>
                        <div class="field" style="margin-bottom:0.55rem;"><label>Nombre del Ejercicio *</label><input type="text" id="kgEjNewNom" required placeholder="Ej: Sentadilla Isométrica / Remo Polea"></div>
                        <div class="grid-2" style="margin-bottom:0.55rem;">
                            <div class="field"><label>Grupo / Zona</label><input type="text" id="kgEjNewGrp" value="Movilidad y Rehab" placeholder="Ej: Rodilla / Hombro / Piernas"></div>
                            <div class="field"><label>Animación Hombrecito</label>
                                <select id="kgEjNewPat">
                                    <option value="squat">🦵 Sentadilla / Rodilla</option>
                                    <option value="thrust">🍑 Glúteo / Cadera</option>
                                    <option value="lunge">⚡ Unilateral / Step</option>
                                    <option value="deadlift">⛓️ Bisagra / Isquios</option>
                                    <option value="row">🚣 Remo / Espalda</option>
                                    <option value="pull">🧗 Tracción / Jalón</option>
                                    <option value="bench">🏋️ Empuje / Pecho</option>
                                    <option value="ohp">🙌 Hombros</option>
                                    <option value="plank">🧱 Core / Lumbar</option>
                                    <option value="jump">🦘 Salto / Potencia</option>
                                </select>
                            </div>
                        </div>
                        <div class="field" style="margin-bottom:0.75rem;"><label>Link de Video YouTube (opc.)</label><input type="url" id="kgEjNewVid" placeholder="https://youtube.com/..."></div>
                        <button type="submit" class="btn btn-ok btn-sm" style="width:100%;">💾 Guardar en Base de Ejercicios</button>
                    </form>
                    <div>
                        <input type="text" value="${escKG(stKG.busqEjBase)}" placeholder="🔍 Filtrar ejercicios..." style="margin-bottom:0.65rem;" oninput="stKG_BusqEj(this.value)">
                        <div class="table-wrap" style="max-height:360px; overflow-y:auto;">
                            <table class="app-table" style="font-size:0.8rem;">
                                <thead><tr><th>Ejercicio</th><th>Grupo</th><th></th></tr></thead>
                                <tbody>
                                    ${lista.map(ej => `
                                        <tr>
                                            <td><strong>${escKG(ej.nombre)}</strong></td>
                                            <td><span class="badge badge-celeste">${escKG(ej.grupo || "General")}</span></td>
                                            <td style="text-align:right;"><button type="button" class="btn btn-danger btn-sm" style="min-height:26px;" onclick="if(typeof eliminarEjercicioBase==='function'){ eliminarEjercicioBase('${escJsKG(ej.id)}'); kgCambiarSubTabGym('ejercicios'); }">🗑️</button></td>
                                        </tr>
                                    `).join("")}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            `;
        }
    }

    window.stKG_LimpiarEditPac = function () { stKG.editPacContext = null; };
    window.stKG_BusqEj = function (v) { stKG.busqEjBase = v; kgCambiarSubTabGym("ejercicios"); };
    // =====================================================================
    // 10. PESTAÑA "🏋️ RUTINAS" DENTRO DE LA HISTORIA CLÍNICA DEL PACIENTE
    // =====================================================================
    window.renderTabRutinasDentroDePacienteKG = function (pacIdOpt = null) {
        const pacId = Number(pacIdOpt || stKG.pacActivoModal);
        const modal = document.getElementById("modalSuiteClinicaProCDM");
        const cont = document.getElementById("clinBodyContainer");
        if (!modal || !cont || !pacId) return;

        modal.querySelectorAll(".clin-tabs .clin-tab").forEach(b => b.classList.toggle("active", b.dataset.npTab === "rutinas_kine"));
        modal.querySelectorAll("#clinProNav13 .clin-pronav13-mbtn").forEach(b => b.classList.toggle("active", b.dataset.kgTab === "rutinas_kine"));

        const db = obtenerDBKG();
        const pac = (db?.pacientes || []).find(p => Number(p.id) === pacId);
        if (!pac) return;
        const ruts = Array.isArray(pac.rutinasKine) ? pac.rutinasKine : [];
        const bib = (typeof baseRutinas !== "undefined" ? baseRutinas : []).filter(r => r && r.esPlantillaBiblioteca);

        const cntEl = modal.querySelector('#clinProNav13 [data-kg-tab="rutinas_kine"] .clin-pronav13-cnt');
        if (cntEl) cntEl.textContent = String(ruts.length);

        cont.innerHTML = `
            <div class="clin-box" style="display:flex; justify-content:space-between; align-items:center; gap:0.55rem; flex-wrap:wrap; background:rgba(13,148,136,0.07); border-color:rgba(13,148,136,0.32);">
                <div style="display:flex; gap:0.4rem; flex:1; min-width:220px; align-items:center; flex-wrap:wrap;">
                    <select id="kgSelBibPac" style="flex:1; min-width:190px; min-height:35px; font-size:0.79rem;">
                        <option value="">-- Elegí una rutina de tu Biblioteca (${bib.length}) --</option>
                        ${bib.map(b => `<option value="${escKG(b.id)}">${escKG(b.nombre)} (${(b.ejercicios || []).length} ej.)</option>`).join("")}
                    </select>
                    <button type="button" class="btn btn-ok btn-sm" onclick="const v=document.getElementById('kgSelBibPac')?.value; if(v) kgAsignarRutinaBiblioAPaciente(v, ${pac.id}); else mostrarToast('⚠️ Elegí una rutina de la lista.');">📥 Asignar</button>
                </div>
                <button type="button" class="btn btn-primary btn-sm" onclick="kgAbrirConstructorRutinaParaPaciente(${pac.id})">+ Armar Rutina PRO</button>
            </div>

            ${ruts.length === 0 ? `
                <div class="empty-box" style="padding:1.4rem;">
                    <b>${escKG(pac.nombre)}</b> todavía no tiene rutinas asignadas.<br>
                    <small style="color:var(--ink-500);">Elegí una arriba de tu Biblioteca o tocá <b>+ Armar Rutina PRO</b> (con selector de ejercicios, plantillas de Rehab/Gym y Hombrecito 60 FPS).</small>
                </div>
            ` : `
                <div class="kg-rut-grid">
                    ${ruts.map(r => `
                        <div class="kg-rut-card">
                            <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:0.4rem;">
                                <div>
                                    <strong style="font-size:0.95rem; color:var(--ink-900);">${escKG(r.nombre)}</strong>
                                    <small style="display:block; color:var(--ink-500); font-size:0.72rem;">📅 ${escKG(r.dias || "Semanal")} • Asignada: ${escKG(r.fecha || "-")}</small>
                                </div>
                                <span class="badge badge-ok" style="font-size:0.65rem;">${(r.ejercicios || []).length} ej.</span>
                            </div>

                            <div style="display:flex; flex-direction:column; gap:0.38rem;">
                                ${(r.ejercicios || []).map((ex, i) => {
                                    const vid = typeof buscarVideoDeEjercicioPorNombreCDM === "function" ? buscarVideoDeEjercicioPorNombreCDM(ex.nombre) : null;
                                    const miniStick = typeof renderMiniHombrecitoSVG === "function" ? renderMiniHombrecitoSVG(ex.nombre, r.objetivo || "") : "";
                                    return `
                                        <div class="kg-ex-item">
                                            ${miniStick}
                                            <div style="flex:1; min-width:0;">
                                                <div style="display:flex; justify-content:space-between; align-items:center; gap:0.3rem;">
                                                    <b>${i + 1}. ${escKG(ex.nombre)}</b>
                                                    ${vid ? `<button type="button" class="routine-video-mini-btn" onclick="abrirModalReproductorEjercicio(${vid.id})">▶ Video</button>` : ""}
                                                </div>
                                                <small style="display:block; color:var(--ink-500);">${escKG(ex.series)} × ${escKG(ex.reps)} • ${escKG(ex.peso || ex.carga || "-")} • Pausa ${escKG(ex.pausa || "-")}</small>
                                                ${ex.forma ? `<small style="display:block; color:var(--ink-700); margin-top:2px;">💡 ${escKG(ex.forma)}</small>` : ""}
                                            </div>
                                        </div>
                                    `;
                                }).join("")}
                            </div>

                            ${r.notas ? `<small style="color:var(--ink-600); font-size:0.74rem;">📌 ${escKG(r.notas)}</small>` : ""}

                            <div style="margin-top:auto; padding-top:0.5rem; border-top:1px solid var(--line); display:flex; gap:0.32rem; flex-wrap:wrap;">
                                <button type="button" class="btn btn-whatsapp btn-sm" style="flex:1;" onclick="kgEnviarRutinaPacWA('${escJsKG(r.id)}', ${pac.id})">📲 Enviar WA</button>
                                <button type="button" class="btn btn-secondary btn-sm" onclick="kgImprimirRutinaPacPDF('${escJsKG(r.id)}', ${pac.id})">🖨️ PDF</button>
                                <button type="button" class="btn btn-ghost btn-sm" onclick="kgAbrirConstructorRutinaParaPaciente(${pac.id}, '${escJsKG(r.id)}')">✏️</button>
                                <button type="button" class="btn btn-danger btn-sm" onclick="kgEliminarRutinaPac('${escJsKG(r.id)}', ${pac.id})">🗑️</button>
                            </div>
                        </div>
                    `).join("")}
                </div>
            `}
        `;
        if (typeof iniciarLoopBiomecanico60FPS === "function") iniciarLoopBiomecanico60FPS();
    };

    // =====================================================================
    // 11. ENGANCHES COMPLETOS CON CONSULTORIO.JS, GIMNASIO.JS Y CLÍNICA
    // =====================================================================
    window.kgSetFiltroModPac = function (val) {
        stKG.filtroModPac = val;
        if (typeof renderizarConsultorioCompleto === "function") renderizarConsultorioCompleto();
    };

    function aplicarMejorasConsultorioKG() {
        const db = obtenerDBKG();
        if (!db) return;
        const cfg = obtenerCfgKG(db);
        inyectarCSSKG();
        sincronizarAtributosBodyKG(cfg);

        // Si está unificado (área física + Gym sin deportes de club), abrir directo el espacio unificado en portada
        const sec = document.getElementById("cdmSeccionConsultorioGlobal");
        if (cfg.modoKineGym && esComercioSoloKineOGymKG() && document.querySelector(".sports-showcase-grid")) {
            const contabVis = document.getElementById("cdmSeccionContabilidadGlobal") && !document.getElementById("cdmSeccionContabilidadGlobal").classList.contains("hidden");
            if (!contabVis && (!sec || sec.classList.contains("hidden")) && typeof abrirEspecialidadDesdeInicioCDM === "function") {
                abrirEspecialidadDesdeInicioCDM(obtenerEspActivaKG());
                return;
            }
        }

        if (!sec || sec.classList.contains("hidden")) return;

        const esp = obtenerEspActivaKG();
        const corta = etiquetaEspCortaKG(esp);
        const iconoEsp = typeof iconoEspecialidadConsultorio === "function" ? iconoEspecialidadConsultorio(esp) : "🦿";
        const esFis = esAreaFisicaKG(esp);

        // 1. Título dinámico y botón "⚙️ Adaptar" (visible SOLO para SuperAdmin)
        if (cfg.modoKineGym && esFis) {
            const h2 = sec.querySelector(".cons-header h2");
            if (h2 && !h2.textContent.includes("Gimnasio")) {
                h2.textContent = `${iconoEsp} ${esp} & Gimnasio`;
            }
        }

        const headBtns = sec.querySelector(".cons-header > div:last-child");
        if (!esSuperAdminKG()) {
            headBtns?.querySelector(".btn-cfg-simple-kg")?.remove();
        } else if (headBtns && !headBtns.querySelector(".btn-cfg-simple-kg")) {
            const bCfg = document.createElement("button");
            bCfg.type = "button";
            bCfg.className = "btn btn-sm btn-cfg-simple-kg";
            bCfg.style.cssText = "background:rgba(255,255,255,0.2); color:#ffffff; border:1px solid rgba(255,255,255,0.42); font-weight:800;";
            bCfg.innerHTML = cfg.modoKineGym ? `⚙️ ${escKG(corta)}+Gym` : "⚙️ Adaptar";
            bCfg.title = `Unificar ${corta}+Gym, activar Token SÍ/NO y elegir qué secciones mostrar`;
            bCfg.onclick = abrirModalConfigSimpleKG;
            headBtns.appendChild(bCfg);
        }

        // 2. Ocultar pestañas según Modo Simple + pestaña "🏋️ Rutinas y Gym"
        const tabsBar = sec.querySelector(".cons-tabs");
        if (tabsBar) {
            const setVisTab = (tabKey, ocultar) => {
                const btn = tabsBar.querySelector(`button[onclick*="cambiarTabConsultorioCDM('${tabKey}')"]`);
                if (btn) btn.style.display = ocultar ? "none" : "";
            };
            setVisTab("mutuales", cfg.ocultarMutuales);
            setVisTab("lote", cfg.ocultarCobranzas);
            setVisTab("profesionales", cfg.ocultarEquipo);

            // Renombrar "Pacientes" -> "Pacientes / Alumnos" si está unificado
            if (cfg.modoKineGym && esFis) {
                const btnPac = tabsBar.querySelector(`button[onclick*="cambiarTabConsultorioCDM('pacientes')"]`);
                const spFull = btnPac?.querySelector(".cons-tab-full");
                if (spFull && !spFull.textContent.includes("Alumnos")) {
                    spFull.textContent = spFull.textContent.replace("Pacientes", "Pacientes / Alumnos");
                }
            }

            if (cfg.modoKineGym && esFis && !tabsBar.querySelector('[data-kg-cons-tab="rutinas"]')) {
                const btnPac = tabsBar.querySelector(`button[onclick*="cambiarTabConsultorioCDM('pacientes')"]`);
                const bRut = document.createElement("button");
                bRut.type = "button";
                bRut.className = `cons-tab ${stKG.tabRutinasActiva ? "active" : ""}`;
                bRut.dataset.kgConsTab = "rutinas";
                bRut.innerHTML = `
                    <span class="cons-tab-ico">🏋️</span>
                    <span class="cons-tab-full">Rutinas y Gym</span>
                    <span class="cons-tab-short">Rutinas</span>
                `;
                bRut.onclick = () => {
                    stKG.tabRutinasActiva = true;
                    window.renderizarConsultorioCompleto();
                };
                if (btnPac) btnPac.insertAdjacentElement("afterend", bRut);
                else tabsBar.appendChild(bRut);
            }

            if (stKG.tabRutinasActiva && cfg.modoKineGym && esFis) {
                const colEsp = typeof colorEspecialidadConsultorio === "function" ? colorEspecialidadConsultorio(esp) : "#0d9488";
                tabsBar.querySelectorAll(".cons-tab").forEach(b => {
                    const esEsta = b.dataset.kgConsTab === "rutinas";
                    b.classList.toggle("active", esEsta);
                    b.style.background = esEsta ? colEsp : "";
                });
                const cuerpo = document.getElementById("consCuerpoTab");
                if (cuerpo) renderTabRutinasUnificadoKG(cuerpo);
                return;
            }
        }

        // 3. Token SÍ/NO + Contador de Sesiones en Agenda (Próximos Pacientes)
        sec.querySelectorAll(".cons-next-card").forEach(card => {
            if (card.dataset.kgEnhanced === "1") return;
            const acts = card.querySelector(".cons-next-actions");
            const selEst = acts?.querySelector('select[onchange*="cambiarEstadoTurnoCons("]');
            const mTid = selEst?.getAttribute("onchange")?.match(/\((\d+)/);
            if (!mTid) return;
            const t = (db.turnos || []).find(x => Number(x.id) === Number(mTid[1]));
            if (!t) return;
            card.dataset.kgEnhanced = "1";

            if (cfg.tokenSiNo && acts) {
                const tieneTok = Boolean(t.tokenEntregado || String(t.token || "").trim());
                const bTok = document.createElement("button");
                bTok.type = "button";
                bTok.className = `kg-tok-mini ${tieneTok ? "is-si" : "is-no"}`;
                bTok.textContent = tieneTok ? "🔑 Token: SÍ" : "🔑 Token: NO";
                bTok.title = "Tocá para cambiar entre Token recibido (SÍ) o pendiente (NO)";
                bTok.onclick = () => kgToggleTokenTurnoDirecto(t.id);
                acts.insertBefore(bTok, acts.children[1] || null);
            }

            if (cfg.contadorSesiones && t.pacienteId) {
                const pac = (db.pacientes || []).find(p => Number(p.id) === Number(t.pacienteId));
                const pk = pac ? obtenerEstadoPackKG(pac) : null;
                if (pk && pk.activo) {
                    const top = card.querySelector(".cons-next-top > div");
                    if (top) {
                        top.insertAdjacentHTML("beforeend", `
                            <div class="kg-pack-box">
                                <span class="badge ${pk.badgeCls}" style="font-size:0.64rem; cursor:pointer;" onclick="abrirModalRenovarPackKG(${pac.id})" title="Tocá para renovar o ajustar sesiones">
                                    🎯 Sesiones: ${pk.usadas}/${pk.total} • Quedan ${pk.quedan}
                                </span>
                            </div>
                        `);
                    }
                }
            }
        });

        // 4. Pestaña Pacientes / Alumnos: Filtros dinámicos + Importar socios Gym + Sesiones + Rutinas
        const tabPacActiva = sec.querySelector('.cons-tab.active[onclick*="\'pacientes\'"]');
        if (tabPacActiva && (cfg.contadorSesiones || cfg.modoKineGym)) {
            const cardPac = sec.querySelector("#consCuerpoTab .cons-card");
            const mapaPac = new Map((db.pacientes || []).map(p => [Number(p.id), p]));

            if (cardPac && cfg.modoKineGym && esFis && !cardPac.querySelector("#kgPacFiltrosBar")) {
                const sociosGymDisp = typeof basePersonas !== "undefined"
                    ? (basePersonas || []).filter(p => p && p.activo !== false && normKG(p.deporte) === "gimnasio").length
                    : 0;
                const bar = document.createElement("div");
                bar.id = "kgPacFiltrosBar";
                bar.className = "kg-pac-bar";
                bar.innerHTML = `
                    <button type="button" class="kg-pac-pill ${stKG.filtroModPac === "TODOS" ? "active" : ""}" onclick="kgSetFiltroModPac('TODOS')">👥 Todos</button>
                    <button type="button" class="kg-pac-pill ${stKG.filtroModPac === "kine" ? "active" : ""}" onclick="kgSetFiltroModPac('kine')">🏥 Solo ${escKG(corta)}</button>
                    <button type="button" class="kg-pac-pill ${stKG.filtroModPac === "gym" ? "active" : ""}" onclick="kgSetFiltroModPac('gym')">🏋️ Solo Gym</button>
                    <button type="button" class="kg-pac-pill ${stKG.filtroModPac === "ambos" ? "active" : ""}" onclick="kgSetFiltroModPac('ambos')">⚡ ${escKG(corta)} + Gym</button>
                    <button type="button" class="kg-pac-pill ${stKG.filtroModPac === "pocas" ? "active" : ""}" onclick="kgSetFiltroModPac('pocas')">⚠️ Quedan ≤ 2 ses.</button>
                    ${sociosGymDisp > 0 ? `<button type="button" class="btn btn-secondary btn-sm" style="margin-left:auto; min-height:28px; font-size:0.72rem;" onclick="kgImportarSociosDeGimnasio()">📥 Importar socios del Gym (${sociosGymDisp})</button>` : ""}
                `;
                const head = cardPac.querySelector(".cons-card-head");
                if (head) head.insertAdjacentElement("afterend", bar);
            }

            const pasaFiltroMod = (pac) => {
                if (stKG.filtroModPac === "TODOS") return true;
                const mod = pac.modalidadKG || "kine";
                if (stKG.filtroModPac === "pocas") {
                    const pk = obtenerEstadoPackKG(pac);
                    return pk.activo && pk.quedan <= 2;
                }
                return mod === stKG.filtroModPac;
            };

            sec.querySelectorAll(".cons-pac-desktop-table tbody tr").forEach(tr => {
                if (tr.dataset.kgPacRow === "1") return;
                const btnHist = tr.querySelector('button[onclick*="abrirHistoriaClinicaPacienteCDM("]');
                const mId = btnHist?.getAttribute("onclick")?.match(/\((\d+)/);
                if (!mId) return;
                const pac = mapaPac.get(Number(mId[1]));
                if (!pac) return;
                tr.dataset.kgPacRow = "1";

                if (cfg.modoKineGym && !pasaFiltroMod(pac)) {
                    tr.style.display = "none";
                    return;
                }

                if (cfg.modoKineGym && esFis && tr.children[0]) {
                    const mInfo = infoModalidadPacKG(pac.modalidadKG);
                    tr.children[0].insertAdjacentHTML("beforeend", `<div style="margin-top:2px;"><span class="badge ${mInfo.cls}" style="font-size:0.62rem;">${mInfo.label}</span></div>`);
                }

                if (cfg.contadorSesiones && tr.children[3]) {
                    const pk = obtenerEstadoPackKG(pac);
                    tr.children[3].insertAdjacentHTML("beforeend", `
                        <div class="kg-pack-box">
                            <span class="badge ${pk.activo ? pk.badgeCls : "badge-celeste"}" style="font-size:0.65rem; cursor:pointer;" onclick="abrirModalRenovarPackKG(${pac.id})" title="Gestionar sesiones / renovar pack">
                                🎯 ${pk.activo ? `${pk.usadas}/${pk.total} • Quedan ${pk.quedan}` : "+ Sesiones"}
                            </span>
                            ${pk.activo ? `<button type="button" class="btn btn-ghost btn-sm" style="min-height:20px; padding:0 5px; font-size:0.66rem;" onclick="sumarUsoPackRapidoKG(${pac.id}, 1)" title="Marcar presente y descontar 1 sesión">✓ -1</button>` : ""}
                        </div>
                    `);
                }

                if (cfg.modoKineGym && esFis && btnHist) {
                    const cantR = (pac.rutinasKine || []).length;
                    const bRut = document.createElement("button");
                    bRut.type = "button";
                    bRut.className = "btn btn-secondary btn-sm";
                    bRut.style.marginLeft = "3px";
                    bRut.textContent = `🏋️ (${cantR})`;
                    bRut.title = "Ver o asignar rutinas a esta persona";
                    bRut.onclick = () => {
                        stKG.pacActivoModal = pac.id;
                        window.abrirSuiteClinicaPacientePro(pac.id);
                        setTimeout(() => renderTabRutinasDentroDePacienteKG(pac.id), 75);
                    };
                    btnHist.insertAdjacentElement("afterend", bRut);
                }
            });

            sec.querySelectorAll(".cons-pac-row-mob").forEach(row => {
                if (row.dataset.kgPacMob === "1") return;
                const info = row.querySelector(".cons-pac-row-info");
                const mId = info?.getAttribute("onclick")?.match(/\((\d+)/);
                if (!mId) return;
                const pac = mapaPac.get(Number(mId[1]));
                if (!pac) return;
                row.dataset.kgPacMob = "1";

                if (cfg.modoKineGym && !pasaFiltroMod(pac)) {
                    row.style.display = "none";
                    return;
                }

                if (cfg.contadorSesiones) {
                    const pk = obtenerEstadoPackKG(pac);
                    if (pk.activo) {
                        info.insertAdjacentHTML("beforeend", `
                            <span class="badge ${pk.badgeCls}" style="font-size:0.61rem; margin-top:3px;" onclick="event.stopPropagation(); abrirModalRenovarPackKG(${pac.id});">
                                🎯 ${pk.usadas}/${pk.total} (Quedan ${pk.quedan})
                            </span>
                        `);
                    }
                }
            });
        }

        // 5. Token SÍ/NO en Cobranzas / Lotes (panel nuevo y tabla clásica)
        if (cfg.tokenSiNo) {
            sec.querySelectorAll('input[onchange*="actualizarTokenCob17("], input[onchange*="actualizarTokenRapidoTurno("]').forEach(inp => {
                if (inp.dataset.kgCobTok === "1") return;
                const onch = inp.getAttribute("onchange") || "";
                const m = onch.match(/\((\d+)/);
                if (!m) return;
                const tid = Number(m[1]);
                const t = (db.turnos || []).find(x => Number(x.id) === tid);
                if (!t) return;
                inp.dataset.kgCobTok = "1";
                const tieneTok = Boolean(t.tokenEntregado || String(t.token || "").trim());
                const btnHTML = `
                    <button type="button" class="kg-tok-mini ${tieneTok ? "is-si" : "is-no"}" onclick="kgToggleTokenTurnoDirecto(${tid})">
                        ${tieneTok ? "✅ Token: SÍ" : "⏳ Token: NO"}
                    </button>
                `;
                if (onch.includes("actualizarTokenCob17") && inp.parentElement) {
                    inp.parentElement.innerHTML = btnHTML;
                } else {
                    inp.insertAdjacentHTML("afterend", btnHTML);
                    inp.remove();
                }
            });
        }
    }

    function conectarHooksProfesionalKG() {
        if (window.__cdmHooksKineGymPro) return;
        inyectarEjerciciosYPlantillasRehabKG();

        // Hook renderizarConsultorioCompleto (blindado: un error en una pestaña nunca desarma la barra ni el modo unificado)
        if (typeof window.renderizarConsultorioCompleto === "function") {
            window.__cdmHooksKineGymPro = true;
            const _origRender = window.renderizarConsultorioCompleto;
            window.renderizarConsultorioCompleto = function () {
                try {
                    _origRender.apply(this, arguments);
                } catch (err) {
                    console.error("⚠️ Error en consultorio.js al renderizar pestaña:", err);
                }
                aplicarMejorasConsultorioKG();
            };
        }

        if (typeof window.cambiarTabConsultorioCDM === "function") {
            const _origTab = window.cambiarTabConsultorioCDM;
            window.cambiarTabConsultorioCDM = function () {
                stKG.tabRutinasActiva = false;
                return _origTab.apply(this, arguments);
            };
        }
        if (typeof window.cambiarEspecialidadFiltroConsultorioCDM === "function") {
            const _origEsp = window.cambiarEspecialidadFiltroConsultorioCDM;
            window.cambiarEspecialidadFiltroConsultorioCDM = function () {
                stKG.tabRutinasActiva = false;
                return _origEsp.apply(this, arguments);
            };
        }

        // Hook Modal de Turno (Token SÍ/NO + persistir SÍ/NO limpio)
        if (typeof window.abrirModalTurnoConsultorio === "function") {
            const _origTurno = window.abrirModalTurnoConsultorio;
            const _origGuardarTurno = window.guardarTurnoConsultorio;

            window.abrirModalTurnoConsultorio = function () {
                const res = _origTurno.apply(this, arguments);
                const cfg = obtenerCfgKG();
                if (cfg.tokenSiNo) {
                    const inpTok = document.getElementById("ctToken");
                    if (inpTok) transformarInputTokenEnSiNoKG(inpTok);
                }
                const mCons = document.getElementById("modalConsultorioProCDM");
                if (mCons) elevarModalAlFrenteKG(mCons, 30);
                return res;
            };

            if (typeof _origGuardarTurno === "function") {
                window.guardarTurnoConsultorio = function (e, idEdit) {
                    const tokVal = (document.getElementById("ctToken")?.value || "").trim();
                    const res = _origGuardarTurno.apply(this, arguments);
                    const cfg = obtenerCfgKG();
                    if (cfg.tokenSiNo) {
                        const db = obtenerDBKG();
                        const t = idEdit
                            ? (db?.turnos || []).find(x => Number(x.id) === Number(idEdit))
                            : db?.turnos?.[db.turnos.length - 1];
                        if (t) {
                            t.tokenEntregado = Boolean(tokVal && tokVal.toUpperCase() !== "NO");
                            t.token = t.tokenEntregado ? "SÍ" : "";
                            guardarDatosConsultorioCDM(db);
                        }
                    }
                    return res;
                };
            }
        }

        // Hook cambiarEstadoTurnoCons -> Descuento automático de sesiones
        if (typeof window.cambiarEstadoTurnoCons === "function") {
            const _origEstado = window.cambiarEstadoTurnoCons;
            window.cambiarEstadoTurnoCons = function (idTurno, nuevoEstado) {
                const res = _origEstado.apply(this, arguments);
                const db = obtenerDBKG();
                const cfg = obtenerCfgKG(db);
                if (!db || !cfg.contadorSesiones) return res;

                const t = (db.turnos || []).find(x => Number(x.id) === Number(idTurno));
                if (!t || !t.pacienteId) return res;
                const pac = (db.pacientes || []).find(p => Number(p.id) === Number(t.pacienteId));
                if (!pac || (Number(pac.packSesionesTotal) || 0) <= 0) return res;

                if (nuevoEstado === "atendido" && !t.packDescontadoKG) {
                    pac.packSesionesUsadas = (Number(pac.packSesionesUsadas) || 0) + 1;
                    t.packDescontadoKG = true;
                    guardarDatosConsultorioCDM(db);
                    const pk = obtenerEstadoPackKG(pac);
                    toastKG(pk.quedan === 0
                        ? `⚠️ ${pac.nombre} llegó a ${pk.usadas}/${pk.total} sesiones (Quedan 0 — renovar).`
                        : `🎯 Sesión descontada de ${pac.nombre}: ${pk.usadas}/${pk.total} (Quedan ${pk.quedan}).`);
                    if (typeof renderizarConsultorioCompleto === "function") renderizarConsultorioCompleto();
                } else if (nuevoEstado !== "atendido" && t.packDescontadoKG) {
                    pac.packSesionesUsadas = Math.max(0, (Number(pac.packSesionesUsadas) || 0) - 1);
                    t.packDescontadoKG = false;
                    guardarDatosConsultorioCDM(db);
                    if (typeof renderizarConsultorioCompleto === "function") renderizarConsultorioCompleto();
                }
                return res;
            };
        }

        // Hook Modal de Paciente (Modalidad dinámica + Sesiones Totales / Usadas)
        if (typeof window.abrirModalPacienteConsultorio === "function") {
            const _origAbrirPac = window.abrirModalPacienteConsultorio;
            const _origGuardarPac = window.guardarPacienteConsultorio;

            window.abrirModalPacienteConsultorio = function (idPac = null) {
                const res = _origAbrirPac.apply(this, arguments);
                const db = obtenerDBKG();
                const cfg = obtenerCfgKG(db);
                if (!db || (!cfg.contadorSesiones && !cfg.modoKineGym)) return res;

                const form = document.querySelector("#modalConsultorioProCDM form");
                if (!form || form.querySelector("#kgPacPackBox")) return res;
                const p = idPac ? (db.pacientes || []).find(x => Number(x.id) === Number(idPac)) : null;
                const esp = p?.especialidad || obtenerEspActivaKG();
                const corta = etiquetaEspCortaKG(esp);

                const box = document.createElement("div");
                box.id = "kgPacPackBox";
                box.style.cssText = "background:rgba(13,148,136,0.08); border:1px solid rgba(13,148,136,0.32); border-radius:12px; padding:0.65rem 0.78rem; margin-bottom:0.75rem;";
                box.innerHTML = `
                    <strong style="display:block; font-size:0.78rem; color:#0f766e; margin-bottom:0.45rem;">🎯 Modalidad y Sesiones del Paciente / Alumno</strong>
                    <div class="grid-4" style="gap:0.45rem;">
                        ${cfg.modoKineGym ? `
                            <div class="field"><label>Modalidad</label>
                                <select id="kgPacMod">
                                    <option value="kine" ${(!p?.modalidadKG || p.modalidadKG === "kine") ? "selected" : ""}>🏥 ${escKG(esp)}</option>
                                    <option value="gym" ${p?.modalidadKG === "gym" ? "selected" : ""}>🏋️ Gimnasio</option>
                                    <option value="ambos" ${p?.modalidadKG === "ambos" ? "selected" : ""}>⚡ ${escKG(corta)} + Gym</option>
                                </select>
                            </div>
                        ` : ""}
                        ${cfg.contadorSesiones ? `
                            <div class="field"><label>Total Sesiones</label><input type="number" id="kgPacPackTot" min="0" max="500" value="${p?.packSesionesTotal ?? ""}" placeholder="Ej: 10"></div>
                            <div class="field"><label>Ya Usadas</label><input type="number" id="kgPacPackUsa" min="0" max="500" value="${p?.packSesionesUsadas ?? 0}"></div>
                            <div class="field"><label>Nota / Orden</label><input type="text" id="kgPacPackNota" value="${escKG(p?.packSesionesNota || "")}" placeholder="Ej: Orden 10 ses."></div>
                        ` : ""}
                    </div>
                `;
                const btnSub = form.querySelector('button[type="submit"]');
                if (btnSub) form.insertBefore(box, btnSub);
                else form.appendChild(box);
                return res;
            };

            window.guardarPacienteConsultorio = function (e, idEdit) {
                const modVal = document.getElementById("kgPacMod")?.value;
                const totRaw = document.getElementById("kgPacPackTot")?.value;
                const usaRaw = document.getElementById("kgPacPackUsa")?.value;
                const notaVal = (document.getElementById("kgPacPackNota")?.value || "").trim();
                const dniVal = (document.getElementById("cpDni")?.value || "").trim();
                const nomVal = (document.getElementById("cpNom")?.value || "").trim();

                const res = _origGuardarPac.apply(this, arguments);

                if (totRaw !== undefined || modVal !== undefined) {
                    const db = obtenerDBKG();
                    let pac = idEdit ? (db?.pacientes || []).find(x => Number(x.id) === Number(idEdit)) : null;
                    if (!pac && db?.pacientes?.length) {
                        pac = [...db.pacientes].reverse().find(x => x.dni === dniVal && x.nombre === nomVal) || db.pacientes[db.pacientes.length - 1];
                    }
                    if (pac) {
                        if (modVal) pac.modalidadKG = modVal;
                        if (totRaw !== undefined) {
                            pac.packSesionesTotal = Math.max(0, Number(totRaw) || 0);
                            pac.packSesionesUsadas = Math.max(0, Number(usaRaw) || 0);
                            pac.packSesionesNota = notaVal;
                        }
                        guardarDatosConsultorioCDM(db);
                        if (typeof renderizarConsultorioCompleto === "function") renderizarConsultorioCompleto();
                    }
                }
                return res;
            };
        }

        // Hooks con js/gimnasio.js: SIEMPRE elevar modales al frente + unificar destinatarios
        if (typeof window.abrirModalCrearRutinaCDM === "function" && !window.__cdmHookOpenRutKG) {
            window.__cdmHookOpenRutKG = true;
            const _origOpenRut = window.abrirModalCrearRutinaCDM;
            const _origCloseRut = window.cerrarModalCrearRutinaCDM;

            window.abrirModalCrearRutinaCDM = function () {
                const res = _origOpenRut.apply(this, arguments);
                const modal = document.getElementById("modalCrearRutinaCDM");
                if (modal) elevarModalAlFrenteKG(modal, 100);

                // Si se abrió desde la pestaña Rutinas y Gym sin paciente fijo,
                // cargar el selector "Persona puntual" con los pacientes/alumnos unificados
                const cfg = obtenerCfgKG();
                if (!stKG.editPacContext && cfg.modoKineGym && estaEnConsultorioVisibleKG()) {
                    const selPer = document.getElementById("modalRutinaPersonaSelect");
                    const db = obtenerDBKG();
                    const esp = obtenerEspActivaKG();
                    if (selPer && db) {
                        const pacs = (db.pacientes || [])
                            .filter(p => normKG(p.especialidad) === normKG(esp))
                            .sort((a, b) => String(a.apellido || "").localeCompare(String(b.apellido || "")));
                        selPer.innerHTML = pacs.length
                            ? pacs.map(p => `<option value="KINE_PAC:${p.id}">👤 ${escKG(p.apellido)}, ${escKG(p.nombre)} — ${infoModalidadPacKG(p.modalidadKG).label}</option>`).join("")
                            : `<option value="">Cargá primero un paciente en Pacientes / Alumnos</option>`;
                    }
                }
                return res;
            };

            if (typeof _origCloseRut === "function") {
                window.cerrarModalCrearRutinaCDM = function () {
                    stKG.editPacContext = null;
                    return _origCloseRut.apply(this, arguments);
                };
            }
        }

        // Elevar siempre el Picker de Base de Ejercicios / Rutinas, Videos y Categorías
        ["abrirModalSelectorBaseEjerciciosCDM", "abrirModalSelectorBaseRutinasCDM", "abrirModalReproductorEjercicio", "abrirModalVideotecaProCDM", "abrirModalCategoriaVisualCDM"].forEach(fnName => {
            if (typeof window[fnName] === "function" && !window[`__cdmWrapZ_${fnName}`]) {
                window[`__cdmWrapZ_${fnName}`] = true;
                const orig = window[fnName];
                window[fnName] = function () {
                    const res = orig.apply(this, arguments);
                    ["modalPickerBaseCDM7", "modalVideoEjercicio", "modalCrearRutinaCDM"].forEach(id => {
                        const el = document.getElementById(id);
                        if (el && !el.classList.contains("hidden")) elevarModalAlFrenteKG(el, 150);
                    });
                    return res;
                };
            }
        });

        if (typeof window.abrirModalAsignarRutinaVisualCDM === "function" && !window.__cdmHookAsigGymKG) {
            window.__cdmHookAsigGymKG = true;
            const _origAsig = window.abrirModalAsignarRutinaVisualCDM;
            window.abrirModalAsignarRutinaVisualCDM = function (idR) {
                const cfg = obtenerCfgKG();
                if (cfg.modoKineGym && estaEnConsultorioVisibleKG()) {
                    abrirModalAsignarBiblioAKinePacKG(idR);
                    return;
                }
                return _origAsig.apply(this, arguments);
            };
        }

        if (typeof window.guardarRutinaDesdeModalCDM === "function" && !window.__cdmHookSaveRutKG) {
            window.__cdmHookSaveRutKG = true;
            const _origSaveRut = window.guardarRutinaDesdeModalCDM;
            window.guardarRutinaDesdeModalCDM = function (e, idEditar) {
                const tipoDest = document.getElementById("modalRutinaTipoDest")?.value || "biblioteca";
                const selPerVal = String(document.getElementById("modalRutinaPersonaSelect")?.value || "");
                const esPacDesdeMain = (!stKG.editPacContext && tipoDest === "persona" && selPerVal.startsWith("KINE_PAC:"));

                if ((stKG.editPacContext && stKG.editPacContext.pacId) || esPacDesdeMain) {
                    e.preventDefault();
                    const pacId = esPacDesdeMain ? Number(selPerVal.replace("KINE_PAC:", "")) : stKG.editPacContext.pacId;
                    const rutId = esPacDesdeMain ? null : stKG.editPacContext.rutId;

                    const filas = document.querySelectorAll("#modalFilasRutinaCDM .ex-builder-row");
                    const ejercicios = Array.from(filas).map(f => {
                        const nom = (f.querySelector(".mr-nombre")?.value || "").trim();
                        if (nom && typeof agregarEjercicioInventadoAlCatalogoCDM === "function") {
                            agregarEjercicioInventadoAlCatalogoCDM(nom, "fuerza_kg", true);
                        }
                        return {
                            nombre: nom,
                            series: f.querySelector(".mr-series")?.value || 3,
                            reps: (f.querySelector(".mr-reps")?.value || "").trim() || "10",
                            peso: (f.querySelector(".mr-peso")?.value || "").trim() || "A ajustar",
                            pausa: (f.querySelector(".mr-pausa")?.value || "").trim() || "60s",
                            forma: (f.querySelector(".mr-forma")?.value || "").trim()
                        };
                    }).filter(ex => ex.nombre);

                    if (!ejercicios.length) {
                        toastKG("⚠️ Agregá al menos un ejercicio.");
                        return;
                    }

                    const db = obtenerDBKG();
                    const pac = (db?.pacientes || []).find(p => Number(p.id) === Number(pacId));
                    if (!pac) return;
                    if (!Array.isArray(pac.rutinasKine)) pac.rutinasKine = [];

                    const obj = {
                        id: rutId || `kg_p_${Date.now()}`,
                        categoriaVisualId: document.getElementById("modalRutinaCatVisual")?.value || "rehabilitacion",
                        objetivo: document.getElementById("modalRutinaObjetivo")?.value || "Rehabilitación / Lesión",
                        nivel: document.getElementById("modalRutinaNivel")?.value || "Intermedio",
                        nombre: (document.getElementById("modalRutinaNombre")?.value || "").trim(),
                        dias: (document.getElementById("modalRutinaDias")?.value || "").trim() || "Semanal",
                        notas: (document.getElementById("modalRutinaNotas")?.value || "").trim(),
                        fecha: hoyKG(),
                        ejercicios
                    };

                    if (rutId) {
                        const idx = pac.rutinasKine.findIndex(x => String(x.id) === String(rutId));
                        if (idx >= 0) pac.rutinasKine[idx] = obj;
                        else pac.rutinasKine.unshift(obj);
                    } else {
                        pac.rutinasKine.unshift(obj);
                    }

                    if (document.getElementById("chkGuardarCopiaBaseRut7")?.checked && typeof baseRutinas !== "undefined") {
                        baseRutinas.unshift({
                            ...JSON.parse(JSON.stringify(obj)),
                            id: Date.now(),
                            esPlantillaBiblioteca: true,
                            esGrupal: false,
                            personaId: null,
                            etiquetaDestino: "📚 Biblioteca"
                        });
                        if (typeof guardarDatosCDM === "function") guardarDatosCDM();
                    }

                    guardarDatosConsultorioCDM(db);
                    stKG.editPacContext = null;
                    if (typeof cerrarModalCrearRutinaCDM === "function") cerrarModalCrearRutinaCDM();
                    toastKG(`✅ Rutina "${obj.nombre}" guardada para ${pac.nombre}.`);

                    if (!document.getElementById("modalSuiteClinicaProCDM")?.classList.contains("hidden") && Number(stKG.pacActivoModal) === Number(pac.id)) {
                        renderTabRutinasDentroDePacienteKG(pac.id);
                    } else if (typeof renderizarConsultorioCompleto === "function") {
                        renderizarConsultorioCompleto();
                    }
                    return;
                }

                return _origSaveRut.apply(this, arguments);
            };
        }

        // Hook Historia Clínica (pestaña Rutinas + Badge único de Sesiones + Token SÍ/NO)
        if (typeof window.abrirSuiteClinicaPacientePro === "function" && !window.__cdmHookClinKG) {
            window.__cdmHookClinKG = true;
            const _origClin = window.abrirSuiteClinicaPacientePro;
            const _origClinTab = window.cambiarTabSuiteClinica;

            const aplicarEnModalClinicaKG = (idPac) => {
                setTimeout(() => {
                    const modal = document.getElementById("modalSuiteClinicaProCDM");
                    if (!modal || modal.classList.contains("hidden")) return;
                    const db = obtenerDBKG();
                    const cfg = obtenerCfgKG(db);
                    const pac = (db?.pacientes || []).find(p => Number(p.id) === Number(idPac));
                    if (!pac) return;

                    sincronizarAtributosBodyKG(cfg);

                    if (cfg.tokenSiNo) {
                        const fiTok = modal.querySelector("#fiTok, #psTok, #geTok");
                        if (fiTok) transformarInputTokenEnSiNoKG(fiTok);
                    }

                    if (cfg.contadorSesiones) {
                        const pk = obtenerEstadoPackKG(pac);
                        const heroSmall = modal.querySelector(".clin-hero small");
                        if (heroSmall) {
                            heroSmall.querySelector(".c17-clin-cupo")?.remove();
                            heroSmall.querySelector(".kg-clin-pack")?.remove();
                            heroSmall.innerHTML = heroSmall.innerHTML.replace(/(?:\s*•\s*)+$/, "");
                            heroSmall.insertAdjacentHTML("beforeend", ` • <span class="kg-clin-pack" style="background:rgba(255,255,255,0.22); padding:2px 9px; border-radius:999px; font-weight:800; cursor:pointer;" onclick="abrirModalRenovarPackKG(${pac.id})" title="Tocá para renovar o editar sesiones">🎯 ${pk.activo ? `Sesiones: ${pk.usadas}/${pk.total} (Quedan ${pk.quedan})` : "+ Cargar Sesiones"}</span>`);
                        }
                    }

                    if (cfg.modoKineGym && esAreaFisicaKG(pac.especialidad)) {
                        const cantR = (pac.rutinasKine || []).length;
                        const tabsBar = modal.querySelector(".clin-tabs");
                        if (tabsBar && !tabsBar.querySelector('[data-np-tab="rutinas_kine"]')) {
                            const bOld = document.createElement("button");
                            bOld.type = "button";
                            bOld.className = "clin-tab";
                            bOld.dataset.npTab = "rutinas_kine";
                            bOld.textContent = `🏋️ Rutinas (${cantR})`;
                            bOld.onclick = () => renderTabRutinasDentroDePacienteKG(pac.id);
                            tabsBar.insertBefore(bOld, tabsBar.children[1] || null);
                        }

                        const proNavMain = modal.querySelector("#clinProNav13 .clin-pronav13-main");
                        if (proNavMain && !proNavMain.querySelector('[data-kg-tab="rutinas_kine"]')) {
                            const bNew = document.createElement("button");
                            bNew.type = "button";
                            bNew.className = "clin-pronav13-mbtn";
                            bNew.dataset.kgTab = "rutinas_kine";
                            bNew.innerHTML = `<i class="ri-dumbbell-line"></i><span class="lbl-full">Rutinas</span><span class="lbl-short">Rutinas</span><span class="clin-pronav13-cnt">${cantR}</span>`;
                            bNew.onclick = () => renderTabRutinasDentroDePacienteKG(pac.id);
                            proNavMain.insertBefore(bNew, proNavMain.children[1] || null);
                        }
                    }
                }, 45);
            };

            window.abrirSuiteClinicaPacientePro = function (idPac) {
                stKG.pacActivoModal = Number(idPac);
                const res = _origClin.apply(this, arguments);
                aplicarEnModalClinicaKG(idPac);
                return res;
            };
            if (typeof _origClinTab === "function") {
                window.cambiarTabSuiteClinica = function () {
                    const res = _origClinTab.apply(this, arguments);
                    if (stKG.pacActivoModal) aplicarEnModalClinicaKG(stKG.pacActivoModal);
                    return res;
                };
            }
        }
    }

    // =====================================================================
    // 12. PORTAL DEL PACIENTE (RUTINAS CON HOMBRECITO 60 FPS + VIDEOS + SESIONES)
    // =====================================================================
    function obtenerPacientePortalVivoKG() {
        const club = typeof obtenerClaveClubActivoCDM === "function"
            ? obtenerClaveClubActivoCDM()
            : (sessionStorage.getItem("cdm_club_activo_id_v1") || "cdm_adelia_maria_principal");
        const ses = typeof obtenerSesionActivaCDM === "function" ? obtenerSesionActivaCDM() : null;
        const params = new URLSearchParams(window.location.search);
        const idBusq = Number(params.get("id") || ses?.personaId || 0);
        const codBusq = String(ses?.codigo || "").toUpperCase();
        try {
            const db = JSON.parse(localStorage.getItem(`cdm_consultorio_suite_v2_${club}`) || "null");
            const p = (db?.pacientes || []).find(x => (idBusq && Number(x.id) === idBusq) || (codBusq && String(x.codigoAcceso || "").toUpperCase() === codBusq));
            return { db, p };
        } catch {
            return { db: null, p: null };
        }
    }

    function aplicarMejorasPortalPacienteKG() {
        const root = document.getElementById("portalPacienteRootCDM");
        if (!root) return;
        const { p } = obtenerPacientePortalVivoKG();
        if (!p) return;
        inyectarCSSKG();

        // 1. Tarjeta de Mis Sesiones (Restantes)
        const pk = obtenerEstadoPackKG(p);
        const aside = root.querySelector(".pp-aside-col");
        if (aside && pk.activo && !aside.querySelector("#ppCardSesionesKG")) {
            const card = document.createElement("div");
            card.id = "ppCardSesionesKG";
            card.className = "pp-card";
            card.innerHTML = `
                <div class="pp-card-head" style="margin-bottom:0.65rem; padding-bottom:0.5rem;">
                    <h3><i class="ri-ticket-2-fill" style="color:#0d9488;"></i> Mis Sesiones</h3>
                    <span class="badge ${pk.badgeCls}">${pk.quedan > 0 ? `Te quedan ${pk.quedan}` : "Completadas"}</span>
                </div>
                <div style="display:flex; justify-content:space-between; font-size:0.82rem; margin-bottom:0.4rem;">
                    <span>Usadas: <b>${pk.usadas} de ${pk.total}</b></span>
                    <span><b>${pk.pct}%</b></span>
                </div>
                <div style="height:9px; background:var(--line, #e2e8f0); border-radius:999px; overflow:hidden; margin-bottom:0.4rem;">
                    <div style="width:${pk.pct}%; height:100%; background:${pk.quedan === 0 ? "#ef4444" : (pk.quedan <= 2 ? "#f59e0b" : "#10b981")}; border-radius:999px;"></div>
                </div>
                ${pk.nota ? `<small style="color:var(--ink-500); font-size:0.73rem;">📌 ${escKG(pk.nota)}</small>` : ""}
            `;
            aside.insertBefore(card, aside.children[1] || null);
        }

        // 2. Rutinas Asignadas con Hombrecito 60 FPS + Videos + PDF
        const ruts = Array.isArray(p.rutinasKine) ? p.rutinasKine : [];
        if (!ruts.length) return;

        const btnEsp = root.querySelector('.pp-tab[onclick*="\'especial\'"]');
        if (btnEsp) {
            const full = btnEsp.querySelector(".pp-lbl-full");
            const sh = btnEsp.querySelector(".pp-lbl-short");
            if (full && full.textContent.includes("Ejercicios")) full.textContent = `Mis Rutinas (${ruts.length})`;
            if (sh && sh.textContent.includes("Ejercicios")) sh.textContent = "Rutinas";
        }

        const esTabEsp = Boolean(btnEsp && btnEsp.classList.contains("active"));
        const body = document.getElementById("ppContenidoTab");
        if (!esTabEsp || !body || body.querySelector("#ppRutinasKineGymCard")) return;

        const box = document.createElement("div");
        box.id = "ppRutinasKineGymCard";
        box.className = "pp-card";
        box.style.marginBottom = "0.95rem";
        box.innerHTML = `
            <div class="pp-card-head">
                <div>
                    <h3><i class="ri-dumbbell-fill" style="color:#0d9488;"></i> Mis Rutinas de Ejercicios (${ruts.length})</h3>
                    <small style="color:var(--ink-500); font-size:0.75rem;">Tocá el hombrecito o ▶ Video para ver la técnica de cada ejercicio</small>
                </div>
            </div>
            <div class="kg-rut-grid">
                ${ruts.map(r => `
                    <div class="kg-rut-card">
                        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:0.4rem;">
                            <div>
                                <strong style="font-size:0.95rem; color:var(--ink-900);">${escKG(r.nombre)}</strong>
                                <small style="display:block; color:var(--ink-500); font-size:0.73rem;">📅 ${escKG(r.dias || "Semanal")} • ${(r.ejercicios || []).length} ejercicio(s)</small>
                            </div>
                            <button type="button" class="btn btn-secondary btn-sm" style="min-height:26px; font-size:0.72rem;" onclick="kgImprimirRutinaPacPDF('${escJsKG(r.id)}', ${p.id})">🖨️ PDF</button>
                        </div>
                        <div style="display:flex; flex-direction:column; gap:0.4rem;">
                            ${(r.ejercicios || []).map((ex, i) => {
                                const vid = typeof buscarVideoDeEjercicioPorNombreCDM === "function" ? buscarVideoDeEjercicioPorNombreCDM(ex.nombre) : null;
                                const miniStick = typeof renderMiniHombrecitoSVG === "function" ? renderMiniHombrecitoSVG(ex.nombre, r.objetivo || "") : "";
                                return `
                                    <div class="kg-ex-item">
                                        ${miniStick}
                                        <div style="flex:1; min-width:0;">
                                            <div style="display:flex; justify-content:space-between; align-items:center; gap:0.35rem;">
                                                <b>${i + 1}. ${escKG(ex.nombre)}</b>
                                                ${vid ? `<button type="button" class="btn btn-primary btn-sm" style="min-height:22px; padding:0 7px; font-size:0.68rem;" onclick="abrirModalReproductorEjercicio(${vid.id})">▶ Video</button>` : ""}
                                            </div>
                                            <small style="display:block; color:var(--ink-500);">${escKG(ex.series)} × ${escKG(ex.reps)}${ex.peso || ex.carga ? ` • ${escKG(ex.peso || ex.carga)}` : ""}${ex.pausa ? ` • Pausa ${escKG(ex.pausa)}` : ""}</small>
                                            ${ex.forma ? `<small style="display:block; color:var(--ink-700); margin-top:2px;">💡 ${escKG(ex.forma)}</small>` : ""}
                                        </div>
                                    </div>
                                `;
                            }).join("")}
                        </div>
                        ${r.notas ? `<div style="font-size:0.76rem; color:var(--ink-700); background:rgba(13,148,136,0.08); padding:0.45rem 0.6rem; border-radius:9px;"><b>📌 Indicaciones:</b> ${escKG(r.notas)}</div>` : ""}
                    </div>
                `).join("")}
            </div>
        `;
        body.prepend(box);
        if (typeof iniciarLoopBiomecanico60FPS === "function") iniciarLoopBiomecanico60FPS();
    }

    function conectarHookPortalKG() {
        if (window.__cdmHookPortalKG || typeof window.renderizarPortalPacienteProCDM !== "function") return;
        window.__cdmHookPortalKG = true;
        const _origPortal = window.renderizarPortalPacienteProCDM;
        window.renderizarPortalPacienteProCDM = function () {
            const res = _origPortal.apply(this, arguments);
            aplicarMejorasPortalPacienteKG();
            return res;
        };
    }

    function iniciarTodoKG() {
        inyectarCSSKG();
        sincronizarAtributosBodyKG();
        conectarHooksProfesionalKG();
        conectarHookPortalKG();
        aplicarMejorasConsultorioKG();
        aplicarMejorasPortalPacienteKG();
    }

    iniciarTodoKG();
    document.addEventListener("DOMContentLoaded", () => {
        iniciarTodoKG();
        setTimeout(iniciarTodoKG, 350);
    });
})();

// =========================================================================
// 13. HABILITAR EL RELOJ ORIGINAL DEL GIMNASIO (#cdmFloatingDropletClock)
//     EN ÁREAS FÍSICAS + GIMNASIO (MODO SIMPLE Y COMPLETO)
// =========================================================================
(function () {
    if (window.__cdmRelojOriginalGymEnKine13) return;
    window.__cdmRelojOriginalGymEnKine13 = true;

    function normRel13(s) {
        return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
    }

    function debeMostrarRelojOriginalEnKineGym() {
        const path = (window.location.pathname || "").toLowerCase();
        if (path.includes("login") || document.body?.classList.contains("login-page")) return false;
        if (document.body?.getAttribute("data-modo-portal") === "paciente") return false;

        const secCons = document.getElementById("cdmSeccionConsultorioGlobal");
        if (!secCons || secCons.classList.contains("hidden")) return false;

        const esp = window.especialidadFiltroConsultorioCDM || "";
        const k = normRel13(esp);
        const esFisica = k
            ? (k.includes("kine") || k.includes("quiro") || k.includes("fisio") || k.includes("trauma") || k.includes("osteo") || k.includes("rehab"))
            : document.body?.getAttribute("data-kg-unified") === "1";
        if (!esFisica) return false;

        let modoKG = document.body?.getAttribute("data-kg-unified") === "1";
        if (!modoKG) {
            try {
                const lic = typeof obtenerLicenciaConfigCDM === "function"
                    ? obtenerLicenciaConfigCDM()
                    : JSON.parse(localStorage.getItem("cdm_licencia_config_v1") || "{}");
                modoKG = Boolean(lic?.configKineGym?.modoKineGym);
            } catch {}
        }
        if (!modoKG && typeof obtenerDatosConsultorioCDM === "function") {
            try { modoKG = Boolean(obtenerDatosConsultorioCDM()?.configKineGym?.modoKineGym); } catch {}
        }
        let tieneGym = false;
        if (typeof obtenerLicenciaConfigCDM === "function") {
            try { tieneGym = Boolean(obtenerLicenciaConfigCDM()?.modulos?.gym); } catch {}
        }
        return modoKG || tieneGym;
    }

    function inyectarCSSDesbloqueoRelojOrig13() {
        let st = document.getElementById("cdmCssDesbloqueoRelojGymOrig13");
        if (!st) {
            st = document.createElement("style");
            st.id = "cdmCssDesbloqueoRelojGymOrig13";
            st.textContent = `
                /* Anula el bloqueo de login.js Bloque 11 únicamente en áreas físicas + Gimnasio */
                html body[data-kg-reloj-orig="1"]:has(#cdmSeccionConsultorioGlobal:not(.hidden)) #cdmFloatingDropletClock,
                html body[data-kg-reloj-orig="1"]:not(.login-page):not([data-modo-portal="paciente"]) #cdmFloatingDropletClock {
                    display: flex !important;
                    visibility: visible !important;
                    opacity: 1 !important;
                    pointer-events: auto !important;
                }
            `;
            document.head.appendChild(st);
        } else if (st !== document.head.lastElementChild) {
            document.head.appendChild(st);
        }
    }

    function enlazarCandadoLoginReloj13() {
        if (typeof window.puedeMostrarseRelojDeportivoCDM === "function" && !window.puedeMostrarseRelojDeportivoCDM.__kgWrapped13) {
            const _origPuede = window.puedeMostrarseRelojDeportivoCDM;
            const wrapped = function () {
                if (debeMostrarRelojOriginalEnKineGym()) return true;
                return _origPuede.apply(this, arguments);
            };
            wrapped.__kgWrapped13 = true;
            window.puedeMostrarseRelojDeportivoCDM = wrapped;
        }
    }

    function sincronizarRelojOriginalGymKG() {
        document.getElementById("cdmRelojKineGymKG")?.remove();
        enlazarCandadoLoginReloj13();

        if (!debeMostrarRelojOriginalEnKineGym()) {
            document.body?.removeAttribute("data-kg-reloj-orig");
            if (typeof window.limpiarRelojSiNoEsDeporteOGymCDM === "function") {
                window.limpiarRelojSiNoEsDeporteOGymCDM();
            }
            return;
        }

        if (typeof window.inyectarEstilosRutinasCompactasYModoSimpleCDM === "function") {
            window.inyectarEstilosRutinasCompactasYModoSimpleCDM();
        }
        inyectarCSSDesbloqueoRelojOrig13();
        document.body?.setAttribute("data-kg-reloj-orig", "1");
        document.body?.removeAttribute("data-reloj-oculto");

        if (typeof window.asegurarGotaRelojitoFlotanteCDM === "function") {
            window.asegurarGotaRelojitoFlotanteCDM();
        }
    }

    ["renderizarConsultorioCompleto", "cambiarEspecialidadFiltroConsultorioCDM", "volverAlInicioDesdeConsultorio"].forEach(fnName => {
        if (typeof window[fnName] === "function" && !window[`__kgClockHook_${fnName}`]) {
            window[`__kgClockHook_${fnName}`] = true;
            const orig = window[fnName];
            window[fnName] = function () {
                let res;
                try { res = orig.apply(this, arguments); }
                finally { sincronizarRelojOriginalGymKG(); }
                return res;
            };
        }
    });

    document.addEventListener("DOMContentLoaded", () => {
        sincronizarRelojOriginalGymKG();
        setTimeout(sincronizarRelojOriginalGymKG, 250);
        setTimeout(sincronizarRelojOriginalGymKG, 700);
        setTimeout(sincronizarRelojOriginalGymKG, 1400);
    });
    setTimeout(sincronizarRelojOriginalGymKG, 200);
})();

// =========================================================================
// 14. AGENDA, PACIENTES Y COBRANZAS MULTI-PROFESIONAL (MISMA SESIÓN)
//     - Separa visualmente y por filtro cada profesional sin bloquear cuentas
//     - Funciona en Kinesiología, Quiropraxia, Psicología, Nutrición y demás
// =========================================================================
(function () {
    if (window.__cdmMultiProfConsultorio14) return;
    window.__cdmMultiProfConsultorio14 = true;

    const PALETA_PROFS_14 = [
        "#0284c7", "#7c3aed", "#d97706", "#db2777",
        "#16a34a", "#dc2626", "#0891b2", "#4f46e5"
    ];
    const COLOR_TITULAR_14 = "#0f766e";

    const stMP = {
        filtro: "TODOS" // "TODOS" | "__TITULAR__" | "<nombre profesional>"
    };

    function esc14(s) {
        return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    }
    function escJs14(s) {
        return esc14(String(s ?? "").replace(/\\/g, "\\\\").replace(/'/g, "\\'"));
    }
    function norm14(s) {
        return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
    }
    function hoy14() {
        return typeof obtenerHoyISO === "function" ? obtenerHoyISO() : new Date().toISOString().split("T")[0];
    }
    function fmt14(n) {
        return "$" + Math.round(Number(n) || 0).toLocaleString("es-AR");
    }

    function obtenerEspActiva14() {
        const profs = typeof obtenerEspecialidadesHabilitadasConsultorioCDM === "function"
            ? obtenerEspecialidadesHabilitadasConsultorioCDM()
            : [];
        const act = window.especialidadFiltroConsultorioCDM;
        if (act && act !== "TODAS" && profs.some(pr => norm14(pr.clave) === norm14(act))) {
            return profs.find(pr => norm14(pr.clave) === norm14(act)).clave;
        }
        return profs[0]?.clave || "Consultorio";
    }

    function obtenerProfsEsp14(db, esp) {
        return (db?.profesionales || []).filter(pr => pr && norm14(pr.especialidad) === norm14(esp));
    }

    function inicialesProf14(nombre) {
        const limpio = String(nombre || "")
            .replace(/^(lic\.?|dr\.?|dra\.?|klgo\.?|klga\.?|prof\.?|mg\.?|esp\.?)\s+/i, "")
            .trim();
        if (!limpio) return "TIT";
        const partes = limpio.split(/\s+/).filter(Boolean);
        if (partes.length >= 2) return (partes[0][0] + partes[1][0]).toUpperCase();
        return limpio.slice(0, 2).toUpperCase();
    }

    function colorProf14(nombre, profsEsp) {
        if (!norm14(nombre)) return COLOR_TITULAR_14;
        const idx = (profsEsp || []).findIndex(pr => norm14(pr.nombre) === norm14(nombre));
        if (idx >= 0 && profsEsp[idx].color) return profsEsp[idx].color;
        return PALETA_PROFS_14[(idx >= 0 ? idx : 0) % PALETA_PROFS_14.length];
    }

    function coincideProf14(valorCampo, filtro = stMP.filtro) {
        if (!filtro || filtro === "TODOS") return true;
        if (filtro === "__TITULAR__") return !norm14(valorCampo);
        return norm14(valorCampo) === norm14(filtro);
    }

    function labelProf14(valorCampo) {
        return String(valorCampo || "").trim() || "Titular";
    }

    function inyectarCSSMultiProf14() {
        if (document.getElementById("cdmCssMultiProf14")) return;
        const st = document.createElement("style");
        st.id = "cdmCssMultiProf14";
        st.textContent = `
            .mp14-bar {
                display: flex; align-items: center; gap: 0.4rem; flex-wrap: wrap;
                background: var(--surface-solid, #ffffff);
                border: 1.5px solid var(--line-strong, #cbd5e1);
                border-radius: 15px; padding: 0.5rem 0.72rem;
            }
            .mp14-lbl {
                font-size: 0.69rem; font-weight: 800; text-transform: uppercase;
                color: var(--ink-500, #64748b); letter-spacing: 0.03em; margin-right: 2px;
            }
            .mp14-pill {
                border: 1.5px solid var(--line-strong, #cbd5e1);
                background: var(--surface-subtle, #f8fafc);
                color: var(--ink-800, #1e293b);
                border-radius: 999px; padding: 0.3rem 0.72rem;
                font-size: 0.75rem; font-weight: 800; cursor: pointer;
                display: inline-flex; align-items: center; gap: 0.36rem;
                transition: all 0.14s ease;
            }
            .mp14-pill:hover { border-color: #0284c7; }
            .mp14-pill.active {
                color: #ffffff !important;
                box-shadow: 0 4px 12px rgba(15, 23, 42, 0.22);
            }
            .mp14-dot {
                width: 9px; height: 9px; border-radius: 50%; flex-shrink: 0;
                border: 1px solid rgba(255, 255, 255, 0.5);
            }
            .mp14-tag {
                display: inline-flex; align-items: center; gap: 0.25rem;
                font-size: 0.64rem; font-weight: 800; color: #ffffff;
                padding: 1px 7px; border-radius: 999px; line-height: 1.45;
                white-space: nowrap;
            }
            .mp14-slot-tag {
                font-size: 0.64rem; font-weight: 900; color: #ffffff;
                padding: 0 5px; border-radius: 999px;
            }
        `;
        document.head.appendChild(st);
    }

    window.mp14CambiarProfesional = function (valor, irATab = null) {
        stMP.filtro = valor || "TODOS";
        if (irATab && typeof window.cambiarTabConsultorioCDM === "function") {
            window.cambiarTabConsultorioCDM(irATab);
            return;
        }
        if (typeof window.renderizarConsultorioCompleto === "function") {
            window.renderizarConsultorioCompleto();
        }
    };

    // =====================================================================
    // 1. BARRA DE FILTRO POR PROFESIONAL (VISIBLE SI HAY >= 1 COLEGAS)
    // =====================================================================
    function renderizarBarraProfesionales14(sec, db, esp, profsEsp) {
        sec.querySelector("#mp14ProfFilterBar")?.remove();
        if (!profsEsp.length) {
            stMP.filtro = "TODOS";
            return;
        }

        if (stMP.filtro !== "TODOS" && stMP.filtro !== "__TITULAR__" && !profsEsp.some(pr => norm14(pr.nombre) === norm14(stMP.filtro))) {
            stMP.filtro = "TODOS";
        }

        const hoy = hoy14();
        const turnosAct = (db.turnos || []).filter(t => t && t.estado !== "cancelado" && t.estado !== "atendido" && t.fecha >= hoy && norm14(t.especialidad) === norm14(esp));
        const cantTodos = turnosAct.length;
        const cantTit = turnosAct.filter(t => !norm14(t.profesional)).length;

        const bar = document.createElement("div");
        bar.id = "mp14ProfFilterBar";
        bar.className = "mp14-bar";
        bar.innerHTML = `
            <span class="mp14-lbl">👨‍⚕️ Profesional:</span>
            <button type="button" class="mp14-pill ${stMP.filtro === "TODOS" ? "active" : ""}"
                style="${stMP.filtro === "TODOS" ? "background:#0f172a; border-color:#0f172a;" : ""}"
                onclick="mp14CambiarProfesional('TODOS')">
                👥 Todos (${cantTodos})
            </button>
            <button type="button" class="mp14-pill ${stMP.filtro === "__TITULAR__" ? "active" : ""}"
                style="${stMP.filtro === "__TITULAR__" ? `background:${COLOR_TITULAR_14}; border-color:${COLOR_TITULAR_14};` : ""}"
                onclick="mp14CambiarProfesional('__TITULAR__')">
                <span class="mp14-dot" style="background:${stMP.filtro === "__TITULAR__" ? "#ffffff" : COLOR_TITULAR_14};"></span>
                Titular (${cantTit})
            </button>
            ${profsEsp.map(pr => {
                const col = colorProf14(pr.nombre, profsEsp);
                const act = norm14(stMP.filtro) === norm14(pr.nombre);
                const cant = turnosAct.filter(t => norm14(t.profesional) === norm14(pr.nombre)).length;
                return `
                    <button type="button" class="mp14-pill ${act ? "active" : ""}"
                        style="${act ? `background:${col}; border-color:${col};` : ""}"
                        onclick="mp14CambiarProfesional('${escJs14(pr.nombre)}')">
                        <span class="mp14-dot" style="background:${act ? "#ffffff" : col};"></span>
                        ${esc14(pr.nombre)} (${cant})
                    </button>
                `;
            }).join("")}
        `;

        const tabsBar = sec.querySelector(".cons-tabs");
        if (tabsBar) tabsBar.insertAdjacentElement("afterend", bar);
    }

    // =====================================================================
    // 2. AGENDA: CALENDARIO + ALARMAS 24HS + PRÓXIMOS PACIENTES POR PROFESIONAL
    // =====================================================================
    function aplicarFiltroAgenda14(sec, db, esp, profsEsp) {
        if (!profsEsp.length) return;
        const turnosEsp = (db.turnos || []).filter(t => t && t.estado !== "cancelado" && norm14(t.especialidad) === norm14(esp));
        const turnosFilt = turnosEsp.filter(t => coincideProf14(t.profesional));
        const ahora = Date.now();
        const hoy = hoy14();

        const diasConAlarma = new Set();
        turnosFilt.forEach(t => {
            if (t.estado === "atendido" || t.aviso24hEnviado || !t.fecha) return;
            const [y, m, d] = t.fecha.split("-").map(Number);
            const [hh, mm] = String(t.hora || "09:00").split(":").map(Number);
            const dt = new Date(y, m - 1, d, isNaN(hh) ? 9 : hh, isNaN(mm) ? 0 : mm);
            const diff = (dt.getTime() - ahora) / 3600000;
            if (diff > -0.5 && diff <= 26) diasConAlarma.add(t.fecha);
        });

        sec.querySelectorAll('.cons-cal-day[onclick*="seleccionarDiaCalendarioCons("]').forEach(btn => {
            const mIso = btn.getAttribute("onclick")?.match(/'(\d{4}-\d{2}-\d{2})'/);
            if (!mIso) return;
            const iso = mIso[1];
            const diaNum = parseInt(iso.slice(8, 10), 10);
            const delDia = turnosFilt
                .filter(t => t.fecha === iso)
                .sort((a, b) => String(a.hora || "").localeCompare(String(b.hora || "")));
            const bell = diasConAlarma.has(iso) ? `<span title="Aviso WA 24hs pendiente">🔔</span>` : "";
            const colCont = stMP.filtro === "TODOS" ? "var(--cons-p, #0284c7)" : colorProf14(stMP.filtro === "__TITULAR__" ? "" : stMP.filtro, profsEsp);

            btn.innerHTML = `
                <div class="cons-cal-day-num">
                    <span>${diaNum}</span>
                    <span style="display:inline-flex; align-items:center; gap:2px; font-size:0.65rem; color:${colCont};">${bell}${delDia.length || ""}</span>
                </div>
                ${delDia.slice(0, 3).map(t => {
                    const col = colorProf14(t.profesional, profsEsp);
                    const inic = inicialesProf14(t.profesional);
                    const pref = stMP.filtro === "TODOS" ? `[${inic}] ` : "";
                    return `<div class="cons-cal-chip" style="background:${col} !important;" title="${esc14(t.hora || "")} ${esc14(t.pacienteNombre)} — ${esc14(labelProf14(t.profesional))}">${esc14(t.hora || "")} ${pref}${esc14(String(t.pacienteNombre || "Turno").split(" ")[0])}</div>`;
                }).join("")}
                ${delDia.length > 3 ? `<div class="cons-cal-more">+${delDia.length - 3} más</div>` : ""}
            `;
        });

        const alarmCard = sec.querySelector(".cons-alarm24-card");
        if (alarmCard) {
            let visAlarm = 0;
            alarmCard.querySelectorAll(".cons-alarm24-item").forEach(item => {
                const mTid = item.querySelector('button[onclick*="enviarAlarma24hTurnoWA("]')?.getAttribute("onclick")?.match(/\((\d+)/);
                if (!mTid) return;
                const t = turnosEsp.find(x => Number(x.id) === Number(mTid[1]));
                if (!t) return;
                const ok = coincideProf14(t.profesional);
                item.style.display = ok ? "" : "none";
                if (ok) {
                    visAlarm++;
                    if (stMP.filtro === "TODOS" && !item.querySelector(".mp14-tag")) {
                        const col = colorProf14(t.profesional, profsEsp);
                        item.querySelector("strong")?.insertAdjacentHTML("beforeend", ` <span class="mp14-tag" style="background:${col};">${esc14(inicialesProf14(t.profesional))}</span>`);
                    }
                }
            });
            if (visAlarm === 0) alarmCard.style.display = "none";
        }

        const sideCard = Array.from(sec.querySelectorAll(".cons-side-col .cons-card")).find(c => c.querySelector(".cons-next-card") || /Pr[oó]ximos\s+Pacientes/i.test(c.textContent || ""));
        if (!sideCard) return;

        const listBox = sideCard.querySelector("div[style*='flex-direction:column']");
        const idsPresentes = new Set();
        let visibles = 0;

        sideCard.querySelectorAll(".cons-next-card").forEach(card => {
            const selEst = card.querySelector('select[onchange*="cambiarEstadoTurnoCons("]');
            const mTid = selEst?.getAttribute("onchange")?.match(/\((\d+)/);
            if (!mTid) return;
            const tid = Number(mTid[1]);
            const t = turnosEsp.find(x => Number(x.id) === tid);
            if (!t) return;

            const col = colorProf14(t.profesional, profsEsp);
            const ok = coincideProf14(t.profesional);
            card.style.display = ok ? "" : "none";

            if (ok) {
                idsPresentes.add(tid);
                visibles++;
                card.style.borderLeftColor = col;
                const topDiv = card.querySelector(".cons-next-top > div");
                if (topDiv && !topDiv.querySelector(".mp14-tag")) {
                    topDiv.querySelector("strong")?.insertAdjacentHTML("beforeend", ` <span class="mp14-tag" style="background:${col}; margin-left:4px;">👨‍⚕️ ${esc14(labelProf14(t.profesional))}</span>`);
                }
            }
        });

        if (stMP.filtro !== "TODOS" && listBox) {
            const extras = turnosFilt
                .filter(t => t.fecha >= hoy && t.estado !== "atendido" && !idsPresentes.has(Number(t.id)))
                .sort((a, b) => `${a.fecha} ${a.hora}`.localeCompare(`${b.fecha} ${b.hora}`))
                .slice(0, 12);

            let licKG14 = {};
            try {
                licKG14 = typeof obtenerLicenciaConfigCDM === "function"
                    ? obtenerLicenciaConfigCDM()
                    : JSON.parse(localStorage.getItem("cdm_licencia_config_v1") || "{}");
            } catch {}
            const cfgKG = (licKG14?.configKineGym && typeof licKG14.configKineGym === "object")
                ? licKG14.configKineGym
                : (db.configKineGym || {});

            extras.forEach(t => {
                const col = colorProf14(t.profesional, profsEsp);
                const estBadge = t.estado === "confirmado" ? "badge-celeste" : "badge-warn";
                const tieneTok = Boolean(t.tokenEntregado || String(t.token || "").trim());
                const [y, m, d] = String(t.fecha || "").split("-");
                const fTxt = d ? `${d}/${m}/${y}` : t.fecha;
                listBox.insertAdjacentHTML("beforeend", `
                    <div class="cons-next-card" style="border-left-color:${col};">
                        <div class="cons-next-top">
                            <div style="min-width:0;">
                                <strong style="font-size:0.92rem; display:block;">
                                    👤 ${esc14(t.pacienteNombre)}
                                    <span class="mp14-tag" style="background:${col}; margin-left:4px;">👨‍⚕️ ${esc14(labelProf14(t.profesional))}</span>
                                </strong>
                                <small style="color:var(--ink-600); display:block; margin-top:2px;">
                                    📅 <b>${esc14(fTxt)}</b> • ⏰ <b>${esc14(t.hora)} hs</b> • ${esc14(t.mutualNombre || "Particular")}
                                </small>
                            </div>
                            <span class="badge ${estBadge}" style="text-transform:capitalize; flex-shrink:0;">${esc14(t.estado)}</span>
                        </div>
                        <div class="cons-next-actions">
                            <select style="width:auto; min-height:27px; font-size:0.71rem; padding:0 5px;" onchange="cambiarEstadoTurnoCons(${t.id}, this.value)">
                                <option value="pendiente" ${t.estado === "pendiente" ? "selected" : ""}>🟡 Pendiente</option>
                                <option value="confirmado" ${t.estado === "confirmado" ? "selected" : ""}>🔵 Confirmado</option>
                                <option value="atendido">🟢 Atendido</option>
                                <option value="cancelado">🔴 Cancelado</option>
                            </select>
                            ${cfgKG.tokenSiNo ? `<button type="button" class="kg-tok-mini ${tieneTok ? "is-si" : "is-no"}" onclick="kgToggleTokenTurnoDirecto(${t.id})">${tieneTok ? "🔑 Token: SÍ" : "🔑 Token: NO"}</button>` : ""}
                            ${t.pacienteId ? `<button type="button" class="btn btn-secondary btn-sm" style="min-height:27px; font-size:0.71rem;" onclick="abrirHistoriaClinicaPacienteCDM(${t.pacienteId})">🩺 Ficha</button>` : ""}
                            <button type="button" class="btn btn-whatsapp btn-sm" style="min-height:27px; font-size:0.71rem;" onclick="enviarAlarma24hTurnoWA(${t.id})">📲 WA</button>
                            <button type="button" class="btn btn-ghost btn-sm" style="min-height:27px; font-size:0.71rem;" onclick="abrirModalTurnoConsultorio(${t.id})">✏️</button>
                            <button type="button" class="btn btn-danger btn-sm" style="min-height:27px; font-size:0.71rem;" onclick="eliminarTurnoCons(${t.id})">🗑️</button>
                        </div>
                    </div>
                `);
                visibles++;
            });
        }

        const badgeCount = sideCard.querySelector(".cons-card-head .badge");
        if (badgeCount) badgeCount.textContent = `${visibles} activo(s)`;
        const headTit = sideCard.querySelector(".cons-card-head h3");
        if (headTit && stMP.filtro !== "TODOS") {
            headTit.textContent = `🌟 Próximos — ${stMP.filtro === "__TITULAR__" ? "Titular" : stMP.filtro}`;
        }
        if (visibles === 0 && listBox && !listBox.querySelector(".mp14-empty-next")) {
            listBox.insertAdjacentHTML("beforeend", `<div class="empty-box mp14-empty-next" style="padding:1.2rem; font-size:0.8rem;">Sin turnos próximos para <b>${esc14(stMP.filtro === "__TITULAR__" ? "Titular" : stMP.filtro)}</b>.</div>`);
        }
    }

    // =====================================================================
    // 3. PACIENTES: BADGE Y FILTRO POR PROFESIONAL A CARGO
    // =====================================================================
    function aplicarFiltroPacientes14(sec, db, esp, profsEsp) {
        if (!profsEsp.length) return;
        const pacsEsp = (db.pacientes || []).filter(p => p && norm14(p.especialidad) === norm14(esp));
        const mapaPac = new Map(pacsEsp.map(p => [Number(p.id), p]));
        let visPC = 0;

        sec.querySelectorAll(".cons-pac-desktop-table tbody tr").forEach(tr => {
            const btnHist = tr.querySelector('button[onclick*="abrirHistoriaClinicaPacienteCDM("]');
            const mId = btnHist?.getAttribute("onclick")?.match(/\((\d+)/);
            if (!mId) return;
            const pac = mapaPac.get(Number(mId[1]));
            if (!pac) return;

            const ok = coincideProf14(pac.profesionalAsignado);
            if (!ok) {
                tr.style.display = "none";
                return;
            }
            if (tr.style.display !== "none") visPC++;

            if (tr.children[0] && !tr.children[0].querySelector(".mp14-tag")) {
                const col = colorProf14(pac.profesionalAsignado, profsEsp);
                tr.children[0].insertAdjacentHTML("beforeend", `<div style="margin-top:2px;"><span class="mp14-tag" style="background:${col};">👨‍⚕️ ${esc14(labelProf14(pac.profesionalAsignado))}</span></div>`);
            }
        });

        sec.querySelectorAll(".cons-pac-row-mob").forEach(row => {
            const info = row.querySelector(".cons-pac-row-info");
            const mId = info?.getAttribute("onclick")?.match(/\((\d+)/);
            if (!mId) return;
            const pac = mapaPac.get(Number(mId[1]));
            if (!pac) return;

            if (!coincideProf14(pac.profesionalAsignado)) {
                row.style.display = "none";
                return;
            }
            if (info && !info.querySelector(".mp14-tag")) {
                const col = colorProf14(pac.profesionalAsignado, profsEsp);
                info.querySelector(".cons-pac-row-top")?.insertAdjacentHTML("beforeend", `<span class="mp14-tag" style="background:${col};">${esc14(inicialesProf14(pac.profesionalAsignado))}</span>`);
            }
        });

        if (stMP.filtro !== "TODOS") {
            const h3 = sec.querySelector("#consCuerpoTab .cons-card-head h3");
            if (h3) {
                const nomF = stMP.filtro === "__TITULAR__" ? "Titular" : stMP.filtro;
                h3.textContent = `👥 Pacientes de ${nomF} (${visPC})`;
            }
        }
    }

    // =====================================================================
    // 4. COBRANZAS Y LOTES: FILTRO + RECÁLCULO EXACTO DE KPIS POR PROFESIONAL
    // =====================================================================
    function aplicarFiltroCobranzas14(sec, db, esp, profsEsp) {
        const root = sec.querySelector("#c17CobranzaRoot");
        if (!root || !profsEsp.length) return;

        const mapaTurnos = new Map((db.turnos || []).map(t => [Number(t.id), t]));
        const turnosVisibles = [];

        const extraerTid = (el) => {
            const btn = el.querySelector('[onclick*="abrirModalDetalleCobroTurno17("], [onchange*="toggleCheckCobranza17("], [onclick*="eliminarTurnoDesdeCobranza17("]');
            const attr = btn?.getAttribute("onclick") || btn?.getAttribute("onchange") || "";
            const m = attr.match(/\((\d+)/);
            return m ? Number(m[1]) : null;
        };

        root.querySelectorAll(".c17-desk-table tbody tr").forEach(tr => {
            const tid = extraerTid(tr);
            if (!tid) return;
            const t = mapaTurnos.get(tid);
            if (!t) return;
            const ok = coincideProf14(t.profesional);
            tr.style.display = ok ? "" : "none";
            if (ok) {
                turnosVisibles.push(t);
                if (tr.children[1] && !tr.children[1].querySelector(".mp14-tag")) {
                    const col = colorProf14(t.profesional, profsEsp);
                    tr.children[1].insertAdjacentHTML("beforeend", `<div style="margin-top:2px;"><span class="mp14-tag" style="background:${col};">👨‍⚕️ ${esc14(labelProf14(t.profesional))}</span></div>`);
                }
            }
        });

        root.querySelectorAll(".c17-mob-cards .cons-lote-row-mob").forEach(card => {
            const tid = extraerTid(card);
            if (!tid) return;
            const t = mapaTurnos.get(tid);
            if (!t) return;
            const ok = coincideProf14(t.profesional);
            card.style.display = ok ? "" : "none";
            if (ok && !card.querySelector(".mp14-tag")) {
                const col = colorProf14(t.profesional, profsEsp);
                card.querySelector("strong")?.insertAdjacentHTML("afterend", ` <span class="mp14-tag" style="background:${col};">${esc14(inicialesProf14(t.profesional))}</span>`);
            }
        });

        if (stMP.filtro !== "TODOS" && root.querySelector(".c17-desk-table")) {
            let totCob = 0, totPend = 0, totDesc = 0, faltanTok = 0, completos = 0;
            turnosVisibles.forEach(t => {
                const esPart = Number(t.valorParticular || 0) > 0 && Number(t.valorMutual || 0) === 0;
                const montoCons = esPart ? (Number(t.valorParticular) || 0) : (Number(t.coseguro) || 0);
                const valOS = esPart ? 0 : (Number(t.valorMutual) || 0);
                const pct = esPart ? 0 : (Number(t.descuentoColegioPct) || 0);
                const desc = Math.round(valOS * (pct / 100));
                const netoOS = Math.max(0, valOS - desc);
                const sinCargo = Boolean(t.sinCargo);
                const cosCob = !sinCargo && montoCons > 0 && Boolean(t.coseguroCobrado);
                const osCob = !sinCargo && valOS > 0 && Boolean(t.mutualCobrada);
                const tokOk = Boolean(t.tokenEntregado || String(t.token || "").trim());

                totCob += (cosCob ? montoCons : 0) + (osCob ? netoOS : 0);
                totPend += (!sinCargo && montoCons > 0 && !cosCob ? montoCons : 0) + (!sinCargo && valOS > 0 && !osCob ? netoOS : 0);
                totDesc += desc;
                if (!esPart && !tokOk) faltanTok++;
                if (sinCargo || ((montoCons > 0 || valOS > 0) && (montoCons <= 0 || cosCob) && (valOS <= 0 || osCob))) completos++;
            });

            const kpis = root.querySelectorAll(".c17-kpi-5 .cons-kpi strong");
            if (kpis.length >= 5) {
                kpis[0].textContent = fmt14(totCob);
                kpis[1].textContent = fmt14(totPend);
                kpis[2].textContent = `-${fmt14(totDesc)}`;
                kpis[3].textContent = `${completos} / ${turnosVisibles.length}`;
                kpis[4].textContent = String(faltanTok);
            }
            const h3 = root.querySelector(".cons-card-head h3");
            if (h3) {
                const nomF = stMP.filtro === "__TITULAR__" ? "Titular" : stMP.filtro;
                h3.textContent = `💳 Cobranzas de ${nomF}`;
            }
        }
    }

    // =====================================================================
    // 5. ACCESOS RÁPIDOS EN PESTAÑA PROFESIONALES ("VER AGENDA" / "PACIENTES")
    // =====================================================================
    function enriquecerTabProfesionales14(sec, db, esp, profsEsp) {
        const tabProfActiva = sec.querySelector('.cons-tab.active[onclick*="\'profesionales\'"]');
        if (!tabProfActiva || !profsEsp.length) return;

        sec.querySelectorAll("#consCuerpoTab .cons-mut-card").forEach((card, idx) => {
            const pr = profsEsp[idx];
            if (!pr || card.querySelector(".mp14-prof-quick")) return;
            const col = colorProf14(pr.nombre, profsEsp);
            card.style.borderTop = `4px solid ${col}`;

            const cantPacs = (db.pacientes || []).filter(p => norm14(p.especialidad) === norm14(esp) && norm14(p.profesionalAsignado) === norm14(pr.nombre)).length;
            const row = document.createElement("div");
            row.className = "mp14-prof-quick";
            row.style.cssText = "display:flex; gap:0.35rem; margin-top:4px;";
            row.innerHTML = `
                <button type="button" class="btn btn-primary btn-sm" style="flex:1; background:${col}; border-color:${col};" onclick="mp14CambiarProfesional('${escJs14(pr.nombre)}', 'agenda')">📅 Ver Agenda</button>
                <button type="button" class="btn btn-secondary btn-sm" style="flex:1;" onclick="mp14CambiarProfesional('${escJs14(pr.nombre)}', 'pacientes')">👥 Pacientes (${cantPacs})</button>
            `;
            const btnDel = card.querySelector('button[onclick*="eliminarProfesionalCons("]');
            if (btnDel) btnDel.insertAdjacentElement("beforebegin", row);
            else card.appendChild(row);
        });
    }

    // =====================================================================
    // 6. MODAL DE TURNO Y MODAL DE PACIENTE (PRE-SELECCIÓN + SLOTS POR PROF)
    // =====================================================================
    function refrescarSlotsModalTurno14(espDef) {
        const modal = document.getElementById("modalConsultorioProCDM");
        if (!modal || modal.classList.contains("hidden")) return;
        const db = typeof obtenerDatosConsultorioCDM === "function" ? obtenerDatosConsultorioCDM() : null;
        if (!db) return;
        const profsEsp = obtenerProfsEsp14(db, espDef);
        if (!profsEsp.length) return;

        const fecha = document.getElementById("ctFecha")?.value || hoy14();
        const profSel = document.getElementById("ctProf")?.value || "";
        const delDia = (db.turnos || [])
            .filter(x => x && norm14(x.especialidad) === norm14(espDef) && x.fecha === fecha && x.estado !== "cancelado")
            .sort((a, b) => String(a.hora || "").localeCompare(String(b.hora || "")));

        const propios = delDia.filter(x => norm14(x.profesional) === norm14(profSel));
        const otros = delDia.filter(x => norm14(x.profesional) !== norm14(profSel));

        let bar = modal.querySelector(".cons-day-slots-bar");
        if (!bar) {
            bar = document.createElement("div");
            bar.className = "cons-day-slots-bar";
            const form = modal.querySelector("form");
            if (form) form.insertAdjacentElement("beforebegin", bar);
        }

        const nomSel = labelProf14(profSel);
        const colSel = colorProf14(profSel, profsEsp);

        bar.innerHTML = `
            <strong style="color:${colSel};">⏰ Agenda de ${esc14(nomSel)} (${propios.length}):</strong>
            ${propios.length === 0
                ? `<span style="color:#059669; font-weight:700;">Libre todo el día ✓</span>`
                : propios.map(x => `
                    <button type="button" class="cons-slot-chip" style="border-color:${colSel};" onclick="abrirModalTurnoConsultorio(${x.id})">
                        ${esc14(x.hora)} ${esc14(String(x.pacienteNombre || "").split(" ")[0])}
                    </button>
                `).join("")}
            ${otros.length > 0 ? `
                <div style="width:100%; display:flex; gap:0.3rem; flex-wrap:wrap; align-items:center; margin-top:4px; padding-top:4px; border-top:1px dashed var(--line); font-size:0.69rem; color:var(--ink-500);">
                    <span>Otros profesionales ese día:</span>
                    ${otros.map(x => {
                        const cO = colorProf14(x.profesional, profsEsp);
                        return `<span class="cons-slot-chip" style="opacity:0.85; padding:0.12rem 0.45rem;" onclick="abrirModalTurnoConsultorio(${x.id})">${esc14(x.hora)} <span class="mp14-slot-tag" style="background:${cO};">${esc14(inicialesProf14(x.profesional))}</span> ${esc14(String(x.pacienteNombre || "").split(" ")[0])}</span>`;
                    }).join("")}
                </div>
            ` : ""}
        `;
    }

    function ordenarPacientesModalTurnoPorProf14(espDef) {
        const selPac = document.getElementById("ctPacId");
        const selProf = document.getElementById("ctProf");
        if (!selPac || !selProf) return;
        const db = obtenerDatosConsultorioCDM();
        const profsEsp = obtenerProfsEsp14(db, espDef);
        if (!profsEsp.length) return;

        const valActual = selPac.value;
        const profSel = selProf.value || "";
        const pacsEsp = (db.pacientes || [])
            .filter(p => norm14(p.especialidad) === norm14(espDef))
            .sort((a, b) => String(a.apellido || "").localeCompare(String(b.apellido || "")));

        const propios = pacsEsp.filter(p => norm14(p.profesionalAsignado) === norm14(profSel));
        const otros = pacsEsp.filter(p => norm14(p.profesionalAsignado) !== norm14(profSel));

        const optPac = (p) => `<option value="${p.id}">${esc14(p.apellido)}, ${esc14(p.nombre)} (DNI ${esc14(p.dni || "-")}) • [${esc14(inicialesProf14(p.profesionalAsignado))}]</option>`;

        selPac.innerHTML = `<option value="">-- Nuevo / Escribir nombre --</option>`
            + (propios.length ? `<optgroup label="⭐ Pacientes de ${esc14(labelProf14(profSel))} (${propios.length})">${propios.map(optPac).join("")}</optgroup>` : "")
            + (otros.length ? `<optgroup label="👥 Otros pacientes de ${esc14(espDef)} (${otros.length})">${otros.map(optPac).join("")}</optgroup>` : "");

        if (valActual) selPac.value = valActual;
    }

    // =====================================================================
    // 7. ENGANCHES CON CONSULTORIO.JS
    // =====================================================================
    function aplicarMultiProfCompleto14() {
        const sec = document.getElementById("cdmSeccionConsultorioGlobal");
        if (!sec || sec.classList.contains("hidden")) return;
        if (typeof obtenerDatosConsultorioCDM !== "function") return;

        inyectarCSSMultiProf14();
        const db = obtenerDatosConsultorioCDM();
        const esp = obtenerEspActiva14();
        const profsEsp = obtenerProfsEsp14(db, esp);

        renderizarBarraProfesionales14(sec, db, esp, profsEsp);
        if (!profsEsp.length) return;

        aplicarFiltroAgenda14(sec, db, esp, profsEsp);
        aplicarFiltroPacientes14(sec, db, esp, profsEsp);
        aplicarFiltroCobranzas14(sec, db, esp, profsEsp);
        enriquecerTabProfesionales14(sec, db, esp, profsEsp);
    }

    if (typeof window.renderizarConsultorioCompleto === "function") {
        const _origRender14 = window.renderizarConsultorioCompleto;
        window.renderizarConsultorioCompleto = function () {
            let res;
            try { res = _origRender14.apply(this, arguments); }
            finally { aplicarMultiProfCompleto14(); }
            return res;
        };
    }

    if (typeof window.cambiarEspecialidadFiltroConsultorioCDM === "function") {
        const _origCambEsp14 = window.cambiarEspecialidadFiltroConsultorioCDM;
        window.cambiarEspecialidadFiltroConsultorioCDM = function () {
            stMP.filtro = "TODOS";
            return _origCambEsp14.apply(this, arguments);
        };
    }

    // Hook Modal de Turno
    if (typeof window.abrirModalTurnoConsultorio === "function") {
        const _origTurno14 = window.abrirModalTurnoConsultorio;
        window.abrirModalTurnoConsultorio = function (idTurno = null) {
            const res = _origTurno14.apply(this, arguments);
            const espDef = obtenerEspActiva14();
            const selProf = document.getElementById("ctProf");
            if (selProf) {
                if (!idTurno && stMP.filtro !== "TODOS") {
                    selProf.value = stMP.filtro === "__TITULAR__" ? "" : stMP.filtro;
                }
                selProf.addEventListener("change", () => {
                    refrescarSlotsModalTurno14(espDef);
                    ordenarPacientesModalTurnoPorProf14(espDef);
                });
            }
            document.getElementById("ctFecha")?.addEventListener("change", () => refrescarSlotsModalTurno14(espDef));
            ordenarPacientesModalTurnoPorProf14(espDef);
            refrescarSlotsModalTurno14(espDef);
            return res;
        };
    }

    if (typeof window.autocompletarPacienteEnTurno === "function") {
        const _origAutoPac14 = window.autocompletarPacienteEnTurno;
        window.autocompletarPacienteEnTurno = function (idPac, espDef) {
            const res = _origAutoPac14.apply(this, arguments);
            if (idPac && stMP.filtro === "TODOS") {
                const db = obtenerDatosConsultorioCDM();
                const p = (db.pacientes || []).find(x => Number(x.id) === Number(idPac));
                const selProf = document.getElementById("ctProf");
                if (p && selProf && p.profesionalAsignado !== undefined) {
                    selProf.value = p.profesionalAsignado || "";
                    refrescarSlotsModalTurno14(espDef || obtenerEspActiva14());
                }
            }
            return res;
        };
    }

    // Hook Modal de Paciente (campo "Profesional a cargo")
    if (typeof window.abrirModalPacienteConsultorio === "function") {
        const _origAbrPac14 = window.abrirModalPacienteConsultorio;
        const _origGuaPac14 = window.guardarPacienteConsultorio;

        window.abrirModalPacienteConsultorio = function (idPac = null) {
            const res = _origAbrPac14.apply(this, arguments);
            const db = obtenerDatosConsultorioCDM();
            const esp = obtenerEspActiva14();
            const profsEsp = obtenerProfsEsp14(db, esp);
            if (!profsEsp.length) return res;

            const form = document.querySelector("#modalConsultorioProCDM form");
            if (!form || form.querySelector("#mpProfPac14")) return res;

            const p = idPac ? (db.pacientes || []).find(x => Number(x.id) === Number(idPac)) : null;
            const profDef = p
                ? (p.profesionalAsignado || "")
                : (stMP.filtro !== "TODOS" && stMP.filtro !== "__TITULAR__" ? stMP.filtro : "");

            const div = document.createElement("div");
            div.className = "field";
            div.style.marginBottom = "0.65rem";
            div.innerHTML = `
                <label>👨‍⚕️ Profesional a cargo (${esc14(esp)})</label>
                <select id="mpProfPac14">
                    <option value="" ${!profDef ? "selected" : ""}>⭐ Titular</option>
                    ${profsEsp.map(pr => `<option value="${esc14(pr.nombre)}" ${norm14(profDef) === norm14(pr.nombre) ? "selected" : ""}>${esc14(pr.nombre)}</option>`).join("")}
                </select>
            `;
            const ref = form.querySelector("#kgPacPackBox") || form.querySelector('button[type="submit"]');
            if (ref) form.insertBefore(div, ref);
            else form.appendChild(div);
            return res;
        };

        window.guardarPacienteConsultorio = function (e, idEdit) {
            const profVal = document.getElementById("mpProfPac14")?.value;
            const dniVal = (document.getElementById("cpDni")?.value || "").trim();
            const nomVal = (document.getElementById("cpNom")?.value || "").trim();
            const res = _origGuaPac14.apply(this, arguments);

            if (profVal !== undefined) {
                const db = obtenerDatosConsultorioCDM();
                let pac = idEdit ? (db?.pacientes || []).find(x => Number(x.id) === Number(idEdit)) : null;
                if (!pac && db?.pacientes?.length) {
                    pac = [...db.pacientes].reverse().find(x => x.dni === dniVal && x.nombre === nomVal) || db.pacientes[db.pacientes.length - 1];
                }
                if (pac) {
                    pac.profesionalAsignado = profVal;
                    guardarDatosConsultorioCDM(db);
                    if (typeof renderizarConsultorioCompleto === "function") renderizarConsultorioCompleto();
                }
            }
            return res;
        };
    }

    // Hook Modal de Nuevo Profesional (selector de color opcional)
    if (typeof window.abrirModalProfesionalCons === "function" && typeof window.guardarProfesionalCons === "function") {
        const _origAbrPr14 = window.abrirModalProfesionalCons;
        const _origGuaPr14 = window.guardarProfesionalCons;

        window.abrirModalProfesionalCons = function () {
            const res = _origAbrPr14.apply(this, arguments);
            const form = document.querySelector("#modalConsultorioProCDM form");
            if (!form || form.querySelector("#cprColor14")) return res;
            const db = obtenerDatosConsultorioCDM();
            const profsEsp = obtenerProfsEsp14(db, obtenerEspActiva14());
            const colDef = PALETA_PROFS_14[profsEsp.length % PALETA_PROFS_14.length];
            const div = document.createElement("div");
            div.className = "field";
            div.style.marginBottom = "0.75rem";
            div.innerHTML = `
                <label>🎨 Color identificador en Agenda y Pacientes</label>
                <div style="display:flex; align-items:center; gap:0.5rem;">
                    <input type="color" id="cprColor14" value="${colDef}" style="width:46px; height:36px; padding:2px; cursor:pointer;">
                    <small style="color:var(--ink-500); font-size:0.74rem;">Se usa en las etiquetas de turnos y pacientes.</small>
                </div>
            `;
            const btn = form.querySelector('button[type="submit"]');
            if (btn) form.insertBefore(div, btn);
            return res;
        };

        window.guardarProfesionalCons = function (e, espFija) {
            const colVal = document.getElementById("cprColor14")?.value || "";
            const res = _origGuaPr14.apply(this, arguments);
            if (colVal) {
                const db = obtenerDatosConsultorioCDM();
                const ult = db?.profesionales?.[db.profesionales.length - 1];
                if (ult) {
                    ult.color = colVal;
                    guardarDatosConsultorioCDM(db);
                    if (typeof renderizarConsultorioCompleto === "function") renderizarConsultorioCompleto();
                }
            }
            return res;
        };
    }

    document.addEventListener("DOMContentLoaded", () => {
        setTimeout(aplicarMultiProfCompleto14, 300);
    });
})();
// =========================================================================
// 15. ESPECIALIDADES LIBRES POR PROFESIONAL (OSTEOPATÍA, QUIRO, RPG, ETC.)
//     - Soporta campos bloqueados tipo <input> o <div> en Nuevo Profesional y Turno
//     - Enganche directo a las funciones + observer sobre cualquier modal visible
// =========================================================================
(function () {
    if (window.__cdmMultiEspProfesionales15) return;
    window.__cdmMultiEspProfesionales15 = true;

    const ESPECIALIDADES_PROF_15 = [
        "Kinesiología",
        "Osteopatía",
        "Quiropraxia",
        "Fisioterapia",
        "RPG / Posturología",
        "Traumatología",
        "Deportología",
        "Masoterapia",
        "Pilates Terapéutico",
        "Prof. Educación Física / Gym",
        "Nutrición",
        "Psicología",
        "Fonoaudiología",
        "Podología"
    ];

    const PALETA_COL_15 = [
        "#0284c7", "#7c3aed", "#d97706", "#db2777",
        "#16a34a", "#dc2626", "#0891b2", "#4f46e5"
    ];

    function esc15(s) {
        return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    }
    function norm15(s) {
        return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
    }
    function espActiva15() {
        const profs = typeof obtenerEspecialidadesHabilitadasConsultorioCDM === "function"
            ? obtenerEspecialidadesHabilitadasConsultorioCDM()
            : [];
        const act = window.especialidadFiltroConsultorioCDM;
        if (act && act !== "TODAS" && profs.some(pr => norm15(pr.clave) === norm15(act))) {
            return profs.find(pr => norm15(pr.clave) === norm15(act)).clave;
        }
        return profs[0]?.clave || "Consultorio";
    }

    function listaEspecialidadesOpciones15(espBase, db) {
        const mapa = new Map();
        const sumar = (v) => {
            const limpio = String(v || "").trim();
            if (limpio && !mapa.has(norm15(limpio))) mapa.set(norm15(limpio), limpio);
        };
        sumar(espBase);
        ESPECIALIDADES_PROF_15.forEach(sumar);
        (db?.profesionales || []).forEach(pr => {
            sumar(pr?.subEspecialidad);
            sumar(pr?.especialidad);
        });
        return Array.from(mapa.values());
    }

    // Reemplaza visualmente cualquier caja fija (<input> o <div>) por un <select> editable
    function convertirFieldEnSelect15(fieldEl, selectId, opciones, valorActual, permitirOtra = false) {
        if (!fieldEl || fieldEl.querySelector(`#${selectId}`)) return fieldEl?.querySelector(`#${selectId}`) || null;

        Array.from(fieldEl.children).forEach(ch => {
            if (ch.tagName !== "LABEL") ch.style.display = "none";
        });

        const sel = document.createElement("select");
        sel.id = selectId;
        sel.innerHTML =
            opciones.map(op => `<option value="${esc15(op)}" ${norm15(op) === norm15(valorActual) ? "selected" : ""}>${esc15(op)}</option>`).join("") +
            (permitirOtra ? `<option value="__OTRA__">➕ Otra especialidad (escribir)...</option>` : "");
        fieldEl.appendChild(sel);

        if (permitirOtra) {
            const inpCustom = document.createElement("input");
            inpCustom.type = "text";
            inpCustom.id = `${selectId}_custom`;
            inpCustom.className = "hidden";
            inpCustom.placeholder = "Ej: Acupuntura, Osteopatía pediátrica...";
            inpCustom.style.marginTop = "0.4rem";
            fieldEl.appendChild(inpCustom);

            sel.addEventListener("change", () => {
                const esOtra = sel.value === "__OTRA__";
                inpCustom.classList.toggle("hidden", !esOtra);
                if (esOtra) inpCustom.focus();
            });
        }
        return sel;
    }

    // ---------------------------------------------------------------------
    // 1. MODAL "NUEVO PROFESIONAL" (ESPECIALIDAD EDITABLE + COLOR)
    // ---------------------------------------------------------------------
    function mejorarModalNuevoProfesional15(modal) {
        const form = modal.querySelector('form[onsubmit*="guardarProfesionalCons"]') || modal.querySelector("form");
        if (!form || form.dataset.mp15ProfForm === "1") return;
        const titulo = modal.querySelector(".modal-top h3, .modal-top h2, h3, h2")?.textContent || "";
        const esFormProf = (form.getAttribute("onsubmit") || "").includes("guardarProfesionalCons")
            || (/profesional/i.test(titulo) && !form.querySelector("#ctFecha, #cpDni"));
        if (!esFormProf) return;

        form.dataset.mp15ProfForm = "1";
        const db = typeof obtenerDatosConsultorioCDM === "function" ? obtenerDatosConsultorioCDM() : null;
        const espBase = espActiva15();
        const opciones = listaEspecialidadesOpciones15(espBase, db);

        const fieldEsp = Array.from(form.querySelectorAll(".field")).find(f =>
            /especialidad/i.test(f.querySelector("label")?.textContent || "")
        );
        if (fieldEsp) {
            convertirFieldEnSelect15(fieldEsp, "mp15EspProfSel", opciones, espBase, true);
        }

        if (!form.querySelector("#cprColor14, #cprColor15")) {
            const profsEsp = (db?.profesionales || []).filter(p => norm15(p.especialidad) === norm15(espBase));
            const colDef = PALETA_COL_15[profsEsp.length % PALETA_COL_15.length];
            const divCol = document.createElement("div");
            divCol.className = "field";
            divCol.style.marginBottom = "0.75rem";
            divCol.innerHTML = `
                <label>🎨 Color identificador en Agenda y Pacientes</label>
                <div style="display:flex; align-items:center; gap:0.5rem;">
                    <input type="color" id="cprColor15" value="${colDef}" style="width:46px; height:36px; padding:2px; cursor:pointer;">
                    <small style="color:var(--ink-500); font-size:0.74rem;">Diferencia sus turnos y pacientes sin mezclarlos.</small>
                </div>
            `;
            const btnSub = form.querySelector('button[type="submit"]');
            if (btnSub) form.insertBefore(divCol, btnSub);
            else form.appendChild(divCol);
        }
    }

    // ---------------------------------------------------------------------
    // 2. MODAL "AGENDAR TURNO" (TODOS LOS PROFESIONALES + ÁREA EDITABLE)
    // ---------------------------------------------------------------------
    function mejorarModalTurno15(modal) {
        const form = modal.querySelector("form");
        const selProf = modal.querySelector("#ctProf");
        if (!form || !selProf || form.dataset.mp15TurnoForm === "1") return;

        form.dataset.mp15TurnoForm = "1";
        const db = typeof obtenerDatosConsultorioCDM === "function" ? obtenerDatosConsultorioCDM() : null;
        if (!db) return;

        const espBase = espActiva15();
        const profsAct = (db.profesionales || []).filter(p => p && norm15(p.especialidad) === norm15(espBase));
        const profsOtras = (db.profesionales || []).filter(p => p && norm15(p.especialidad) !== norm15(espBase));

        const fmtOptProf = (pr) => {
            const sub = (pr.subEspecialidad || "").trim();
            const etiq = sub && norm15(sub) !== norm15(espBase)
                ? ` — ${sub}`
                : (norm15(pr.especialidad) !== norm15(espBase) ? ` — ${pr.especialidad}` : "");
            return `<option value="${esc15(pr.nombre)}">${esc15(pr.nombre)}${esc15(etiq)}</option>`;
        };

        const valProfPrev = selProf.value;
        selProf.innerHTML =
            `<option value="">-- Titular (${esc15(espBase)}) --</option>` +
            profsAct.map(fmtOptProf).join("") +
            (profsOtras.length ? `<optgroup label="Otras especialidades del centro">${profsOtras.map(fmtOptProf).join("")}</optgroup>` : "");
        if (valProfPrev) selProf.value = valProfPrev;

        const fieldArea = Array.from(form.querySelectorAll(".field")).find(f =>
            /^[áa]rea\b/i.test((f.querySelector("label")?.textContent || "").trim())
        );

        let selAreaTurno = null;
        if (fieldArea) {
            const opciones = listaEspecialidadesOpciones15(espBase, db);
            const mEdit = (form.getAttribute("onsubmit") || "").match(/guardarTurnoConsultorio\([^,]+,\s*(\d+)/);
            const tEdit = mEdit ? (db.turnos || []).find(x => Number(x.id) === Number(mEdit[1])) : null;
            const subInicial = tEdit?.subEspecialidad || espBase;

            selAreaTurno = convertirFieldEnSelect15(fieldArea, "mp15TurnoSubEsp", opciones, subInicial, false);
            const lblArea = fieldArea.querySelector("label");
            if (lblArea) lblArea.textContent = "ÁREA / ESPECIALIDAD";
        }

        selProf.addEventListener("change", () => {
            if (!selAreaTurno) return;
            const elegido = (db.profesionales || []).find(pr => norm15(pr.nombre) === norm15(selProf.value));
            const nuevaEsp = elegido?.subEspecialidad || elegido?.especialidad || espBase;
            if (!Array.from(selAreaTurno.options).some(o => norm15(o.value) === norm15(nuevaEsp))) {
                selAreaTurno.insertAdjacentHTML("beforeend", `<option value="${esc15(nuevaEsp)}">${esc15(nuevaEsp)}</option>`);
            }
            const optMatch = Array.from(selAreaTurno.options).find(o => norm15(o.value) === norm15(nuevaEsp));
            if (optMatch) selAreaTurno.value = optMatch.value;
        });
    }

    function mejorarModalPacienteProf15(modal) {
        const selProfPac = modal.querySelector("#mpProfPac14");
        if (!selProfPac || selProfPac.dataset.mp15Pac === "1" || typeof obtenerDatosConsultorioCDM !== "function") return;
        selProfPac.dataset.mp15Pac = "1";
        const db = obtenerDatosConsultorioCDM();
        const espBase = espActiva15();
        Array.from(selProfPac.options).forEach(opt => {
            if (!opt.value) return;
            const pr = (db.profesionales || []).find(p => norm15(p.nombre) === norm15(opt.value));
            if (pr?.subEspecialidad && norm15(pr.subEspecialidad) !== norm15(espBase)) {
                opt.textContent = `${pr.nombre} — ${pr.subEspecialidad}`;
            }
        });
    }

    function revisarModalesVisibles15() {
        document.querySelectorAll(".modal-backdrop:not(.hidden)").forEach(modal => {
            mejorarModalNuevoProfesional15(modal);
            mejorarModalTurno15(modal);
            mejorarModalPacienteProf15(modal);
        });
    }

    // ---------------------------------------------------------------------
    // 3. MOSTRAR LA ESPECIALIDAD REAL EN TARJETAS, FILTROS Y AGENDA
    // ---------------------------------------------------------------------
    function mostrarSubEspecialidadesEnUI15() {
        const sec = document.getElementById("cdmSeccionConsultorioGlobal");
        if (!sec || sec.classList.contains("hidden") || typeof obtenerDatosConsultorioCDM !== "function") return;
        const db = obtenerDatosConsultorioCDM();
        const espBase = espActiva15();
        const profsEsp = (db.profesionales || []).filter(p => p && norm15(p.especialidad) === norm15(espBase));
        if (!profsEsp.length) return;

        sec.querySelectorAll("#mp14ProfFilterBar .mp14-pill").forEach(btn => {
            if (btn.dataset.mp15Sub === "1") return;
            const pr = profsEsp.find(p => btn.getAttribute("onclick")?.includes(`'${p.nombre.replace(/'/g, "\\'")}'`));
            if (pr && pr.subEspecialidad && norm15(pr.subEspecialidad) !== norm15(espBase)) {
                btn.dataset.mp15Sub = "1";
                btn.insertAdjacentHTML("beforeend", ` <span style="opacity:0.82; font-weight:600; font-size:0.68rem;">· ${esc15(pr.subEspecialidad)}</span>`);
            }
        });

        const tabProfActiva = sec.querySelector('.cons-tab.active[onclick*="\'profesionales\'"]');
        if (tabProfActiva) {
            sec.querySelectorAll("#consCuerpoTab .cons-mut-card").forEach((card, idx) => {
                const pr = profsEsp[idx];
                if (!pr || !pr.subEspecialidad || card.dataset.mp15Card === "1") return;
                card.dataset.mp15Card = "1";
                const badgeEsp = card.querySelector(".badge");
                if (badgeEsp && norm15(pr.subEspecialidad) !== norm15(espBase)) {
                    badgeEsp.textContent = `🩺 ${pr.subEspecialidad}`;
                }
            });
        }

        const mapaTurnos = new Map((db.turnos || []).map(t => [Number(t.id), t]));
        sec.querySelectorAll(".cons-next-card").forEach(card => {
            if (card.dataset.mp15Next === "1") return;
            const selEst = card.querySelector('select[onchange*="cambiarEstadoTurnoCons("]');
            const mTid = selEst?.getAttribute("onchange")?.match(/\((\d+)/);
            if (!mTid) return;
            const t = mapaTurnos.get(Number(mTid[1]));
            if (!t || !t.subEspecialidad || norm15(t.subEspecialidad) === norm15(espBase)) return;
            card.dataset.mp15Next = "1";
            const tagProf = card.querySelector(".mp14-tag");
            if (tagProf) tagProf.textContent += ` · ${t.subEspecialidad}`;
        });
    }

    // ---------------------------------------------------------------------
    // 4. ENGANCHES DIRECTOS (GARANTIZA GUARDADO DE ESPECIALIDAD Y COLOR)
    // ---------------------------------------------------------------------
    function conectarHooks15() {
        if (typeof window.abrirModalProfesionalCons === "function" && !window.__mp15HookAbrPr) {
            window.__mp15HookAbrPr = true;
            const _orig = window.abrirModalProfesionalCons;
            window.abrirModalProfesionalCons = function () {
                const res = _orig.apply(this, arguments);
                revisarModalesVisibles15();
                return res;
            };
        }

        if (typeof window.guardarProfesionalCons === "function" && !window.__mp15HookGuaPr) {
            window.__mp15HookGuaPr = true;
            const _orig = window.guardarProfesionalCons;
            window.guardarProfesionalCons = function () {
                const espBase = espActiva15();
                const selVal = document.getElementById("mp15EspProfSel")?.value || espBase;
                const customVal = (document.getElementById("mp15EspProfSel_custom")?.value || "").trim();
                const subEspFinal = selVal === "__OTRA__" ? (customVal || espBase) : selVal;
                const colVal = document.getElementById("cprColor15")?.value || document.getElementById("cprColor14")?.value || "";

                const res = _orig.apply(this, arguments);

                if (typeof obtenerDatosConsultorioCDM === "function") {
                    const db = obtenerDatosConsultorioCDM();
                    const ult = db?.profesionales?.[db.profesionales.length - 1];
                    if (ult) {
                        ult.subEspecialidad = subEspFinal;
                        if (colVal) ult.color = colVal;
                        if (typeof guardarDatosConsultorioCDM === "function") guardarDatosConsultorioCDM(db);
                        if (typeof renderizarConsultorioCompleto === "function") renderizarConsultorioCompleto();
                    }
                }
                return res;
            };
        }

        if (typeof window.abrirModalTurnoConsultorio === "function" && !window.__mp15HookAbrTu) {
            window.__mp15HookAbrTu = true;
            const _orig = window.abrirModalTurnoConsultorio;
            window.abrirModalTurnoConsultorio = function () {
                const res = _orig.apply(this, arguments);
                revisarModalesVisibles15();
                return res;
            };
        }

        if (typeof window.guardarTurnoConsultorio === "function" && !window.__mp15HookGuaTu) {
            window.__mp15HookGuaTu = true;
            const _orig = window.guardarTurnoConsultorio;
            window.guardarTurnoConsultorio = function (e, idEdit) {
                const subEspTurno = document.getElementById("mp15TurnoSubEsp")?.value || espActiva15();
                const res = _orig.apply(this, arguments);
                if (typeof obtenerDatosConsultorioCDM === "function") {
                    const db = obtenerDatosConsultorioCDM();
                    const turnos = db?.turnos || [];
                    const t = idEdit
                        ? turnos.find(x => Number(x.id) === Number(idEdit))
                        : turnos[turnos.length - 1];
                    if (t) {
                        t.subEspecialidad = subEspTurno;
                        if (typeof guardarDatosConsultorioCDM === "function") guardarDatosConsultorioCDM(db);
                        if (typeof renderizarConsultorioCompleto === "function") renderizarConsultorioCompleto();
                    }
                }
                return res;
            };
        }

        if (typeof window.renderizarConsultorioCompleto === "function" && !window.__mp15HookRender) {
            window.__mp15HookRender = true;
            const _orig = window.renderizarConsultorioCompleto;
            window.renderizarConsultorioCompleto = function () {
                let res;
                try { res = _orig.apply(this, arguments); }
                finally { mostrarSubEspecialidadesEnUI15(); }
                return res;
            };
        }
    }

    function iniciar15() {
        conectarHooks15();
        if (document.body && !window.__mp15ObsReady) {
            window.__mp15ObsReady = true;
            const obs = new MutationObserver(revisarModalesVisibles15);
            obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
        }
        revisarModalesVisibles15();
        mostrarSubEspecialidadesEnUI15();
    }

    iniciar15();
    document.addEventListener("DOMContentLoaded", () => {
        iniciar15();
        setTimeout(iniciar15, 350);
    });
})();