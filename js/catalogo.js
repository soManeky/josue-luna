/* catalogo.js — buscador, filtros y orden del catálogo */
(function () {
  "use strict";
  var S = window.Sitio;

  var form = document.getElementById("filtros");
  var resultados = document.getElementById("resultados");
  var vacio = document.getElementById("sin-resultados");
  var contador = document.getElementById("contador");
  var CAMPOS = ["q", "operacion", "tipo", "zona", "min", "max", "hab", "orden"];

  var todas = [];
  var marca = null;

  function llenarSelect(select, valores) {
    valores.forEach(function (v) {
      var o = document.createElement("option");
      o.value = S.aSlug(v);
      o.textContent = v;
      select.appendChild(o);
    });
  }

  function leerFiltros() {
    var f = {};
    CAMPOS.forEach(function (c) {
      var el = form.elements[c];
      f[c] = el ? String(el.value).trim() : "";
    });
    return f;
  }

  function ponerFiltros(params) {
    CAMPOS.forEach(function (c) {
      var el = form.elements[c];
      if (!el) return;
      var v = params.get(c) || "";
      if (el.tagName === "SELECT") {
        var existe = Array.prototype.some.call(el.options, function (o) { return o.value === v; });
        el.value = existe ? v : (c === "orden" ? "recientes" : "");
      } else {
        el.value = v;
      }
    });
  }

  function actualizarURL(f) {
    var params = new URLSearchParams();
    CAMPOS.forEach(function (c) {
      if (f[c] && !(c === "orden" && f[c] === "recientes")) params.set(c, f[c]);
    });
    var q = params.toString();
    history.replaceState(null, "", location.pathname + (q ? "?" + q : ""));
  }

  function coincide(p, f) {
    if (f.operacion && S.aSlug(p.operacion) !== f.operacion) return false;
    if (f.tipo && S.aSlug(p.tipo) !== f.tipo) return false;
    if (f.zona && S.aSlug(p.zona) !== f.zona) return false;
    if (f.hab && (p.habitaciones || 0) < Number(f.hab)) return false;

    if (f.min || f.max) {
      var q = S.precioEnQ(p);
      if (q === null) return false; // "Precio a consultar" no entra en un rango de precio
      if (f.min && q < Number(f.min)) return false;
      if (f.max && q > Number(f.max)) return false;
    }

    if (f.q) {
      var texto = S.normalizar([p.titulo, p.sector, p.zona, p.descripcion].join(" "));
      var palabras = S.normalizar(f.q).split(/\s+/).filter(Boolean);
      for (var i = 0; i < palabras.length; i++) {
        if (texto.indexOf(palabras[i]) === -1) return false;
      }
    }
    return true;
  }

  function numeroCodigo(p) {
    return Number(String(p.codigo).replace(/\D/g, "")) || 0;
  }

  function ordenar(lista, orden) {
    var copia = lista.slice();
    if (orden === "precio-asc" || orden === "precio-desc") {
      var signo = orden === "precio-asc" ? 1 : -1;
      copia.sort(function (a, b) {
        var pa = S.precioEnQ(a), pb = S.precioEnQ(b);
        // "Precio a consultar" siempre al final
        if (pa === null && pb === null) return 0;
        if (pa === null) return 1;
        if (pb === null) return -1;
        return (pa - pb) * signo;
      });
    } else {
      // Más recientes: el código más alto es el más reciente
      copia.sort(function (a, b) { return numeroCodigo(b) - numeroCodigo(a); });
    }
    return copia;
  }

  function pintar() {
    var f = leerFiltros();
    var lista = ordenar(todas.filter(function (p) { return coincide(p, f); }), f.orden);

    resultados.innerHTML = lista.map(S.tarjeta).join("");
    vacio.hidden = lista.length !== 0;
    contador.textContent = lista.length === 1 ? "1 propiedad" : lista.length + " propiedades";
    actualizarURL(f);
    S.activarAparicion(resultados);
  }

  function limpiar() {
    form.reset();
    form.elements.orden.value = "recientes";
    pintar();
  }

  var espera = null;
  form.addEventListener("input", function (e) {
    clearTimeout(espera);
    espera = setTimeout(pintar, e.target.name === "q" || e.target.type === "number" ? 220 : 0);
  });
  form.addEventListener("change", pintar);
  form.addEventListener("submit", function (e) { e.preventDefault(); pintar(); });
  document.getElementById("limpiar").addEventListener("click", limpiar);
  document.getElementById("limpiar-vacio").addEventListener("click", limpiar);

  S.cargarTodo().then(function (d) {
    marca = d.marca;
    todas = S.visibles(d.propiedades);

    llenarSelect(document.getElementById("filtro-tipo"), S.opcionesUnicas(todas, "tipo"));
    var zonas = (marca.zonas || []).slice();
    S.opcionesUnicas(todas, "zona").forEach(function (z) { if (zonas.indexOf(z) === -1) zonas.push(z); });
    llenarSelect(document.getElementById("filtro-zona"), zonas);

    ponerFiltros(new URLSearchParams(location.search));
    pintar();
    S.activarAparicion();
  }).catch(function (err) {
    S.mostrarError(resultados, err);
  });
})();
