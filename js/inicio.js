/* inicio.js — página de inicio */
(function () {
  "use strict";
  var S = window.Sitio;

  function llenarSelect(select, valores) {
    valores.forEach(function (v) {
      var o = document.createElement("option");
      o.value = S.aSlug(v);
      o.textContent = v;
      select.appendChild(o);
    });
  }

  S.cargarTodo().then(function (d) {
    var marca = d.marca;
    var lista = S.visibles(d.propiedades);
    var nombre = S.primerNombre(marca);

    // SEO desde marca.json
    if (marca.seo) {
      document.title = marca.seo.titulo;
      var meta = document.querySelector('meta[name="description"]');
      if (meta) meta.setAttribute("content", marca.seo.descripcion);
    }
    var ld = document.getElementById("datos-estructurados");
    if (ld) {
      ld.textContent = JSON.stringify({
        "@context": "https://schema.org",
        "@type": "RealEstateAgent",
        "name": marca.nombre,
        "description": marca.seo ? marca.seo.descripcion : marca.especialidad,
        "image": new URL(marca.foto, location.href).href,
        "url": location.href.split("#")[0].split("?")[0],
        "telephone": "+" + marca.whatsapp,
        "email": marca.correo,
        "areaServed": marca.zonas,
        "address": { "@type": "PostalAddress", "addressLocality": "Ciudad de Guatemala", "addressCountry": "GT" },
        "parentOrganization": { "@type": "Organization", "name": marca.empresa }
      });
    }

    // Fotos del asesor
    ["foto-portada", "foto-quien"].forEach(function (id) {
      var img = document.getElementById(id);
      if (!img) return;
      img.src = "./" + marca.foto.replace(/^\.?\//, "");
      img.alt = "Retrato de " + marca.nombre + ", " + marca.titulo.toLowerCase();
    });

    // Buscador corto
    var tipos = S.opcionesUnicas(lista, "tipo");
    llenarSelect(document.getElementById("buscador-tipo"), tipos);
    llenarSelect(document.getElementById("buscador-zona"), marca.zonas || S.opcionesUnicas(lista, "zona"));

    var buscador = document.getElementById("buscador-corto");
    buscador.addEventListener("submit", function (e) {
      e.preventDefault();
      var params = new URLSearchParams();
      new FormData(buscador).forEach(function (v, k) { if (v) params.set(k, v); });
      var q = params.toString();
      location.href = "./propiedades.html" + (q ? "?" + q : "");
    });

    // Quién soy
    document.getElementById("texto-quien").innerHTML = S.parrafos(marca.quienSoy);
    document.getElementById("cifras").innerHTML = (marca.cifras || []).map(function (c) {
      return '<div class="cifra"><span class="cifra__valor">' + S.escapar(c.valor) + '</span><span class="cifra__etiqueta">' + S.escapar(c.etiqueta) + "</span></div>";
    }).join("");
    document.getElementById("zonas").innerHTML = (marca.zonas || []).map(function (z) {
      return "<li>" + S.escapar(z) + "</li>";
    }).join("");

    // Destacadas
    var destacadas = lista.filter(function (p) { return p.destacada; }).slice(0, 4);
    var cont = document.getElementById("lista-destacadas");
    cont.innerHTML = destacadas.map(S.tarjeta).join("");

    // Botón de WhatsApp en contacto
    var bw = document.getElementById("boton-whatsapp-contacto");
    bw.innerHTML = S.ICONOS.whatsapp + "Escribir por WhatsApp";
    bw.href = S.urlWhatsApp(marca, "Hola " + nombre + ", vi tu página y me gustaría hacerte una consulta.");

    // Formularios
    S.prepararFormulario(document.getElementById("form-breve"), marca, function (f) {
      return "Hola " + nombre + ", soy " + f.nombre + ".\n" +
        "Estoy buscando: " + f.busca + "\n" +
        "Mi teléfono: " + f.telefono;
    });

    S.prepararFormulario(document.getElementById("form-contacto"), marca, function (f) {
      var t = "Hola " + nombre + ", soy " + f.nombre + ".\n" +
        "Me interesa " + (f.interes || "comprar") + ".\n";
      if (f.mensaje) t += f.mensaje + "\n";
      t += "Teléfono: " + f.telefono;
      if (f.correo) t += "\nCorreo: " + f.correo;
      return t;
    });

    S.activarAparicion();
  }).catch(function (err) {
    S.mostrarError(document.getElementById("lista-destacadas"), err);
    S.activarAparicion();
  });
})();
