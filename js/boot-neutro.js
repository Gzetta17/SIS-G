/**
 * js/boot-neutro.js — Arranque 100% Neutro (Cero parpadeo de marca anterior)
 * Cargar en el <head> de index.html, gym.html, futbol.html, hockey.html y jugador.html
 */
(function () {
    const path = (window.location.pathname || "").toLowerCase();
    if (path.includes("login.html")) return;

    // 1. Si no hay sesión activa, redirigir al login antes de pintar nada
    let sesion = null;
    try { sesion = JSON.parse(sessionStorage.getItem("cdm_sesion_activa_v1") || "null"); } catch {}
    if (!sesion) {
        window.location.replace("login.html");
        return;
    }

    // 2. Leer tema (Día/Noche) y licencia guardada al instante
    const tema = localStorage.getItem("cdm_theme_mode_v1") || localStorage.getItem("cdm_tema") || "light";
    const esOscuro = tema === "dark";
    let lic = {};
    try { lic = JSON.parse(localStorage.getItem("cdm_licencia_config_v1") || "{}") || {}; } catch {}

    const claveActiva = sessionStorage.getItem("cdm_club_activo_id_v1") || lic.claveClub || "";
    const esCDM = claveActiva === "cdm_adelia_maria_principal";
    const colorMarca = (lic?.temaMarca?.primario && /^#[0-9a-fA-F]{6}$/.test(lic.temaMarca.primario))
        ? lic.temaMarca.primario
        : "#0284c7";
    const bgCarga = esOscuro ? "#0b1220" : "#f4f7fb";
    const inkCarga = esOscuro ? "#e2e8f0" : "#0f172a";

    // Detectar si este comercio entra directo a Consultorio (para no mostrar nunca la portada de deportes)
    const mod = lic?.modulos || {};
    const tieneDepOGym = Boolean(mod.futbol || mod.hockey || mod.gym || (Array.isArray(lic?.deportesExtra) && lic.deportesExtra.length > 0));
    const esUnificadoKG = Boolean(lic?.configKineGym?.modoKineGym && !mod.futbol && !mod.hockey && !(lic?.deportesExtra || []).length);
    const entraDirectoConsultorio = (mod.consultorio !== false && Array.isArray(lic?.profesionesHabilitadas) && lic.profesionesHabilitadas.length > 0) && (!tieneDepOGym || esUnificadoKG);

    // 3. Ocultar el contenido antes del primer pintado con un velo neutro limpio
    document.documentElement.classList.add("gs-boot-oculto");
    const st = document.createElement("style");
    st.id = "gsBootNeutroCSS";
    st.textContent = `
        html.gs-boot-oculto, html.gs-boot-oculto body {
            background: ${bgCarga} !important;
            overflow: hidden !important;
        }
        html.gs-boot-oculto body > *:not(#gsBootOverlay) {
            opacity: 0 !important;
            visibility: hidden !important;
        }
        #gsBootOverlay {
            position: fixed;
            inset: 0;
            z-index: 999999;
            background: ${bgCarga};
            color: ${inkCarga};
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 14px;
            font-family: "Segoe UI", system-ui, sans-serif;
            transition: opacity 0.18s ease;
        }
        #gsBootOverlay.saliendo {
            opacity: 0;
            pointer-events: none;
        }
        .gs-boot-spin {
            width: 38px;
            height: 38px;
            border-radius: 50%;
            border: 3.5px solid ${esOscuro ? "rgba(148,163,184,0.22)" : "rgba(15,23,42,0.12)"};
            border-top-color: ${colorMarca};
            animation: gsBootRot 0.7s linear infinite;
        }
        .gs-boot-lbl {
            font-size: 13.5px;
            font-weight: 700;
            opacity: 0.78;
            letter-spacing: 0.02em;
        }
        @keyframes gsBootRot { to { transform: rotate(360deg); } }
    `;
    document.head.appendChild(st);

    function montarOverlay() {
        if (!document.body || document.getElementById("gsBootOverlay")) return;
        const ov = document.createElement("div");
        ov.id = "gsBootOverlay";
        const nombreMostrar = (!esCDM && lic.nombreEntidad) ? lic.nombreEntidad : "Cargando espacio...";
        ov.innerHTML = `<div class="gs-boot-spin"></div><div class="gs-boot-lbl">${String(nombreMostrar).replace(/</g, "&lt;")}</div>`;
        document.body.prepend(ov);
    }

    function limpiarTextosFijosDOM() {
        if (esCDM) return;
        const nombre = (lic.nombreEntidad || "Panel Oficial").toUpperCase();
        const sub = lic.subtituloEntidad || "Sistema de Gestión";
        document.querySelectorAll(".sidebar-brand-text h1").forEach(el => { el.textContent = nombre; });
        document.querySelectorAll(".sidebar-brand-text span").forEach(el => { el.textContent = sub; });
        document.querySelectorAll(".sidebar-brand img").forEach(img => {
            const src = (img.getAttribute("src") || "").toLowerCase();
            if (src.includes("logo.png")) img.removeAttribute("src");
        });
        if (entraDirectoConsultorio) {
            document.querySelector(".sports-showcase-grid")?.classList.add("hidden");
            document.querySelector(".index-section-head")?.classList.add("hidden");
        }
    }

    let yaDestapado = false;
    function destaparPantalla() {
        if (yaDestapado) return;
        yaDestapado = true;
        limpiarTextosFijosDOM();
        document.documentElement.classList.remove("gs-boot-oculto");
        const ov = document.getElementById("gsBootOverlay");
        if (ov) {
            ov.classList.add("saliendo");
            setTimeout(() => ov.remove(), 200);
        }
        setTimeout(() => document.getElementById("gsBootNeutroCSS")?.remove(), 240);
    }

    // Montar el loader apenas exista <body>
    if (document.body) {
        montarOverlay();
    } else {
        const mo = new MutationObserver(() => {
            if (document.body) {
                montarOverlay();
                mo.disconnect();
            }
        });
        mo.observe(document.documentElement, { childList: true });
    }

    // Esperar a que los scripts terminen de aplicar marca, sidebar y abrir consultorio si corresponde
    document.addEventListener("DOMContentLoaded", () => {
        montarOverlay();
        limpiarTextosFijosDOM();

        const esIndex = path.endsWith("index.html") || path.endsWith("/");
        const inicio = Date.now();

        const esperarListo = () => {
            const elapsed = Date.now() - inicio;
            const consVisible = Boolean(
                document.getElementById("cdmSeccionConsultorioGlobal") &&
                !document.getElementById("cdmSeccionConsultorioGlobal").classList.contains("hidden")
            );
            const sidebarListo = Boolean(document.getElementById("navSearchTriggerBtn"));

            const listoCons = !esIndex || !entraDirectoConsultorio || consVisible;
            if ((listoCons && sidebarListo && elapsed >= 180) || elapsed >= 900) {
                destaparPantalla();
            } else {
                setTimeout(esperarListo, 50);
            }
        };
        setTimeout(esperarListo, 150);
    });

    // Seguro máximo: nunca puede quedar trabado cargando
    setTimeout(destaparPantalla, 1500);
})();