/* ficha.js — ficha de una propiedad (lee ?id= de la URL) */
(function () {
  "use strict";
  var S = window.Sitio;
  var main = document.getElementById("contenido");

  function noDisponible(marca) {
    document.title = "Propiedad no disponible | " + marca.nombre;
    main.innerHTML =
      '<section class="no-disponible contenedor">' +
        '<p class="antetitulo">Propiedad</p>' +
        "<h1>Esta propiedad ya no está disponible</h1>" +
        '<a class="boton boton--linea" href="./propiedades.html">Ver propiedades disponibles</a>' +
      "</section>";
  }

  function dato(icono, valor, etiqueta) {
    return "<li>" + icono + "<strong>" + valor + "</strong><span>" + etiqueta + "</span></li>";
  }

  function similares(p, lista) {
    var otras = lista.filter(function (x) { return x.slug !== p.slug; });
    var mismaZona = otras.filter(function (x) { return x.zona === p.zona; });
    var mismaOp = otras.filter(function (x) { return x.zona !== p.zona && x.operacion === p.operacion; });
    return mismaZona.concat(mismaOp).slice(0, 3);
  }

  function pintar(p, marca, lista) {
    var nombre = S.primerNombre(marca);
    var fotos = (p.fotos && p.fotos.length) ? p.fotos : [""];
    var lugar = p.sector + ", " + p.zona;

    // SEO de la ficha
    document.title = p.titulo + " | " + S.precioTexto(p) + " | " + marca.nombre;
    var meta = document.querySelector('meta[name="description"]');
    if (meta) {
      meta.setAttribute("content",
        p.tipo + " en " + p.operacion.toLowerCase() + " en " + lugar + ". " + S.precioTexto(p) + ". " +
        String(p.descripcion).split("\n")[0].slice(0, 120));
    }

    var datos = [];
    if (p.habitaciones) datos.push(dato(S.ICONOS.habitaciones, p.habitaciones, p.habitaciones === 1 ? "habitación" : "habitaciones"));
    if (p.banos) datos.push(dato(S.ICONOS.banos, S.banosTexto(p.banos), p.banos === 1 ? "baño" : "baños"));
    if (p.parqueos) datos.push(dato(S.ICONOS.parqueos, p.parqueos, p.parqueos === 1 ? "parqueo" : "parqueos"));
    if (p.construccionM2) datos.push(dato(S.ICONOS.construccion, S.formatoNumero(p.construccionM2), "m² de construcción"));
    if (p.terrenoM2) datos.push(dato(S.ICONOS.terreno, S.formatoNumero(p.terrenoM2), "m² de terreno"));

    var mensaje = "Hola " + nombre + ", me interesa la propiedad " + p.codigo + " (" + p.titulo + "). ¿Me das más información?";

    var miniaturas = fotos.length > 1 ? fotos.map(function (f, i) {
      return '<button type="button" data-indice="' + i + '" aria-label="Ver foto ' + (i + 1) + '"' + (i === 0 ? ' aria-current="true"' : "") + ">" +
        '<img src="' + S.escapar(S.urlFoto(f, 320)) + '" alt="" width="320" height="240" loading="lazy" decoding="async" data-respaldo></button>';
    }).join("") : "";

    var simil = similares(p, lista);

    main.innerHTML =
      '<article class="ficha">' +
        '<div class="contenedor">' +
          '<a class="ficha__volver" href="./propiedades.html">' + S.ICONOS.flecha.replace("<svg", '<svg width="14" height="14"') + "Volver al catálogo</a>" +

          '<div class="galeria">' +
            '<button class="galeria__principal" type="button" id="foto-principal" aria-label="Ver fotos a pantalla completa">' +
              '<img id="img-principal" src="' + S.escapar(S.urlFoto(fotos[0], 1600)) + '" alt="' + S.escapar(p.titulo + " en " + lugar + ", foto 1") + '" width="1600" height="1067" decoding="async" fetchpriority="high" data-respaldo>' +
              (fotos.length > 1 ? '<span class="galeria__contador" id="contador-fotos">1 / ' + fotos.length + "</span>" : "") +
            "</button>" +
            (miniaturas ? '<div class="galeria__miniaturas" id="miniaturas">' + miniaturas + "</div>" : "") +
          "</div>" +

          '<div class="ficha__rejilla">' +
            "<div>" +
              '<p class="ficha__ubicacion">' + S.escapar(p.tipo) + " en " + S.escapar(p.operacion.toLowerCase()) + " · " + S.escapar(lugar) + "</p>" +
              "<h1>" + S.escapar(p.titulo) + "</h1>" +
              '<p class="ficha__precio">' + S.precioHTML(p) + "</p>" +
              '<p class="ficha__codigo">Código ' + S.escapar(p.codigo) +
                (p.estado === "Reservada" ? '<span class="ficha__estado">Reservada</span>' : "") + "</p>" +
              (datos.length ? '<ul class="datos-fila">' + datos.join("") + "</ul>" : "") +
              '<div class="ficha__descripcion">' + S.parrafos(p.descripcion) + "</div>" +
              (p.amenidades && p.amenidades.length ?
                "<h2>Amenidades</h2><ul class=\"amenidades\">" + p.amenidades.map(function (a) { return "<li>" + S.escapar(a) + "</li>"; }).join("") + "</ul>" : "") +
              (p.ubicacionMapa ?
                '<h2>Ubicación aproximada</h2><div class="mapa"><iframe src="' + S.escapar(p.ubicacionMapa) + '" title="Mapa aproximado de ' + S.escapar(lugar) + '" loading="lazy" referrerpolicy="no-referrer-when-downgrade" width="800" height="320"></iframe></div>' : "") +
            "</div>" +

            '<aside class="ficha__lateral" aria-label="Contacto">' +
              '<div class="asesor-mini">' +
                '<img src="./' + S.escapar(marca.foto.replace(/^\.?\//, "")) + '" alt="Retrato de ' + S.escapar(marca.nombre) + '" width="112" height="112" loading="lazy">' +
                "<div><strong>" + S.escapar(marca.nombre) + "</strong><span>" + S.escapar(marca.titulo) + " · " + S.escapar(marca.empresa) + "</span></div>" +
              "</div>" +
              "<p>Escribime y coordinamos una visita o te envío más información.</p>" +
              '<a class="boton boton--ancho" target="_blank" rel="noopener" id="boton-whatsapp" href="' + S.escapar(S.urlWhatsApp(marca, mensaje)) + '">' + S.ICONOS.whatsapp + "Consultar por WhatsApp</a>" +
              '<button class="boton boton--linea boton--ancho" type="button" id="boton-compartir">' + S.ICONOS.compartir + "Compartir</button>" +
              '<p class="aviso" id="aviso" role="status" aria-live="polite"></p>' +
            "</aside>" +
          "</div>" +
        "</div>" +
      "</article>" +

      (simil.length ?
        '<section class="seccion similares" aria-labelledby="titulo-similares">' +
          '<div class="contenedor">' +
            '<h2 class="seccion__titulo" id="titulo-similares">Propiedades similares</h2>' +
            '<div class="rejilla-propiedades">' + simil.map(S.tarjeta).join("") + "</div>" +
          "</div>" +
        "</section>" : "");

    prepararGaleria(p, fotos, lugar);
    prepararCompartir(p);
    S.activarAparicion();
  }

  /* ---------- Galería y visor ---------- */

  function prepararGaleria(p, fotos, lugar) {
    var actual = 0;
    var principal = document.getElementById("img-principal");
    var contadorFotos = document.getElementById("contador-fotos");
    var miniaturas = document.getElementById("miniaturas");

    var visor = document.getElementById("visor");
    var vImg = document.getElementById("visor-imagen");
    var vContador = document.getElementById("visor-contador");
    var bCerrar = document.getElementById("visor-cerrar");
    var bAnt = document.getElementById("visor-anterior");
    var bSig = document.getElementById("visor-siguiente");
    bCerrar.innerHTML = S.ICONOS.cerrar;
    bAnt.innerHTML = S.ICONOS.flecha;
    bSig.innerHTML = S.ICONOS.flechaDer;
    var varias = fotos.length > 1;
    bAnt.hidden = bSig.hidden = !varias;

    function alt(i) { return p.titulo + " en " + lugar + ", foto " + (i + 1); }

    function mostrar(i) {
      actual = (i + fotos.length) % fotos.length;
      principal.removeAttribute("data-fallo");
      principal.src = S.urlFoto(fotos[actual], 1600);
      principal.alt = alt(actual);
      if (contadorFotos) contadorFotos.textContent = (actual + 1) + " / " + fotos.length;
      if (miniaturas) {
        miniaturas.querySelectorAll("button").forEach(function (b, j) {
          if (j === actual) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
        });
      }
      if (visor.classList.contains("abierto")) {
        vImg.src = S.urlFoto(fotos[actual], window.innerWidth > 900 ? 2000 : 1200);
        vImg.alt = alt(actual);
        vContador.textContent = varias ? (actual + 1) + " / " + fotos.length : "";
      }
    }

    var ultimoFoco = null;
    function abrir() {
      ultimoFoco = document.activeElement;
      visor.classList.add("abierto");
      document.body.style.overflow = "hidden";
      mostrar(actual);
      bCerrar.focus();
    }
    function cerrar() {
      visor.classList.remove("abierto");
      document.body.style.overflow = "";
      if (ultimoFoco) ultimoFoco.focus();
    }

    document.getElementById("foto-principal").addEventListener("click", abrir);
    if (miniaturas) {
      miniaturas.addEventListener("click", function (e) {
        var b = e.target.closest("button");
        if (b) mostrar(Number(b.getAttribute("data-indice")));
      });
    }
    bCerrar.addEventListener("click", cerrar);
    bAnt.addEventListener("click", function () { mostrar(actual - 1); });
    bSig.addEventListener("click", function () { mostrar(actual + 1); });
    visor.addEventListener("click", function (e) { if (e.target === visor) cerrar(); });

    document.addEventListener("keydown", function (e) {
      if (!visor.classList.contains("abierto")) return;
      if (e.key === "Escape") cerrar();
      else if (e.key === "ArrowLeft") mostrar(actual - 1);
      else if (e.key === "ArrowRight") mostrar(actual + 1);
    });

    // Deslizar con el dedo (en el visor y en la foto principal)
    function deslizable(el, alTerminar) {
      var x0 = null, y0 = null;
      el.addEventListener("touchstart", function (e) {
        x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
      }, { passive: true });
      el.addEventListener("touchend", function (e) {
        if (x0 === null) return;
        var dx = e.changedTouches[0].clientX - x0;
        var dy = e.changedTouches[0].clientY - y0;
        x0 = null;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
          alTerminar(dx < 0 ? 1 : -1);
          e.preventDefault();
        }
      });
    }
    if (varias) {
      deslizable(visor, function (dir) { mostrar(actual + dir); });
      deslizable(document.getElementById("foto-principal"), function (dir) { mostrar(actual + dir); });
    }
  }

  /* ---------- Compartir ---------- */

  function prepararCompartir(p) {
    var boton = document.getElementById("boton-compartir");
    var aviso = document.getElementById("aviso");
    var esCelular = window.matchMedia("(pointer: coarse)").matches;

    function avisar(texto) {
      aviso.textContent = texto;
      aviso.classList.add("visible");
      clearTimeout(avisar.t);
      avisar.t = setTimeout(function () { aviso.classList.remove("visible"); }, 2500);
    }

    function copiar(url) {
      if (navigator.clipboard && window.isSecureContext) {
        return navigator.clipboard.writeText(url).catch(function () { return copiarAntiguo(url); });
      }
      return copiarAntiguo(url);
    }

    function copiarAntiguo(url) {
      return new Promise(function (ok, mal) {
        var t = document.createElement("textarea");
        t.value = url;
        t.setAttribute("readonly", "");
        t.style.position = "fixed"; t.style.opacity = "0";
        document.body.appendChild(t);
        t.select();
        try { document.execCommand("copy") ? ok() : mal(); } catch (e) { mal(e); }
        document.body.removeChild(t);
      });
    }

    boton.addEventListener("click", function () {
      var url = location.href;
      if (esCelular && navigator.share) {
        navigator.share({ title: p.titulo, text: p.titulo + " · " + S.precioTexto(p), url: url }).catch(function () {});
        return;
      }
      copiar(url).then(function () { avisar("Enlace copiado"); }, function () { avisar(url); });
    });
  }

  /* ---------- Inicio ---------- */

  S.cargarTodo().then(function (d) {
    var id = new URLSearchParams(location.search).get("id");
    var p = d.propiedades.filter(function (x) { return x.slug === id; })[0];
    if (!p || !S.esVisible(p)) {
      noDisponible(d.marca);
      return;
    }
    pintar(p, d.marca, S.visibles(d.propiedades));
  }).catch(function (err) {
    S.mostrarError(main, err);
  });
})();
