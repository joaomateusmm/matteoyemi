// @ts-nocheck
"use client";

import { useEffect, useRef } from "react";

export default function DiarioApp({ initialTab = "hoje" }: { initialTab?: string }) {
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    (function () {
      "use strict";
      var $ = function (s, r) {
        return (r || document).querySelector(s);
      };
      var esc = function (s) {
        return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
          return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
          }[c];
        });
      };
      var pad = function (n) {
        return String(n).padStart(2, "0");
      };
      var ymd = function (d) {
        return (
          d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate())
        );
      };
      var hm = function (d) {
        return pad(d.getHours()) + ":" + pad(d.getMinutes());
      };
      var parseD = function (s) {
        var p = s.split("-").map(Number);
        return new Date(p[0], p[1] - 1, p[2], 12);
      };
      var addDays = function (s, n) {
        var d = parseD(s);
        d.setDate(d.getDate() + n);
        return ymd(d);
      };
      var diffDays = function (a, b) {
        return Math.round((parseD(b) - parseD(a)) / 864e5);
      };
      var today = function () {
        return ymd(new Date());
      };
      var addMonths = function (s, n) {
        var p = s.split("-").map(Number);
        var t = new Date(p[0], p[1] - 1 + n, 1, 12);
        var last = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate();
        t.setDate(Math.min(p[2], last));
        return ymd(t);
      };
      var WD = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
      var WDL = [
        "domingo",
        "segunda-feira",
        "terça-feira",
        "quarta-feira",
        "quinta-feira",
        "sexta-feira",
        "sábado",
      ];
      var MO = [
        "jan",
        "fev",
        "mar",
        "abr",
        "mai",
        "jun",
        "jul",
        "ago",
        "set",
        "out",
        "nov",
        "dez",
      ];
      var MOL = [
        "janeiro",
        "fevereiro",
        "março",
        "abril",
        "maio",
        "junho",
        "julho",
        "agosto",
        "setembro",
        "outubro",
        "novembro",
        "dezembro",
      ];
      function fmtShort(s) {
        var d = parseD(s);
        var y =
          d.getFullYear() !== new Date().getFullYear()
            ? " " + d.getFullYear()
            : "";
        return WD[d.getDay()] + ", " + d.getDate() + " " + MO[d.getMonth()] + y;
      }
      function fmtDM(s) {
        var d = parseD(s);
        var y =
          d.getFullYear() !== new Date().getFullYear()
            ? " " + d.getFullYear()
            : "";
        return d.getDate() + " " + MO[d.getMonth()] + y;
      }
      function fmtLong(s) {
        var d = parseD(s);
        return (
          WDL[d.getDay()] + ", " + d.getDate() + " de " + MOL[d.getMonth()]
        );
      }
      function rel(s) {
        var n = diffDays(today(), s);
        if (n === 0) return "hoje";
        if (n === 1) return "amanhã";
        if (n === -1) return "ontem";
        return n > 0 ? "em " + n + " dias" : "há " + -n + " dias";
      }
      function dur(ms) {
        var m = Math.max(0, Math.round(ms / 60000));
        var h = Math.floor(m / 60),
          mm = m % 60;
        if (h === 0) return m + " min";
        return mm ? h + "h " + pad(mm) + "min" : h + "h";
      }
      function ago(iso) {
        var ms = Date.now() - new Date(iso).getTime();
        return ms < 60000 ? "agora há pouco" : "há " + dur(ms);
      }
      var num = function (v) {
        var n = parseFloat(String(v == null ? "" : v).replace(",", "."));
        return isFinite(n) ? n : null;
      };
      var clone = function (o) {
        return JSON.parse(JSON.stringify(o));
      };
      var uid = function () {
        return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
      };
      var strip = function (o) {
        var c = Object.assign({}, o);
        delete c.id;
        return c;
      };
      var toLocalInput = function (d) {
        return ymd(d) + "T" + hm(d);
      };

      var IC = {
        home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v10h13V10"/>',
        shield:
          '<path d="M12 3 5 6v5.5c0 4.5 3 7.7 7 9 4-1.3 7-4.5 7-9V6z"/><path d="m9 12 2.2 2.2L15.5 10"/>',
        cal: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M8 3v4M16 3v4M4 10h16"/>',
        pill: '<rect x="3" y="8.5" width="18" height="7" rx="3.5" transform="rotate(-45 12 12)"/><path d="m9.2 9.2 5.6 5.6"/>',
        moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
        chart:
          '<path d="M4 20V4"/><path d="M4 20h16"/><path d="m7 15 4-5 3 3 5-7"/>',
        check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
        plus: '<path d="M12 5v14M5 12h14"/>',
        pencil: '<path d="m4 20 1-4L16.5 4.5a2 2 0 0 1 3 3L8 19z"/>',
        x: '<path d="M6 6l12 12M18 6 6 18"/>',
        bottle:
          '<path d="M10 3h4v3h-4z"/><path d="M8.5 6h7l1 3v10.5a1.5 1.5 0 0 1-1.5 1.5H9a1.5 1.5 0 0 1-1.5-1.5V9z"/><path d="M7.5 13h9"/>',
        diaper:
          '<path d="M3.5 7h17v3.5c0 5-3.6 8.5-8.5 9.5-4.9-1-8.5-4.5-8.5-9.5z"/><path d="M8 7c.3 2.2 1.8 3.5 4 3.5s3.7-1.3 4-3.5"/>',
      };
      function ico(n, s) {
        s = s || 22;
        return (
          '<svg class="ic" width="' +
          s +
          '" height="' +
          s +
          '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          IC[n] +
          "</svg>"
        );
      }

      /* ---------- armazenamento: banco do artifact, ou navegador como reserva ---------- */
      var COLLS = [
        "profile",
        "vaccines",
        "appointments",
        "meds",
        "medlog",
        "daylog",
        "growth",
      ];
      var S = {};
      COLLS.forEach(function (c) {
        S[c] = new Map();
      });
      var mode = "loading",
        DB = null,
        fresh = new Set(),
        slow = false,
        dbError = null;
      var HAS_CLAUDE = !!(window.claude && window.claude.use);
      var LS_KEY = "diario-matteo-v1";
      function list(c) {
        return Array.from(S[c]).map(function (e) {
          return Object.assign({}, e[1], { id: e[0] });
        });
      }
      function get(c, id) {
        var d = S[c].get(id);
        return d ? Object.assign({}, d, { id: id }) : null;
      }
      var profile = function () {
        return S.profile.get("main") || {};
      };
      function merge(a, b) {
        Object.keys(b).forEach(function (k) {
          var v = b[k];
          if (v && typeof v === "object" && !Array.isArray(v)) {
            a[k] = merge(a[k] && typeof a[k] === "object" ? a[k] : {}, v);
          } else a[k] = v;
        });
        return a;
      }
      function lsLoad() {
        try {
          var o = JSON.parse(localStorage.getItem(LS_KEY) || "{}");
          COLLS.forEach(function (c) {
            S[c] = new Map(Object.entries(o[c] || {}));
          });
        } catch (e) {}
      }
      function lsSave() {
        try {
          var o = {};
          COLLS.forEach(function (c) {
            o[c] = Object.fromEntries(S[c]);
          });
          localStorage.setItem(LS_KEY, JSON.stringify(o));
        } catch (e) {}
      }
      async function apiReq(method, url, body) {
        var r = await fetch(url, {
          method: method,
          headers: body ? { "Content-Type": "application/json" } : undefined,
          body: body ? JSON.stringify(body) : undefined,
        });
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      }
      async function put(c, id, data) {
        data = clone(data);
        if (mode === "cloud") {
          await DB.collection(c).doc(id).set(data);
        } else if (mode === "drizzle") {
          await apiReq(
            "PUT",
            "/api/data/" + encodeURIComponent(c) + "/" + encodeURIComponent(id),
            data,
          );
          S[c].set(id, data);
          render();
        } else {
          S[c].set(id, data);
          lsSave();
          render();
        }
      }
      async function del(c, id) {
        if (mode === "cloud") {
          await DB.collection(c).doc(id).delete();
        } else if (mode === "drizzle") {
          await apiReq(
            "DELETE",
            "/api/data/" + encodeURIComponent(c) + "/" + encodeURIComponent(id),
          );
          S[c].delete(id);
          render();
        } else {
          S[c].delete(id);
          lsSave();
          render();
        }
      }
      async function patch(c, id, obj) {
        obj = clone(obj);
        if (mode === "cloud") {
          var r = DB.collection(c).doc(id);
          try {
            await r.update(obj);
          } catch (e) {
            if (e && e.code === "invalid_argument") {
              await r.set(obj);
            } else throw e;
          }
        } else if (mode === "drizzle") {
          var res = await apiReq(
            "PATCH",
            "/api/data/" + encodeURIComponent(c) + "/" + encodeURIComponent(id),
            obj,
          );
          S[c].set(
            id,
            res && res.data ? res.data : merge(clone(S[c].get(id) || {}), obj),
          );
          render();
        } else {
          var cur = clone(S[c].get(id) || {});
          S[c].set(id, merge(cur, obj));
          lsSave();
          render();
        }
      }
      async function run(fn, okMsg) {
        try {
          await fn();
          if (okMsg) toast(okMsg);
          return true;
        } catch (e) {
          console.error(e);
          toast(
            e && e.code === "quota_exceeded"
              ? "O armazenamento está cheio."
              : "Não consegui salvar agora. Tente de novo.",
          );
          return false;
        }
      }
      function startCloud(db) {
        mode = "cloud";
        DB = db;
        COLLS.forEach(function (c) {
          try {
            db.collection(c).onSnapshot(
              function (snap) {
                var m = new Map();
                snap.docs.forEach(function (d) {
                  m.set(d.id, d.data());
                });
                S[c] = m;
                if (!snap.metadata.fromCache) fresh.add(c);
                render();
              },
              function (err) {
                dbError = (err && err.code) || "erro";
                render();
              },
            );
          } catch (e) {
            dbError = "erro";
          }
        });
        setTimeout(function () {
          if (fresh.size < COLLS.length) {
            slow = true;
            render();
          }
        }, 10000);
      }
      function startLocal() {
        mode = "local";
        lsLoad();
        render();
      }
      async function startDrizzle() {
        try {
          var data = await apiReq("GET", "/api/data");
          COLLS.forEach(function (c) {
            S[c] = new Map(Object.entries(data[c] || {}));
          });
          mode = "drizzle";
          render();
        } catch (e) {
          startLocal();
        }
      }
      function ready() {
        return (
          mode === "local" ||
          mode === "drizzle" ||
          fresh.size === COLLS.length ||
          slow
        );
      }

      /* ---------- avisos e janelas ---------- */
      var tt;
      function toast(m) {
        var el = $("#toast");
        el.textContent = m;
        el.classList.add("on");
        clearTimeout(tt);
        tt = setTimeout(function () {
          el.classList.remove("on");
        }, 3400);
      }
      var sheets = [];
      function openSheet(o) {
        var prev = document.activeElement;
        var ov = document.createElement("div");
        ov.className = "ov";
        ov.innerHTML =
          '<div class="sheet" role="dialog" aria-modal="true" aria-label="' +
          esc(o.title) +
          '"><div class="sheet-h"><h2>' +
          esc(o.title) +
          '</h2><button type="button" class="icon-btn" data-close aria-label="Fechar">' +
          ico("x") +
          '</button></div><form class="sheet-b" novalidate>' +
          o.body +
          '<div class="sheet-f">' +
          (o.foot || "") +
          (o.onSubmit
            ? '<button class="btn ' +
              (o.danger ? "danger fill" : "primary") +
              '" type="submit">' +
              esc(o.submit || "Salvar") +
              "</button>"
            : "") +
          "</div></form></div>";
        document.body.appendChild(ov);
        document.body.style.overflow = "hidden";
        var form = ov.querySelector("form");
        var closed = false;
        var api = {
          form: form,
          ov: ov,
          close: function () {
            if (closed) return;
            closed = true;
            ov.remove();
            sheets = sheets.filter(function (s) {
              return s !== api;
            });
            if (!sheets.length) document.body.style.overflow = "";
            if (prev && prev.focus && document.contains(prev))
              try {
                prev.focus();
              } catch (e) {}
            if (o.onClose) o.onClose();
          },
        };
        sheets.push(api);
        ov.addEventListener("mousedown", function (e) {
          if (e.target === ov) api.close();
        });
        ov.querySelector("[data-close]").addEventListener("click", api.close);
        form.addEventListener("submit", async function (e) {
          e.preventDefault();
          if (!o.onSubmit) return;
          var btn = form.querySelector("[type=submit]");
          btn.disabled = true;
          try {
            var r = await o.onSubmit(form, api);
            if (r !== false) api.close();
          } catch (err) {
            console.error(err);
            toast("Algo deu errado. Tente de novo.");
          }
          btn.disabled = false;
        });
        var f = form.querySelector(
          "input[type=text]:not([value]):not([readonly])",
        );
        if (f && !f.value)
          try {
            f.focus();
          } catch (e) {}
        return api;
      }
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && sheets.length)
          sheets[sheets.length - 1].close();
      });
      function confirmBox(msg, label) {
        return new Promise(function (res) {
          var done = false;
          openSheet({
            title: "Tem certeza?",
            body: '<p class="hint">' + esc(msg) + "</p>",
            submit: label || "Excluir",
            danger: true,
            onSubmit: function () {
              done = true;
              res(true);
            },
            onClose: function () {
              if (!done) res(false);
            },
          });
        });
      }
      var fld = function (label, inner, hint) {
        return (
          '<label class="fld"><span class="lbl">' +
          label +
          "</span>" +
          inner +
          (hint ? "<em>" + hint + "</em>" : "") +
          "</label>"
        );
      };
      var fldRaw = function (label, inner, hint) {
        return (
          '<div class="fld"><span class="lbl">' +
          label +
          "</span>" +
          inner +
          (hint ? "<em>" + hint + "</em>" : "") +
          "</div>"
        );
      };
      function isoToBr(s) {
        if (!s) return "";
        var m = String(s).match(/^(\d{4})-(\d{2})-(\d{2})$/);
        return m ? m[3] + "/" + m[2] + "/" + m[1] : s;
      }
      function brToIso(s) {
        if (!s) return "";
        var m = String(s)
          .trim()
          .match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
        if (!m) return "";
        var d = +m[1],
          mo = +m[2],
          y = +m[3];
        var dt = new Date(y, mo - 1, d);
        if (
          dt.getFullYear() !== y ||
          dt.getMonth() !== mo - 1 ||
          dt.getDate() !== d
        )
          return "";
        return m[3] + "-" + m[2] + "-" + m[1];
      }
      var inp = function (name, val, attrs) {
        attrs = attrs || "";
        if (/type=["']?date\b/i.test(attrs)) {
          val = isoToBr(val);
          attrs = attrs.replace(
            /type=["']?date["']?/i,
            'type="text" inputmode="numeric" placeholder="DD/MM/AAAA" maxlength="10" data-brdate="1"',
          );
          attrs = attrs.replace(
            /\b(min|max)=["']([^"']*)["']/gi,
            'data-$1="$2"',
          );
        }
        return (
          '<input id="f-' +
          name +
          '" name="' +
          name +
          '" value="' +
          esc(val == null ? "" : val) +
          '" ' +
          attrs +
          ">"
        );
      };
      document.addEventListener("input", function (e) {
        var el = e.target;
        if (!el || !el.hasAttribute("data-brdate")) return;
        var d = el.value.replace(/\D/g, "").slice(0, 8),
          out = "";
        if (d.length > 4)
          out = d.slice(0, 2) + "/" + d.slice(2, 4) + "/" + d.slice(4);
        else if (d.length > 2) out = d.slice(0, 2) + "/" + d.slice(2);
        else out = d;
        if (el.value !== out) el.value = out;
        if (!out) {
          el.setCustomValidity("");
          return;
        }
        var iso = brToIso(out);
        if (!iso) {
          el.setCustomValidity("Use o formato DD/MM/AAAA");
          return;
        }
        var mn = el.getAttribute("data-min"),
          mx = el.getAttribute("data-max");
        if (mn && iso < mn) {
          el.setCustomValidity("Data mínima: " + isoToBr(mn));
          return;
        }
        if (mx && iso > mx) {
          el.setCustomValidity("Data máxima: " + isoToBr(mx));
          return;
        }
        el.setCustomValidity("");
      });
      var area = function (name, val, ph) {
        return (
          '<textarea id="f-' +
          name +
          '" name="' +
          name +
          '" rows="2" placeholder="' +
          esc(ph || "") +
          '">' +
          esc(val || "") +
          "</textarea>"
        );
      };
      function chips(name, opts, val) {
        return (
          '<div class="chips" role="radiogroup">' +
          opts
            .map(function (o) {
              return (
                '<label class="chip-r"><input type="radio" id="' +
                name +
                "-" +
                o[0] +
                '" name="' +
                name +
                '" value="' +
                o[0] +
                '"' +
                (o[0] === val ? " checked" : "") +
                "><span>" +
                o[1] +
                "</span></label>"
              );
            })
            .join("") +
          "</div>"
        );
      }
      function vals(form) {
        var fd = new FormData(form),
          o = {};
        fd.forEach(function (v, k) {
          var el = form.elements[k];
          if (el && el.hasAttribute && el.hasAttribute("data-brdate"))
            v = brToIso(v);
          if (k in o) {
            if (!Array.isArray(o[k])) o[k] = [o[k]];
            o[k].push(v);
          } else o[k] = v;
        });
        return o;
      }

      /* ---------- ficha do Matteo ---------- */
      function ageMonths() {
        var b = profile().birth;
        if (!b) return null;
        var p = b.split("-").map(Number);
        var n = new Date();
        var m = (n.getFullYear() - p[0]) * 12 + (n.getMonth() + 1 - p[1]);
        if (n.getDate() < p[2]) m--;
        return Math.max(0, m);
      }
      function ageText() {
        var b = profile().birth;
        if (!b) return "";
        var days = diffDays(b, today());
        if (days < 0) return "";
        if (days === 0) return "Nasceu hoje";
        if (days < 14)
          return days + (days === 1 ? " dia" : " dias") + " de vida";
        if (days < 56) {
          var w = Math.floor(days / 7),
            d = days % 7;
          return (
            w +
            " semanas" +
            (d ? " e " + d + (d === 1 ? " dia" : " dias") : "") +
            " de vida"
          );
        }
        var m = ageMonths();
        var d2 = diffDays(addMonths(b, m), today());
        return (
          m +
          (m === 1 ? " mês" : " meses") +
          (d2 ? " e " + d2 + (d2 === 1 ? " dia" : " dias") : "") +
          " de vida"
        );
      }
      function fichaSheet() {
        var p = profile();
        var local = mode !== "cloud";
        var body =
          '<p class="hint">' +
          (local
            ? "Os dados estão sendo guardados só neste navegador. Faça uma cópia de segurança de vez em quando."
            : "Os dados ficam salvos na sua conta e aparecem iguais em qualquer aparelho em que você abrir esta página.") +
          "</p>" +
          '<div class="two">' +
          fld(
            "Nascimento",
            inp("birth", p.birth || "", 'type="date" max="' + today() + '"'),
          ) +
          fld("Hora", inp("birthTime", p.birthTime || "", 'type="time"')) +
          "</div>" +
          '<div class="two">' +
          fld(
            "Peso ao nascer (g)",
            inp(
              "birthWeight",
              p.birthWeight || "",
              'type="text" inputmode="decimal" placeholder="Ex.: 3250"',
            ),
          ) +
          fld(
            "Comprimento (cm)",
            inp(
              "birthLength",
              p.birthLength || "",
              'type="text" inputmode="decimal" placeholder="Ex.: 49"',
            ),
          ) +
          "</div>" +
          '<div class="two">' +
          fld(
            "Perímetro cefálico (cm)",
            inp(
              "birthHead",
              p.birthHead || "",
              'type="text" inputmode="decimal" placeholder="Ex.: 34"',
            ),
          ) +
          fld(
            "Tipo sanguíneo",
            inp("blood", p.blood || "", 'type="text" placeholder="Ex.: O+"'),
          ) +
          "</div>" +
          fld(
            "Maternidade",
            inp("maternity", p.maternity || "", 'type="text"'),
          ) +
          '<div class="two">' +
          fld(
            "Pediatra",
            inp("pediatrician", p.pediatrician || "", 'type="text"'),
          ) +
          fld(
            "Telefone do pediatra",
            inp("pedPhone", p.pedPhone || "", 'type="text" inputmode="tel"'),
          ) +
          "</div>" +
          fld(
            "Plano de saúde / carteirinha",
            inp("plan", p.plan || "", 'type="text"'),
          ) +
          fld(
            "Alergias e cuidados especiais",
            area("allergies", p.allergies, "Se não houver, deixe em branco"),
          ) +
          '<p class="sec-t">Cópia de segurança</p>' +
          '<div class="item-f" style="margin:0 0 12px"><button type="button" class="btn small" id="bk-exp">Baixar backup</button><label class="btn small" for="bk-imp" style="cursor:pointer">Restaurar backup</label><input type="file" id="bk-imp" accept=".json,application/json" hidden></div>';
        var sh = openSheet({
          title: "Ficha do Matteo",
          body: body,
          submit: "Salvar ficha",
          onSubmit: async function (form) {
            var f = vals(form);
            var data = Object.assign({}, p, {
              birth: f.birth || "",
              birthTime: f.birthTime || "",
              birthWeight: num(f.birthWeight),
              birthLength: num(f.birthLength),
              birthHead: num(f.birthHead),
              blood: f.blood.trim(),
              maternity: f.maternity.trim(),
              pediatrician: f.pediatrician.trim(),
              pedPhone: f.pedPhone.trim(),
              plan: f.plan.trim(),
              allergies: f.allergies.trim(),
            });
            return run(function () {
              return put("profile", "main", data);
            }, "Ficha salva");
          },
        });
        sh.form.querySelector("#bk-exp").addEventListener("click", exportData);
        sh.form
          .querySelector("#bk-imp")
          .addEventListener("change", function (e) {
            var file = e.target.files && e.target.files[0];
            if (file) {
              sh.close();
              importData(file);
            }
          });
      }
      async function exportData() {
        var out = {
          app: "diario-matteo",
          version: 1,
          exportedAt: new Date().toISOString(),
          data: {},
        };
        COLLS.forEach(function (c) {
          out.data[c] = Object.fromEntries(S[c]);
        });
        var json = JSON.stringify(out, null, 2),
          name = "matteo-backup-" + today() + ".json";
        try {
          var dl = HAS_CLAUDE ? await window.claude.use("downloads") : null;
          if (dl) {
            await dl.save({ filename: name, data: json });
            toast("Backup salvo");
          } else if (!HAS_CLAUDE) {
            var a = document.createElement("a");
            a.href = URL.createObjectURL(
              new Blob([json], { type: "application/json" }),
            );
            a.download = name;
            document.body.appendChild(a);
            a.click();
            a.remove();
            toast("Backup baixado");
          } else
            toast("Não é possível baixar arquivos neste modo de visualização.");
        } catch (e) {
          if (!e || e.code !== "declined")
            toast("Não consegui gerar o backup.");
        }
      }
      async function importData(file) {
        var parsed;
        try {
          parsed = JSON.parse(await file.text());
        } catch (e) {
          toast("Esse arquivo não parece um backup válido.");
          return;
        }
        if (!parsed || parsed.app !== "diario-matteo" || !parsed.data) {
          toast("Esse arquivo não é um backup do Diário do Matteo.");
          return;
        }
        var count = 0;
        COLLS.forEach(function (c) {
          count += Object.keys(parsed.data[c] || {}).length;
        });
        var ok = await confirmBox(
          "Restaurar " +
            count +
            " registros do backup? Registros com o mesmo código serão substituídos. O que não está no backup continua como está.",
          "Restaurar",
        );
        if (!ok) return;
        toast("Restaurando⬦");
        try {
          for (var i = 0; i < COLLS.length; i++) {
            var c = COLLS[i];
            var docs = parsed.data[c] || {};
            var ids = Object.keys(docs);
            for (var j = 0; j < ids.length; j++) {
              if (docs[ids[j]] && typeof docs[ids[j]] === "object")
                await put(c, ids[j], docs[ids[j]]);
            }
          }
          toast("Backup restaurado");
        } catch (e) {
          console.error(e);
          toast("A restauração parou no meio. Tente de novo.");
        }
      }

      /* ---------- vacinas ---------- */
      var VAC_NAMES = [
        "BCG",
        "Hepatite B",
        "Pentavalente (DTP + Hib + Hepatite B)",
        "VIP (pólio inativada)",
        "Pneumocócica 10-valente",
        "Rotavírus humano",
        "Meningocócica C",
        "Febre amarela",
        "Tríplice viral",
        "Hepatite A",
        "Influenza (gripe)",
        "Covid-19",
      ];
      var VACC = [
        ["bcg", "BCG", "dose única", 0],
        ["hepb", "Hepatite B", "dose ao nascer", 0],
        ["penta1", "Pentavalente (DTP + Hib + Hepatite B)", "1ª dose", 2],
        ["vip1", "VIP (pólio inativada)", "1ª dose", 2],
        ["pneu1", "Pneumocócica 10-valente", "1ª dose", 2],
        ["rota1", "Rotavírus humano", "1ª dose", 2],
        ["men1", "Meningocócica C", "1ª dose", 3],
        ["penta2", "Pentavalente (DTP + Hib + Hepatite B)", "2ª dose", 4],
        ["vip2", "VIP (pólio inativada)", "2ª dose", 4],
        ["pneu2", "Pneumocócica 10-valente", "2ª dose", 4],
        ["rota2", "Rotavírus humano", "2ª dose", 4],
        ["men2", "Meningocócica C", "2ª dose", 5],
        ["penta3", "Pentavalente (DTP + Hib + Hepatite B)", "3ª dose", 6],
        ["vip3", "VIP (pólio inativada)", "3ª dose", 6],
        ["fa", "Febre amarela", "dose inicial", 9],
        ["tri1", "Tríplice viral", "1ª dose", 12],
        ["pneuR", "Pneumocócica 10-valente", "reforço", 12],
        ["menR", "Meningocócica C", "reforço", 12],
      ];
      function vaccineForm(v) {
        var isNew = !v;
        v = v || { name: "", dose: "", due: today(), place: "", notes: "" };
        var sh = openSheet({
          title: isNew ? "Nova vacina" : "Editar vacina",
          body:
            fld(
              "Vacina",
              inp(
                "name",
                v.name,
                'type="text" list="dl-vac" required placeholder="Ex.: Pentavalente"',
              ),
            ) +
            '<datalist id="dl-vac">' +
            VAC_NAMES.map(function (n) {
              return '<option value="' + esc(n) + '">';
            }).join("") +
            "</datalist>" +
            fld(
              "Dose",
              inp(
                "dose",
                v.dose,
                'type="text" placeholder="Ex.: 1ª dose, reforço"',
              ),
            ) +
            fld("Data prevista", inp("due", v.due, 'type="date" required')) +
            fld(
              "Local",
              inp(
                "place",
                v.place,
                'type="text" placeholder="Posto de saúde, clínica⬦"',
              ),
            ) +
            fld("Observações", area("notes", v.notes)),
          foot: isNew
            ? ""
            : '<button type="button" class="btn danger" data-del>Excluir</button>',
          onSubmit: async function (form) {
            var f = vals(form);
            if (!f.name.trim() || !f.due) {
              toast("Preencha o nome e a data prevista.");
              return false;
            }
            return run(function () {
              return put(
                "vaccines",
                v.id || uid(),
                Object.assign({ createdAt: Date.now() }, strip(v), {
                  name: f.name.trim(),
                  dose: f.dose.trim(),
                  due: f.due,
                  place: f.place.trim(),
                  notes: f.notes.trim(),
                }),
              );
            }, "Vacina salva");
          },
        });
        var d = sh.form.querySelector("[data-del]");
        if (d)
          d.addEventListener("click", async function () {
            if (
              await confirmBox('Excluir "' + v.name + '" da lista de vacinas?')
            ) {
              sh.close();
              run(function () {
                return del("vaccines", v.id);
              }, "Vacina excluída");
            }
          });
      }
      function vacFinish(v) {
        openSheet({
          title: "Vacina aplicada",
          submit: "Marcar como aplicada",
          body:
            '<p class="hint"><b>' +
            esc(v.name) +
            "</b>" +
            (v.dose ? " · " + esc(v.dose) : "") +
            "</p>" +
            fld(
              "Data em que foi aplicada",
              inp(
                "doneDate",
                today(),
                'type="date" required max="' + today() + '"',
              ),
            ) +
            fld("Lote (opcional)", inp("lot", v.lot || "", 'type="text"')) +
            fld(
              "Local (opcional)",
              inp("place", v.place || "", 'type="text"'),
            ) +
            fld(
              "Reação ou observações",
              area("notes", v.notes, "Febre, vermelhidão, sonolência⬦"),
            ),
          onSubmit: async function (form) {
            var f = vals(form);
            if (!f.doneDate) {
              toast("Informe a data da aplicação.");
              return false;
            }
            return run(function () {
              return put(
                "vaccines",
                v.id,
                Object.assign({}, strip(v), {
                  doneDate: f.doneDate,
                  lot: f.lot.trim(),
                  place: f.place.trim(),
                  notes: f.notes.trim(),
                }),
              );
            }, "Vacina registrada. Parabéns, Matteo!");
          },
        });
      }
      function needBirth() {
        toast("Cadastre primeiro a data de nascimento na ficha.");
        fichaSheet();
      }
      function suggestSheet(o) {
        openSheet({
          title: o.title,
          submit: "Adicionar selecionados",
          body:
            '<p class="hint">' +
            o.hint +
            "</p>" +
            o.items
              .map(function (it) {
                return (
                  '<label class="sg"><input type="checkbox" name="s" value="' +
                  it.key +
                  '"' +
                  (it.on ? " checked" : "") +
                  "><span><b>" +
                  esc(it.title) +
                  "</b>" +
                  (it.dose ? " · " + esc(it.dose) : "") +
                  "<small>" +
                  esc(it.when) +
                  "</small></span></label>"
                );
              })
              .join(""),
          onSubmit: async function (form) {
            var sel = new FormData(form).getAll("s");
            if (!sel.length) {
              toast("Marque pelo menos um item.");
              return false;
            }
            var ok = await run(async function () {
              for (var i = 0; i < sel.length; i++) {
                var it = o.items.find(function (x) {
                  return x.key === sel[i];
                });
                await put(o.coll, uid(), it.doc);
              }
            });
            if (ok) {
              toast(
                sel.length +
                  (sel.length === 1
                    ? " item adicionado"
                    : " itens adicionados"),
              );
            }
            return ok;
          },
        });
      }
      function suggestVaccines() {
        var b = profile().birth;
        if (!b) return needBirth();
        var have = new Set(
          list("vaccines")
            .map(function (v) {
              return v.sugg;
            })
            .filter(Boolean),
        );
        var t = today();
        var items = VACC.filter(function (x) {
          return !have.has(x[0]);
        }).map(function (x) {
          var due = addMonths(b, x[3]);
          return {
            key: x[0],
            title: x[1],
            dose: x[2],
            on: true,
            when:
              (x[3] === 0 ? "ao nascer" : "com " + x[3] + " meses") +
              " · previsto para " +
              fmtDM(due) +
              (due < t ? " (data já passou)" : ""),
            doc: {
              name: x[1],
              dose: x[2],
              due: due,
              place: "",
              notes: "",
              sugg: x[0],
              createdAt: Date.now(),
            },
          };
        });
        if (!items.length) {
          toast("O calendário sugerido já está todo na sua lista.");
          return;
        }
        suggestSheet({
          title: "Calendário sugerido",
          coll: "vaccines",
          items: items,
          hint: "Baseado no calendário básico de vacinação do Ministério da Saúde para o primeiro ano. Confira com o pediatra e com a caderneta de vacinação, porque o calendário pode mudar. Vacinas como gripe e covid-19 você adiciona à mão quando o pediatra indicar. Se alguma já foi aplicada, adicione e marque como aplicada com a data.",
        });
      }
      function viewVacinas() {
        var t = today(),
          all = list("vaccines");
        var pend = all
          .filter(function (v) {
            return !v.doneDate;
          })
          .sort(function (a, b) {
            return a.due.localeCompare(b.due);
          });
        var done = all
          .filter(function (v) {
            return v.doneDate;
          })
          .sort(function (a, b) {
            return b.doneDate.localeCompare(a.doneDate);
          });
        var late = pend.filter(function (v) {
            return v.due < t;
          }),
          next = pend.filter(function (v) {
            return v.due >= t;
          });
        var h =
          '<div class="page-h"><div><h2>Vacinas</h2><p class="sub">' +
          done.length +
          (done.length === 1 ? " aplicada" : " aplicadas") +
          " · " +
          pend.length +
          (pend.length === 1 ? " pendente" : " pendentes") +
          '</p></div><div class="acts"><button class="btn small" data-act="vac-suggest">Calendário sugerido</button><button class="btn primary small" data-act="vac-new">' +
          ico("plus", 18) +
          " Nova vacina</button></div></div>";
        if (!all.length)
          h +=
            '<div class="card"><p>Nenhuma vacina cadastrada ainda.</p><p class="sub" style="margin-top:6px">Toque em �SCalendário sugerido⬝ para começar com as vacinas do primeiro ano, ou em �SNova vacina⬝ para cadastrar uma por vez.</p></div>';
        if (late.length)
          h += '<p class="grp">Atrasadas</p>' + late.map(vacCard).join("");
        if (next.length)
          h +=
            '<p class="grp plain" style="color:var(--blue-text)">Próximas</p>' +
            next.map(vacCard).join("");
        if (done.length)
          h +=
            '<p class="grp" style="color:var(--mint-ink)">Já aplicadas</p>' +
            done.map(vacCard).join("");
        return h;
      }
      function vacCard(v) {
        var t = today(),
          dose = v.dose ? '<span class="pill">' + esc(v.dose) + "</span>" : "";
        if (v.doneDate) {
          var meta = ["<b>Aplicada em " + fmtShort(v.doneDate) + "</b>"];
          if (v.lot) meta.push("lote " + esc(v.lot));
          if (v.place) meta.push(esc(v.place));
          return (
            '<article class="item done"><div class="item-h"><div><h3>' +
            esc(v.name) +
            dose +
            '</h3><p class="meta">' +
            meta.join(" · ") +
            "</p>" +
            (v.notes ? '<p class="meta">' + esc(v.notes) + "</p>" : "") +
            '</div><button class="icon-btn" data-act="vac-edit" data-id="' +
            v.id +
            '" aria-label="Editar ' +
            esc(v.name) +
            '">' +
            ico("pencil") +
            '</button></div><div class="item-f"><button class="btn small" data-act="vac-reopen" data-id="' +
            v.id +
            '">Reabrir</button></div></article>'
          );
        }
        var isLate = v.due < t;
        return (
          '<article class="item' +
          (isLate ? " late" : "") +
          '"><div class="item-h"><div><h3>' +
          esc(v.name) +
          dose +
          '</h3><p class="meta"><b>' +
          fmtShort(v.due) +
          "</b> · " +
          (isLate
            ? '<span class="pill rose">atrasada, ' + rel(v.due) + "</span>"
            : rel(v.due)) +
          (v.place ? " · " + esc(v.place) : "") +
          "</p>" +
          (v.notes ? '<p class="meta">' + esc(v.notes) + "</p>" : "") +
          '</div><button class="icon-btn" data-act="vac-edit" data-id="' +
          v.id +
          '" aria-label="Editar ' +
          esc(v.name) +
          '">' +
          ico("pencil") +
          '</button></div><div class="item-f"><button class="btn primary small" data-act="vac-finish" data-id="' +
          v.id +
          '">' +
          ico("check", 18) +
          " Marcar como aplicada</button></div></article>"
        );
      }

      /* ---------- agenda: consultas, exames e eventos ---------- */
      var KINDS = [
        ["Consulta", "Consulta"],
        ["Exame", "Exame"],
        ["Evento", "Evento"],
      ];
      var agendaFilter = "todos";
      function apptForm(a, kind) {
        var isNew = !a;
        a = a || {
          kind: kind || "Consulta",
          title: "",
          date: today(),
          time: "",
          doctor: "",
          place: "",
          notes: "",
          questions: "",
        };
        var sh = openSheet({
          title: isNew ? "Novo compromisso" : "Editar compromisso",
          body:
            fldRaw("Tipo", chips("kind", KINDS, a.kind)) +
            fld(
              "Título",
              inp(
                "title",
                a.title,
                'type="text" required placeholder="Ex.: Pediatra, ultrassom, visita da vovó"',
              ),
            ) +
            '<div class="two">' +
            fld("Data", inp("date", a.date || "", 'type="date"')) +
            fld("Horário", inp("time", a.time || "", 'type="time"')) +
            "</div>" +
            '<p class="hint" style="margin-top:-6px">Sem data? Deixe em branco e o item fica na lista �SSem data⬝.</p>' +
            fld(
              "Médico ou profissional",
              inp("doctor", a.doctor || "", 'type="text"'),
            ) +
            fld("Local", inp("place", a.place || "", 'type="text"')) +
            fld(
              "Levar e lembrar",
              area(
                "notes",
                a.notes,
                "Caderneta, exames anteriores, carteirinha do plano⬦",
              ),
            ) +
            fld(
              "Dúvidas para perguntar",
              area(
                "questions",
                a.questions,
                "Anote aqui para não esquecer na hora",
              ),
            ),
          foot: isNew
            ? ""
            : '<button type="button" class="btn danger" data-del>Excluir</button>',
          onSubmit: async function (form) {
            var f = vals(form);
            if (!f.title.trim()) {
              toast("Dê um título ao compromisso.");
              return false;
            }
            return run(function () {
              return put(
                "appointments",
                a.id || uid(),
                Object.assign({ createdAt: Date.now() }, strip(a), {
                  kind: f.kind || "Consulta",
                  title: f.title.trim(),
                  date: f.date || "",
                  time: f.time || "",
                  doctor: f.doctor.trim(),
                  place: f.place.trim(),
                  notes: f.notes.trim(),
                  questions: f.questions.trim(),
                }),
              );
            }, "Compromisso salvo");
          },
        });
        var d = sh.form.querySelector("[data-del]");
        if (d)
          d.addEventListener("click", async function () {
            if (await confirmBox('Excluir "' + a.title + '"?')) {
              sh.close();
              run(function () {
                return del("appointments", a.id);
              }, "Compromisso excluído");
            }
          });
      }
      function apptFinish(a) {
        openSheet({
          title:
            a.kind === "Evento"
              ? "Concluir evento"
              : a.kind === "Exame"
                ? "Exame feito"
                : "Consulta feita",
          submit: "Concluir",
          body:
            '<p class="hint"><b>' +
            esc(a.title) +
            "</b></p>" +
            fld(
              "Data em que aconteceu",
              inp(
                "doneDate",
                a.date && a.date <= today() ? a.date : today(),
                'type="date" required max="' + today() + '"',
              ),
            ) +
            fld(
              a.kind === "Exame" ? "Resultado" : "O que foi dito ou combinado",
              area(
                "result",
                a.result,
                "Orientações, resultado, peso, próximos passos⬦",
              ),
            ) +
            fld(
              "Marcar retorno para (opcional)",
              inp("ret", "", 'type="date" min="' + today() + '"'),
              "Cria um novo compromisso com o mesmo título e profissional.",
            ),
          onSubmit: async function (form) {
            var f = vals(form);
            if (!f.doneDate) {
              toast("Informe a data.");
              return false;
            }
            return run(
              async function () {
                await put(
                  "appointments",
                  a.id,
                  Object.assign({}, strip(a), {
                    doneDate: f.doneDate,
                    result: f.result.trim(),
                  }),
                );
                if (f.ret)
                  await put("appointments", uid(), {
                    kind: a.kind,
                    title: a.title,
                    date: f.ret,
                    time: "",
                    doctor: a.doctor || "",
                    place: a.place || "",
                    notes: "",
                    questions: "",
                    createdAt: Date.now(),
                  });
              },
              f.ret ? "Concluído. Retorno agendado." : "Concluído",
            );
          },
        });
      }
      function suggestAgenda() {
        var b = profile().birth;
        if (!b) return needBirth();
        var have = new Set(
          list("appointments")
            .map(function (v) {
              return v.sugg;
            })
            .filter(Boolean),
        );
        var t = today();
        var C = [
          ["c-sem1", "Pediatra: 1ª semana", addDays(b, 7), "1ª semana de vida"],
          ["c-1", "Pediatra: 1 mês", addMonths(b, 1), "1 mês"],
          ["c-2", "Pediatra: 2 meses", addMonths(b, 2), "2 meses"],
          ["c-4", "Pediatra: 4 meses", addMonths(b, 4), "4 meses"],
          ["c-6", "Pediatra: 6 meses", addMonths(b, 6), "6 meses"],
          ["c-9", "Pediatra: 9 meses", addMonths(b, 9), "9 meses"],
          ["c-12", "Pediatra: 12 meses", addMonths(b, 12), "12 meses"],
        ];
        var E = [
          ["e-pe", "Teste do pezinho", "do 3º ao 5º dia de vida"],
          ["e-or", "Teste da orelhinha", "nos primeiros dias, até 1 mês"],
          [
            "e-ol",
            "Teste do olhinho (reflexo vermelho)",
            "na maternidade e nas consultas",
          ],
          ["e-co", "Teste do coraçãozinho", "entre 24 e 48 horas de vida"],
          ["e-li", "Teste da linguinha", "nos primeiros dias de vida"],
        ];
        var items = [];
        C.forEach(function (x) {
          if (!have.has(x[0]))
            items.push({
              key: x[0],
              title: x[1],
              dose: "",
              on: x[2] >= addDays(t, -14),
              when:
                x[3] +
                " · sugerido para " +
                fmtDM(x[2]) +
                (x[2] < t ? " (data já passou)" : ""),
              doc: {
                kind: "Consulta",
                title: x[1],
                date: x[2],
                time: "",
                doctor: "",
                place: "",
                notes: "",
                questions: "",
                sugg: x[0],
                createdAt: Date.now(),
              },
            });
        });
        E.forEach(function (x) {
          if (!have.has(x[0]))
            items.push({
              key: x[0],
              title: x[1],
              dose: "",
              on: true,
              when: x[2] + " · sem data",
              doc: {
                kind: "Exame",
                title: x[1],
                date: "",
                time: "",
                doctor: "",
                place: "",
                notes:
                  "Costuma ser feito na maternidade. Confira na caderneta se já foi feito.",
                questions: "",
                sugg: x[0],
                createdAt: Date.now(),
              },
            });
        });
        if (!items.length) {
          toast("As sugestões já estão na sua agenda.");
          return;
        }
        suggestSheet({
          title: "Agenda sugerida",
          coll: "appointments",
          items: items,
          hint: "Consultas de puericultura do primeiro ano e os testes do recém-nascido. O pediatra pode indicar outra frequência, então ajuste as datas depois. Os testes ficam sem data: marque como feitos quando conferir na caderneta.",
        });
      }
      function viewAgenda() {
        var t = today(),
          all = list("appointments").filter(function (a) {
            return agendaFilter === "todos" || a.kind === agendaFilter;
          });
        var pend = all.filter(function (a) {
          return !a.doneDate;
        });
        var late = pend
          .filter(function (a) {
            return a.date && a.date < t;
          })
          .sort(function (a, b) {
            return (a.date + (a.time || "")).localeCompare(
              b.date + (b.time || ""),
            );
          });
        var next = pend
          .filter(function (a) {
            return a.date && a.date >= t;
          })
          .sort(function (a, b) {
            return (a.date + (a.time || "")).localeCompare(
              b.date + (b.time || ""),
            );
          });
        var nodate = pend.filter(function (a) {
          return !a.date;
        });
        var done = all
          .filter(function (a) {
            return a.doneDate;
          })
          .sort(function (a, b) {
            return b.doneDate.localeCompare(a.doneDate);
          });
        var h =
          '<div class="page-h"><div><h2>Consultas e eventos</h2><p class="sub">' +
          pend.length +
          (pend.length === 1 ? " pendente" : " pendentes") +
          " · " +
          done.length +
          (done.length === 1 ? " concluído" : " concluídos") +
          '</p></div><div class="acts"><button class="btn small" data-act="agenda-suggest">Agenda sugerida</button><button class="btn primary small" data-act="appt-new">' +
          ico("plus", 18) +
          " Novo</button></div></div>";
        h +=
          '<div class="chips" style="margin-bottom:12px">' +
          [
            ["todos", "Tudo"],
            ["Consulta", "Consultas"],
            ["Exame", "Exames"],
            ["Evento", "Eventos"],
          ]
            .map(function (c) {
              return (
                '<button type="button" class="fchip' +
                (agendaFilter === c[0] ? " on" : "") +
                '" data-act="agenda-filter" data-v="' +
                c[0] +
                '" aria-pressed="' +
                (agendaFilter === c[0]) +
                '">' +
                c[1] +
                "</button>"
              );
            })
            .join("") +
          "</div>";
        if (!pend.length && !done.length)
          h +=
            '<div class="card"><p>Nada por aqui ainda.</p><p class="sub" style="margin-top:6px">Cadastre consultas, exames e eventos (visitas, mesversário, passeios). Use �SAgenda sugerida⬝ para já trazer as consultas do primeiro ano e os testes do recém-nascido.</p></div>';
        if (late.length)
          h += '<p class="grp">Atrasados</p>' + late.map(apptCard).join("");
        if (next.length)
          h +=
            '<p class="grp plain" style="color:var(--blue-text)">Próximos</p>' +
            next.map(apptCard).join("");
        if (nodate.length)
          h +=
            '<p class="grp plain" style="color:var(--blue-text)">Sem data</p>' +
            nodate.map(apptCard).join("");
        if (done.length)
          h +=
            '<p class="grp" style="color:var(--mint-ink)">Concluídos</p>' +
            done.map(apptCard).join("");
        return h;
      }
      function apptCard(a) {
        var t = today(),
          kind =
            '<span class="pill' +
            (a.kind === "Evento" ? " sun" : a.kind === "Exame" ? " mint" : "") +
            '">' +
            esc(a.kind || "Consulta") +
            "</span>";
        var who = [a.doctor, a.place].filter(Boolean).map(esc).join(" · ");
        if (a.doneDate) {
          return (
            '<article class="item done"><div class="item-h"><div><h3>' +
            esc(a.title) +
            kind +
            '</h3><p class="meta"><b>Feito em ' +
            fmtShort(a.doneDate) +
            "</b>" +
            (who ? " · " + who : "") +
            "</p>" +
            (a.result ? '<p class="meta">' + esc(a.result) + "</p>" : "") +
            '</div><button class="icon-btn" data-act="appt-edit" data-id="' +
            a.id +
            '" aria-label="Editar ' +
            esc(a.title) +
            '">' +
            ico("pencil") +
            '</button></div><div class="item-f"><button class="btn small" data-act="appt-reopen" data-id="' +
            a.id +
            '">Reabrir</button></div></article>'
          );
        }
        var isLate = a.date && a.date < t;
        var when = a.date
          ? "<b>" +
            fmtShort(a.date) +
            (a.time ? " às " + a.time : "") +
            "</b> · " +
            (isLate
              ? '<span class="pill rose">atrasado, ' + rel(a.date) + "</span>"
              : rel(a.date))
          : "<b>Sem data definida</b>";
        return (
          '<article class="item' +
          (isLate ? " late" : "") +
          '"><div class="item-h"><div><h3>' +
          esc(a.title) +
          kind +
          '</h3><p class="meta">' +
          when +
          (who ? " · " + who : "") +
          "</p>" +
          (a.notes ? '<p class="meta">Levar: ' + esc(a.notes) + "</p>" : "") +
          (a.questions
            ? '<p class="meta">Perguntar: ' + esc(a.questions) + "</p>"
            : "") +
          '</div><button class="icon-btn" data-act="appt-edit" data-id="' +
          a.id +
          '" aria-label="Editar ' +
          esc(a.title) +
          '">' +
          ico("pencil") +
          '</button></div><div class="item-f"><button class="btn primary small" data-act="appt-finish" data-id="' +
          a.id +
          '">' +
          ico("check", 18) +
          " " +
          (a.kind === "Evento" ? "Concluir" : "Marcar como feito") +
          "</button></div></article>"
        );
      }

      /* ---------- remédios ---------- */
      var MED_NAMES = [
        "Vitamina D",
        "Vitamina A+D",
        "Simeticona",
        "Soro fisiológico",
        "Probiótico",
        "Ferro",
      ];
      function medSlots(m, date) {
        if (m.mode === "prn" || !m.start) return [];
        if (date < m.start) return [];
        if (m.end && date > m.end) return [];
        if (m.endedAt && date >= m.endedAt) return [];
        if (
          m.mode === "weekdays" &&
          (m.weekdays || []).indexOf(parseD(date).getDay()) < 0
        )
          return [];
        if (
          m.mode === "interval" &&
          diffDays(m.start, date) % (m.everyDays || 1) !== 0
        )
          return [];
        return (m.times || []).slice().sort();
      }
      function doseTaken(date, key) {
        var d = S.medlog.get(date);
        return d && d.doses ? d.doses[key] || null : null;
      }
      var minsOf = function (t) {
        var p = t.split(":").map(Number);
        return p[0] * 60 + p[1];
      };
      function schedText(m) {
        var tm = (m.times || []).join(", ");
        if (m.mode === "prn") return "Só quando necessário";
        if (m.mode === "weekdays")
          return (
            (m.weekdays || [])
              .slice()
              .sort()
              .map(function (d) {
                return WD[d];
              })
              .join(", ") +
            " · " +
            tm
          );
        if (m.mode === "interval")
          return "A cada " + (m.everyDays || 1) + " dias · " + tm;
        return "Todos os dias · " + tm;
      }
      function medForm(m) {
        var isNew = !m;
        m = m || {
          name: "",
          dose: "",
          mode: "daily",
          times: ["08:00"],
          weekdays: [],
          everyDays: 2,
          start: today(),
          end: "",
          notes: "",
        };
        var wdBox = WD.map(function (w, i) {
          return (
            '<label class="chip-r"><input type="checkbox" id="wd-' +
            i +
            '" name="wd" value="' +
            i +
            '"' +
            ((m.weekdays || []).indexOf(i) >= 0 ? " checked" : "") +
            "><span>" +
            w +
            "</span></label>"
          );
        }).join("");
        var timesHtml = (m.times && m.times.length ? m.times : ["08:00"])
          .map(timeRow)
          .join("");
        var sh = openSheet({
          title: isNew ? "Novo remédio" : "Editar remédio",
          body:
            fld(
              "Nome do remédio",
              inp(
                "name",
                m.name,
                'type="text" list="dl-med" required placeholder="Ex.: Vitamina D"',
              ),
            ) +
            '<datalist id="dl-med">' +
            MED_NAMES.map(function (n) {
              return '<option value="' + esc(n) + '">';
            }).join("") +
            "</datalist>" +
            fld(
              "Dose",
              inp(
                "dose",
                m.dose,
                'type="text" placeholder="Ex.: 2 gotas, 2,5 mL"',
              ),
              "Escreva como o pediatra receitou.",
            ) +
            fld(
              "Com que frequência?",
              '<select id="f-mode" name="mode"><option value="daily"' +
                (m.mode === "daily" ? " selected" : "") +
                '>Todos os dias</option><option value="weekdays"' +
                (m.mode === "weekdays" ? " selected" : "") +
                '>Em dias da semana específicos</option><option value="interval"' +
                (m.mode === "interval" ? " selected" : "") +
                '>A cada alguns dias</option><option value="prn"' +
                (m.mode === "prn" ? " selected" : "") +
                ">Só quando necessário</option></select>",
            ) +
            '<div data-show="weekdays" hidden>' +
            fldRaw("Dias da semana", '<div class="chips">' + wdBox + "</div>") +
            "</div>" +
            '<div data-show="interval" hidden>' +
            fld(
              "A cada quantos dias",
              inp(
                "everyDays",
                m.everyDays || 2,
                'type="number" min="2" max="60" inputmode="numeric"',
              ),
              "Conta a partir da data de início.",
            ) +
            "</div>" +
            '<div data-show="times">' +
            fldRaw(
              "Horários",
              '<div id="times">' +
                timesHtml +
                '</div><div class="item-f" style="margin:0"><button type="button" class="btn small" id="addtime">' +
                ico("plus", 16) +
                ' Horário</button></div><p class="hint" style="margin:8px 0 0">Atalho: a partir do primeiro horário, preencher ' +
                [4, 6, 8, 12]
                  .map(function (n) {
                    return (
                      '<button type="button" class="fchip" data-fill="' +
                      n +
                      '" style="min-height:34px;padding:2px 10px;margin:2px">a cada ' +
                      n +
                      "h</button>"
                    );
                  })
                  .join("") +
                "</p>",
            ) +
            "</div>" +
            '<div class="two" data-show="range">' +
            fld(
              "Começa em",
              inp("start", m.start || today(), 'type="date" required'),
            ) +
            fld(
              "Termina em (opcional)",
              inp("end", m.end || "", 'type="date"'),
            ) +
            "</div>" +
            fld(
              "Observações",
              area(
                "notes",
                m.notes,
                "Quem receitou, se é com leite, validade do frasco⬦",
              ),
            ),
          foot: isNew
            ? ""
            : '<button type="button" class="btn danger" data-del>Excluir</button>' +
              (m.endedAt
                ? ""
                : '<button type="button" class="btn" data-end>Encerrar tratamento</button>'),
          onSubmit: async function (form) {
            var f = vals(form);
            if (!f.name.trim()) {
              toast("Informe o nome do remédio.");
              return false;
            }
            var times = Array.from(form.querySelectorAll("input[name=time]"))
              .map(function (i) {
                return i.value;
              })
              .filter(Boolean);
            times = Array.from(new Set(times)).sort();
            var wd = [].concat(f.wd || []).map(Number);
            if (f.mode !== "prn" && !times.length) {
              toast("Adicione pelo menos um horário.");
              return false;
            }
            if (f.mode === "weekdays" && !wd.length) {
              toast("Escolha pelo menos um dia da semana.");
              return false;
            }
            if (f.end && f.end < f.start) {
              toast("A data final vem antes do início.");
              return false;
            }
            return run(function () {
              return put(
                "meds",
                m.id || uid(),
                Object.assign({ createdAt: Date.now() }, strip(m), {
                  name: f.name.trim(),
                  dose: f.dose.trim(),
                  mode: f.mode,
                  times: f.mode === "prn" ? [] : times,
                  weekdays: f.mode === "weekdays" ? wd : [],
                  everyDays:
                    f.mode === "interval"
                      ? Math.max(2, parseInt(f.everyDays, 10) || 2)
                      : null,
                  start: f.start,
                  end: f.end || "",
                  notes: f.notes.trim(),
                }),
              );
            }, "Remédio salvo");
          },
        });
        var form = sh.form,
          sel = form.querySelector("#f-mode");
        function vis() {
          var md = sel.value;
          form.querySelector("[data-show=weekdays]").hidden = md !== "weekdays";
          form.querySelector("[data-show=interval]").hidden = md !== "interval";
          form.querySelector("[data-show=times]").hidden = md === "prn";
          form.querySelector("[data-show=range]").hidden = false;
        }
        sel.addEventListener("change", vis);
        vis();
        var box = form.querySelector("#times");
        form.querySelector("#addtime").addEventListener("click", function () {
          box.insertAdjacentHTML("beforeend", timeRow("12:00"));
        });
        form.addEventListener("click", function (e) {
          var rm = e.target.closest("[data-rm]");
          if (rm) {
            var rows = box.querySelectorAll(".trow");
            if (rows.length > 1) rm.closest(".trow").remove();
            else toast("Deixe pelo menos um horário.");
            return;
          }
          var fl = e.target.closest("[data-fill]");
          if (fl) {
            var n = parseInt(fl.dataset.fill, 10);
            var first = box.querySelector("input[name=time]").value || "08:00";
            var base = minsOf(first);
            var out = [];
            for (var i = 0; i < 24 / n; i++) {
              var mm = (base + i * n * 60) % 1440;
              out.push(pad(Math.floor(mm / 60)) + ":" + pad(mm % 60));
            }
            out.sort();
            box.innerHTML = out.map(timeRow).join("");
          }
        });
        var d = form.querySelector("[data-del]");
        if (d)
          d.addEventListener("click", async function () {
            if (
              await confirmBox(
                'Excluir "' +
                  m.name +
                  '"? O histórico de doses deste remédio deixa de aparecer.',
              )
            ) {
              sh.close();
              run(function () {
                return del("meds", m.id);
              }, "Remédio excluído");
            }
          });
        var en = form.querySelector("[data-end]");
        if (en)
          en.addEventListener("click", async function () {
            if (
              await confirmBox(
                'Encerrar o tratamento com "' +
                  m.name +
                  '"? Ele sai da lista de hoje e vai para os encerrados.',
                "Encerrar",
              )
            ) {
              sh.close();
              run(function () {
                return put(
                  "meds",
                  m.id,
                  Object.assign({}, strip(m), { endedAt: today() }),
                );
              }, "Tratamento encerrado");
            }
          });
      }
      function timeRow(t) {
        return (
          '<div class="trow"><input class="inp" type="time" name="time" value="' +
          esc(t) +
          '" aria-label="Horário"><button type="button" class="icon-btn" data-rm aria-label="Remover horário">' +
          ico("x", 18) +
          "</button></div>"
        );
      }
      async function toggleDose(medId, time) {
        var t = today(),
          key = medId + "@" + time,
          cur = doseTaken(t, key),
          o = {};
        o[key] = cur ? null : new Date().toISOString();
        run(
          function () {
            return patch("medlog", t, { doses: o });
          },
          cur ? "Marcação desfeita" : "Dose registrada",
        );
      }
      async function giveNow(medId) {
        var o = {};
        o[medId + "#" + Date.now()] = new Date().toISOString();
        run(function () {
          return patch("medlog", today(), { doses: o });
        }, "Dose registrada agora");
      }
      function lastPrn(medId) {
        var best = null;
        for (var i = 0; i < 4; i++) {
          var d = S.medlog.get(addDays(today(), -i));
          if (!d || !d.doses) continue;
          Object.keys(d.doses).forEach(function (k) {
            if (
              k.indexOf(medId + "#") === 0 &&
              d.doses[k] &&
              (!best || d.doses[k] > best)
            )
              best = d.doses[k];
          });
        }
        return best;
      }
      function prnToday(medId) {
        var d = S.medlog.get(today());
        var n = 0;
        if (d && d.doses)
          Object.keys(d.doses).forEach(function (k) {
            if (k.indexOf(medId + "#") === 0 && d.doses[k]) n++;
          });
        return n;
      }
      function medHistory(m) {
        var t = today(),
          nowM = new Date().getHours() * 60 + new Date().getMinutes(),
          rows = "";
        if (m.mode === "prn") {
          var items = [];
          for (var i = 0; i < 14; i++) {
            var d = S.medlog.get(addDays(t, -i));
            if (d && d.doses)
              Object.keys(d.doses).forEach(function (k) {
                if (k.indexOf(m.id + "#") === 0 && d.doses[k])
                  items.push(d.doses[k]);
              });
          }
          items.sort().reverse();
          rows = items
            .map(function (v) {
              var dt = new Date(v);
              return (
                "<li><span>" +
                fmtShort(ymd(dt)) +
                '</span><b class="ok">' +
                hm(dt) +
                "</b></li>"
              );
            })
            .join("");
        } else {
          for (var j = 0; j < 14; j++) {
            var date = addDays(t, -j);
            medSlots(m, date).forEach(function (time) {
              var tk = doseTaken(date, m.id + "@" + time);
              var st;
              if (tk) st = '<b class="ok">dado às ' + hm(new Date(tk)) + "</b>";
              else if (date === t && minsOf(time) > nowM)
                st = '<span class="sub">ainda não</span>';
              else st = '<b class="miss">sem registro</b>';
              rows +=
                "<li><span>" +
                fmtShort(date) +
                " · " +
                time +
                "</span>" +
                st +
                "</li>";
            });
          }
        }
        openSheet({
          title: "Histórico: " + m.name,
          body: rows
            ? '<ul class="hist">' +
              rows +
              '</ul><p class="hint" style="margin-top:10px">�altimos 14 dias.</p>'
            : '<p class="hint">Ainda não há doses nos últimos 14 dias.</p>',
        });
      }
      function medCard(m) {
        var t = today(),
          nowM = new Date().getHours() * 60 + new Date().getMinutes();
        var h =
          '<article class="item"><div class="item-h"><div><h3>' +
          esc(m.name) +
          (m.dose ? '<span class="pill">' + esc(m.dose) + "</span>" : "") +
          '</h3><p class="meta">' +
          esc(schedText(m)) +
          "</p>";
        if (m.end && m.mode !== "prn") {
          var tot = diffDays(m.start, m.end) + 1,
            cur = diffDays(m.start, t) + 1;
          h +=
            '<p class="meta">' +
            (t < m.start
              ? "Começa " + rel(m.start)
              : t > m.end
                ? "Terminou em " + fmtDM(m.end)
                : "<b>Dia " +
                  cur +
                  " de " +
                  tot +
                  "</b> · até " +
                  fmtShort(m.end)) +
            "</p>";
        } else if (m.start > t && m.mode !== "prn")
          h += '<p class="meta">Começa ' + rel(m.start) + "</p>";
        if (m.notes) h += '<p class="meta">' + esc(m.notes) + "</p>";
        h +=
          '</div><button class="icon-btn" data-act="med-edit" data-id="' +
          m.id +
          '" aria-label="Editar ' +
          esc(m.name) +
          '">' +
          ico("pencil") +
          "</button></div>";
        if (m.mode === "prn") {
          var last = lastPrn(m.id),
            n = prnToday(m.id);
          h +=
            '<p class="meta">' +
            (last
              ? "�altima dose: <b>" +
                ago(last) +
                "</b> (" +
                hm(new Date(last)) +
                ")"
              : "Nenhuma dose registrada ainda") +
            (n ? " · " + n + (n === 1 ? " dose hoje" : " doses hoje") : "") +
            '</p><div class="item-f"><button class="btn primary small" data-act="prn" data-id="' +
            m.id +
            '">' +
            ico("check", 18) +
            " Dei agora</button></div>";
        } else {
          var slots = medSlots(m, t);
          if (slots.length) {
            h +=
              '<div class="doses">' +
              slots
                .map(function (time) {
                  var tk = doseTaken(t, m.id + "@" + time);
                  var late = !tk && nowM - minsOf(time) > 15;
                  return (
                    '<button type="button" class="dose' +
                    (tk ? " on" : "") +
                    (late ? " late" : "") +
                    '" data-act="dose" data-med="' +
                    m.id +
                    '" data-time="' +
                    time +
                    '" aria-pressed="' +
                    !!tk +
                    '" aria-label="' +
                    (tk ? "Desfazer dose" : "Marcar dose") +
                    " das " +
                    time +
                    '">' +
                    (tk ? ico("check", 16) : "") +
                    time +
                    "</button>"
                  );
                })
                .join("") +
              "</div>";
          } else {
            var nx = nextDay(m);
            h +=
              '<p class="meta">Sem doses hoje' +
              (nx
                ? ". Próxima: <b>" + fmtShort(nx.date) + "</b> às " + nx.time
                : "") +
              "</p>";
          }
        }
        h +=
          '<div class="item-f"><button class="btn small" data-act="med-hist" data-id="' +
          m.id +
          '">Histórico</button><button class="btn small" data-act="med-deactivate" data-id="' +
          m.id +
          '">Desativar</button></div></article>';
        return h;
      }
      function nextDay(m) {
        for (var i = 1; i <= 60; i++) {
          var d = addDays(today(), i);
          var s = medSlots(m, d);
          if (s.length) return { date: d, time: s[0] };
        }
        return null;
      }
      function viewRemedios() {
        var all = list("meds"),
          act = all.filter(function (m) {
            return !m.endedAt;
          }),
          ended = all.filter(function (m) {
            return m.endedAt;
          });
        var h =
          '<div class="page-h"><div><h2>Remédios</h2><p class="sub">' +
          act.length +
          (act.length === 1 ? " em uso" : " em uso") +
          '</p></div><div class="acts"><button class="btn primary small" data-act="med-new">' +
          ico("plus", 18) +
          " Novo remédio</button></div></div>";
        h +=
          '<p class="hint">Marque cada dose quando der. A página não envia alertas sozinha, então deixe-a aberta ou use o alarme do celular nos mesmos horários.</p>';
        if (!act.length)
          h +=
            '<div class="card"><p>Nenhum remédio cadastrado.</p><p class="sub" style="margin-top:6px">Cadastre o nome, a dose e os horários. Os remédios do dia aparecem na tela inicial na hora certa.</p></div>';
        h += act
          .sort(function (a, b) {
            return a.name.localeCompare(b.name);
          })
          .map(medCard)
          .join("");
        if (ended.length)
          h +=
            '<p class="grp" style="color:var(--ink2)">Tratamentos encerrados</p>' +
            ended
              .map(function (m) {
                return (
                  '<article class="item"><div class="item-h"><div><h3>' +
                  esc(m.name) +
                  (m.dose
                    ? '<span class="pill">' + esc(m.dose) + "</span>"
                    : "") +
                  '</h3><p class="meta">' +
                  fmtDM(m.start) +
                  " até " +
                  fmtDM(m.endedAt) +
                  '</p></div></div><div class="item-f"><button class="btn small" data-act="med-hist" data-id="' +
                  m.id +
                  '">Histórico</button><button class="btn small" data-act="med-reactivate" data-id="' +
                  m.id +
                  '">Reativar</button><button class="btn small danger" data-act="med-delete" data-id="' +
                  m.id +
                  '">Excluir</button></div></article>'
                );
              })
              .join("");
        return h;
      }

      /* ---------- rotina: mamadas, fraldas e sono ---------- */
      var EV = {
        mamada: { label: "Mamada", icon: "bottle" },
        fralda: { label: "Fralda", icon: "diaper" },
        sono: { label: "Sono", icon: "moon" },
      };
      var MAM = [
        ["esq", "Peito esquerdo"],
        ["dir", "Peito direito"],
        ["mamadeira", "Mamadeira"],
      ];
      var FRA = [
        ["xixi", "Xixi"],
        ["coco", "Cocô"],
        ["ambos", "Xixi e cocô"],
      ];
      var diaryDate = null;
      function dayEvents(day) {
        var d = S.daylog.get(day);
        if (!d || !d.events) return [];
        return Object.keys(d.events)
          .filter(function (id) {
            return d.events[id] && d.events[id].t;
          })
          .map(function (id) {
            return Object.assign({}, d.events[id], { id: id, day: day });
          })
          .sort(function (a, b) {
            return a.t.localeCompare(b.t);
          });
      }
      function recentEvents() {
        var t = today();
        return dayEvents(t).concat(
          dayEvents(addDays(t, -1)),
          dayEvents(addDays(t, -2)),
        );
      }
      function lastOf(type) {
        var best = null;
        recentEvents().forEach(function (e) {
          if (e.type === type && (!best || e.t > best.t)) best = e;
        });
        return best;
      }
      function openSleep() {
        var best = null;
        recentEvents().forEach(function (e) {
          if (e.type === "sono" && !e.end && (!best || e.t > best.t)) best = e;
        });
        return best;
      }
      function describeEv(e) {
        if (e.type === "mamada") {
          var s = (MAM.find(function (x) {
            return x[0] === e.sub;
          }) || ["", "Mamada"])[1];
          return (
            s +
            (e.ml ? " · " + e.ml + " mL" : "") +
            (e.min ? " · " + e.min + " min" : "")
          );
        }
        if (e.type === "fralda")
          return (FRA.find(function (x) {
            return x[0] === e.sub;
          }) || ["", "Fralda"])[1];
        if (e.type === "sono") {
          var a = hm(new Date(e.t));
          return e.end
            ? "Dormiu " +
                a +
                ", acordou " +
                hm(new Date(e.end)) +
                " (" +
                dur(new Date(e.end) - new Date(e.t)) +
                ")"
            : "Dormindo desde " +
                a +
                " (" +
                dur(Date.now() - new Date(e.t)) +
                ")";
        }
        return "";
      }
      function eventForm(e, type) {
        var isNew = !e;
        type = e ? e.type : type;
        e = e || {
          type: type,
          t: new Date().toISOString(),
          sub: type === "mamada" ? "esq" : type === "fralda" ? "xixi" : null,
          ml: null,
          min: null,
          end: null,
          note: "",
        };
        var body = "";
        if (type === "mamada")
          body +=
            fldRaw("Como foi", chips("sub", MAM, e.sub || "esq")) +
            '<div class="two">' +
            fld(
              "Mamadeira (mL)",
              inp("ml", e.ml || "", 'type="text" inputmode="decimal"'),
            ) +
            fld(
              "Duração (min)",
              inp("min", e.min || "", 'type="text" inputmode="decimal"'),
            ) +
            "</div>";
        if (type === "fralda")
          body += fldRaw("O que tinha", chips("sub", FRA, e.sub || "xixi"));
        body += fld(
          type === "sono" ? "Dormiu às" : "Quando",
          inp(
            "when",
            toLocalInput(new Date(e.t)),
            'type="datetime-local" required',
          ),
        );
        if (type === "sono")
          body += fld(
            "Acordou às (opcional)",
            inp(
              "end",
              e.end ? toLocalInput(new Date(e.end)) : "",
              'type="datetime-local"',
            ),
          );
        body += fld(
          "Observação",
          area("note", e.note, "Cor, quantidade, humor⬦"),
        );
        var sh = openSheet({
          title:
            (isNew ? "Registrar " : "Editar ") + EV[type].label.toLowerCase(),
          body: body,
          foot: isNew
            ? ""
            : '<button type="button" class="btn danger" data-del>Excluir</button>',
          onSubmit: async function (form) {
            var f = vals(form),
              when = new Date(f.when);
            if (isNaN(when)) {
              toast("Informe o horário.");
              return false;
            }
            var end = null;
            if (type === "sono" && f.end) {
              end = new Date(f.end);
              if (isNaN(end) || end <= when) {
                toast("O horário de acordar precisa ser depois de dormir.");
                return false;
              }
            }
            var ev = {
              type: type,
              t: when.toISOString(),
              sub: f.sub || null,
              ml: num(f.ml),
              min: num(f.min),
              end: end ? end.toISOString() : null,
              note: (f.note || "").trim(),
            };
            var day = ymd(when),
              id = e.id || uid();
            return run(async function () {
              if (e.day && e.day !== day) await delEvent(e.day, id);
              var o = {};
              o[id] = ev;
              await patch("daylog", day, { events: o });
            }, "Registrado");
          },
        });
        var d = sh.form.querySelector("[data-del]");
        if (d)
          d.addEventListener("click", async function () {
            if (await confirmBox("Excluir este registro?")) {
              sh.close();
              run(function () {
                return delEvent(e.day, e.id);
              }, "Registro excluído");
            }
          });
      }
      async function delEvent(day, id) {
        var cur = clone(S.daylog.get(day) || { events: {} });
        if (cur.events) delete cur.events[id];
        await put("daylog", day, cur);
      }
      async function sleepToggle() {
        var open = openSleep(),
          now = new Date().toISOString();
        if (open) {
          var o = {};
          o[open.id] = { end: now };
          run(
            function () {
              return patch("daylog", open.day, { events: o });
            },
            "Sono encerrado: " + dur(Date.now() - new Date(open.t)),
          );
        } else {
          var o2 = {};
          o2[uid()] = {
            type: "sono",
            t: now,
            sub: null,
            ml: null,
            min: null,
            end: null,
            note: "",
          };
          run(function () {
            return patch("daylog", today(), { events: o2 });
          }, "Sono iniciado");
        }
      }
      function quickCard() {
        var m = lastOf("mamada"),
          f = lastOf("fralda"),
          s = openSleep(),
          ls = null;
        recentEvents().forEach(function (e) {
          if (e.type === "sono" && e.end && (!ls || e.end > ls)) ls = e.end;
        });
        return (
          '<section class="card"><h2>Rotina rápida</h2><div class="quick">' +
          '<button type="button" class="q" data-act="ev-new" data-type="mamada">' +
          ico("bottle", 26) +
          "<b>Mamada</b><small>" +
          (m ? ago(m.t) : "sem registro") +
          "</small></button>" +
          '<button type="button" class="q" data-act="ev-new" data-type="fralda">' +
          ico("diaper", 26) +
          "<b>Fralda</b><small>" +
          (f ? ago(f.t) : "sem registro") +
          "</small></button>" +
          '<button type="button" class="q' +
          (s ? " on" : "") +
          '" data-act="sleep-toggle">' +
          ico("moon", 26) +
          "<b>" +
          (s ? "Acordou" : "Dormiu") +
          "</b><small>" +
          (s
            ? "dormindo há " + dur(Date.now() - new Date(s.t))
            : ls
              ? "acordou " + ago(ls)
              : "toque ao dormir") +
          "</small></button>" +
          "</div></section>"
        );
      }
      function viewRotina() {
        var t = today();
        if (!diaryDate) diaryDate = t;
        var evs = dayEvents(diaryDate);
        var mam = evs.filter(function (e) {
          return e.type === "mamada";
        }).length;
        var xi = evs.filter(function (e) {
          return e.type === "fralda" && (e.sub === "xixi" || e.sub === "ambos");
        }).length;
        var co = evs.filter(function (e) {
          return e.type === "fralda" && (e.sub === "coco" || e.sub === "ambos");
        }).length;
        var sl = 0;
        evs.forEach(function (e) {
          if (e.type === "sono") {
            var end = e.end
              ? new Date(e.end)
              : diaryDate === t
                ? new Date()
                : null;
            if (end) sl += end - new Date(e.t);
          }
        });
        var h =
          '<div class="page-h"><div><h2>Rotina</h2><p class="sub">Mamadas, fraldas e sono</p></div></div>' +
          quickCard();
        h +=
          '<div class="daynav"><button class="icon-btn" data-act="day-prev" aria-label="Dia anterior"><svg class="ic" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg></button><strong>' +
          (diaryDate === t
            ? "Hoje, " + fmtDM(diaryDate)
            : fmtShort(diaryDate)) +
          '</strong><button class="icon-btn" data-act="day-next" aria-label="Próximo dia"' +
          (diaryDate >= t ? ' disabled style="opacity:.35"' : "") +
          '><svg class="ic" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></button></div>';
        h +=
          '<div class="summary"><div class="sbox"><b>' +
          mam +
          '</b><span>mamadas</span></div><div class="sbox"><b>' +
          xi +
          '</b><span>xixis</span></div><div class="sbox"><b>' +
          co +
          '</b><span>cocôs</span></div><div class="sbox"><b>' +
          (sl ? dur(sl) : "0 min") +
          "</b><span>de sono</span></div></div>";
        h +=
          '<div class="item-f" style="margin:0 0 12px"><button class="btn small" data-act="ev-new" data-type="mamada">' +
          ico("plus", 16) +
          ' Mamada</button><button class="btn small" data-act="ev-new" data-type="fralda">' +
          ico("plus", 16) +
          ' Fralda</button><button class="btn small" data-act="ev-new" data-type="sono">' +
          ico("plus", 16) +
          " Sono</button></div>";
        if (!evs.length)
          h +=
            '<div class="card"><p class="sub" style="text-align:center">Nenhum registro neste dia. Use os botões acima para anotar.</p></div>';
        else
          h +=
            '<div class="tl">' +
            evs
              .slice()
              .reverse()
              .map(function (e) {
                return (
                  '<button type="button" class="ev" data-act="ev-edit" data-day="' +
                  e.day +
                  '" data-id="' +
                  e.id +
                  '" aria-label="Editar registro">' +
                  ico(EV[e.type].icon, 22) +
                  '<div><div class="t-title">' +
                  esc(describeEv(e)) +
                  "</div>" +
                  (e.note
                    ? '<div class="t-sub">' + esc(e.note) + "</div>"
                    : "") +
                  '</div><span class="ti">' +
                  hm(new Date(e.t)) +
                  "</span></button>"
                );
              })
              .join("") +
            "</div>";
        return h;
      }

      /* ---------- crescimento ---------- */
      function growthEntries() {
        var p = profile(),
          out = list("growth").map(function (g) {
            return {
              id: g.id,
              date: g.date,
              w: g.weightG,
              l: g.lengthCm,
              hd: g.headCm,
              note: g.notes,
              birth: false,
            };
          });
        if (p.birth && (p.birthWeight || p.birthLength || p.birthHead))
          out.push({
            id: "birth",
            date: p.birth,
            w: p.birthWeight,
            l: p.birthLength,
            hd: p.birthHead,
            note: "Nascimento",
            birth: true,
          });
        return out.sort(function (a, b) {
          return a.date.localeCompare(b.date);
        });
      }
      function growthForm(g) {
        var isNew = !g;
        g = g || {
          date: today(),
          weightG: "",
          lengthCm: "",
          headCm: "",
          notes: "",
        };
        var sh = openSheet({
          title: isNew ? "Nova medida" : "Editar medida",
          body:
            fld(
              "Data",
              inp("date", g.date, 'type="date" required max="' + today() + '"'),
            ) +
            '<div class="two">' +
            fld(
              "Peso (g)",
              inp(
                "w",
                g.weightG || "",
                'type="text" inputmode="decimal" placeholder="Ex.: 3480"',
              ),
            ) +
            fld(
              "Comprimento (cm)",
              inp("l", g.lengthCm || "", 'type="text" inputmode="decimal"'),
            ) +
            "</div>" +
            fld(
              "Perímetro cefálico (cm)",
              inp("hd", g.headCm || "", 'type="text" inputmode="decimal"'),
            ) +
            fld(
              "Observação",
              area("notes", g.notes, "Onde foi medido, quem mediu⬦"),
            ),
          foot: isNew
            ? ""
            : '<button type="button" class="btn danger" data-del>Excluir</button>',
          onSubmit: async function (form) {
            var f = vals(form),
              w = num(f.w),
              l = num(f.l),
              hd = num(f.hd);
            if (!f.date || (w == null && l == null && hd == null)) {
              toast("Informe a data e pelo menos uma medida.");
              return false;
            }
            if (w != null && w < 100) {
              toast("O peso é em gramas. Exemplo: 3480.");
              return false;
            }
            return run(function () {
              return put("growth", g.id || uid(), {
                date: f.date,
                weightG: w,
                lengthCm: l,
                headCm: hd,
                notes: f.notes.trim(),
              });
            }, "Medida salva");
          },
        });
        var d = sh.form.querySelector("[data-del]");
        if (d)
          d.addEventListener("click", async function () {
            if (await confirmBox("Excluir esta medida?")) {
              sh.close();
              run(function () {
                return del("growth", g.id);
              }, "Medida excluída");
            }
          });
      }
      function growthChart(pts) {
        if (pts.length < 2) return "";
        var W = 340,
          H = 176,
          L = 46,
          R = 14,
          T = 14,
          B = 28;
        var x0 = pts[0].date,
          xs = pts.map(function (p) {
            return diffDays(x0, p.date);
          }),
          maxX = Math.max.apply(null, xs) || 1;
        var ws = pts.map(function (p) {
            return p.w;
          }),
          lo = Math.min.apply(null, ws),
          hi = Math.max.apply(null, ws);
        var pd = Math.max(60, (hi - lo) * 0.2);
        lo = Math.floor((lo - pd) / 100) * 100;
        hi = Math.ceil((hi + pd) / 100) * 100;
        var X = function (d) {
            return L + (d / maxX) * (W - L - R);
          },
          Y = function (w) {
            return T + (1 - (w - lo) / (hi - lo)) * (H - T - B);
          };
        var g = "",
          i;
        for (i = 0; i < 4; i++) {
          var v = lo + ((hi - lo) * i) / 3,
            y = Y(v);
          g +=
            '<path class="gl" d="M' +
            L +
            " " +
            y.toFixed(1) +
            "H" +
            (W - R) +
            '"/><text class="gt" x="' +
            (L - 6) +
            '" y="' +
            (y + 3.5).toFixed(1) +
            '" text-anchor="end">' +
            Math.round(v).toLocaleString("pt-BR") +
            "</text>";
        }
        var path = pts
          .map(function (p, k) {
            return (
              (k ? "L" : "M") + X(xs[k]).toFixed(1) + " " + Y(p.w).toFixed(1)
            );
          })
          .join("");
        var dots = pts
          .map(function (p, k) {
            return (
              '<circle class="gd" cx="' +
              X(xs[k]).toFixed(1) +
              '" cy="' +
              Y(p.w).toFixed(1) +
              '" r="4.5"/>'
            );
          })
          .join("");
        g +=
          '<text class="gt" x="' +
          L +
          '" y="' +
          (H - 8) +
          '" text-anchor="start">' +
          fmtDM(pts[0].date) +
          '</text><text class="gt" x="' +
          (W - R) +
          '" y="' +
          (H - 8) +
          '" text-anchor="end">' +
          fmtDM(pts[pts.length - 1].date) +
          "</text>";
        return (
          '<svg class="chart" viewBox="0 0 ' +
          W +
          " " +
          H +
          '" role="img" aria-label="Gráfico do peso do Matteo em gramas ao longo do tempo">' +
          g +
          '<path class="gp" d="' +
          path +
          '"/>' +
          dots +
          "</svg>"
        );
      }
      function viewCrescimento() {
        var en = growthEntries(),
          withW = en.filter(function (e) {
            return e.w;
          });
        var h =
          '<div class="page-h"><div><h2>Crescimento</h2><p class="sub">Peso, comprimento e perímetro cefálico</p></div><div class="acts"><button class="btn primary small" data-act="gr-new">' +
          ico("plus", 18) +
          " Nova medida</button></div></div>";
        if (!en.length)
          return (
            h +
            '<div class="card"><p>Nenhuma medida ainda.</p><p class="sub" style="margin-top:6px">Anote as medidas do nascimento na ficha e cada pesagem aqui. O gráfico de peso aparece a partir de duas medidas.</p></div>'
          );
        if (withW.length) {
          var last = withW[withW.length - 1],
            prev = withW[withW.length - 2];
          h +=
            '<section class="card"><p class="eyebrow">Peso mais recente · ' +
            fmtDM(last.date) +
            '</p><p style="font:600 2rem/1.2 var(--f-display)">' +
            last.w.toLocaleString("pt-BR") +
            " g</p>" +
            (prev
              ? '<p class="sub">' +
                (last.w >= prev.w ? "+" : "") +
                (last.w - prev.w).toLocaleString("pt-BR") +
                " g desde " +
                fmtDM(prev.date) +
                "</p>"
              : "") +
            growthChart(withW) +
            '<p class="hint" style="margin:8px 0 0">Compare com as curvas da caderneta da criança e converse com o pediatra sobre o ritmo de ganho.</p></section>';
        }
        h +=
          '<div class="card"><h2>Medidas</h2>' +
          en
            .slice()
            .reverse()
            .map(function (e, i, arr) {
              var older = arr[i + 1],
                d = older && older.w && e.w ? e.w - older.w : null;
              var parts = [];
              if (e.w)
                parts.push(
                  "<b>" +
                    e.w.toLocaleString("pt-BR") +
                    " g</b>" +
                    (d != null
                      ? ' <span class="pill ' +
                        (d >= 0 ? "mint" : "rose") +
                        '">' +
                        (d >= 0 ? "+" : "") +
                        d.toLocaleString("pt-BR") +
                        " g</span>"
                      : ""),
                );
              if (e.l) parts.push(String(e.l).replace(".", ",") + " cm");
              if (e.hd)
                parts.push("PC " + String(e.hd).replace(".", ",") + " cm");
              return (
                '<div class="row"><div class="grow"><div>' +
                fmtShort(e.date) +
                (e.birth ? ' <span class="pill">nascimento</span>' : "") +
                '</div><div class="sub">' +
                parts.join(" · ") +
                (e.note && !e.birth ? " · " + esc(e.note) : "") +
                "</div></div>" +
                (e.birth
                  ? '<button class="icon-btn" data-act="ficha" aria-label="Editar na ficha">' +
                    ico("pencil") +
                    "</button>"
                  : '<button class="icon-btn" data-act="gr-edit" data-id="' +
                    e.id +
                    '" aria-label="Editar medida">' +
                    ico("pencil") +
                    "</button>") +
                "</div>"
              );
            })
            .join("") +
          "</div>";
        return h;
      }

      /* ---------- tela inicial ---------- */
      function buildToday() {
        var t = today(),
          now = new Date(),
          nowM = now.getHours() * 60 + now.getMinutes(),
          over = [],
          day = [];
        list("meds").forEach(function (m) {
          medSlots(m, t).forEach(function (time) {
            var key = m.id + "@" + time,
              tk = doseTaken(t, key),
              diff = nowM - minsOf(time);
            day.push({
              kind: "med",
              m: m,
              time: time,
              state: tk
                ? "done"
                : diff > 15
                  ? "late"
                  : diff >= 0
                    ? "due"
                    : "todo",
              taken: tk,
              diff: diff,
              sort: time,
            });
          });
        });
        list("appointments").forEach(function (a) {
          if (a.doneDate) {
            if (a.doneDate === t)
              day.push({
                kind: "appt",
                a: a,
                time: a.time || "",
                state: "done",
                sort: a.time || "00:00",
              });
            return;
          }
          if (!a.date) return;
          if (a.date < t)
            over.push({ kind: "appt", a: a, state: "late", sort: a.date });
          else if (a.date === t)
            day.push({
              kind: "appt",
              a: a,
              time: a.time || "",
              state: "todo",
              sort: a.time || "00:00",
            });
        });
        list("vaccines").forEach(function (v) {
          if (v.doneDate) {
            if (v.doneDate === t)
              day.push({
                kind: "vac",
                v: v,
                time: "",
                state: "done",
                sort: "00:00",
              });
            return;
          }
          if (v.due < t)
            over.push({ kind: "vac", v: v, state: "late", sort: v.due });
          else if (v.due === t)
            day.push({
              kind: "vac",
              v: v,
              time: "",
              state: "todo",
              sort: "00:00",
            });
        });
        day.sort(function (a, b) {
          return a.sort.localeCompare(b.sort);
        });
        over.sort(function (a, b) {
          return a.sort.localeCompare(b.sort);
        });
        return {
          over: over,
          day: day,
          total: over.length + day.length,
          done: day.filter(function (x) {
            return x.state === "done";
          }).length,
        };
      }
      function taskRow(it) {
        var done = it.state === "done",
          title,
          sub,
          time = it.time || "",
          attrs,
          label;
        if (it.kind === "med") {
          var m = it.m;
          title =
            esc(m.name) +
            (m.dose ? '<span class="pill">' + esc(m.dose) + "</span>" : "");
          sub = done
            ? "Dado às " + hm(new Date(it.taken))
            : it.state === "late"
              ? "Dose atrasada há " + dur(it.diff * 60000)
              : it.state === "due"
                ? "Está na hora"
                : "Em " + dur(-it.diff * 60000);
          attrs =
            'data-act="dose" data-med="' +
            m.id +
            '" data-time="' +
            it.time +
            '" aria-pressed="' +
            done +
            '"';
          label =
            (done ? "Desfazer: " : "Marcar como dado: ") +
            m.name +
            " às " +
            it.time;
        } else if (it.kind === "vac") {
          var v = it.v;
          title =
            "Vacina: " +
            esc(v.name) +
            (v.dose ? '<span class="pill">' + esc(v.dose) + "</span>" : "");
          sub = done
            ? "Aplicada hoje"
            : it.state === "late"
              ? "Atrasada, prevista " + rel(v.due) + " (" + fmtDM(v.due) + ")"
              : "Prevista para hoje" + (v.place ? " · " + esc(v.place) : "");
          attrs = done
            ? 'data-act="vac-edit" data-id="' + v.id + '"'
            : 'data-act="vac-finish" data-id="' + v.id + '"';
          label = done
            ? "Ver vacina " + v.name
            : "Marcar como aplicada: " + v.name;
        } else {
          var a = it.a;
          title =
            esc(a.title) +
            '<span class="pill' +
            (a.kind === "Evento" ? " sun" : a.kind === "Exame" ? " mint" : "") +
            '">' +
            esc(a.kind || "Consulta") +
            "</span>";
          var who = [a.doctor, a.place].filter(Boolean).map(esc).join(" · ");
          sub = done
            ? "Concluído hoje"
            : it.state === "late"
              ? "Atrasado, era " + rel(a.date) + " (" + fmtDM(a.date) + ")"
              : who || "Hoje";
          if (it.state === "late" && who) sub += " · " + who;
          attrs = done
            ? 'data-act="appt-edit" data-id="' + a.id + '"'
            : 'data-act="appt-finish" data-id="' + a.id + '"';
          label = done ? "Ver " + a.title : "Concluir: " + a.title;
          time = a.time || "";
        }
        return (
          '<li class="task ' +
          it.state +
          '"><button type="button" class="check" ' +
          attrs +
          ' aria-label="' +
          esc(label) +
          '">' +
          (done ? ico("check", 22) : "") +
          '</button><div class="t-main"><div class="t-title">' +
          title +
          '</div><div class="t-sub">' +
          sub +
          "</div></div>" +
          (time ? '<div class="t-time">' + time + "</div>" : "") +
          "</li>"
        );
      }
      function todayCard(b) {
        var t = today(),
          pct = b.total ? Math.round((b.done / b.total) * 100) : 0;
        var h =
          '<section class="card sun" aria-labelledby="h-hoje"><div class="sun-head"><div><p class="eyebrow">' +
          fmtLong(t) +
          '</p><h2 id="h-hoje">O que fazer hoje</h2></div>' +
          (b.total
            ? '<div class="count">' +
              b.done +
              "/" +
              b.total +
              "<small>feitos</small></div>"
            : "") +
          "</div>";
        if (b.total)
          h +=
            '<div class="bar" role="progressbar" aria-valuenow="' +
            pct +
            '" aria-valuemin="0" aria-valuemax="100" aria-label="Progresso do dia"><i style="width:' +
            pct +
            '%"></i></div>';
        if (b.over.length)
          h +=
            '<p class="grp">Atrasado</p><ul class="tasks">' +
            b.over.map(taskRow).join("") +
            "</ul>";
        if (b.day.length)
          h +=
            (b.over.length ? '<p class="grp plain">Hoje</p>' : "") +
            '<ul class="tasks">' +
            b.day.map(taskRow).join("") +
            "</ul>";
        if (!b.total)
          h +=
            '<div class="empty">Nada marcado para hoje. Dia livre para o colinho do Matteo.</div>';
        return h + "</section>";
      }
      function prnCard() {
        var prn = list("meds").filter(function (m) {
          return m.mode === "prn" && !m.endedAt;
        });
        if (!prn.length) return "";
        return (
          '<section class="card"><h2>Se precisar</h2>' +
          prn
            .map(function (m) {
              var last = lastPrn(m.id);
              return (
                '<div class="row"><div class="grow"><b>' +
                esc(m.name) +
                "</b>" +
                (m.dose
                  ? '<span class="pill">' + esc(m.dose) + "</span>"
                  : "") +
                '<div class="sub">' +
                (last
                  ? "�altima dose " + ago(last) + " (" + hm(new Date(last)) + ")"
                  : "Nenhuma dose registrada") +
                '</div></div><button class="btn small" data-act="prn" data-id="' +
                m.id +
                '">Dei agora</button></div>'
              );
            })
            .join("") +
          "</section>"
        );
      }
      function upcomingCard() {
        var t = today(),
          end = addDays(t, 30),
          out = [];
        list("vaccines").forEach(function (v) {
          if (!v.doneDate && v.due > t && v.due <= end)
            out.push({
              date: v.due,
              time: "",
              title: "Vacina: " + v.name + (v.dose ? " (" + v.dose + ")" : ""),
            });
        });
        list("appointments").forEach(function (a) {
          if (!a.doneDate && a.date && a.date > t && a.date <= end)
            out.push({ date: a.date, time: a.time || "", title: a.title });
        });
        out.sort(function (a, b) {
          return (a.date + a.time).localeCompare(b.date + b.time);
        });
        var nodate = list("appointments").filter(function (a) {
          return !a.doneDate && !a.date;
        }).length;
        var h = '<section class="card"><h2>Próximos 30 dias</h2>';
        if (!out.length)
          h += '<p class="sub">Nada marcado para os próximos 30 dias.</p>';
        else
          h +=
            out
              .slice(0, 6)
              .map(function (x) {
                return (
                  '<div class="row"><div class="grow"><b>' +
                  esc(x.title) +
                  '</b><div class="sub">' +
                  rel(x.date) +
                  (x.time ? " às " + x.time : "") +
                  '</div></div><div class="datebox">' +
                  fmtDM(x.date) +
                  "</div></div>"
                );
              })
              .join("") +
            (out.length > 6
              ? '<p class="sub" style="margin-top:8px">e mais ' +
                (out.length - 6) +
                " nos próximos dias.</p>"
              : "");
        if (nodate)
          h +=
            '<p class="sub" style="margin-top:10px"><a href="#agenda" style="color:var(--blue-text);font-weight:800">' +
            nodate +
            (nodate === 1 ? " item sem data" : " itens sem data") +
            " na agenda</a></p>";
        return h + "</section>";
      }
      function milestoneCard() {
        var b = profile().birth;
        if (!b) return "";
        var m = ageMonths(),
          t = today(),
          cur = addMonths(b, m);
        if (m >= 1 && cur === t)
          return (
            '<section class="card" style="background:var(--blue-soft);border-color:transparent"><h2>Feliz mesversário!</h2><p>Hoje o Matteo faz ' +
            m +
            (m === 1 ? " mês" : " meses") +
            ". Que tal uma foto para guardar?</p></section>"
          );
        var nx = addMonths(b, m + 1),
          n = diffDays(t, nx);
        return (
          '<section class="card"><p class="eyebrow">Próximo mesversário</p><p><b>' +
          (m + 1) +
          (m + 1 === 1 ? " mês" : " meses") +
          "</b> em " +
          fmtShort(nx) +
          " · faltam " +
          n +
          (n === 1 ? " dia" : " dias") +
          "</p></section>"
        );
      }
      /* ---------- navegação e desenho ---------- */
      var TABS = [
        ["hoje", "Hoje", "home", "/"],
        ["vacinas", "Vacinas", "shield", "/vacinas"],
        ["agenda", "Agenda", "cal", "/agenda"],
        ["remedios", "Remédios", "pill", "/remedios"],
        ["rotina", "Rotina", "moon", "/rotina"],
        ["crescimento", "Peso", "chart", "/peso"],
      ];
      var PATH_TO_TAB: Record<string, string> = {
        "/": "hoje",
        "/vacinas": "vacinas",
        "/agenda": "agenda",
        "/remedios": "remedios",
        "/rotina": "rotina",
        "/peso": "crescimento",
      };
      var ROUTES = {
        vacinas: viewVacinas,
        agenda: viewAgenda,
        remedios: viewRemedios,
        rotina: viewRotina,
        crescimento: viewCrescimento,
      };
      function route() {
        var p = typeof window !== "undefined" ? window.location.pathname : "/";
        return PATH_TO_TAB[p] || (ROUTES[initialTab] ? initialTab : "hoje");
      }
      var raf = 0;
      function render() {
        if (raf) return;
        raf = requestAnimationFrame(function () {
          raf = 0;
          draw();
        });
      }
      function draw() {
        if (!$("#view")) return;
        var r = route();
        var a = ageText();
        $("#age").textContent = a;
        var bn = "";
        if (dbError)
          bn =
            "Não consegui falar com o banco de dados agora. O que aparece aqui pode estar desatualizado.";
        else if (mode === "cloud" && slow && fresh.size < COLLS.length)
          bn = "Ainda conectando⬦ o que aparece pode estar desatualizado.";
        else if (mode === "local")
          bn =
            "Os dados estão sendo guardados só neste navegador. Em Ficha, baixe um backup de vez em quando.";
        $("#banner").innerHTML = bn
          ? '<div class="banner" role="status">' + esc(bn) + "</div>"
          : "";
        if (!ready()) {
          $("#view").innerHTML =
            '<div class="card skel">Abrindo o diário do Matteo⬦</div>';
          return;
        }
        if (!ROUTES[r]) {
          window.location.href = "/";
          return;
        }
        $("#view").innerHTML = ROUTES[r]();
      }
      window.addEventListener("popstate", function () {
        window.scrollTo(0, 0);
        render();
      });
      document.addEventListener("click", function (e) {
        var nav = e.target && (e.target as Element).closest ? (e.target as Element).closest("[data-nav]") : null;
        if (!nav) return;
        e.preventDefault();
        var url = nav.getAttribute("data-nav") || "/";
        if (window.location.pathname !== url) {
          window.history.pushState({}, "", url);
        }
        window.scrollTo(0, 0);
        render();
      });
      setInterval(function () {
        if (!sheets.length && ready()) draw();
      }, 30000);

      var A = {
        ficha: fichaSheet,
        "vac-new": function () {
          vaccineForm();
        },
        "vac-edit": function (d) {
          var v = get("vaccines", d.id);
          if (v) vaccineForm(v);
        },
        "vac-finish": function (d) {
          var v = get("vaccines", d.id);
          if (v) vacFinish(v);
        },
        "vac-reopen": function (d) {
          var v = get("vaccines", d.id);
          if (v)
            run(function () {
              return put(
                "vaccines",
                v.id,
                Object.assign({}, strip(v), { doneDate: null }),
              );
            }, "Vacina reaberta");
        },
        "vac-suggest": suggestVaccines,
        "appt-new": function () {
          apptForm(null, agendaFilter === "todos" ? "Consulta" : agendaFilter);
        },
        "appt-edit": function (d) {
          var a = get("appointments", d.id);
          if (a) apptForm(a);
        },
        "appt-finish": function (d) {
          var a = get("appointments", d.id);
          if (a) apptFinish(a);
        },
        "appt-reopen": function (d) {
          var a = get("appointments", d.id);
          if (a)
            run(function () {
              return put(
                "appointments",
                a.id,
                Object.assign({}, strip(a), { doneDate: null }),
              );
            }, "Reaberto");
        },
        "agenda-suggest": suggestAgenda,
        "agenda-filter": function (d) {
          agendaFilter = d.v;
          render();
        },
        dose: function (d) {
          toggleDose(d.med, d.time);
        },
        prn: function (d) {
          giveNow(d.id);
        },
        "med-new": function () {
          medForm();
        },
        "med-edit": function (d) {
          var m = get("meds", d.id);
          if (m) medForm(m);
        },
        "med-hist": function (d) {
          var m = get("meds", d.id);
          if (m) medHistory(m);
        },
        "med-deactivate": function (d) {
          var m = get("meds", d.id);
          if (m)
            run(function () {
              return put(
                "meds",
                m.id,
                Object.assign({}, strip(m), { endedAt: today() }),
              );
            }, "Remédio desativado");
        },
        "med-reactivate": function (d) {
          var m = get("meds", d.id);
          if (m)
            run(function () {
              return put(
                "meds",
                m.id,
                Object.assign({}, strip(m), { endedAt: null }),
              );
            }, "Tratamento reativado");
        },
        "med-delete": async function (d) {
          var m = get("meds", d.id);
          if (m && (await confirmBox('Excluir "' + m.name + '" de vez?')))
            run(function () {
              return del("meds", m.id);
            }, "Remédio excluído");
        },
        "ev-new": function (d) {
          eventForm(null, d.type);
        },
        "ev-edit": function (d) {
          var e = dayEvents(d.day).find(function (x) {
            return x.id === d.id;
          });
          if (e) eventForm(e);
        },
        "sleep-toggle": sleepToggle,
        "day-prev": function () {
          diaryDate = addDays(diaryDate || today(), -1);
          render();
        },
        "day-next": function () {
          var n = addDays(diaryDate || today(), 1);
          if (n <= today()) {
            diaryDate = n;
            render();
          }
        },
        "gr-new": function () {
          growthForm();
        },
        "gr-edit": function (d) {
          var g = get("growth", d.id);
          if (g) growthForm(g);
        },
      };
      document.addEventListener("click", function (e) {
        var b = e.target.closest("[data-act]");
        if (!b || b.disabled) return;
        var f = A[b.dataset.act];
        if (f) {
          e.preventDefault();
          f(b.dataset);
        }
      });

      /* ---------- início ---------- */
      render();
      (async function boot() {
        var db = null;
        try {
          if (HAS_CLAUDE)
            db = await Promise.race([
              window.claude.use("db"),
              new Promise(function (r) {
                setTimeout(function () {
                  r(null);
                }, 7000);
              }),
            ]);
        } catch (e) {
          db = null;
        }
        if (db) startCloud(db);
        else if (location.protocol !== "file:") startDrizzle();
        else startLocal();
      })();
    })();
  }, []);

  return (
    <>
      
        <div id="banner"></div>
        <main id="view">
          <div className="card skel">Abrindo o diário do Matteo⬦</div>
        </main>
      <div id="toast" className="toast" role="status" aria-live="polite"></div>
    </>
  );
}


