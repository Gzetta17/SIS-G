/**
 * js/crossfit-pro.js — Módulo Opcional de CrossFit / Box
 * - Los 24 ejercicios con video se cargan ÚNICAMENTE en Videoteca (baseVideoteca).
 * - No ensucia ni duplica el Catálogo Activo (baseCatalogoEjercicios).
 * - Limpia automáticamente los duplicados viejos guardados en versiones anteriores.
 */
(function () {
    if (window.__cdmCrossFitProMod) return;
    window.__cdmCrossFitProMod = true;

    const ytThumb = (id) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

    const NOMBRES_VIEJOS_A_LIMPIAR = [
        "Remo Concept2 / Assault Bike (Calorías)",
        "Devil Press (con Mancuernas)",
        "Kettlebell Swing (Americano / Ruso)",
        "Wall Ball Shots (Lanzamiento de Balón)",
        "Pistol Squat (Sentadilla a Una Pierna)",
        "Toes to Bar (T2B / Pies a la Barra)",
        "Bar Muscle-Up (o Progresión)"
    ];

    const EJERCICIOS_CROSSFIT_CF = [
        // --- LEVANTAMIENTO OLÍMPICO ---
        { nombre: "Snatch (Arranque Completo)", grupo: "CrossFit — Levantamiento", patron: "ohp", equipo: "Barra Olímpica", yt: "9xQp2sldyts", claves: "Barra pegada al cuerpo, extensión explosiva de cadera y recepción estable en sentadilla.", errores: "Tirar temprano con los brazos o despegar la barra de las tibias." },
        { nombre: "Power Snatch", grupo: "CrossFit — Levantamiento", patron: "ohp", equipo: "Barra Olímpica", yt: "TL8SMp7RdXQ", claves: "Recibir por encima del paralelo con hombros activos y bloqueo firme.", errores: "Recibir con codos flexionados o caer hacia adelante." },
        { nombre: "Clean & Jerk (Envión)", grupo: "CrossFit — Levantamiento", patron: "ohp", equipo: "Barra Olímpica", yt: "PjY1rH4_MOA", claves: "Codos rápidos al frente en el Clean y empuje vertical explosivo en el Jerk.", errores: "Bajar los codos en la recepción o empujar hacia adelante." },
        { nombre: "Power Clean (Cargada de Potencia)", grupo: "CrossFit — Levantamiento", patron: "deadlift", equipo: "Barra Olímpica", yt: "Ty14ogq_Vok", claves: "Espalda neutra en el despegue, triple extensión y recepción sólida en rack.", errores: "Redondear la zona lumbar o recibir con muñecas vencidas." },
        { nombre: "Hang Power Clean", grupo: "CrossFit — Levantamiento", patron: "deadlift", equipo: "Barra Olímpica", yt: "0aP3tgKZcHQ", claves: "Iniciar por encima de la rodilla con tensión en isquios y glúteos.", errores: "Perder la tensión de espalda antes de acelerar." },
        { nombre: "Front Squat (Sentadilla Frontal)", grupo: "CrossFit — Levantamiento", patron: "squat", equipo: "Barra Olímpica", yt: "m4ytaCJZpl0", claves: "Codos altos durante todo el recorrido y torso vertical.", errores: "Dejar caer los codos o colapsar rodillas hacia adentro." },
        { nombre: "Overhead Squat (Sentadilla de Arranque)", grupo: "CrossFit — Levantamiento", patron: "squat", equipo: "Barra Olímpica", yt: "RD_vUnqwqqI", claves: "Empuje activo hacia el techo con barra alineada sobre el centro del pie.", errores: "Perder bloqueo de hombros o estabilidad torácica." },
        { nombre: "Push Press / Push Jerk", grupo: "CrossFit — Levantamiento", patron: "ohp", equipo: "Barra Olímpica", yt: "X6-DMh-t4nQ", claves: "Dip corto vertical, extensión rápida de piernas y bloqueo firme arriba.", errores: "Inclinar el pecho hacia adelante en el dip." },
        { nombre: "Thruster (Sentadilla + Empuje)", grupo: "CrossFit — Levantamiento", patron: "squat", equipo: "Barra / Mancuernas", yt: "umm1T5_ptaQ", claves: "Aprovechar la subida de la sentadilla para lanzar la barra sin frenar.", errores: "Frenar en la parte alta antes de empujar con los brazos." },

        // --- GIMNÁSTICOS ---
        { nombre: "Pull-Ups (Kipping / Estricto)", grupo: "CrossFit — Gimnásticos", patron: "pull", equipo: "Barra de Dominadas", yt: "lzRo-4pq_AY", claves: "Controlar posición Hollow y Arch desde hombros, mentón sobre la barra.", errores: "Patear descontrolado en vez de balancear el torso." },
        { nombre: "Chest-to-Bar Pull-Ups (C2B)", grupo: "CrossFit — Gimnásticos", patron: "pull", equipo: "Barra de Dominadas", yt: "AyPTCEXTjOo", claves: "Tirón potente llevando el pecho a tocar la barra.", errores: "Cortar el recorrido a la altura del mentón." },
        { nombre: "Bar Muscle-Up", grupo: "CrossFit — Gimnásticos", patron: "pull", equipo: "Barra de Dominadas", yt: "astSQRh1-i0", claves: "Kip largo, tirón hacia la cadera y transición rápida por encima de la barra.", errores: "Tirar demasiado pronto hacia el pecho." },
        { nombre: "Handstand Push-Ups (HSPU)", grupo: "CrossFit — Gimnásticos", patron: "ohp", equipo: "Pared / AbMat", yt: "0wDEO6shVjc", claves: "Triángulo entre manos y cabeza, abdomen firme y bloqueo completo arriba.", errores: "Hiperextender la zona lumbar contra la pared." },
        { nombre: "Toes to Bar (T2B)", grupo: "CrossFit — Gimnásticos", patron: "pull", equipo: "Barra de Dominadas", yt: "CaDbc9ft-Ac", claves: "Mantener ritmo de kipping continuo y tocar la barra con ambos pies.", errores: "Perder el balanceo al bajar las piernas." },
        { nombre: "Pistol Squat", grupo: "CrossFit — Gimnásticos", patron: "lunge", equipo: "Corporal", yt: "q11UwY5gd0A", claves: "Talón apoyado completo, rodilla alineada y bajada controlada.", errores: "Levantar el talón o desplomarse en el fondo." },
        { nombre: "Rope Climb (Trepado de Soga)", grupo: "CrossFit — Gimnásticos", patron: "pull", equipo: "Soga", yt: "uKGy8EsN0VI", claves: "Asegurar la traba de pies (J-Hook / S-Wrap) y empujar con piernas.", errores: "Subir solo con fuerza de brazos." },
        { nombre: "Double Unders (Saltos Dobles)", grupo: "CrossFit — Gimnásticos", patron: "jump", equipo: "Soga de Velocidad", yt: "-tF3hUsPZAI", claves: "Codos pegados al cuerpo, giro rápido de muñecas y salto vertical relajado.", errores: "Encoger piernas en el aire o abrir demasiado los brazos." },

        // --- METCON / WOD ---
        { nombre: "Wall Ball Shots", grupo: "CrossFit — Metcon / WOD", patron: "squat", equipo: "Med Ball", yt: "zOoQi_lDuS4", claves: "Sentadilla rompiendo el paralelo y lanzamiento preciso al blanco.", errores: "Curvar la espalda al recibir el balón." },
        { nombre: "Box Jump / Box Jump Over", grupo: "CrossFit — Metcon / WOD", patron: "jump", equipo: "Cajón", yt: "MZDXc_hLvf4", claves: "Aterrizaje suave con pie completo y extensión de cadera arriba.", errores: "Caer solo con la punta de los pies." },
        { nombre: "Burpees / Burpee Over Bar", grupo: "CrossFit — Metcon / WOD", patron: "plank", equipo: "Corporal / Barra", yt: "auBLPXO8Fww", claves: "Pecho y muslos al suelo, ritmo respiratorio parejo y salto con dos pies.", errores: "Salir a velocidad máxima y perder el ritmo." },
        { nombre: "Kettlebell Swing", grupo: "CrossFit — Metcon / WOD", patron: "thrust", equipo: "Kettlebell", yt: "qtHqxCCEnVE", claves: "Bisagra explosiva de cadera con espalda neutra; brazos solo guían.", errores: "Convertirlo en sentadilla o tirar con la lumbar." },
        { nombre: "Dumbbell Snatch Alternado", grupo: "CrossFit — Metcon / WOD", patron: "ohp", equipo: "Mancuerna", yt: "R0mhHuVrLHA", claves: "Espalda plana al despegar, extensión de cadera y bloqueo firme arriba.", errores: "Cambiar de mano con la espalda doblada." },
        { nombre: "Devil Press", grupo: "CrossFit — Metcon / WOD", patron: "deadlift", equipo: "2 Mancuernas", yt: "81wWS0rAaDk", claves: "Burpee entre mancuernas, swing controlado y bloqueo arriba.", errores: "Alejar las mancuernas del cuerpo al subir." },
        { nombre: "Remo Concept2 / Assault Bike", grupo: "CrossFit — Metcon / WOD", patron: "row", equipo: "Ergómetro", yt: "S7HEm-fd534", claves: "Orden piernas-cadera-brazos en remo; cadencia sostenible.", errores: "Tirar con los brazos antes de extender las piernas." }
    ];

    function normCF(s) {
        return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
    }

    const SET_NOMBRES_VIEJOS = new Set(NOMBRES_VIEJOS_A_LIMPIAR.map(normCF));
    const SET_TODOS_NOMBRES_CF = new Set([
        ...NOMBRES_VIEJOS_A_LIMPIAR.map(normCF),
        ...EJERCICIOS_CROSSFIT_CF.map(e => normCF(e.nombre))
    ]);

    function obtenerEstadoModulosCF() {
        let lic = {};
        try {
            lic = typeof obtenerLicenciaConfigCDM === "function"
                ? obtenerLicenciaConfigCDM()
                : JSON.parse(localStorage.getItem("cdm_licencia_config_v1") || "{}");
        } catch {}
        const m = lic?.modulos || {};
        const tieneCrossfit = Boolean(m.crossfit);
        const tieneGymTrad = m.gymTradicional !== undefined
            ? Boolean(m.gymTradicional)
            : Boolean(m.gym && !m.crossfit);
        return {
            tieneCrossfit,
            tieneGym: tieneGymTrad,
            soloCrossfit: tieneCrossfit && !tieneGymTrad,
            ambos: tieneCrossfit && tieneGymTrad
        };
    }

    function inyectarOpcionesSelectCF(selectId, opciones) {
        const sel = document.getElementById(selectId);
        if (!sel) return;
        opciones.forEach(op => {
            const ya = Array.from(sel.options).some(o => normCF(o.value) === normCF(op.value));
            if (!ya) {
                const opt = document.createElement("option");
                opt.value = op.value;
                opt.textContent = op.label;
                sel.appendChild(opt);
            }
        });
    }

    // Limpia lo que versiones anteriores metieron en Catálogo Activo y los nombres viejos duplicados en Videoteca
    function limpiarResiduosYDuplicadosCF() {
        let huboCambio = false;

        // 1. Sacar los CrossFit inyectados del Catálogo Activo (baseCatalogoEjercicios)
        if (typeof baseCatalogoEjercicios !== "undefined" && Array.isArray(baseCatalogoEjercicios)) {
            const antes = baseCatalogoEjercicios.length;
            const filtrados = baseCatalogoEjercicios.filter(e => {
                if (!e) return false;
                const esIdCF = String(e.id || "").startsWith("ej_cf_");
                const esGrupoCF = normCF(e.grupo).startsWith("crossfit");
                const esNombreCF = SET_TODOS_NOMBRES_CF.has(normCF(e.nombre));
                return !(esIdCF || (esGrupoCF && esNombreCF));
            });
            if (filtrados.length !== antes) {
                baseCatalogoEjercicios.length = 0;
                filtrados.forEach(x => baseCatalogoEjercicios.push(x));
                huboCambio = true;
            }
        }

        // 2. Sacar los nombres viejos duplicados de Videoteca (respetando videos propios del coach)
        if (typeof baseVideoteca !== "undefined" && Array.isArray(baseVideoteca)) {
            const antes = baseVideoteca.length;
            const filtradosVid = baseVideoteca.filter(v => {
                if (!v) return false;
                if (v.esVideoLocal || String(v.videoUrl || "").startsWith("idb://")) return true;
                return !SET_NOMBRES_VIEJOS.has(normCF(v.nombre));
            });
            if (filtradosVid.length !== antes) {
                baseVideoteca.length = 0;
                filtradosVid.forEach(x => baseVideoteca.push(x));
                huboCambio = true;
            }
        }

        return huboCambio;
    }

    // Carga los 24 videos de CrossFit EXCLUSIVAMENTE en baseVideoteca (sección Videoteca Ejercicios)
    function registrarVideosCrossFitEnVideoteca() {
        let huboCambio = false;

        if (typeof baseVideoteca !== "undefined" && Array.isArray(baseVideoteca)) {
            EJERCICIOS_CROSSFIT_CF.forEach((ej, idx) => {
                const urlYT = `https://www.youtube.com/watch?v=${ej.yt}`;
                const existente = baseVideoteca.find(v => normCF(v?.nombre) === normCF(ej.nombre));
                if (!existente) {
                    baseVideoteca.push({
                        id: 950000 + idx,
                        nombre: ej.nombre,
                        grupo: ej.grupo,
                        grupoSecundario: ej.grupo,
                        nivel: "Rx / Scaled",
                        equipo: ej.equipo,
                        seriesSugeridas: "",
                        repsSugeridas: "",
                        pausaSugerida: "",
                        patron: ej.patron,
                        videoUrl: urlYT,
                        imagenPreview: ytThumb(ej.yt),
                        clavesTecnicas: ej.claves,
                        erroresComunes: ej.errores
                    });
                    huboCambio = true;
                } else if (!existente.esVideoLocal && (!existente.videoUrl || existente.videoUrl === "biomech://simulador")) {
                    existente.videoUrl = urlYT;
                    existente.imagenPreview = ytThumb(ej.yt);
                    huboCambio = true;
                }
            });
        }

        // Sumar los nombres solo al datalist visual del formulario de rutinas (sin tocar baseCatalogoEjercicios)
        const dl = document.getElementById("listaEjerciciosGymAdmin");
        if (dl) {
            const yaOpts = new Set(Array.from(dl.options).map(o => normCF(o.value)));
            EJERCICIOS_CROSSFIT_CF.forEach(ej => {
                if (!yaOpts.has(normCF(ej.nombre))) {
                    const opt = document.createElement("option");
                    opt.value = ej.nombre;
                    dl.appendChild(opt);
                }
            });
        }

        return huboCambio;
    }

    function aplicarTextosYSelectoresCrossFit(estado) {
        document.documentElement.removeAttribute("data-mod-gym");

        const linkGymNav = document.querySelector('.sidebar-nav a[data-nav="gym"]');
        if (linkGymNav) {
            linkGymNav.classList.remove("hidden");
            linkGymNav.style.display = "";
            const sp = linkGymNav.querySelector("span");
            if (sp) sp.textContent = estado.soloCrossfit ? "CrossFit / Box" : "Gimnasio & CrossFit";
        }

        const cardGymIndex = document.querySelector('.sports-showcase-grid a[href="gym.html"]');
        if (cardGymIndex) {
            cardGymIndex.classList.remove("hidden");
            cardGymIndex.style.display = "";
            if (estado.soloCrossfit) {
                const chip = cardGymIndex.querySelector(".sport-chip-glass");
                const h3 = cardGymIndex.querySelector(".sport-card-visual-title h3");
                const foot = cardGymIndex.querySelector(".sport-card-footer span");
                if (chip) chip.textContent = "🔥 CROSSFIT / BOX";
                if (h3) h3.textContent = "CrossFit & WODs";
                if (foot) foot.textContent = "Abrir panel de CrossFit";
            } else if (estado.ambos) {
                const chip = cardGymIndex.querySelector(".sport-chip-glass");
                const h3 = cardGymIndex.querySelector(".sport-card-visual-title h3");
                if (chip) chip.textContent = "🏋️🔥 GYM & CROSSFIT";
                if (h3) h3.textContent = "Gimnasio & CrossFit";
            }
        }

        inyectarOpcionesSelectCF("filtroTipoGym", [
            { value: "crossfit", label: "🔥 CrossFit / Box & WODs" }
        ]);

        const gruposCF = [
            { value: "CrossFit — Levantamiento", label: "🏋️ CrossFit — Levantamiento Olímpico" },
            { value: "CrossFit — Gimnásticos", label: "🤸 CrossFit — Gimnásticos" },
            { value: "CrossFit — Metcon / WOD", label: "🔥 CrossFit — Metcon / WODs" }
        ];
        inyectarOpcionesSelectCF("filtroMusculoVideoteca", gruposCF);
        inyectarOpcionesSelectCF("filtroGrupoVideoteca", gruposCF);

        const enfoquesCF = [
            { value: "CrossFit — WOD / Metcon", label: "🔥 CrossFit — WOD / Metcon" },
            { value: "CrossFit — Levantamiento Olímpico", label: "🏋️ CrossFit — Levantamiento Olímpico" },
            { value: "CrossFit — Gimnásticos", label: "🤸 CrossFit — Gimnásticos" }
        ];
        inyectarOpcionesSelectCF("adminRutinaObjetivo", enfoquesCF);
        inyectarOpcionesSelectCF("modalRutinaObjetivo", enfoquesCF);

        if (document.body?.dataset?.deporte === "Gimnasio") {
            const h2 = document.querySelector(".app-topbar .topbar-title h2");
            const sub = document.querySelector(".app-topbar .topbar-subtitle");
            if (estado.soloCrossfit) {
                document.title = "CrossFit & Box";
                if (h2) h2.innerHTML = '🔥 CrossFit & Box <span class="cat-active-pill">Atletas Activos</span>';
                if (sub) sub.textContent = "Control de asistencia, cuotas, videoteca de levantamiento/gimnásticos y WODs";
            } else if (estado.ambos) {
                document.title = "Gimnasio & CrossFit";
                if (h2) h2.innerHTML = '🏋️ Gimnasio & CrossFit <span class="cat-active-pill">Socios y Atletas</span>';
            }
        }
    }

    function iniciarCrossFitPro() {
        if (typeof asegurarVideotecaCargada === "function") asegurarVideotecaCargada();

        let huboCambio = limpiarResiduosYDuplicadosCF();
        const estado = obtenerEstadoModulosCF();

        if (estado.tieneCrossfit) {
            if (registrarVideosCrossFitEnVideoteca()) huboCambio = true;
            aplicarTextosYSelectoresCrossFit(estado);

            if (typeof window.aplicarLicenciaYModulosCDM === "function" && !window.__cfHookLicencia) {
                window.__cfHookLicencia = true;
                const _origLic = window.aplicarLicenciaYModulosCDM;
                window.aplicarLicenciaYModulosCDM = function () {
                    const r = _origLic.apply(this, arguments);
                    const est = obtenerEstadoModulosCF();
                    if (est.tieneCrossfit) aplicarTextosYSelectoresCrossFit(est);
                    return r;
                };
            }

            if (typeof window.abrirModalCrearRutinaCDM === "function" && !window.__cfHookModalRut) {
                window.__cfHookModalRut = true;
                const _origRut = window.abrirModalCrearRutinaCDM;
                window.abrirModalCrearRutinaCDM = function () {
                    const r = _origRut.apply(this, arguments);
                    const est = obtenerEstadoModulosCF();
                    if (est.tieneCrossfit) aplicarTextosYSelectoresCrossFit(est);
                    return r;
                };
            }
        }

        if (huboCambio && typeof guardarDatosCDM === "function") {
            guardarDatosCDM();
        }
        if (typeof renderizarVideotecaGym === "function") renderizarVideotecaGym();
    }

    document.addEventListener("DOMContentLoaded", () => {
        iniciarCrossFitPro();
        setTimeout(iniciarCrossFitPro, 300);
    });
    if (document.readyState !== "loading") iniciarCrossFitPro();
})();
// Asegurar visibilidad de CrossFit / Box y Base de Ejercicios en index.html
(function asegurarVisibilidadCrossFitEnIndex() {
    function corregirIndexCF() {
        let lic = {};
        try {
            lic = typeof obtenerLicenciaConfigCDM === "function"
                ? obtenerLicenciaConfigCDM()
                : JSON.parse(localStorage.getItem("cdm_licencia_config_v1") || "{}");
        } catch {}
        const mod = lic?.modulos || {};
        const tieneCF = Boolean(mod.crossfit);
        const tieneGymTrad = mod.gymTradicional !== undefined
            ? Boolean(mod.gymTradicional)
            : Boolean(mod.gym && !mod.crossfit);
        const soloCF = tieneCF && !tieneGymTrad;

        if (!tieneCF) return;

        document.querySelectorAll('.sidebar-nav a[href*="gym.html"], .sports-showcase-grid a[href*="gym.html"]').forEach(el => {
            el.classList.remove("hidden");
            el.style.removeProperty("display");
        });

        if (soloCF) {
            const cardGym = document.querySelector('.sports-showcase-grid a[href*="gym.html"]');
            if (cardGym) {
                const h = cardGym.querySelector("h3, h4");
                const p = cardGym.querySelector("p");
                if (h) h.textContent = "🔥 CrossFit / Box";
                if (p) p.textContent = "Atletas, check-in, videoteca técnica, sesiones por bloques y cuotas";
            }
            const sideGym = document.querySelector('.sidebar-nav a[href*="gym.html"] span');
            if (sideGym) sideGym.textContent = "CrossFit / Box";
        }

        const sideBase = document.querySelector('.app-sidebar .side-link[data-nav="base_general"]');
        if (sideBase) {
            sideBase.classList.remove("hidden");
            sideBase.style.removeProperty("display");
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => {
            corregirIndexCF();
            setTimeout(corregirIndexCF, 350);
            setTimeout(corregirIndexCF, 900);
        });
    } else {
        corregirIndexCF();
        setTimeout(corregirIndexCF, 350);
        setTimeout(corregirIndexCF, 900);
    }
})();