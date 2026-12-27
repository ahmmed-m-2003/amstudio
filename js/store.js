/* حفظ الرسائل والآراء وقرايتهم. بيستخدمه الموقع وصفحة الإدارة.
   mode: live = متوصل بـ Firebase
         demo = تجربة على جهازك، والبيانات في المتصفح ده بس
         off  = الموقع مرفوع ولسه ماتوصلش */
window.Store = (function () {
  "use strict";

  var config = window.AMSTUDIO_FIREBASE || {};
  var isLocal = location.protocol === "file:" || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  var mode = config.projectId && config.apiKey ? "live" : isLocal ? "demo" : "off";

  var root = "projects/" + config.projectId + "/databases/(default)/documents";
  var api = "https://firestore.googleapis.com/v1/" + root;
  var key = "?key=" + encodeURIComponent(config.apiKey);
  var SESSION = "amstudio-session";

  function newId() {
    return Array.from(crypto.getRandomValues(new Uint8Array(10)), function (n) { return n.toString(16).padStart(2, "0"); }).join("");
  }

  function fail(code) {
    var error = new Error(code);
    error.code = code; // offline | login | denied | busy | server
    return error;
  }

  function request(url, options) {
    return fetch(url, options).catch(function () { throw fail("offline"); }).then(function (response) {
      return response.json().catch(function () { return {}; }).then(function (body) {
        if (response.ok) return body;
        if (Array.isArray(body)) body = body[0] || {};
        var error = fail(response.status === 401 ? "login" : response.status === 403 ? "denied" : response.status === 429 ? "busy" : "server");
        error.detail = (body.error && body.error.message) || "";
        throw error;
      });
    });
  }

  function post(url, body, token) {
    var headers = { "Content-Type": "application/json" };
    if (token) headers.Authorization = "Bearer " + token;
    return request(url, { method: "POST", headers: headers, body: JSON.stringify(body) });
  }

  /* ---------- دخول الإدارة ---------- */
  function readSession() {
    try { return JSON.parse(sessionStorage.getItem(SESSION)); } catch (error) { return null; }
  }
  function saveSession(id, refresh, seconds) {
    sessionStorage.setItem(SESSION, JSON.stringify({ id: id, refresh: refresh, until: Date.now() + (Number(seconds) - 60) * 1000 }));
  }
  function signOut() { sessionStorage.removeItem(SESSION); }

  function signIn(email, password) {
    return post("https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword" + key, { email: email, password: password, returnSecureToken: true })
      .then(function (user) { saveSession(user.idToken, user.refreshToken, user.expiresIn); });
  }

  // الإذن بيخلص كل ساعة، فبيتجدد لوحده
  function token() {
    var session = readSession();
    if (!session) return Promise.reject(fail("login"));
    if (Date.now() < session.until) return Promise.resolve(session.id);
    return post("https://securetoken.googleapis.com/v1/token" + key, { grant_type: "refresh_token", refresh_token: session.refresh })
      .then(function (fresh) {
        saveSession(fresh.id_token, fresh.refresh_token, fresh.expires_in);
        return fresh.id_token;
      }, function (error) {
        if (error.code === "offline") throw error;
        signOut();
        throw fail("login");
      });
  }

  /* ---------- شكل البيانات في Firestore ---------- */
  function pack(data) {
    var fields = {};
    Object.keys(data).forEach(function (name) {
      fields[name] = typeof data[name] === "boolean" ? { booleanValue: data[name] } : { stringValue: data[name] };
    });
    return fields;
  }
  function unpack(doc) {
    var item = { id: doc.name.split("/").pop() };
    Object.keys(doc.fields || {}).forEach(function (name) {
      var value = doc.fields[name];
      item[name] = "booleanValue" in value ? value.booleanValue : value.stringValue || value.timestampValue || "";
    });
    return item;
  }

  var live = {
    // الوقت بيتكتب من السيرفر، مش من جهاز الزائر
    add: function (kind, data) {
      return post(api + ":commit" + key, { writes: [{
        update: { name: root + "/" + kind + "/" + newId(), fields: pack(data) },
        updateTransforms: [{ fieldPath: "at", setToServerValue: "REQUEST_TIME" }],
        currentDocument: { exists: false }
      }] });
    },
    list: function (kind, limit) {
      var query = { structuredQuery: { from: [{ collectionId: kind }], orderBy: [{ field: { fieldPath: "at" }, direction: "DESCENDING" }], limit: limit } };
      var ready = kind === "reviews" ? Promise.resolve(null) : token(); // الآراء مفتوحة للكل، والرسائل للإدارة بس
      return ready.then(function (id) { return post(api + ":runQuery" + key, query, id); }).then(function (rows) {
        return rows.filter(function (row) { return row.document; }).map(function (row) { return unpack(row.document); });
      });
    },
    update: function (kind, id, data) {
      var mask = Object.keys(data).map(function (name) { return "&updateMask.fieldPaths=" + name; }).join("");
      return token().then(function (auth) {
        return request(api + "/" + kind + "/" + id + key + mask + "&currentDocument.exists=true", {
          method: "PATCH", headers: { "Content-Type": "application/json", Authorization: "Bearer " + auth }, body: JSON.stringify({ fields: pack(data) })
        });
      });
    },
    remove: function (kind, id) {
      return token().then(function (auth) {
        return request(api + "/" + kind + "/" + id + key, { method: "DELETE", headers: { Authorization: "Bearer " + auth } });
      });
    }
  };

  /* ---------- وضع التجربة: نفس الوظايف بس في المتصفح ---------- */
  function box(kind) { return "amstudio-demo-" + kind; }
  function readBox(kind) {
    try { return JSON.parse(localStorage.getItem(box(kind))) || []; } catch (error) { return []; }
  }
  function change(kind, run) {
    return new Promise(function (resolve) { localStorage.setItem(box(kind), JSON.stringify(run(readBox(kind)))); resolve(); });
  }
  var demo = {
    add: function (kind, data) {
      return change(kind, function (items) { return [Object.assign({ id: newId(), at: new Date().toISOString() }, data)].concat(items); });
    },
    list: function (kind, limit) { return Promise.resolve(readBox(kind).slice(0, limit)); },
    update: function (kind, id, data) {
      return change(kind, function (items) { return items.map(function (item) { return item.id === id ? Object.assign(item, data) : item; }); });
    },
    remove: function (kind, id) {
      return change(kind, function (items) { return items.filter(function (item) { return item.id !== id; }); });
    }
  };

  function off() { return Promise.reject(fail("off")); }
  var actions = mode === "live" ? live : mode === "demo" ? demo : { add: off, list: off, update: off, remove: off };

  return {
    mode: mode,
    add: actions.add,
    list: actions.list,
    update: actions.update,
    remove: actions.remove,
    signIn: signIn,
    signOut: signOut,
    signedIn: function () { return mode === "demo" || Boolean(readSession()); },
    day: function (iso) {
      return new Intl.DateTimeFormat("ar-EG-u-nu-latn", { day: "numeric", month: "long", year: "numeric" }).format(new Date(iso));
    }
  };
})();
