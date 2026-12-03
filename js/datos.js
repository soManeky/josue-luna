/* ==========================================================
   datos.js
   Carga marca.json y propiedades.json y reúne las funciones
   que usan las tres páginas (formato de precios, tarjetas,
   WhatsApp, formularios y aparición al hacer scroll).
   ========================================================== */

(function () {
  "use strict";

  var RUTA_MARCA = "./datos/marca.json";
  var RUTA_PROPIEDADES = "./datos/propiedades.json";

  // Tipo de cambio usado solo para ordenar por precio. Nunca se muestra.
  var TIPO_CAMBIO = 7.70;

  // Estados que se muestran al público.
  var VISIBLES = ["Publicada", "Reservada"];

  function cargarJSON(ruta) {
    return fetch(ruta, { cache: "no-cache" }).then(function (r) {
      if (!r.ok) throw new Error("No se pudo cargar " + ruta);
      return r.json();
    });
  }

  function cargarTodo() {
    return Promise.all([cargarJSON(RUTA_MARCA), cargarJSON(RUTA_PROPIEDADES)]).then(function (res) {
      var marca = res[0];
      var propiedades = res[1];
      aplicarMarca(marca);
      return { marca: marca, propiedades: propiedades };
    });
  }

  /* ---------- Utilidades de texto ---------- */

  function quitarTildes(texto) {
    return String(texto || "").normalize("NFD").replace(/[̀-ͯ]/g, "");
  }

  function normalizar(texto) {
    return quitarTildes(texto).toLowerCase().trim();
  }

  function aSlug(texto) {
    return normalizar(texto).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  }

  function escapar(texto) {
    return String(texto == null ? "" : texto)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function parrafos(texto) {
    return String(texto || "")
      .split(/\n\s*\n/)
      .map(function (p) { return p.trim(); })
      .filter(Boolean)
      .map(function (p) { return "<p>" + escapar(p) + "</p>"; })
      .join("");
  }

  /* ---------- Propiedades ---------- */

  function esVisible(p) {
    return VISIBLES.indexOf(p.estado) !== -1;
  }

  function visibles(lista) {
    return lista.filter(esVisible);
  }

  function formatoNumero(n) {
    return Number(n).toLocaleString("en-US", { maximumFractionDigits: 0 });
  }

  // Devuelve { monto: "US$485,000", sufijo: " / mes" } o { monto: "Precio a consultar", sufijo: "" }
  function precio(p) {
    if (!p.mostrarPrecio || !p.precio) {
      return { monto: "Precio a consultar", sufijo: "", consultar: true };
    }
    return {
      monto: p.moneda + formatoNumero(p.precio),
      sufijo: p.operacion === "Renta" ? " / mes" : "",
      consultar: false
    };
  }

  function precioTexto(p) {
    var x = precio(p);
    return x.monto + x.sufijo;
  }

  function precioHTML(p) {
    var x = precio(p);
    return escapar(x.monto) + (x.sufijo ? "<small>" + escapar(x.sufijo) + "</small>" : "");
  }

  // Precio en quetzales, solo para ordenar.
  function precioEnQ(p) {
    if (!p.mostrarPrecio || !p.precio) return null;
    return p.moneda === "US$" ? p.precio * TIPO_CAMBIO : p.precio;
  }

  function banosTexto(n) {
    return String(n).replace(".5", " ½").replace(/^0 ½$/, "½");
  }

  /* ---------- Íconos de línea fina ---------- */

  var ICONOS = {
    habitaciones: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 18V7"/><path d="M21 18v-5a3 3 0 0 0-3-3h-8v6"/><path d="M3 16h18"/><circle cx="6.5" cy="12" r="1.8"/></svg>',
    banos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16v2a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5v-2z"/><path d="M6 12V5a2 2 0 0 1 3.5-1.3"/><path d="M8 19l-1 2M16 19l1 2"/></svg>',
    parqueos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 16V12l2-5h10l2 5v4"/><path d="M3 16h18v2H3z"/><circle cx="7.5" cy="13.5" r=".6"/><circle cx="16.5" cy="13.5" r=".6"/></svg>',
    construccion: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-7 9 7"/><path d="M5 9.5V20h14V9.5"/><path d="M10 20v-5h4v5"/></svg>',
    terreno: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h16v16H4z"/><path d="M4 9h3M4 14h3M9 4v3M14 4v3"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.1 5.1 0 0 0 1.1 2.7 11.7 11.7 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.4-.3z"/></svg>',
    compartir: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/></svg>',
    buscar: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.3" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
    flecha: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
    flechaDer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
    cerrar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'
  };

  /* ---------- Marcador elegante si una foto no carga ---------- */

  function marcadorSVG(texto) {
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1200" viewBox="0 0 1600 1200">' +
      '<rect width="1600" height="1200" fill="#0B1F3A"/>' +
      '<rect x="60" y="60" width="1480" height="1080" fill="none" stroke="#C6A15B" stroke-opacity=".5"/>' +
      '<path d="M640 640l160-130 160 130v170H640z" fill="none" stroke="#C9CED6" stroke-width="3"/>' +
      '<text x="800" y="900" text-anchor="middle" font-family="Georgia,serif" font-size="44" fill="#C9CED6" letter-spacing="6">' +
      escapar(texto || "Fotografía próximamente") + "</text></svg>";
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  // Cualquier <img data-respaldo> que falle se cambia por el marcador.
  document.addEventListener("error", function (e) {
    var img = e.target;
    if (img && img.tagName === "IMG" && img.hasAttribute("data-respaldo") && !img.dataset.fallo) {
      img.dataset.fallo = "1";
      img.src = marcadorSVG();
    }
  }, true);

  /* ---------- Tarjeta de propiedad ---------- */

  function urlFicha(p) {
    return "./propiedad.html?id=" + encodeURIComponent(p.slug);
  }

  function urlFoto(url, ancho) {
    if (!url) return marcadorSVG();
    if (url.indexOf("images.unsplash.com") !== -1) {
      return url.replace(/w=\d+/, "w=" + ancho);
    }
    return url;
  }

  function tarjeta(p) {
    var datos = [];
    if (p.habitaciones) datos.push("<li>" + ICONOS.habitaciones + p.habitaciones + " hab.</li>");
    if (p.banos) datos.push("<li>" + ICONOS.banos + banosTexto(p.banos) + " baños</li>");
    if (p.construccionM2) datos.push("<li>" + ICONOS.construccion + formatoNumero(p.construccionM2) + " m²</li>");
    else if (p.terrenoM2) datos.push("<li>" + ICONOS.terreno + formatoNumero(p.terrenoM2) + " m² de terreno</li>");

    var sello = p.estado === "Reservada"
      ? '<span class="tarjeta__sello tarjeta__sello--reservada">Reservada</span>'
      : '<span class="tarjeta__sello">' + escapar(p.operacion) + "</span>";

    return (
      '<a class="tarjeta aparecer" href="' + urlFicha(p) + '">' +
        '<div class="tarjeta__foto">' +
          '<img src="' + escapar(urlFoto(p.fotos && p.fotos[0], 900)) + '" alt="' + escapar(p.titulo + ", " + p.sector + ", " + p.zona) + '" width="900" height="675" loading="lazy" decoding="async" data-respaldo>' +
          sello +
        "</div>" +
        '<div class="tarjeta__cuerpo">' +
          '<p class="tarjeta__zona">' + escapar(p.zona) + " · " + escapar(p.sector) + "</p>" +
          '<h3 class="tarjeta__titulo">' + escapar(p.titulo) + "</h3>" +
          '<p class="tarjeta__precio">' + precioHTML(p) + "</p>" +
          (datos.length ? '<ul class="tarjeta__datos">' + datos.join("") + "</ul>" : "") +
        "</div>" +
      "</a>"
    );
  }

  /* ---------- Marca: colores y textos ---------- */

  function aplicarMarca(marca) {
    var raiz = document.documentElement.style;
    var c = marca.colores || {};
    Object.keys(c).forEach(function (k) { raiz.setProperty("--" + k, c[k]); });

    // Rellena cualquier elemento con data-marca="campo"
    document.querySelectorAll("[data-marca]").forEach(function (el) {
      var valor = marca[el.getAttribute("data-marca")];
      if (typeof valor === "string") el.textContent = valor;
    });

    // Correo y WhatsApp en el pie y en contacto
    document.querySelectorAll("[data-marca-correo]").forEach(function (el) {
      el.textContent = marca.correo;
      if (marca.correo && marca.correo.indexOf("@") !== -1) el.setAttribute("href", "mailto:" + marca.correo);
    });
    document.querySelectorAll("[data-marca-telefono]").forEach(function (el) {
      el.textContent = telefonoLegible(marca.whatsapp);
      el.setAttribute("href", urlWhatsApp(marca, ""));
    });
    document.querySelectorAll("[data-marca-whatsapp]").forEach(function (el) {
      el.setAttribute("href", urlWhatsApp(marca, el.getAttribute("data-mensaje") || ""));
    });
    document.querySelectorAll("[data-marca-ano]").forEach(function (el) {
      el.textContent = "© " + new Date().getFullYear() + " " + marca.nombre;
    });

    insertarFlotante(marca);
  }

  function telefonoLegible(numero) {
    var n = String(numero || "");
    if (n.indexOf("502") === 0 && n.length === 11) {
      return "+502 " + n.slice(3, 7) + " " + n.slice(7);
    }
    return "+" + n;
  }

  function urlWhatsApp(marca, mensaje) {
    var numero = String(marca.whatsapp || "").replace(/[^0-9X]/gi, "");
    return "https://wa.me/" + numero + (mensaje ? "?text=" + encodeURIComponent(mensaje) : "");
  }

  function primerNombre(marca) {
    return String(marca.nombre || "").split(" ")[0];
  }

  function insertarFlotante(marca) {
    if (document.querySelector(".flotante")) return;
    var a = document.createElement("a");
    a.className = "flotante";
    a.href = urlWhatsApp(marca, "Hola " + primerNombre(marca) + ", vi tu página y me gustaría hacerte una consulta.");
    a.target = "_blank";
    a.rel = "noopener";
    a.setAttribute("aria-label", "Escribir por WhatsApp a " + marca.nombre);
    a.innerHTML = ICONOS.whatsapp;
    document.body.appendChild(a);
  }

  /* ---------- Formularios (sin servidor) ---------- */

  function marcarError(campo, mensaje) {
    var envoltura = campo.closest(".campo");
    if (!envoltura) return;
    envoltura.classList.toggle("campo--error", !!mensaje);
    var aviso = envoltura.querySelector(".campo__error");
    if (!aviso) {
      aviso = document.createElement("span");
      aviso.className = "campo__error";
      envoltura.appendChild(aviso);
    }
    aviso.textContent = mensaje || "";
    campo.setAttribute("aria-invalid", mensaje ? "true" : "false");
  }

  function validar(form) {
    var ok = true;
    var primero = null;
    form.querySelectorAll("input, textarea, select").forEach(function (campo) {
      if (campo.type === "radio" || campo.type === "hidden") return;
      var v = campo.value.trim();
      var msj = "";
      if (campo.required && !v) msj = "Este dato es necesario.";
      else if (campo.type === "tel" && v && v.replace(/\D/g, "").length < 8) msj = "Escribí un teléfono de 8 dígitos.";
      else if (campo.type === "email" && v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) msj = "Revisá el correo.";
      marcarError(campo, msj);
      if (msj) { ok = false; if (!primero) primero = campo; }
    });
    if (primero) primero.focus();
    return ok;
  }

  // armar(datos) devuelve el texto del mensaje de WhatsApp.
  function prepararFormulario(form, marca, armar) {
    if (!form) return;
    form.setAttribute("novalidate", "");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validar(form)) return;

      var datos = {};
      new FormData(form).forEach(function (valor, clave) { datos[clave] = String(valor).trim(); });

      // TODO: conectar al worker
      // Aquí se enviarán los datos a un servidor (por ejemplo un worker) antes de abrir WhatsApp.

      window.open(urlWhatsApp(marca, armar(datos)), "_blank", "noopener");

      var conf = form.querySelector(".confirmacion");
      if (conf) {
        conf.textContent = "Gracias, te escribo pronto.";
        conf.classList.add("visible");
      }
      form.reset();
    });
  }

  /* ---------- Aparición suave al hacer scroll ---------- */

  var observador = null;
  function activarAparicion(raiz) {
    var elementos = (raiz || document).querySelectorAll(".aparecer:not(.visible)");
    if (!("IntersectionObserver" in window)) {
      elementos.forEach(function (el) { el.classList.add("visible"); });
      return;
    }
    if (!observador) {
      observador = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add("visible");
            observador.unobserve(en.target);
          }
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    }
    elementos.forEach(function (el) { observador.observe(el); });
  }

  function opcionesUnicas(lista, campo) {
    var vistos = [];
    lista.forEach(function (p) { if (p[campo] && vistos.indexOf(p[campo]) === -1) vistos.push(p[campo]); });
    return vistos;
  }

  function mostrarError(contenedor, error) {
    console.error(error);
    if (contenedor) {
      contenedor.innerHTML = '<div class="sin-resultados"><p>No se pudo cargar la información.</p></div>';
    }
  }

  window.Sitio = {
    cargarTodo: cargarTodo,
    visibles: visibles,
    esVisible: esVisible,
    precio: precio,
    precioTexto: precioTexto,
    precioHTML: precioHTML,
    precioEnQ: precioEnQ,
    banosTexto: banosTexto,
    formatoNumero: formatoNumero,
    normalizar: normalizar,
    aSlug: aSlug,
    escapar: escapar,
    parrafos: parrafos,
    tarjeta: tarjeta,
    urlFicha: urlFicha,
    urlFoto: urlFoto,
    urlWhatsApp: urlWhatsApp,
    primerNombre: primerNombre,
    marcadorSVG: marcadorSVG,
    prepararFormulario: prepararFormulario,
    activarAparicion: activarAparicion,
    opcionesUnicas: opcionesUnicas,
    mostrarError: mostrarError,
    ICONOS: ICONOS
  };
})();
