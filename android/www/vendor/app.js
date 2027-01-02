(() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn, res, err) => function __init() {
    if (err) throw err[0];
    try {
      return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
    } catch (e) {
      throw err = [e], e;
    }
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };

  // node_modules/@capacitor/core/dist/index.js
  var ExceptionCode, CapacitorException, getPlatformId, createCapacitor, initCapacitorGlobal, Capacitor, registerPlugin, WebPlugin, encode, decode, CapacitorCookiesPluginWeb, CapacitorCookies, readBlobAsBase64, normalizeHttpHeaders, buildUrlParams, buildRequestInit, CapacitorHttpPluginWeb, CapacitorHttp, SystemBarsStyle, SystemBarType, SystemBarsPluginWeb, SystemBars;
  var init_dist = __esm({
    "node_modules/@capacitor/core/dist/index.js"() {
      (function(ExceptionCode2) {
        ExceptionCode2["Unimplemented"] = "UNIMPLEMENTED";
        ExceptionCode2["Unavailable"] = "UNAVAILABLE";
      })(ExceptionCode || (ExceptionCode = {}));
      CapacitorException = class extends Error {
        constructor(message, code, data) {
          super(message);
          this.message = message;
          this.code = code;
          this.data = data;
        }
      };
      getPlatformId = (win) => {
        var _a3, _b;
        if (win === null || win === void 0 ? void 0 : win.androidBridge) {
          return "android";
        } else if ((_b = (_a3 = win === null || win === void 0 ? void 0 : win.webkit) === null || _a3 === void 0 ? void 0 : _a3.messageHandlers) === null || _b === void 0 ? void 0 : _b.bridge) {
          return "ios";
        } else {
          return "web";
        }
      };
      createCapacitor = (win) => {
        const capCustomPlatform = win.CapacitorCustomPlatform || null;
        const cap = win.Capacitor || {};
        const Plugins = cap.Plugins = cap.Plugins || {};
        const getPlatform = () => {
          return capCustomPlatform !== null ? capCustomPlatform.name : getPlatformId(win);
        };
        const isNativePlatform = () => getPlatform() !== "web";
        const isPluginAvailable = (pluginName) => {
          const plugin = registeredPlugins.get(pluginName);
          if (plugin === null || plugin === void 0 ? void 0 : plugin.platforms.has(getPlatform())) {
            return true;
          }
          if (getPluginHeader(pluginName)) {
            return true;
          }
          return false;
        };
        const getPluginHeader = (pluginName) => {
          var _a3;
          return (_a3 = cap.PluginHeaders) === null || _a3 === void 0 ? void 0 : _a3.find((h) => h.name === pluginName);
        };
        const handleError = (err) => win.console.error(err);
        const registeredPlugins = /* @__PURE__ */ new Map();
        const registerPlugin2 = (pluginName, jsImplementations = {}) => {
          const registeredPlugin = registeredPlugins.get(pluginName);
          if (registeredPlugin) {
            console.warn(`Capacitor plugin "${pluginName}" already registered. Cannot register plugins twice.`);
            return registeredPlugin.proxy;
          }
          const platform = getPlatform();
          const pluginHeader = getPluginHeader(pluginName);
          let jsImplementation;
          const loadPluginImplementation = async () => {
            if (!jsImplementation && platform in jsImplementations) {
              jsImplementation = typeof jsImplementations[platform] === "function" ? jsImplementation = await jsImplementations[platform]() : jsImplementation = jsImplementations[platform];
            } else if (capCustomPlatform !== null && !jsImplementation && "web" in jsImplementations) {
              jsImplementation = typeof jsImplementations["web"] === "function" ? jsImplementation = await jsImplementations["web"]() : jsImplementation = jsImplementations["web"];
            }
            return jsImplementation;
          };
          const createPluginMethod = (impl, prop) => {
            var _a3, _b;
            if (pluginHeader) {
              const methodHeader = pluginHeader === null || pluginHeader === void 0 ? void 0 : pluginHeader.methods.find((m) => prop === m.name);
              if (methodHeader) {
                if (methodHeader.rtype === "promise") {
                  return (options) => cap.nativePromise(pluginName, prop.toString(), options);
                } else {
                  return (options, callback) => cap.nativeCallback(pluginName, prop.toString(), options, callback);
                }
              } else if (impl) {
                return (_a3 = impl[prop]) === null || _a3 === void 0 ? void 0 : _a3.bind(impl);
              }
            } else if (impl) {
              return (_b = impl[prop]) === null || _b === void 0 ? void 0 : _b.bind(impl);
            } else {
              throw new CapacitorException(`"${pluginName}" plugin is not implemented on ${platform}`, ExceptionCode.Unimplemented);
            }
          };
          const createPluginMethodWrapper = (prop) => {
            let remove2;
            const wrapper = (...args) => {
              const p = loadPluginImplementation().then((impl) => {
                const fn = createPluginMethod(impl, prop);
                if (fn) {
                  const p2 = fn(...args);
                  remove2 = p2 === null || p2 === void 0 ? void 0 : p2.remove;
                  return p2;
                } else {
                  throw new CapacitorException(`"${pluginName}.${prop}()" is not implemented on ${platform}`, ExceptionCode.Unimplemented);
                }
              });
              if (prop === "addListener") {
                p.remove = async () => remove2();
              }
              return p;
            };
            wrapper.toString = () => `${prop.toString()}() { [capacitor code] }`;
            Object.defineProperty(wrapper, "name", {
              value: prop,
              writable: false,
              configurable: false
            });
            return wrapper;
          };
          const addListener = createPluginMethodWrapper("addListener");
          const removeListener = createPluginMethodWrapper("removeListener");
          const addListenerNative = (eventName, callback) => {
            const call = addListener({ eventName }, callback).then((callbackId) => callbackId);
            const remove2 = async () => {
              const callbackId = await call;
              await removeListener({
                eventName,
                callbackId
              });
            };
            const p = new Promise((resolve2) => call.then(() => resolve2({ remove: remove2 })));
            p.remove = async () => {
              console.warn(`Using addListener() without 'await' is deprecated.`);
              await remove2();
            };
            return p;
          };
          const proxy = new Proxy({}, {
            get(_, prop) {
              switch (prop) {
                // https://github.com/facebook/react/issues/20030
                case "$$typeof":
                  return void 0;
                case "toJSON":
                  return () => ({});
                case "addListener":
                  return pluginHeader ? addListenerNative : addListener;
                case "removeListener":
                  return removeListener;
                default:
                  return createPluginMethodWrapper(prop);
              }
            }
          });
          Plugins[pluginName] = proxy;
          registeredPlugins.set(pluginName, {
            name: pluginName,
            proxy,
            platforms: /* @__PURE__ */ new Set([...Object.keys(jsImplementations), ...pluginHeader ? [platform] : []])
          });
          return proxy;
        };
        if (!cap.convertFileSrc) {
          cap.convertFileSrc = (filePath) => filePath;
        }
        cap.getPlatform = getPlatform;
        cap.handleError = handleError;
        cap.isNativePlatform = isNativePlatform;
        cap.isPluginAvailable = isPluginAvailable;
        cap.registerPlugin = registerPlugin2;
        cap.Exception = CapacitorException;
        cap.DEBUG = !!cap.DEBUG;
        cap.isLoggingEnabled = !!cap.isLoggingEnabled;
        return cap;
      };
      initCapacitorGlobal = (win) => win.Capacitor = createCapacitor(win);
      Capacitor = /* @__PURE__ */ initCapacitorGlobal(typeof globalThis !== "undefined" ? globalThis : typeof self !== "undefined" ? self : typeof window !== "undefined" ? window : typeof global !== "undefined" ? global : {});
      registerPlugin = Capacitor.registerPlugin;
      WebPlugin = class {
        constructor() {
          this.listeners = {};
          this.retainedEventArguments = {};
          this.windowListeners = {};
        }
        addListener(eventName, listenerFunc) {
          let firstListener = false;
          const listeners = this.listeners[eventName];
          if (!listeners) {
            this.listeners[eventName] = [];
            firstListener = true;
          }
          this.listeners[eventName].push(listenerFunc);
          const windowListener = this.windowListeners[eventName];
          if (windowListener && !windowListener.registered) {
            this.addWindowListener(windowListener);
          }
          if (firstListener) {
            this.sendRetainedArgumentsForEvent(eventName);
          }
          const remove2 = async () => this.removeListener(eventName, listenerFunc);
          const p = Promise.resolve({ remove: remove2 });
          return p;
        }
        async removeAllListeners() {
          this.listeners = {};
          for (const listener in this.windowListeners) {
            this.removeWindowListener(this.windowListeners[listener]);
          }
          this.windowListeners = {};
        }
        notifyListeners(eventName, data, retainUntilConsumed) {
          const listeners = this.listeners[eventName];
          if (!listeners) {
            if (retainUntilConsumed) {
              let args = this.retainedEventArguments[eventName];
              if (!args) {
                args = [];
              }
              args.push(data);
              this.retainedEventArguments[eventName] = args;
            }
            return;
          }
          listeners.forEach((listener) => listener(data));
        }
        hasListeners(eventName) {
          var _a3;
          return !!((_a3 = this.listeners[eventName]) === null || _a3 === void 0 ? void 0 : _a3.length);
        }
        registerWindowListener(windowEventName, pluginEventName) {
          this.windowListeners[pluginEventName] = {
            registered: false,
            windowEventName,
            pluginEventName,
            handler: (event) => {
              this.notifyListeners(pluginEventName, event);
            }
          };
        }
        unimplemented(msg = "not implemented") {
          return new Capacitor.Exception(msg, ExceptionCode.Unimplemented);
        }
        unavailable(msg = "not available") {
          return new Capacitor.Exception(msg, ExceptionCode.Unavailable);
        }
        async removeListener(eventName, listenerFunc) {
          const listeners = this.listeners[eventName];
          if (!listeners) {
            return;
          }
          const index = listeners.indexOf(listenerFunc);
          if (index !== -1) {
            this.listeners[eventName].splice(index, 1);
          }
          if (!this.listeners[eventName].length) {
            this.removeWindowListener(this.windowListeners[eventName]);
          }
        }
        addWindowListener(handle) {
          window.addEventListener(handle.windowEventName, handle.handler);
          handle.registered = true;
        }
        removeWindowListener(handle) {
          if (!handle) {
            return;
          }
          window.removeEventListener(handle.windowEventName, handle.handler);
          handle.registered = false;
        }
        sendRetainedArgumentsForEvent(eventName) {
          const args = this.retainedEventArguments[eventName];
          if (!args) {
            return;
          }
          delete this.retainedEventArguments[eventName];
          args.forEach((arg) => {
            this.notifyListeners(eventName, arg);
          });
        }
      };
      encode = (str) => encodeURIComponent(str).replace(/%(2[346B]|5E|60|7C)/g, decodeURIComponent).replace(/[()]/g, escape);
      decode = (str) => str.replace(/(%[\dA-F]{2})+/gi, decodeURIComponent);
      CapacitorCookiesPluginWeb = class extends WebPlugin {
        async getCookies() {
          const cookies = document.cookie;
          const cookieMap = {};
          cookies.split(";").forEach((cookie) => {
            if (cookie.length <= 0)
              return;
            let [key, value] = cookie.replace(/=/, "CAP_COOKIE").split("CAP_COOKIE");
            key = decode(key).trim();
            value = decode(value).trim();
            cookieMap[key] = value;
          });
          return cookieMap;
        }
        async setCookie(options) {
          try {
            const encodedKey = encode(options.key);
            const encodedValue = encode(options.value);
            const expires = options.expires ? `; expires=${options.expires.replace("expires=", "")}` : "";
            const path = (options.path || "/").replace("path=", "");
            const domain = options.url != null && options.url.length > 0 ? `domain=${options.url}` : "";
            document.cookie = `${encodedKey}=${encodedValue || ""}${expires}; path=${path}; ${domain};`;
          } catch (error) {
            return Promise.reject(error);
          }
        }
        async deleteCookie(options) {
          try {
            document.cookie = `${options.key}=; Max-Age=0`;
          } catch (error) {
            return Promise.reject(error);
          }
        }
        async clearCookies() {
          try {
            const cookies = document.cookie.split(";") || [];
            for (const cookie of cookies) {
              document.cookie = cookie.replace(/^ +/, "").replace(/=.*/, `=;expires=${(/* @__PURE__ */ new Date()).toUTCString()};path=/`);
            }
          } catch (error) {
            return Promise.reject(error);
          }
        }
        async clearAllCookies() {
          try {
            await this.clearCookies();
          } catch (error) {
            return Promise.reject(error);
          }
        }
      };
      CapacitorCookies = registerPlugin("CapacitorCookies", {
        web: () => new CapacitorCookiesPluginWeb()
      });
      readBlobAsBase64 = async (blob) => new Promise((resolve2, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const base64String = reader.result;
          resolve2(base64String.indexOf(",") >= 0 ? base64String.split(",")[1] : base64String);
        };
        reader.onerror = (error) => reject(error);
        reader.readAsDataURL(blob);
      });
      normalizeHttpHeaders = (headers = {}) => {
        const originalKeys = Object.keys(headers);
        const loweredKeys = Object.keys(headers).map((k) => k.toLocaleLowerCase());
        const normalized = loweredKeys.reduce((acc, key, index) => {
          acc[key] = headers[originalKeys[index]];
          return acc;
        }, {});
        return normalized;
      };
      buildUrlParams = (params, shouldEncode = true) => {
        if (!params)
          return null;
        const output = Object.entries(params).reduce((accumulator, entry) => {
          const [key, value] = entry;
          let encodedValue;
          let item2;
          if (Array.isArray(value)) {
            item2 = "";
            value.forEach((str) => {
              encodedValue = shouldEncode ? encodeURIComponent(str) : str;
              item2 += `${key}=${encodedValue}&`;
            });
            item2.slice(0, -1);
          } else {
            encodedValue = shouldEncode ? encodeURIComponent(value) : value;
            item2 = `${key}=${encodedValue}`;
          }
          return `${accumulator}&${item2}`;
        }, "");
        return output.substr(1);
      };
      buildRequestInit = (options, extra = {}) => {
        const output = Object.assign({ method: options.method || "GET", headers: options.headers }, extra);
        const headers = normalizeHttpHeaders(options.headers);
        const type = headers["content-type"] || "";
        if (typeof options.data === "string") {
          output.body = options.data;
        } else if (type.includes("application/x-www-form-urlencoded")) {
          const params = new URLSearchParams();
          for (const [key, value] of Object.entries(options.data || {})) {
            params.set(key, value);
          }
          output.body = params.toString();
        } else if (type.includes("multipart/form-data") || options.data instanceof FormData) {
          const form = new FormData();
          if (options.data instanceof FormData) {
            options.data.forEach((value, key) => {
              form.append(key, value);
            });
          } else {
            for (const key of Object.keys(options.data)) {
              form.append(key, options.data[key]);
            }
          }
          output.body = form;
          const headers2 = new Headers(output.headers);
          headers2.delete("content-type");
          output.headers = headers2;
        } else if (type.includes("application/json") || typeof options.data === "object") {
          output.body = JSON.stringify(options.data);
        }
        return output;
      };
      CapacitorHttpPluginWeb = class extends WebPlugin {
        /**
         * Perform an Http request given a set of options
         * @param options Options to build the HTTP request
         */
        async request(options) {
          const requestInit = buildRequestInit(options, options.webFetchExtra);
          const urlParams = buildUrlParams(options.params, options.shouldEncodeUrlParams);
          const url = urlParams ? `${options.url}?${urlParams}` : options.url;
          const response = await fetch(url, requestInit);
          const contentType = response.headers.get("content-type") || "";
          let { responseType = "text" } = response.ok ? options : {};
          if (contentType.includes("application/json")) {
            responseType = "json";
          }
          let data;
          let blob;
          switch (responseType) {
            case "arraybuffer":
            case "blob":
              blob = await response.blob();
              data = await readBlobAsBase64(blob);
              break;
            case "json":
              data = await response.json();
              break;
            case "document":
            case "text":
            default:
              data = await response.text();
          }
          const headers = {};
          response.headers.forEach((value, key) => {
            headers[key] = value;
          });
          return {
            data,
            headers,
            status: response.status,
            url: response.url
          };
        }
        /**
         * Perform an Http GET request given a set of options
         * @param options Options to build the HTTP request
         */
        async get(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "GET" }));
        }
        /**
         * Perform an Http POST request given a set of options
         * @param options Options to build the HTTP request
         */
        async post(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "POST" }));
        }
        /**
         * Perform an Http PUT request given a set of options
         * @param options Options to build the HTTP request
         */
        async put(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "PUT" }));
        }
        /**
         * Perform an Http PATCH request given a set of options
         * @param options Options to build the HTTP request
         */
        async patch(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "PATCH" }));
        }
        /**
         * Perform an Http DELETE request given a set of options
         * @param options Options to build the HTTP request
         */
        async delete(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "DELETE" }));
        }
      };
      CapacitorHttp = registerPlugin("CapacitorHttp", {
        web: () => new CapacitorHttpPluginWeb()
      });
      (function(SystemBarsStyle2) {
        SystemBarsStyle2["Dark"] = "DARK";
        SystemBarsStyle2["Light"] = "LIGHT";
        SystemBarsStyle2["Default"] = "DEFAULT";
      })(SystemBarsStyle || (SystemBarsStyle = {}));
      (function(SystemBarType2) {
        SystemBarType2["StatusBar"] = "StatusBar";
        SystemBarType2["NavigationBar"] = "NavigationBar";
      })(SystemBarType || (SystemBarType = {}));
      SystemBarsPluginWeb = class extends WebPlugin {
        async setStyle() {
          this.unavailable("not available for web");
        }
        async getStyle() {
          throw this.unavailable("not available for web");
        }
        async setAnimation() {
          this.unavailable("not available for web");
        }
        async show() {
          this.unavailable("not available for web");
        }
        async hide() {
          this.unavailable("not available for web");
        }
      };
      SystemBars = registerPlugin("SystemBars", {
        web: () => new SystemBarsPluginWeb()
      });
    }
  });

  // node_modules/@capacitor/filesystem/dist/esm/definitions.js
  var Directory, Encoding;
  var init_definitions = __esm({
    "node_modules/@capacitor/filesystem/dist/esm/definitions.js"() {
      (function(Directory2) {
        Directory2["Documents"] = "DOCUMENTS";
        Directory2["Data"] = "DATA";
        Directory2["Library"] = "LIBRARY";
        Directory2["Cache"] = "CACHE";
        Directory2["External"] = "EXTERNAL";
        Directory2["ExternalStorage"] = "EXTERNAL_STORAGE";
        Directory2["ExternalCache"] = "EXTERNAL_CACHE";
        Directory2["LibraryNoCloud"] = "LIBRARY_NO_CLOUD";
        Directory2["Temporary"] = "TEMPORARY";
      })(Directory || (Directory = {}));
      (function(Encoding2) {
        Encoding2["UTF8"] = "utf8";
        Encoding2["ASCII"] = "ascii";
        Encoding2["UTF16"] = "utf16";
      })(Encoding || (Encoding = {}));
    }
  });

  // node_modules/@capacitor/filesystem/dist/esm/web.js
  var web_exports = {};
  __export(web_exports, {
    FilesystemWeb: () => FilesystemWeb
  });
  function resolve(path) {
    const posix = path.split("/").filter((item2) => item2 !== ".");
    const newPosix = [];
    posix.forEach((item2) => {
      if (item2 === ".." && newPosix.length > 0 && newPosix[newPosix.length - 1] !== "..") {
        newPosix.pop();
      } else {
        newPosix.push(item2);
      }
    });
    return newPosix.join("/");
  }
  function isPathParent(parent, children) {
    parent = resolve(parent);
    children = resolve(children);
    const pathsA = parent.split("/");
    const pathsB = children.split("/");
    return parent !== children && pathsA.every((value, index) => value === pathsB[index]);
  }
  var FilesystemWeb;
  var init_web = __esm({
    "node_modules/@capacitor/filesystem/dist/esm/web.js"() {
      init_dist();
      init_definitions();
      FilesystemWeb = class _FilesystemWeb extends WebPlugin {
        constructor() {
          super(...arguments);
          this.DB_VERSION = 1;
          this.DB_NAME = "Disc";
          this._writeCmds = ["add", "put", "delete"];
          this.downloadFile = async (options) => {
            var _a3, _b;
            const requestInit = buildRequestInit(options, options.webFetchExtra);
            const response = await fetch(options.url, requestInit);
            let blob;
            if (!options.progress)
              blob = await response.blob();
            else if (!(response === null || response === void 0 ? void 0 : response.body))
              blob = new Blob();
            else {
              const reader = response.body.getReader();
              let bytes = 0;
              const chunks = [];
              const contentType = response.headers.get("content-type");
              const contentLength = parseInt(response.headers.get("content-length") || "0", 10);
              while (true) {
                const { done, value } = await reader.read();
                if (done)
                  break;
                chunks.push(value);
                bytes += (value === null || value === void 0 ? void 0 : value.length) || 0;
                const status = {
                  url: options.url,
                  bytes,
                  contentLength
                };
                this.notifyListeners("progress", status);
              }
              const allChunks = new Uint8Array(bytes);
              let position = 0;
              for (const chunk of chunks) {
                if (typeof chunk === "undefined")
                  continue;
                allChunks.set(chunk, position);
                position += chunk.length;
              }
              blob = new Blob([allChunks.buffer], { type: contentType || void 0 });
            }
            const result = await this.writeFile({
              path: options.path,
              directory: (_a3 = options.directory) !== null && _a3 !== void 0 ? _a3 : void 0,
              recursive: (_b = options.recursive) !== null && _b !== void 0 ? _b : false,
              data: blob
            });
            return { path: result.uri, blob };
          };
        }
        readFileInChunks(_options, _callback) {
          throw this.unavailable("Method not implemented.");
        }
        async initDb() {
          if (this._db !== void 0) {
            return this._db;
          }
          if (!("indexedDB" in window)) {
            throw this.unavailable("This browser doesn't support IndexedDB");
          }
          return new Promise((resolve2, reject) => {
            const request = indexedDB.open(this.DB_NAME, this.DB_VERSION);
            request.onupgradeneeded = _FilesystemWeb.doUpgrade;
            request.onsuccess = () => {
              this._db = request.result;
              resolve2(request.result);
            };
            request.onerror = () => reject(request.error);
            request.onblocked = () => {
              console.warn("db blocked");
            };
          });
        }
        static doUpgrade(event) {
          const eventTarget = event.target;
          const db = eventTarget.result;
          switch (event.oldVersion) {
            case 0:
            case 1:
            default: {
              if (db.objectStoreNames.contains("FileStorage")) {
                db.deleteObjectStore("FileStorage");
              }
              const store = db.createObjectStore("FileStorage", { keyPath: "path" });
              store.createIndex("by_folder", "folder");
            }
          }
        }
        async dbRequest(cmd, args) {
          const readFlag = this._writeCmds.indexOf(cmd) !== -1 ? "readwrite" : "readonly";
          return this.initDb().then((conn) => {
            return new Promise((resolve2, reject) => {
              const tx = conn.transaction(["FileStorage"], readFlag);
              const store = tx.objectStore("FileStorage");
              const req = store[cmd](...args);
              req.onsuccess = () => resolve2(req.result);
              req.onerror = () => reject(req.error);
            });
          });
        }
        async dbIndexRequest(indexName, cmd, args) {
          const readFlag = this._writeCmds.indexOf(cmd) !== -1 ? "readwrite" : "readonly";
          return this.initDb().then((conn) => {
            return new Promise((resolve2, reject) => {
              const tx = conn.transaction(["FileStorage"], readFlag);
              const store = tx.objectStore("FileStorage");
              const index = store.index(indexName);
              const req = index[cmd](...args);
              req.onsuccess = () => resolve2(req.result);
              req.onerror = () => reject(req.error);
            });
          });
        }
        getPath(directory, uriPath) {
          const cleanedUriPath = uriPath !== void 0 ? uriPath.replace(/^[/]+|[/]+$/g, "") : "";
          let fsPath = "";
          if (directory !== void 0)
            fsPath += "/" + directory;
          if (uriPath !== "")
            fsPath += "/" + cleanedUriPath;
          return fsPath;
        }
        async clear() {
          const conn = await this.initDb();
          const tx = conn.transaction(["FileStorage"], "readwrite");
          const store = tx.objectStore("FileStorage");
          store.clear();
        }
        /**
         * Read a file from disk
         * @param options options for the file read
         * @return a promise that resolves with the read file data result
         */
        async readFile(options) {
          const path = this.getPath(options.directory, options.path);
          const entry = await this.dbRequest("get", [path]);
          if (entry === void 0)
            throw Error("File does not exist.");
          return { data: entry.content ? entry.content : "" };
        }
        /**
         * Write a file to disk in the specified location on device
         * @param options options for the file write
         * @return a promise that resolves with the file write result
         */
        async writeFile(options) {
          const path = this.getPath(options.directory, options.path);
          let data = options.data;
          const encoding = options.encoding;
          const doRecursive = options.recursive;
          const occupiedEntry = await this.dbRequest("get", [path]);
          if (occupiedEntry && occupiedEntry.type === "directory")
            throw Error("The supplied path is a directory.");
          const parentPath = path.substr(0, path.lastIndexOf("/"));
          const parentEntry = await this.dbRequest("get", [parentPath]);
          if (parentEntry === void 0) {
            const subDirIndex = parentPath.indexOf("/", 1);
            if (subDirIndex !== -1) {
              const parentArgPath = parentPath.substr(subDirIndex);
              await this.mkdir({
                path: parentArgPath,
                directory: options.directory,
                recursive: doRecursive
              });
            }
          }
          if (!encoding && !(data instanceof Blob)) {
            data = data.indexOf(",") >= 0 ? data.split(",")[1] : data;
            if (!this.isBase64String(data))
              throw Error("The supplied data is not valid base64 content.");
          }
          const now = Date.now();
          const pathObj = {
            path,
            folder: parentPath,
            type: "file",
            size: data instanceof Blob ? data.size : data.length,
            ctime: now,
            mtime: now,
            content: data
          };
          await this.dbRequest("put", [pathObj]);
          return {
            uri: pathObj.path
          };
        }
        /**
         * Append to a file on disk in the specified location on device
         * @param options options for the file append
         * @return a promise that resolves with the file write result
         */
        async appendFile(options) {
          const path = this.getPath(options.directory, options.path);
          let data = options.data;
          const encoding = options.encoding;
          const parentPath = path.substr(0, path.lastIndexOf("/"));
          const now = Date.now();
          let ctime = now;
          const occupiedEntry = await this.dbRequest("get", [path]);
          if (occupiedEntry && occupiedEntry.type === "directory")
            throw Error("The supplied path is a directory.");
          const parentEntry = await this.dbRequest("get", [parentPath]);
          if (parentEntry === void 0) {
            const subDirIndex = parentPath.indexOf("/", 1);
            if (subDirIndex !== -1) {
              const parentArgPath = parentPath.substr(subDirIndex);
              await this.mkdir({
                path: parentArgPath,
                directory: options.directory,
                recursive: true
              });
            }
          }
          if (!encoding && !this.isBase64String(data))
            throw Error("The supplied data is not valid base64 content.");
          if (occupiedEntry !== void 0) {
            if (occupiedEntry.content instanceof Blob) {
              throw Error("The occupied entry contains a Blob object which cannot be appended to.");
            }
            if (occupiedEntry.content !== void 0 && !encoding) {
              data = btoa(atob(occupiedEntry.content) + atob(data));
            } else {
              data = occupiedEntry.content + data;
            }
            ctime = occupiedEntry.ctime;
          }
          const pathObj = {
            path,
            folder: parentPath,
            type: "file",
            size: data.length,
            ctime,
            mtime: now,
            content: data
          };
          await this.dbRequest("put", [pathObj]);
        }
        /**
         * Delete a file from disk
         * @param options options for the file delete
         * @return a promise that resolves with the deleted file data result
         */
        async deleteFile(options) {
          const path = this.getPath(options.directory, options.path);
          const entry = await this.dbRequest("get", [path]);
          if (entry === void 0)
            throw Error("File does not exist.");
          const entries = await this.dbIndexRequest("by_folder", "getAllKeys", [IDBKeyRange.only(path)]);
          if (entries.length !== 0)
            throw Error("Folder is not empty.");
          await this.dbRequest("delete", [path]);
        }
        /**
         * Create a directory.
         * @param options options for the mkdir
         * @return a promise that resolves with the mkdir result
         */
        async mkdir(options) {
          const path = this.getPath(options.directory, options.path);
          const doRecursive = options.recursive;
          const parentPath = path.substr(0, path.lastIndexOf("/"));
          const depth = (path.match(/\//g) || []).length;
          const parentEntry = await this.dbRequest("get", [parentPath]);
          const occupiedEntry = await this.dbRequest("get", [path]);
          if (depth === 1)
            throw Error("Cannot create Root directory");
          if (occupiedEntry !== void 0)
            throw Error("Current directory does already exist.");
          if (!doRecursive && depth !== 2 && parentEntry === void 0)
            throw Error("Parent directory must exist");
          if (doRecursive && depth !== 2 && parentEntry === void 0) {
            const parentArgPath = parentPath.substr(parentPath.indexOf("/", 1));
            await this.mkdir({
              path: parentArgPath,
              directory: options.directory,
              recursive: doRecursive
            });
          }
          const now = Date.now();
          const pathObj = {
            path,
            folder: parentPath,
            type: "directory",
            size: 0,
            ctime: now,
            mtime: now
          };
          await this.dbRequest("put", [pathObj]);
        }
        /**
         * Remove a directory
         * @param options the options for the directory remove
         */
        async rmdir(options) {
          const { path, directory, recursive } = options;
          const fullPath = this.getPath(directory, path);
          const entry = await this.dbRequest("get", [fullPath]);
          if (entry === void 0)
            throw Error("Folder does not exist.");
          if (entry.type !== "directory")
            throw Error("Requested path is not a directory");
          const readDirResult = await this.readdir({ path, directory });
          if (readDirResult.files.length !== 0 && !recursive)
            throw Error("Folder is not empty");
          for (const entry2 of readDirResult.files) {
            const entryPath = `${path}/${entry2.name}`;
            const entryObj = await this.stat({ path: entryPath, directory });
            if (entryObj.type === "file") {
              await this.deleteFile({ path: entryPath, directory });
            } else {
              await this.rmdir({ path: entryPath, directory, recursive });
            }
          }
          await this.dbRequest("delete", [fullPath]);
        }
        /**
         * Return a list of files from the directory (not recursive)
         * @param options the options for the readdir operation
         * @return a promise that resolves with the readdir directory listing result
         */
        async readdir(options) {
          const path = this.getPath(options.directory, options.path);
          const entry = await this.dbRequest("get", [path]);
          if (options.path !== "" && entry === void 0)
            throw Error("Folder does not exist.");
          const entries = await this.dbIndexRequest("by_folder", "getAllKeys", [IDBKeyRange.only(path)]);
          const files = await Promise.all(entries.map(async (e) => {
            let subEntry = await this.dbRequest("get", [e]);
            if (subEntry === void 0) {
              subEntry = await this.dbRequest("get", [e + "/"]);
            }
            return {
              name: e.substring(path.length + 1),
              type: subEntry.type,
              size: subEntry.size,
              ctime: subEntry.ctime,
              mtime: subEntry.mtime,
              uri: subEntry.path
            };
          }));
          return { files };
        }
        /**
         * Return full File URI for a path and directory
         * @param options the options for the stat operation
         * @return a promise that resolves with the file stat result
         */
        async getUri(options) {
          const path = this.getPath(options.directory, options.path);
          let entry = await this.dbRequest("get", [path]);
          if (entry === void 0) {
            entry = await this.dbRequest("get", [path + "/"]);
          }
          return {
            uri: (entry === null || entry === void 0 ? void 0 : entry.path) || path
          };
        }
        /**
         * Return data about a file
         * @param options the options for the stat operation
         * @return a promise that resolves with the file stat result
         */
        async stat(options) {
          const path = this.getPath(options.directory, options.path);
          let entry = await this.dbRequest("get", [path]);
          if (entry === void 0) {
            entry = await this.dbRequest("get", [path + "/"]);
          }
          if (entry === void 0)
            throw Error("Entry does not exist.");
          return {
            name: entry.path.substring(path.length + 1),
            type: entry.type,
            size: entry.size,
            ctime: entry.ctime,
            mtime: entry.mtime,
            uri: entry.path
          };
        }
        /**
         * Rename a file or directory
         * @param options the options for the rename operation
         * @return a promise that resolves with the rename result
         */
        async rename(options) {
          await this._copy(options, true);
          return;
        }
        /**
         * Copy a file or directory
         * @param options the options for the copy operation
         * @return a promise that resolves with the copy result
         */
        async copy(options) {
          return this._copy(options, false);
        }
        async requestPermissions() {
          return { publicStorage: "granted" };
        }
        async checkPermissions() {
          return { publicStorage: "granted" };
        }
        /**
         * Function that can perform a copy or a rename
         * @param options the options for the rename operation
         * @param doRename whether to perform a rename or copy operation
         * @return a promise that resolves with the result
         */
        async _copy(options, doRename = false) {
          let { toDirectory } = options;
          const { to, from, directory: fromDirectory } = options;
          if (!to || !from) {
            throw Error("Both to and from must be provided");
          }
          if (!toDirectory) {
            toDirectory = fromDirectory;
          }
          const fromPath = this.getPath(fromDirectory, from);
          const toPath = this.getPath(toDirectory, to);
          if (fromPath === toPath) {
            return {
              uri: toPath
            };
          }
          if (isPathParent(fromPath, toPath)) {
            throw Error("To path cannot contain the from path");
          }
          let toObj;
          try {
            toObj = await this.stat({
              path: to,
              directory: toDirectory
            });
          } catch (_a3) {
            const toPathComponents = to.split("/");
            toPathComponents.pop();
            const toPath2 = toPathComponents.join("/");
            if (toPathComponents.length > 0) {
              const toParentDirectory = await this.stat({
                path: toPath2,
                directory: toDirectory
              });
              if (toParentDirectory.type !== "directory") {
                throw new Error("Parent directory of the to path is a file");
              }
            }
          }
          if (toObj && toObj.type === "directory") {
            throw new Error("Cannot overwrite a directory with a file");
          }
          const fromObj = await this.stat({
            path: from,
            directory: fromDirectory
          });
          const updateTime = async (path, ctime2, mtime) => {
            const fullPath = this.getPath(toDirectory, path);
            const entry = await this.dbRequest("get", [fullPath]);
            entry.ctime = ctime2;
            entry.mtime = mtime;
            await this.dbRequest("put", [entry]);
          };
          const ctime = fromObj.ctime ? fromObj.ctime : Date.now();
          switch (fromObj.type) {
            // The "from" object is a file
            case "file": {
              const file = await this.readFile({
                path: from,
                directory: fromDirectory
              });
              if (doRename) {
                await this.deleteFile({
                  path: from,
                  directory: fromDirectory
                });
              }
              let encoding;
              if (!(file.data instanceof Blob) && !this.isBase64String(file.data)) {
                encoding = Encoding.UTF8;
              }
              const writeResult = await this.writeFile({
                path: to,
                directory: toDirectory,
                data: file.data,
                encoding
              });
              if (doRename) {
                await updateTime(to, ctime, fromObj.mtime);
              }
              return writeResult;
            }
            case "directory": {
              if (toObj) {
                throw Error("Cannot move a directory over an existing object");
              }
              try {
                await this.mkdir({
                  path: to,
                  directory: toDirectory,
                  recursive: false
                });
                if (doRename) {
                  await updateTime(to, ctime, fromObj.mtime);
                }
              } catch (_b) {
              }
              const contents = (await this.readdir({
                path: from,
                directory: fromDirectory
              })).files;
              for (const filename of contents) {
                await this._copy({
                  from: `${from}/${filename.name}`,
                  to: `${to}/${filename.name}`,
                  directory: fromDirectory,
                  toDirectory
                }, doRename);
              }
              if (doRename) {
                await this.rmdir({
                  path: from,
                  directory: fromDirectory
                });
              }
            }
          }
          return {
            uri: toPath
          };
        }
        isBase64String(str) {
          try {
            return btoa(atob(str)) == str;
          } catch (_a3) {
            return false;
          }
        }
      };
      FilesystemWeb._debug = true;
    }
  });

  // node_modules/@capacitor/file-transfer/dist/web-BjKL51lK.js
  var web_BjKL51lK_exports = {};
  __export(web_BjKL51lK_exports, {
    FileTransferWeb: () => x
  });
  var x;
  var init_web_BjKL51lK = __esm({
    "node_modules/@capacitor/file-transfer/dist/web-BjKL51lK.js"() {
      init_dist();
      x = class extends WebPlugin {
        constructor() {
          super(...arguments), this.lastProgressUpdate = 0, this.PROGRESS_UPDATE_INTERVAL = 100;
        }
        // 100ms between progress updates
        async downloadFile(e) {
          try {
            const t = this.buildUrl(e.url, e.params), s3 = new Headers(e.headers), a = {
              method: e.method || "GET",
              headers: s3,
              redirect: e.disableRedirects ? "manual" : "follow"
            }, r = new AbortController(), n = e.connectTimeout || 6e4, i = setTimeout(() => r.abort(), n);
            let l, o = 0;
            try {
              const u3 = await fetch(t, {
                ...a,
                signal: r.signal
              });
              if (!u3.ok)
                throw new Error(`HTTP error: ${u3.status}`);
              if (e.progress && u3.body) {
                const F = u3.body.getReader(), y = parseInt(
                  u3.headers.get("content-length") || "0",
                  10
                ), P = u3.headers.get("content-type") || "";
                let m = 0;
                const g2 = [];
                for (; ; ) {
                  const { done: p, value: f3 } = await F.read();
                  if (p)
                    break;
                  f3 && (g2.push(f3), m += f3.length, this.notifyProgress(
                    e.url,
                    m,
                    y,
                    y > 0,
                    "download"
                  ));
                }
                const b = new Uint8Array(m);
                let w = 0;
                for (const p of g2)
                  b.set(p, w), w += p.length;
                l = new Blob([b], { type: P }), o = m, e.progress && this.notifyProgress(
                  e.url,
                  o,
                  o,
                  // Set content length equal to bytes for 100%
                  true,
                  "download",
                  true
                  // Force update
                );
              } else
                l = await u3.blob(), o = l.size;
            } finally {
              clearTimeout(i);
            }
            if (await this.tryWriteToFilesystem(
              l,
              e.path
            ))
              return {
                path: e.path,
                blob: l
              };
            const h = URL.createObjectURL(l), c = document.createElement("a");
            return c.href = h, c.download = this.extractFilename(e.path, e.url), document.body.appendChild(c), c.click(), document.body.removeChild(c), URL.revokeObjectURL(h), {
              blob: l,
              path: e.path
            };
          } catch (t) {
            throw this.handleError(t, e.url, e.path);
          }
        }
        async uploadFile(e) {
          try {
            let t;
            if (e.blob)
              t = e.blob;
            else {
              const s3 = await this.tryReadFromFilesystem(e.path);
              if (s3)
                t = s3;
              else
                throw new Error(
                  "File upload from path is not supported in web without @capacitor/filesystem plugin. Please provide a blob instead."
                );
            }
            return new Promise((s3, a) => {
              const r = new XMLHttpRequest(), n = this.buildUrl(e.url, e.params);
              e.progress && (r.upload.onprogress = (o) => {
                this.notifyProgress(
                  e.url,
                  o.loaded,
                  o.total,
                  o.lengthComputable,
                  "upload"
                );
              }), r.onload = () => {
                if (r.status >= 200 && r.status < 300) {
                  e.progress && this.notifyProgress(
                    e.url,
                    t.size,
                    // Total bytes
                    t.size,
                    // Same for content length to show 100%
                    true,
                    "upload",
                    true
                    // Force update
                  );
                  const o = {};
                  r.getAllResponseHeaders().split(`\r
`).forEach((d) => {
                    const [h, c] = d.split(": ");
                    h && c && (o[h] = c);
                  }), s3({
                    bytesSent: t.size,
                    responseCode: r.status.toString(),
                    response: r.responseText,
                    headers: o
                  });
                } else
                  a(new Error(`HTTP error: ${r.status}`));
              }, r.onerror = () => {
                a(new Error("Network error occurred"));
              }, r.open(e.method || "POST", n, true), e.headers && Object.entries(e.headers).forEach(([o, d]) => {
                r.setRequestHeader(o, d);
              });
              const i = new FormData(), l = e.fileKey || "file";
              i.append(l, t, e.path), e.params && Object.entries(e.params).forEach(([o, d]) => {
                Array.isArray(d) ? d.forEach((h) => i.append(o, h)) : i.append(o, d);
              }), r.send(i);
            });
          } catch (t) {
            throw this.handleError(t, e.path, e.url);
          }
        }
        buildUrl(e, t) {
          if (!t || Object.keys(t).length === 0)
            return e;
          const s3 = new URL(e);
          return Object.entries(t).forEach(([a, r]) => {
            Array.isArray(r) ? r.forEach((n) => s3.searchParams.append(a, n)) : s3.searchParams.append(a, r);
          }), s3.toString();
        }
        notifyProgress(e, t, s3, a, r, n = false) {
          const i = Date.now();
          if (n || i - this.lastProgressUpdate >= this.PROGRESS_UPDATE_INTERVAL) {
            const l = {
              type: r,
              url: e,
              bytes: t,
              contentLength: s3,
              lengthComputable: a
            };
            this.notifyListeners("progress", l), this.lastProgressUpdate = i;
          }
        }
        handleError(e, t, s3) {
          return e instanceof TypeError && e.message === "Failed to fetch" ? {
            code: "OS-PLUG-FLTR-0008",
            message: "Failed to connect to server",
            source: t,
            target: s3
          } : e instanceof Error ? {
            code: "OS-PLUG-FLTR-0011",
            message: e.message,
            source: t,
            target: s3
          } : {
            code: "OS-PLUG-FLTR-0011",
            message: "An unknown error occurred",
            source: t,
            target: s3
          };
        }
        extractFilename(e, t) {
          const a = e.split("?")[0].split("#")[0].split(/[/\\]/);
          let r = a[a.length - 1];
          if (!r.includes(".")) {
            const n = t.split(".");
            if (n.length > 1) {
              const i = n[n.length - 1].split("?")[0];
              r = `${n[n.length - 2].split("/").pop()}.${i}`;
            }
          }
          return r || (r = "download"), r;
        }
        /**
         * Checks if the Capacitor Filesystem plugin is available
         */
        isFilesystemAvailable() {
          try {
            return !!globalThis?.Capacitor?.Plugins?.Filesystem;
          } catch {
            return false;
          }
        }
        /**
         * Attempts to read a file using the Filesystem plugin if available
         * @param path Path to the file
         * @returns Blob with file contents or null if Filesystem plugin is not available
         */
        async tryReadFromFilesystem(e) {
          if (!this.isFilesystemAvailable())
            return null;
          try {
            const t = window.Capacitor?.Plugins?.Filesystem;
            if (!t)
              return null;
            const a = (await t.readFile({
              path: e
            })).data;
            if (!a)
              throw new Error("No data returned from Filesystem plugin");
            const r = this.getMimeTypeFromPath(e) || "application/octet-stream", n = atob(a), i = [];
            for (let l = 0; l < n.length; l += 512) {
              const o = n.slice(l, l + 512), d = new Array(o.length);
              for (let c = 0; c < o.length; c++)
                d[c] = o.charCodeAt(c);
              const h = new Uint8Array(d);
              i.push(h);
            }
            return new Blob(i, { type: r });
          } catch (t) {
            return console.error("Error reading file from Filesystem:", t), null;
          }
        }
        /**
         * Attempts to write a blob to a file using the Filesystem plugin if available
         * @param blob Blob data to write
         * @param path Path to write the file to
         * @returns true if the file was written successfully, false if Filesystem plugin is not available
         */
        async tryWriteToFilesystem(e, t) {
          if (!this.isFilesystemAvailable())
            return false;
          try {
            const s3 = window.Capacitor?.Plugins?.Filesystem;
            if (!s3)
              return false;
            const a = await this.blobToBase64(e);
            if (!a)
              throw new Error("Failed to convert blob to base64");
            const r = t.split("/");
            if (r.length > 1) {
              const n = r.slice(0, -1).join("/");
              await s3.stat({ path: n }).catch(async () => {
                await s3.mkdir({
                  path: n,
                  recursive: true
                });
              });
            }
            return await s3.writeFile({
              path: t,
              data: a.split(",")[1],
              // Remove the data:application/octet-stream;base64, part
              recursive: true
            }), true;
          } catch (s3) {
            return console.error("Error writing file to Filesystem:", s3), false;
          }
        }
        /**
         * Converts a Blob to a base64 string
         * @param blob The blob to convert
         * @returns Promise that resolves to the base64 string
         */
        blobToBase64(e) {
          return new Promise((t, s3) => {
            const a = new FileReader();
            a.onload = () => t(a.result), a.onerror = () => s3(new Error("Failed to convert blob to base64")), a.readAsDataURL(e);
          });
        }
        /**
         * Gets MIME type from file path based on extension
         * @param path File path
         * @returns MIME type string or null if unable to determine
         */
        getMimeTypeFromPath(e) {
          const t = e.split(".").pop()?.toLowerCase();
          return t && {
            jpg: "image/jpeg",
            jpeg: "image/jpeg",
            png: "image/png",
            gif: "image/gif",
            pdf: "application/pdf",
            txt: "text/plain",
            html: "text/html",
            htm: "text/html",
            json: "application/json",
            doc: "application/msword",
            docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            xls: "application/vnd.ms-excel",
            xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            zip: "application/zip",
            mp3: "audio/mpeg",
            mp4: "video/mp4",
            wav: "audio/wav",
            xml: "application/xml",
            csv: "text/csv"
          }[t] || null;
        }
      };
    }
  });

  // node_modules/@capgo/capacitor-updater/dist/esm/definitions.js
  var AppUpdateAvailability, FlexibleUpdateInstallStatus, AppUpdateResultCode;
  var init_definitions2 = __esm({
    "node_modules/@capgo/capacitor-updater/dist/esm/definitions.js"() {
      (function(AppUpdateAvailability2) {
        AppUpdateAvailability2[AppUpdateAvailability2["UNKNOWN"] = 0] = "UNKNOWN";
        AppUpdateAvailability2[AppUpdateAvailability2["UPDATE_NOT_AVAILABLE"] = 1] = "UPDATE_NOT_AVAILABLE";
        AppUpdateAvailability2[AppUpdateAvailability2["UPDATE_AVAILABLE"] = 2] = "UPDATE_AVAILABLE";
        AppUpdateAvailability2[AppUpdateAvailability2["UPDATE_IN_PROGRESS"] = 3] = "UPDATE_IN_PROGRESS";
      })(AppUpdateAvailability || (AppUpdateAvailability = {}));
      (function(FlexibleUpdateInstallStatus2) {
        FlexibleUpdateInstallStatus2[FlexibleUpdateInstallStatus2["UNKNOWN"] = 0] = "UNKNOWN";
        FlexibleUpdateInstallStatus2[FlexibleUpdateInstallStatus2["PENDING"] = 1] = "PENDING";
        FlexibleUpdateInstallStatus2[FlexibleUpdateInstallStatus2["DOWNLOADING"] = 2] = "DOWNLOADING";
        FlexibleUpdateInstallStatus2[FlexibleUpdateInstallStatus2["INSTALLING"] = 3] = "INSTALLING";
        FlexibleUpdateInstallStatus2[FlexibleUpdateInstallStatus2["INSTALLED"] = 4] = "INSTALLED";
        FlexibleUpdateInstallStatus2[FlexibleUpdateInstallStatus2["FAILED"] = 5] = "FAILED";
        FlexibleUpdateInstallStatus2[FlexibleUpdateInstallStatus2["CANCELED"] = 6] = "CANCELED";
        FlexibleUpdateInstallStatus2[FlexibleUpdateInstallStatus2["DOWNLOADED"] = 11] = "DOWNLOADED";
      })(FlexibleUpdateInstallStatus || (FlexibleUpdateInstallStatus = {}));
      (function(AppUpdateResultCode2) {
        AppUpdateResultCode2[AppUpdateResultCode2["OK"] = 0] = "OK";
        AppUpdateResultCode2[AppUpdateResultCode2["CANCELED"] = 1] = "CANCELED";
        AppUpdateResultCode2[AppUpdateResultCode2["FAILED"] = 2] = "FAILED";
        AppUpdateResultCode2[AppUpdateResultCode2["NOT_AVAILABLE"] = 3] = "NOT_AVAILABLE";
        AppUpdateResultCode2[AppUpdateResultCode2["NOT_ALLOWED"] = 4] = "NOT_ALLOWED";
        AppUpdateResultCode2[AppUpdateResultCode2["INFO_MISSING"] = 5] = "INFO_MISSING";
      })(AppUpdateResultCode || (AppUpdateResultCode = {}));
    }
  });

  // node_modules/@capgo/capacitor-updater/dist/esm/web.js
  var web_exports2 = {};
  __export(web_exports2, {
    CapacitorUpdaterWeb: () => CapacitorUpdaterWeb
  });
  var BUNDLE_BUILTIN, CapacitorUpdaterWeb;
  var init_web2 = __esm({
    "node_modules/@capgo/capacitor-updater/dist/esm/web.js"() {
      init_dist();
      init_definitions2();
      BUNDLE_BUILTIN = {
        status: "success",
        version: "",
        downloaded: "1970-01-01T00:00:00.000Z",
        id: "builtin",
        checksum: ""
      };
      CapacitorUpdaterWeb = class extends WebPlugin {
        async setStatsUrl(options) {
          console.warn("Cannot setStatsUrl in web", options);
          return;
        }
        async setUpdateUrl(options) {
          console.warn("Cannot setUpdateUrl in web", options);
          return;
        }
        async setChannelUrl(options) {
          console.warn("Cannot setChannelUrl in web", options);
          return;
        }
        async download(options) {
          console.warn("Cannot download version in web", options);
          return BUNDLE_BUILTIN;
        }
        async next(options) {
          console.warn("Cannot set next version in web", options);
          return BUNDLE_BUILTIN;
        }
        async isAutoUpdateEnabled() {
          console.warn("Cannot get isAutoUpdateEnabled in web");
          return { enabled: false };
        }
        async set(options) {
          console.warn("Cannot set active bundle in web", options);
          return;
        }
        async startPreviewSession(options) {
          console.warn("Cannot start preview session in web", options);
          return;
        }
        async listPreviews() {
          console.warn("Cannot list previews in web");
          return { previews: [], currentBundle: BUNDLE_BUILTIN };
        }
        async setPreview(options) {
          console.warn("Cannot set preview in web", options);
          return;
        }
        async resetPreview() {
          console.warn("Cannot reset preview in web");
          return;
        }
        async deletePreview(options) {
          console.warn("Cannot delete preview in web", options);
          return { removed: false, deleted: false };
        }
        async checkPreviewUpdate(options) {
          console.warn("Cannot check preview update in web", options);
          throw this.unimplemented("Preview updates are not available on web platform");
        }
        async updatePreview(options) {
          console.warn("Cannot update preview in web", options);
          throw this.unimplemented("Preview updates are not available on web platform");
        }
        async getDeviceId() {
          console.warn("Cannot get ID in web");
          return { deviceId: "default" };
        }
        async getBuiltinVersion() {
          console.warn("Cannot get version in web");
          return { version: "default" };
        }
        async getPluginVersion() {
          console.warn("Cannot get plugin version in web");
          return { version: "default" };
        }
        async delete(options) {
          console.warn("Cannot delete bundle in web", options);
        }
        async setBundleError(options) {
          console.warn("Cannot setBundleError in web", options);
          return BUNDLE_BUILTIN;
        }
        async list() {
          console.warn("Cannot list bundles in web");
          return { bundles: [] };
        }
        async reset(options) {
          console.warn("Cannot reset version in web", options);
        }
        async current() {
          console.warn("Cannot get current bundle in web");
          return { bundle: BUNDLE_BUILTIN, native: "0.0.0" };
        }
        async reload() {
          console.warn("Cannot reload current bundle in web");
          return;
        }
        async getLatest() {
          console.warn("Cannot getLatest current bundle in web");
          return {
            version: "0.0.0",
            message: "Cannot getLatest current bundle in web"
          };
        }
        async triggerUpdateCheck() {
          console.warn("Cannot triggerUpdateCheck in web");
          return { status: "unavailable", queued: false };
        }
        async getMissingBundleFiles(options) {
          const manifest = Array.isArray(options === null || options === void 0 ? void 0 : options.manifest) ? options.manifest : [];
          console.warn("Cannot inspect missing bundle files in web", { manifestLength: manifest.length });
          return {
            missing: manifest,
            total: manifest.length,
            missingCount: manifest.length,
            reusableCount: 0
          };
        }
        async getBundleDownloadSize(options) {
          const manifest = Array.isArray(options === null || options === void 0 ? void 0 : options.manifest) ? options.manifest : [];
          console.warn("Cannot estimate bundle download size in web", { manifestLength: manifest.length });
          return {
            totalSize: 0,
            knownFiles: 0,
            unknownFiles: manifest.length,
            files: manifest.map((entry) => ({
              file_name: entry.file_name,
              file_hash: entry.file_hash,
              download_url: entry.download_url,
              error: "unavailable"
            }))
          };
        }
        async setChannel(options) {
          console.warn("Cannot setChannel in web", options);
          return {
            status: "error",
            error: "Cannot setChannel in web"
          };
        }
        async unsetChannel(options) {
          console.warn("Cannot unsetChannel in web", options);
          return;
        }
        async setCustomId(options) {
          console.warn("Cannot setCustomId in web", options);
          return;
        }
        async getChannel() {
          console.warn("Cannot getChannel in web");
          return {
            status: "error",
            error: "Cannot getChannel in web"
          };
        }
        async listChannels() {
          console.warn("Cannot listChannels in web");
          throw Object.assign(this.unimplemented("Cannot listChannels in web"), {
            error: "platform_not_supported"
          });
        }
        async notifyAppReady() {
          return { bundle: BUNDLE_BUILTIN };
        }
        async setMultiDelay(options) {
          console.warn("Cannot setMultiDelay in web", options === null || options === void 0 ? void 0 : options.delayConditions);
          return;
        }
        async cancelDelay() {
          console.warn("Cannot cancelDelay in web");
          return;
        }
        async isAutoUpdateAvailable() {
          console.warn("Cannot isAutoUpdateAvailable in web");
          return { available: false };
        }
        async getCurrentBundle() {
          console.warn("Cannot get current bundle in web");
          return BUNDLE_BUILTIN;
        }
        async getNextBundle() {
          return Promise.resolve(null);
        }
        async getFailedUpdate() {
          console.warn("Cannot getFailedUpdate in web");
          return null;
        }
        async setShakeMenu(_options) {
          throw this.unimplemented("Shake menu not available on web platform");
        }
        async isShakeMenuEnabled() {
          return Promise.resolve({ enabled: false, gesture: "shake" });
        }
        async setShakeChannelSelector(_options) {
          throw this.unimplemented("Shake channel selector not available on web platform");
        }
        async isShakeChannelSelectorEnabled() {
          return Promise.resolve({ enabled: false });
        }
        async getAppId() {
          console.warn("Cannot getAppId in web");
          return { appId: "default" };
        }
        async setAppId(options) {
          console.warn("Cannot setAppId in web", options);
          return;
        }
        // ============================================================================
        // App Store / Play Store Update Methods (Web stubs)
        // ============================================================================
        async getAppUpdateInfo(_options) {
          console.warn("getAppUpdateInfo is not available on web platform");
          return {
            currentVersionName: "0.0.0",
            currentVersionCode: "0",
            updateAvailability: AppUpdateAvailability.UNKNOWN
          };
        }
        async openAppStore(_options) {
          throw this.unimplemented("openAppStore is not available on web platform");
        }
        async performImmediateUpdate() {
          throw this.unimplemented("performImmediateUpdate is only available on Android");
        }
        async startFlexibleUpdate() {
          throw this.unimplemented("startFlexibleUpdate is only available on Android");
        }
        async completeFlexibleUpdate() {
          throw this.unimplemented("completeFlexibleUpdate is only available on Android");
        }
      };
    }
  });

  // node_modules/@capgo/capacitor-media-session/dist/esm/web.js
  var web_exports3 = {};
  __export(web_exports3, {
    MediaSessionWeb: () => MediaSessionWeb
  });
  var MediaSessionWeb;
  var init_web3 = __esm({
    "node_modules/@capgo/capacitor-media-session/dist/esm/web.js"() {
      init_dist();
      MediaSessionWeb = class extends WebPlugin {
        constructor() {
          super(...arguments);
          this.actions = /* @__PURE__ */ new Set();
        }
        async setMetadata(options) {
          const mediaSession = navigator.mediaSession;
          if (!mediaSession) {
            throw this.unavailable("Media Session API not available in this browser.");
          }
          const MediaMetadataCtor = window.MediaMetadata;
          if (MediaMetadataCtor) {
            mediaSession.metadata = new MediaMetadataCtor(options);
          } else {
            mediaSession.metadata = options;
          }
        }
        async setPlaybackState(options) {
          const mediaSession = navigator.mediaSession;
          if (!mediaSession) {
            throw this.unavailable("Media Session API not available in this browser.");
          }
          mediaSession.playbackState = options.playbackState;
        }
        async setActionHandler(options, handler) {
          const mediaSession = navigator.mediaSession;
          if (!mediaSession) {
            throw this.unavailable("Media Session API not available in this browser.");
          }
          mediaSession.setActionHandler(options.action, handler);
          if (handler)
            this.actions.add(options.action);
          else
            this.actions.delete(options.action);
        }
        async removeAllListeners() {
          for (const action of this.actions) {
            navigator.mediaSession.setActionHandler(action, null);
          }
          this.actions.clear();
          await super.removeAllListeners();
        }
        async setPositionState(options) {
          const mediaSession = navigator.mediaSession;
          if (!mediaSession) {
            throw this.unavailable("Media Session API not available in this browser.");
          }
          mediaSession.setPositionState(options);
        }
        async getPluginVersion() {
          return { version: "web" };
        }
        async getDiagnosticState() {
          return { orphanMediaButtonGuardCount: 0 };
        }
      };
    }
  });

  // node_modules/@capacitor/local-notifications/dist/esm/web.js
  var web_exports4 = {};
  __export(web_exports4, {
    LocalNotificationsWeb: () => LocalNotificationsWeb
  });
  var LocalNotificationsWeb;
  var init_web4 = __esm({
    "node_modules/@capacitor/local-notifications/dist/esm/web.js"() {
      init_dist();
      LocalNotificationsWeb = class extends WebPlugin {
        constructor() {
          super(...arguments);
          this.pending = [];
          this.deliveredNotifications = [];
          this.hasNotificationSupport = () => {
            if (!("Notification" in window) || !Notification.requestPermission) {
              return false;
            }
            if (Notification.permission !== "granted") {
              try {
                new Notification("");
              } catch (e) {
                if (e instanceof Error && e.name === "TypeError") {
                  return false;
                }
              }
            }
            return true;
          };
        }
        async getDeliveredNotifications() {
          const deliveredSchemas = [];
          for (const notification of this.deliveredNotifications) {
            const deliveredSchema = {
              title: notification.title,
              id: parseInt(notification.tag),
              body: notification.body
            };
            deliveredSchemas.push(deliveredSchema);
          }
          return {
            notifications: deliveredSchemas
          };
        }
        async removeDeliveredNotifications(delivered) {
          for (const toRemove of delivered.notifications) {
            const found = this.deliveredNotifications.find((n) => n.tag === String(toRemove.id));
            found === null || found === void 0 ? void 0 : found.close();
            this.deliveredNotifications = this.deliveredNotifications.filter(() => !found);
          }
        }
        async removeDeliveredNotificationsById(options) {
          for (const id of options.ids) {
            const found = this.deliveredNotifications.find((n) => n.tag === String(id));
            found === null || found === void 0 ? void 0 : found.close();
            this.deliveredNotifications = this.deliveredNotifications.filter((n) => n !== found);
          }
        }
        async removeAllDeliveredNotifications() {
          for (const notification of this.deliveredNotifications) {
            notification.close();
          }
          this.deliveredNotifications = [];
        }
        async getByIds(options) {
          const ids = options.ids.map((id) => String(id));
          const scheduled = this.pending.filter((n) => ids.includes(String(n.id)));
          const delivered = this.deliveredNotifications.filter((n) => ids.includes(n.tag)).map((n) => this.deliveredToSchema(n));
          return { notifications: [...scheduled, ...delivered] };
        }
        async getAll(options) {
          const scheduled = [...this.pending];
          const delivered = this.deliveredNotifications.map((n) => this.deliveredToSchema(n));
          if ((options === null || options === void 0 ? void 0 : options.state) === "SCHEDULED") {
            return { notifications: scheduled };
          }
          if ((options === null || options === void 0 ? void 0 : options.state) === "TRIGGERED") {
            return { notifications: delivered };
          }
          return { notifications: [...scheduled, ...delivered] };
        }
        deliveredToSchema(notification) {
          return {
            title: notification.title,
            id: parseInt(notification.tag),
            body: notification.body
          };
        }
        async createChannel() {
          throw this.unimplemented("Not implemented on web.");
        }
        async deleteChannel() {
          throw this.unimplemented("Not implemented on web.");
        }
        async listChannels() {
          throw this.unimplemented("Not implemented on web.");
        }
        async schedule(options) {
          if (!this.hasNotificationSupport()) {
            throw this.unavailable("Notifications not supported in this browser.");
          }
          for (const notification of options.notifications) {
            this.sendNotification(notification);
          }
          return {
            notifications: options.notifications.map((notification) => ({
              id: notification.id
            }))
          };
        }
        async update(options) {
          if (!this.hasNotificationSupport()) {
            throw this.unavailable("Notifications not supported in this browser.");
          }
          const updated = [];
          for (const notification of options.notifications) {
            const index = this.pending.findIndex((n) => n.id === notification.id);
            if (index === -1) {
              continue;
            }
            this.pending.splice(index, 1);
            this.sendNotification(notification);
            updated.push(notification);
          }
          return {
            notifications: updated.map((notification) => ({ id: notification.id }))
          };
        }
        async getPending() {
          return {
            notifications: this.pending
          };
        }
        async cancelAll() {
          this.pending = [];
        }
        async registerActionTypes() {
          throw this.unimplemented("Not implemented on web.");
        }
        async cancel(pending) {
          this.pending = this.pending.filter((notification) => !pending.notifications.find((n) => n.id === notification.id));
        }
        async areEnabled() {
          const { display } = await this.checkPermissions();
          return {
            value: display === "granted"
          };
        }
        async changeExactNotificationSetting() {
          throw this.unimplemented("Not implemented on web.");
        }
        async checkExactNotificationSetting() {
          throw this.unimplemented("Not implemented on web.");
        }
        async requestPermissions() {
          if (!this.hasNotificationSupport()) {
            throw this.unavailable("Notifications not supported in this browser.");
          }
          const display = this.transformNotificationPermission(await Notification.requestPermission());
          return { display };
        }
        async checkPermissions() {
          if (!this.hasNotificationSupport()) {
            throw this.unavailable("Notifications not supported in this browser.");
          }
          const display = this.transformNotificationPermission(Notification.permission);
          return { display };
        }
        transformNotificationPermission(permission) {
          switch (permission) {
            case "granted":
              return "granted";
            case "denied":
              return "denied";
            default:
              return "prompt";
          }
        }
        sendPending() {
          var _a3;
          const toRemove = [];
          const now = (/* @__PURE__ */ new Date()).getTime();
          for (const notification of this.pending) {
            if (((_a3 = notification.schedule) === null || _a3 === void 0 ? void 0 : _a3.at) && notification.schedule.at.getTime() <= now) {
              this.buildNotification(notification);
              toRemove.push(notification);
            }
          }
          this.pending = this.pending.filter((notification) => !toRemove.find((n) => n === notification));
        }
        sendNotification(notification) {
          var _a3;
          if ((_a3 = notification.schedule) === null || _a3 === void 0 ? void 0 : _a3.at) {
            const diff = notification.schedule.at.getTime() - (/* @__PURE__ */ new Date()).getTime();
            this.pending.push(notification);
            setTimeout(() => {
              this.sendPending();
            }, diff);
            return;
          }
          this.buildNotification(notification);
        }
        buildNotification(notification) {
          const localNotification = new Notification(notification.title, {
            body: notification.body,
            tag: String(notification.id)
          });
          localNotification.addEventListener("click", this.onClick.bind(this, notification), false);
          localNotification.addEventListener("show", this.onShow.bind(this, notification), false);
          localNotification.addEventListener("close", () => {
            this.deliveredNotifications = this.deliveredNotifications.filter(() => !this);
          }, false);
          this.deliveredNotifications.push(localNotification);
          return localNotification;
        }
        onClick(notification) {
          const data = {
            actionId: "tap",
            notification
          };
          this.notifyListeners("localNotificationActionPerformed", data);
        }
        onShow(notification) {
          this.notifyListeners("localNotificationReceived", notification);
        }
      };
    }
  });

  // src/app.js
  init_dist();

  // node_modules/@capacitor/filesystem/dist/esm/index.js
  init_dist();

  // node_modules/@capacitor/synapse/dist/synapse.mjs
  function s(t) {
    t.CapacitorUtils.Synapse = new Proxy(
      {},
      {
        get(e, n) {
          return new Proxy({}, {
            get(w, o) {
              return (c, p, r) => {
                const i = t.Capacitor.Plugins[n];
                if (i === void 0) {
                  r(new Error(`Capacitor plugin ${n} not found`));
                  return;
                }
                if (typeof i[o] != "function") {
                  r(new Error(`Method ${o} not found in Capacitor plugin ${n}`));
                  return;
                }
                (async () => {
                  try {
                    const a = await i[o](c);
                    p(a);
                  } catch (a) {
                    r(a);
                  }
                })();
              };
            }
          });
        }
      }
    );
  }
  function u(t) {
    t.CapacitorUtils.Synapse = new Proxy(
      {},
      {
        get(e, n) {
          return t.cordova.plugins[n];
        }
      }
    );
  }
  function f(t = false) {
    typeof window > "u" || (window.CapacitorUtils = window.CapacitorUtils || {}, window.Capacitor !== void 0 && !t ? s(window) : window.cordova !== void 0 && u(window));
  }

  // node_modules/@capacitor/filesystem/dist/esm/index.js
  init_definitions();
  var Filesystem = registerPlugin("Filesystem", {
    web: () => Promise.resolve().then(() => (init_web(), web_exports)).then((m) => new m.FilesystemWeb())
  });
  f();

  // node_modules/@capacitor/file-transfer/dist/plugin.mjs
  init_dist();
  function s2(n) {
    n.CapacitorUtils.Synapse = new Proxy(
      {},
      {
        get(a, o) {
          return new Proxy({}, {
            get(d, i) {
              return (w, c, r) => {
                const t = n.Capacitor.Plugins[o];
                if (t === void 0) {
                  r(new Error(`Capacitor plugin ${o} not found`));
                  return;
                }
                if (typeof t[i] != "function") {
                  r(new Error(`Method ${i} not found in Capacitor plugin ${o}`));
                  return;
                }
                (async () => {
                  try {
                    const e = await t[i](w);
                    c(e);
                  } catch (e) {
                    r(e);
                  }
                })();
              };
            }
          });
        }
      }
    );
  }
  function u2(n) {
    n.CapacitorUtils.Synapse = new Proxy(
      {},
      {
        get(a, o) {
          return n.cordova.plugins[o];
        }
      }
    );
  }
  function f2(n = false) {
    typeof window > "u" || (window.CapacitorUtils = window.CapacitorUtils || {}, window.Capacitor !== void 0 && !n ? s2(window) : window.cordova !== void 0 && u2(window));
  }
  var g = registerPlugin("FileTransfer", {
    web: () => Promise.resolve().then(() => (init_web_BjKL51lK(), web_BjKL51lK_exports)).then((n) => new n.FileTransferWeb())
  });
  f2();

  // src/update.js
  init_dist();

  // node_modules/@capgo/capacitor-updater/dist/esm/index.js
  init_dist();

  // node_modules/@capgo/capacitor-updater/dist/esm/history.js
  var _a;
  var KEEP_FLAG_KEY = "__capgo_keep_url_path_after_reload";
  var HISTORY_STORAGE_KEY = "__capgo_history_stack__";
  var MAX_STACK_ENTRIES = 100;
  var REWIND_TIMEOUT_MS = 250;
  var isBrowser = typeof window !== "undefined" && typeof document !== "undefined" && typeof history !== "undefined";
  function removeListenerHandleQuietly(handle) {
    if (!handle || typeof handle.remove !== "function") {
      return;
    }
    try {
      const res = handle.remove();
      if (res && typeof res.catch === "function") {
        res.catch(() => void 0);
      }
    } catch (_a3) {
    }
  }
  function isThenableHandle(value) {
    return value !== null && typeof value === "object" && typeof value.then === "function";
  }
  function isNativeIosWindow(win) {
    var _a3, _b;
    const cap = win.Capacitor;
    return ((_a3 = cap === null || cap === void 0 ? void 0 : cap.isNativePlatform) === null || _a3 === void 0 ? void 0 : _a3.call(cap)) === true && ((_b = cap === null || cap === void 0 ? void 0 : cap.getPlatform) === null || _b === void 0 ? void 0 : _b.call(cap)) === "ios";
  }
  function getNavigationEntryIndex(win) {
    var _a3, _b;
    try {
      const idx = (_b = (_a3 = win.navigation) === null || _a3 === void 0 ? void 0 : _a3.currentEntry) === null || _b === void 0 ? void 0 : _b.index;
      return typeof idx === "number" && Number.isFinite(idx) && idx >= 0 ? idx : null;
    } catch (_c) {
      return null;
    }
  }
  function fingerprintHistoryState(state2) {
    if (state2 === null || state2 === void 0) {
      return null;
    }
    try {
      const serialized = JSON.stringify(state2);
      return typeof serialized === "string" ? serialized : null;
    } catch (_a3) {
      return null;
    }
  }
  function fingerprintRewindState(state2) {
    if (state2 === null || state2 === void 0) {
      return "n";
    }
    const serialized = fingerprintHistoryState(state2);
    return serialized === null ? null : `j:${serialized}`;
  }
  function cloneHistoryState(state2) {
    if (state2 === null || typeof state2 !== "object") {
      return state2;
    }
    try {
      return typeof structuredClone === "function" ? structuredClone(state2) : JSON.parse(JSON.stringify(state2));
    } catch (_a3) {
      return state2;
    }
  }
  if (isBrowser) {
    const win = window;
    if (!win.__capgoHistoryPatched) {
      win.__capgoHistoryPatched = true;
      const isFeatureConfigured = () => {
        try {
          if (win.__capgoKeepUrlPathAfterReload) {
            return true;
          }
        } catch (_a3) {
        }
        try {
          return window.localStorage.getItem(KEEP_FLAG_KEY) === "1";
        } catch (_b) {
          return false;
        }
      };
      const readStored = () => {
        try {
          const raw = window.sessionStorage.getItem(HISTORY_STORAGE_KEY);
          if (!raw) {
            return { stack: [], index: -1 };
          }
          const parsed = JSON.parse(raw);
          if (!parsed || !Array.isArray(parsed.stack) || typeof parsed.index !== "number") {
            return { stack: [], index: -1 };
          }
          return parsed;
        } catch (_a3) {
          return { stack: [], index: -1 };
        }
      };
      const writeStored = (stack, index) => {
        try {
          window.sessionStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify({ stack, index }));
        } catch (_a3) {
        }
      };
      const clearStored = () => {
        try {
          window.sessionStorage.removeItem(HISTORY_STORAGE_KEY);
        } catch (_a3) {
        }
      };
      const normalize = (url) => {
        try {
          const base = url !== null && url !== void 0 ? url : window.location.href;
          const parsed = new URL(base instanceof URL ? base.toString() : base, window.location.href);
          return `${parsed.pathname}${parsed.search}${parsed.hash}`;
        } catch (_a3) {
          return null;
        }
      };
      const trimStack = (stack, index) => {
        if (stack.length <= MAX_STACK_ENTRIES) {
          return { stack, index };
        }
        const start = stack.length - MAX_STACK_ENTRIES;
        const trimmed = stack.slice(start);
        const adjustedIndex = Math.max(0, index - start);
        return { stack: trimmed, index: adjustedIndex };
      };
      const runWhenReady = (fn) => {
        if (document.readyState === "complete" || document.readyState === "interactive") {
          fn();
        } else {
          window.addEventListener("DOMContentLoaded", fn, { once: true });
        }
      };
      const MAX_PENDING_PHYSICAL = MAX_STACK_ENTRIES * 2;
      let featureActive = false;
      let pendingNativeFlag = false;
      let pendingHadSavedHistory = false;
      let pendingTouched = false;
      let pendingHistory = { stack: [], index: -1 };
      let trackPhysicalUntilRestore = false;
      let physicalNavStartIndex = null;
      let physicalOriginUrl = null;
      let physicalOriginStateFingerprint = null;
      let physicalStack = [];
      let physicalStateFingerprints = [];
      let physicalEntryIds = [];
      let physicalIndex = 0;
      let physicalBaseOffset = 0;
      let physicalOffsetAmbiguous = false;
      let nextEntryId = 0;
      let logicalEntryIds = [];
      let startupStates = [];
      let isRewinding = false;
      let cancelPendingRewind = null;
      let compensateRewindPush = null;
      let activeRewindTargetUrl = null;
      let activeRewindTargetNavIndex = null;
      let activeRewindTargetStateFingerprint = null;
      let activeRewindPendingPushes = 0;
      let rewindMatchToken = 0;
      let pendingRewindMatchToken = 0;
      let pendingRewindMatchTimer = null;
      let lateRewindActive = false;
      let lateRewindTargetUrl = null;
      let lateRewindTargetNavIndex = null;
      let lateRewindTargetStateFingerprint = null;
      let lateRewindPendingPushes = 0;
      let lateRewindDeferredPushes = 0;
      let isRestoring = false;
      let hasRestored = false;
      let restoreScheduled = false;
      let restoredEntryCount = 0;
      let ignoreNextRestorePopstate = false;
      let reconciledPopstateToken = 0;
      let pendingReconciledToken = 0;
      let pendingReconciledTimer = null;
      let originalPushState = null;
      let originalReplaceState = null;
      let patchedPushState = null;
      let patchedReplaceState = null;
      let patchGeneration = 0;
      const applyNavigationToStack = (stored, normalized, replace) => {
        let { stack, index } = stored;
        if (stack.length === 0 || !replace && index >= stack.length - 1) {
          stack.push(normalized);
          index = stack.length - 1;
        } else if (replace) {
          if (index < 0 || index >= stack.length) {
            index = stack.length - 1;
          }
          stack[index] = normalized;
        } else {
          stack = stack.slice(0, index + 1);
          stack.push(normalized);
          index = stack.length - 1;
        }
        return trimStack(stack, index);
      };
      const applyPopstateToStack = (stored, normalized) => {
        const stack = [...stored.stack];
        const idx = stack.lastIndexOf(normalized);
        let nextIndex;
        if (idx >= 0) {
          nextIndex = idx;
        } else {
          stack.push(normalized);
          nextIndex = stack.length - 1;
        }
        return trimStack(stack, nextIndex);
      };
      const clampHistoryIndex = (stored) => {
        if (stored.stack.length === 0) {
          return { stack: [], index: -1 };
        }
        const index = stored.index >= 0 && stored.index < stored.stack.length ? stored.index : stored.stack.length - 1;
        return { stack: [...stored.stack], index };
      };
      const resetPendingState = () => {
        pendingNativeFlag = false;
        pendingHadSavedHistory = false;
        pendingTouched = false;
        pendingHistory = { stack: [], index: -1 };
      };
      const clearLateRewind = () => {
        lateRewindActive = false;
        lateRewindTargetUrl = null;
        lateRewindTargetNavIndex = null;
        lateRewindTargetStateFingerprint = null;
        lateRewindPendingPushes = 0;
        lateRewindDeferredPushes = 0;
      };
      const clearPendingReconciledMarker = () => {
        pendingReconciledToken = 0;
        if (pendingReconciledTimer !== null) {
          clearTimeout(pendingReconciledTimer);
          pendingReconciledTimer = null;
        }
      };
      const clearPendingRewindMatchMarker = () => {
        pendingRewindMatchToken = 0;
        if (pendingRewindMatchTimer !== null) {
          clearTimeout(pendingRewindMatchTimer);
          pendingRewindMatchTimer = null;
        }
      };
      const allocateEntryId = () => {
        nextEntryId += 1;
        return nextEntryId;
      };
      const clearStartupMetadata = () => {
        logicalEntryIds = [];
        startupStates = [];
      };
      const initStartupMetadata = (stackLength, currentIndex, initialState) => {
        logicalEntryIds = [];
        startupStates = [];
        for (let i = 0; i < stackLength; i += 1) {
          logicalEntryIds.push(allocateEntryId());
          startupStates.push(i === currentIndex ? { hasState: true, state: cloneHistoryState(initialState) } : { hasState: false, state: void 0 });
        }
      };
      const syncStartupMetadataLength = (stackLength) => {
        if (logicalEntryIds.length === stackLength && startupStates.length === stackLength) {
          return;
        }
        if (stackLength <= 0) {
          clearStartupMetadata();
          return;
        }
        if (logicalEntryIds.length > stackLength) {
          logicalEntryIds = logicalEntryIds.slice(logicalEntryIds.length - stackLength);
        } else {
          while (logicalEntryIds.length < stackLength) {
            logicalEntryIds.push(allocateEntryId());
          }
        }
        if (startupStates.length > stackLength) {
          startupStates = startupStates.slice(startupStates.length - stackLength);
        } else {
          while (startupStates.length < stackLength) {
            startupStates.push({ hasState: false, state: void 0 });
          }
        }
      };
      const applyNavigationWithMeta = (stored, normalized, replace, acceptedState) => {
        syncStartupMetadataLength(stored.stack.length);
        let stack = [...stored.stack];
        let ids = [...logicalEntryIds];
        let states = [...startupStates];
        let { index } = stored;
        let entryId;
        if (stack.length === 0 || !replace && index >= stack.length - 1) {
          entryId = allocateEntryId();
          stack.push(normalized);
          ids.push(entryId);
          states.push({ hasState: true, state: acceptedState });
          index = stack.length - 1;
        } else if (replace) {
          if (index < 0 || index >= stack.length) {
            index = stack.length - 1;
          }
          stack[index] = normalized;
          entryId = ids[index];
          states[index] = { hasState: true, state: acceptedState };
        } else {
          entryId = allocateEntryId();
          stack = stack.slice(0, index + 1);
          ids = ids.slice(0, index + 1);
          states = states.slice(0, index + 1);
          stack.push(normalized);
          ids.push(entryId);
          states.push({ hasState: true, state: acceptedState });
          index = stack.length - 1;
        }
        if (stack.length > MAX_STACK_ENTRIES) {
          const start = stack.length - MAX_STACK_ENTRIES;
          stack = stack.slice(start);
          ids = ids.slice(start);
          states = states.slice(start);
          index = Math.max(0, index - start);
        }
        logicalEntryIds = ids;
        startupStates = states;
        return { history: { stack, index }, entryId };
      };
      const applyPopstateWithMeta = (stored, normalized, acceptedState) => {
        syncStartupMetadataLength(stored.stack.length);
        let stack = [...stored.stack];
        let ids = [...logicalEntryIds];
        let states = [...startupStates];
        const idx = stack.lastIndexOf(normalized);
        let nextIndex;
        if (idx >= 0) {
          nextIndex = idx;
          states[nextIndex] = { hasState: true, state: acceptedState };
        } else {
          stack.push(normalized);
          ids.push(allocateEntryId());
          states.push({ hasState: true, state: acceptedState });
          nextIndex = stack.length - 1;
        }
        if (stack.length > MAX_STACK_ENTRIES) {
          const start = stack.length - MAX_STACK_ENTRIES;
          stack = stack.slice(start);
          ids = ids.slice(start);
          states = states.slice(start);
          nextIndex = Math.max(0, nextIndex - start);
        }
        logicalEntryIds = ids;
        startupStates = states;
        return { stack, index: nextIndex };
      };
      const clearPhysicalTracking = () => {
        trackPhysicalUntilRestore = false;
        physicalNavStartIndex = null;
        physicalOriginUrl = null;
        physicalOriginStateFingerprint = null;
        physicalStack = [];
        physicalStateFingerprints = [];
        physicalEntryIds = [];
        physicalIndex = 0;
        physicalBaseOffset = 0;
        physicalOffsetAmbiguous = false;
      };
      const trimPhysicalTracking = () => {
        if (physicalStack.length <= MAX_PENDING_PHYSICAL) {
          return;
        }
        const excess = physicalStack.length - MAX_STACK_ENTRIES;
        physicalStack = physicalStack.slice(excess);
        physicalStateFingerprints = physicalStateFingerprints.slice(excess);
        physicalEntryIds = physicalEntryIds.slice(excess);
        physicalBaseOffset += excess;
        physicalIndex = Math.max(0, physicalIndex - excess);
      };
      const resolvePopstatePhysicalIndex = (url, hasEventState, eventState, currentState) => {
        if (physicalBaseOffset > 0) {
          return null;
        }
        const matches = [];
        for (let i = 0; i < physicalStack.length; i += 1) {
          if (i !== physicalIndex && physicalStack[i] === url) {
            matches.push(i);
          }
        }
        if (matches.length === 1) {
          return matches[0];
        }
        if (matches.length > 1) {
          const identityState = hasEventState ? eventState : currentState;
          const identityFingerprint = fingerprintHistoryState(identityState);
          if (identityFingerprint !== null) {
            const stateMatches = matches.filter((i) => physicalStateFingerprints[i] === identityFingerprint);
            if (stateMatches.length === 1) {
              return stateMatches[0];
            }
          }
        }
        return null;
      };
      const updatePhysical = (url, mode, state3, entryId) => {
        if (!trackPhysicalUntilRestore) {
          return;
        }
        const fingerprint = fingerprintHistoryState(state3);
        if (mode === "push") {
          physicalStack = physicalStack.slice(0, physicalIndex + 1);
          physicalStateFingerprints = physicalStateFingerprints.slice(0, physicalIndex + 1);
          physicalEntryIds = physicalEntryIds.slice(0, physicalIndex + 1);
          physicalStack.push(url);
          physicalStateFingerprints.push(fingerprint);
          physicalEntryIds.push(entryId !== null && entryId !== void 0 ? entryId : 0);
          physicalIndex = physicalStack.length - 1;
          trimPhysicalTracking();
          return;
        }
        if (physicalBaseOffset === 0 && physicalIndex === 0) {
          physicalOriginUrl = url;
          physicalOriginStateFingerprint = fingerprintRewindState(state3);
        }
        if (physicalStack.length === 0) {
          physicalStack = [url];
          physicalStateFingerprints = [fingerprint];
          physicalEntryIds = [entryId !== null && entryId !== void 0 ? entryId : 0];
          physicalIndex = 0;
        } else {
          physicalStack[physicalIndex] = url;
          physicalStateFingerprints[physicalIndex] = fingerprint;
        }
      };
      const clearPendingRewind = () => {
        cancelPendingRewind === null || cancelPendingRewind === void 0 ? void 0 : cancelPendingRewind();
        cancelPendingRewind = null;
        compensateRewindPush = null;
        isRewinding = false;
        activeRewindTargetUrl = null;
        activeRewindTargetNavIndex = null;
        activeRewindTargetStateFingerprint = null;
        activeRewindPendingPushes = 0;
        clearPendingRewindMatchMarker();
        clearLateRewind();
      };
      const matchesRewindDestination = (targetUrl, targetNavIndex, targetStateFingerprint, hasIdentityState, identityState) => {
        if (targetNavIndex !== null) {
          const navIdx = getNavigationEntryIndex(win);
          if (navIdx !== null) {
            return navIdx === targetNavIndex;
          }
        }
        if (targetUrl !== null) {
          if (normalize() !== targetUrl) {
            return false;
          }
          if (targetStateFingerprint !== null && hasIdentityState) {
            const currentFingerprint = fingerprintRewindState(identityState);
            if (currentFingerprint !== null && currentFingerprint !== targetStateFingerprint) {
              return false;
            }
          }
          return true;
        }
        return true;
      };
      const ensureCurrentTracked = () => {
        if (!featureActive) {
          return;
        }
        const stored = readStored();
        const current3 = normalize();
        if (!current3) {
          return;
        }
        if (stored.stack.length === 0) {
          stored.stack.push(current3);
          stored.index = 0;
          writeStored(stored.stack, stored.index);
        }
      };
      const record = (url, replace) => {
        if (isRestoring || !featureActive && !pendingNativeFlag) {
          return;
        }
        const normalized = normalize(url);
        if (!normalized) {
          return;
        }
        const acceptedState = cloneHistoryState(history.state);
        if (!featureActive && pendingNativeFlag) {
          pendingTouched = true;
          const result = applyNavigationWithMeta(pendingHistory, normalized, replace, acceptedState);
          pendingHistory = result.history;
          updatePhysical(normalized, replace ? "replace" : "push", acceptedState, result.entryId);
          return;
        }
        restoredEntryCount = 0;
        if (!hasRestored) {
          const result = applyNavigationWithMeta(readStored(), normalized, replace, acceptedState);
          writeStored(result.history.stack, result.history.index);
          if (trackPhysicalUntilRestore) {
            updatePhysical(normalized, replace ? "replace" : "push", acceptedState, result.entryId);
          }
          return;
        }
        const updated = applyNavigationToStack(readStored(), normalized, replace);
        writeStored(updated.stack, updated.index);
      };
      const finalizeRestoreNavigation = (shouldDispatchPopstate, pendingOffset) => {
        if (shouldDispatchPopstate) {
          window.dispatchEvent(new PopStateEvent("popstate"));
          return;
        }
        if (pendingOffset !== 0) {
          ignoreNextRestorePopstate = true;
          try {
            history.go(pendingOffset);
          } catch (_a3) {
            ignoreNextRestorePopstate = false;
          }
        }
      };
      const rebuildHistoryEntries = (stack, normalizedCurrent, replaceState, pushState, originState) => {
        const canResume = restoredEntryCount > 0 && restoredEntryCount <= stack.length && normalizedCurrent === stack[restoredEntryCount - 1];
        let startIndex = canResume ? restoredEntryCount : 0;
        const entryStateAt = (idx) => {
          var _a3;
          return ((_a3 = startupStates[idx]) === null || _a3 === void 0 ? void 0 : _a3.hasState) ? startupStates[idx].state : originState;
        };
        if (startIndex === 0) {
          replaceState.call(history, entryStateAt(0), document.title, stack[0]);
          restoredEntryCount = 1;
          startIndex = 1;
        }
        for (let i = startIndex; i < stack.length; i += 1) {
          pushState.call(history, entryStateAt(i), document.title, stack[i]);
          restoredEntryCount = i + 1;
        }
      };
      const consumePreRestoreRewind = () => {
        if (!trackPhysicalUntilRestore) {
          return { ambiguous: false, offset: 0, targetUrl: null, targetNavIndex: null, targetStateFingerprint: null };
        }
        const navIdx = getNavigationEntryIndex(win);
        const targetUrl = physicalOriginUrl;
        const targetNavIndex = physicalNavStartIndex;
        const targetStateFingerprint = physicalOriginStateFingerprint;
        let ambiguous;
        let offset;
        if (physicalNavStartIndex !== null && navIdx !== null) {
          ambiguous = physicalOffsetAmbiguous || navIdx < physicalNavStartIndex;
          offset = ambiguous ? 0 : navIdx - physicalNavStartIndex;
        } else {
          ambiguous = physicalOffsetAmbiguous;
          offset = physicalBaseOffset + physicalIndex;
        }
        clearPhysicalTracking();
        return { ambiguous, offset, targetUrl, targetNavIndex, targetStateFingerprint };
      };
      const startRewindBeforeRestore = (rewindOffset, targetUrl, targetNavIndex, targetStateFingerprint) => {
        let completed = false;
        let rewindTimer = null;
        let rewindTimerToken = 0;
        const finishRewind = () => {
          if (completed) {
            return false;
          }
          completed = true;
          if (rewindTimer !== null) {
            clearTimeout(rewindTimer);
            rewindTimer = null;
          }
          isRewinding = false;
          activeRewindTargetUrl = null;
          activeRewindTargetNavIndex = null;
          activeRewindTargetStateFingerprint = null;
          activeRewindPendingPushes = 0;
          cancelPendingRewind = null;
          compensateRewindPush = null;
          window.removeEventListener("popstate", onRewindPopstate);
          return true;
        };
        const scheduleRewindTimeout = () => {
          if (rewindTimer !== null) {
            clearTimeout(rewindTimer);
            rewindTimer = null;
          }
          rewindTimerToken += 1;
          const token = rewindTimerToken;
          rewindTimer = setTimeout(() => {
            if (rewindTimerToken !== token) {
              return;
            }
            const pendingPushes = activeRewindPendingPushes;
            if (!finishRewind()) {
              return;
            }
            lateRewindActive = true;
            lateRewindTargetUrl = targetUrl;
            lateRewindTargetNavIndex = targetNavIndex;
            lateRewindTargetStateFingerprint = targetStateFingerprint;
            lateRewindPendingPushes = pendingPushes;
            lateRewindDeferredPushes = 0;
          }, REWIND_TIMEOUT_MS);
        };
        const onRewindPopstate = (event) => {
          if (activeRewindPendingPushes > 0) {
            activeRewindPendingPushes -= 1;
            return;
          }
          const matchedBeforeMutation = pendingRewindMatchToken !== 0;
          clearPendingRewindMatchMarker();
          const hasEventState = event !== void 0 && "state" in event;
          const eventState = hasEventState ? event.state : void 0;
          if (!matchedBeforeMutation && !matchesRewindDestination(targetUrl, targetNavIndex, targetStateFingerprint, hasEventState, eventState)) {
            return;
          }
          if (!finishRewind()) {
            return;
          }
          restoreHistory();
        };
        cancelPendingRewind = () => {
          finishRewind();
        };
        compensateRewindPush = () => {
          if (completed) {
            return;
          }
          activeRewindPendingPushes += 1;
          scheduleRewindTimeout();
          try {
            history.go(-1);
          } catch (_a3) {
            if (finishRewind()) {
              clearLateRewind();
              clearStartupMetadata();
              hasRestored = true;
              restoredEntryCount = 0;
            }
          }
        };
        isRewinding = true;
        activeRewindTargetUrl = targetUrl;
        activeRewindTargetNavIndex = targetNavIndex;
        activeRewindTargetStateFingerprint = targetStateFingerprint;
        activeRewindPendingPushes = 0;
        window.addEventListener("popstate", onRewindPopstate);
        scheduleRewindTimeout();
        try {
          history.go(-rewindOffset);
        } catch (_a3) {
          if (finishRewind()) {
            clearLateRewind();
            clearStartupMetadata();
            hasRestored = true;
            restoredEntryCount = 0;
          }
        }
      };
      const restoreHistory = () => {
        var _a3, _b;
        if (!featureActive || isRestoring || isRewinding || lateRewindActive || hasRestored) {
          return;
        }
        const stored = readStored();
        if (stored.stack.length === 0) {
          clearPhysicalTracking();
          clearStartupMetadata();
          hasRestored = true;
          restoredEntryCount = 0;
          ensureCurrentTracked();
          return;
        }
        const rewind = consumePreRestoreRewind();
        if (rewind.ambiguous) {
          clearStartupMetadata();
          hasRestored = true;
          restoredEntryCount = 0;
          return;
        }
        const targetIndex = stored.index >= 0 && stored.index < stored.stack.length ? stored.index : stored.stack.length - 1;
        if (rewind.offset > 0) {
          syncStartupMetadataLength(stored.stack.length);
          if (!((_a3 = startupStates[targetIndex]) === null || _a3 === void 0 ? void 0 : _a3.hasState)) {
            startupStates[targetIndex] = { hasState: true, state: cloneHistoryState(history.state) };
          }
          startRewindBeforeRestore(rewind.offset, rewind.targetUrl, rewind.targetNavIndex, rewind.targetStateFingerprint);
          return;
        }
        if (stored.index !== targetIndex) {
          writeStored(stored.stack, targetIndex);
        }
        const normalizedCurrent = normalize();
        if (stored.stack.length === 1 && normalizedCurrent === stored.stack[0]) {
          clearStartupMetadata();
          hasRestored = true;
          restoredEntryCount = 0;
          return;
        }
        if (!stored.stack[0]) {
          clearStartupMetadata();
          hasRestored = true;
          restoredEntryCount = 0;
          return;
        }
        syncStartupMetadataLength(stored.stack.length);
        const replaceState = originalReplaceState !== null && originalReplaceState !== void 0 ? originalReplaceState : history.replaceState;
        const pushState = originalPushState !== null && originalPushState !== void 0 ? originalPushState : history.pushState;
        let pendingOffset = 0;
        let shouldDispatchPopstate = false;
        const originState = history.state;
        const targetState = ((_b = startupStates[targetIndex]) === null || _b === void 0 ? void 0 : _b.hasState) ? startupStates[targetIndex].state : originState;
        isRestoring = true;
        try {
          rebuildHistoryEntries(stored.stack, normalizedCurrent, replaceState, pushState, originState);
          const offset = targetIndex - (stored.stack.length - 1);
          if (offset === 0) {
            replaceState.call(history, targetState, document.title, stored.stack[targetIndex]);
            shouldDispatchPopstate = true;
          } else {
            pendingOffset = offset;
          }
          clearStartupMetadata();
          hasRestored = true;
          restoredEntryCount = 0;
        } catch (_c) {
          return;
        } finally {
          isRestoring = false;
        }
        finalizeRestoreNavigation(shouldDispatchPopstate, pendingOffset);
      };
      const scheduleRestore = () => {
        if (!featureActive || hasRestored || restoreScheduled || isRewinding || lateRewindActive) {
          return;
        }
        restoreScheduled = true;
        runWhenReady(() => {
          restoreScheduled = false;
          restoreHistory();
        });
      };
      const markPopstateReconciled = () => {
        clearPendingReconciledMarker();
        reconciledPopstateToken += 1;
        const token = reconciledPopstateToken;
        pendingReconciledToken = token;
        pendingReconciledTimer = setTimeout(() => {
          if (pendingReconciledToken === token) {
            pendingReconciledToken = 0;
            pendingReconciledTimer = null;
          }
        }, 0);
      };
      const markRewindDestinationMatched = () => {
        clearPendingRewindMatchMarker();
        rewindMatchToken += 1;
        const token = rewindMatchToken;
        pendingRewindMatchToken = token;
        pendingRewindMatchTimer = setTimeout(() => {
          if (pendingRewindMatchToken === token) {
            pendingRewindMatchToken = 0;
            pendingRewindMatchTimer = null;
          }
        }, 0);
      };
      const reconcileStartupPopstate = (normalized, hasEventState, eventState, currentState, isPendingStartup) => {
        const acceptedPopState = cloneHistoryState(currentState);
        if (isPendingStartup) {
          pendingTouched = true;
        } else {
          restoredEntryCount = 0;
        }
        const targetHistory = isPendingStartup ? pendingHistory : readStored();
        const saveHistory = (next) => {
          if (isPendingStartup) {
            pendingHistory = next;
          } else {
            writeStored(next.stack, next.index);
          }
        };
        if (trackPhysicalUntilRestore && !hasRestored) {
          if (!physicalOffsetAmbiguous) {
            const navIdx = physicalNavStartIndex !== null ? getNavigationEntryIndex(win) : null;
            let resolvedPhysical;
            if (navIdx !== null && physicalNavStartIndex !== null) {
              const candidate = navIdx - physicalNavStartIndex - physicalBaseOffset;
              resolvedPhysical = candidate >= 0 && candidate < physicalStack.length ? candidate : null;
            } else {
              resolvedPhysical = resolvePopstatePhysicalIndex(normalized, hasEventState, eventState, currentState);
            }
            if (resolvedPhysical !== null) {
              physicalIndex = resolvedPhysical;
              physicalStateFingerprints[physicalIndex] = fingerprintHistoryState(acceptedPopState);
              if (physicalBaseOffset === 0 && physicalIndex === 0) {
                physicalOriginStateFingerprint = fingerprintRewindState(acceptedPopState);
              }
              syncStartupMetadataLength(targetHistory.stack.length);
              const resolvedEntryId = physicalEntryIds[physicalIndex];
              const logicalIdx = resolvedEntryId !== void 0 ? logicalEntryIds.indexOf(resolvedEntryId) : -1;
              if (logicalIdx >= 0 && logicalIdx < targetHistory.stack.length && targetHistory.stack[logicalIdx] === normalized) {
                startupStates[logicalIdx] = { hasState: true, state: acceptedPopState };
                saveHistory({ stack: targetHistory.stack, index: logicalIdx });
                return;
              }
            }
            physicalOffsetAmbiguous = true;
          }
        }
        const updated = applyPopstateWithMeta(targetHistory, normalized, acceptedPopState);
        saveHistory(updated);
      };
      const reconcileBeforeWrappedNavigation = (replace) => {
        if (isRestoring || !featureActive && !pendingNativeFlag) {
          return false;
        }
        if (isRewinding || lateRewindActive) {
          const rewindStepsRemaining = isRewinding ? activeRewindPendingPushes : lateRewindPendingPushes + lateRewindDeferredPushes;
          if (rewindStepsRemaining > 0) {
            return false;
          }
          const rewindTargetUrl = isRewinding ? activeRewindTargetUrl : lateRewindTargetUrl;
          const rewindTargetNavIndex = isRewinding ? activeRewindTargetNavIndex : lateRewindTargetNavIndex;
          const rewindTargetStateFingerprint = isRewinding ? activeRewindTargetStateFingerprint : lateRewindTargetStateFingerprint;
          if (replace) {
            if (pendingRewindMatchToken === 0 && matchesRewindDestination(rewindTargetUrl, rewindTargetNavIndex, rewindTargetStateFingerprint, true, history.state)) {
              markRewindDestinationMatched();
            }
            return false;
          }
          return pendingRewindMatchToken !== 0 || matchesRewindDestination(rewindTargetUrl, rewindTargetNavIndex, rewindTargetStateFingerprint, true, history.state);
        }
        if (pendingReconciledToken !== 0) {
          return false;
        }
        const preUrl = normalize();
        if (!preUrl) {
          return false;
        }
        if (hasRestored) {
          const stored = readStored();
          const currentTracked2 = stored.index >= 0 ? stored.stack[stored.index] : void 0;
          if (currentTracked2 && preUrl !== currentTracked2) {
            restoredEntryCount = 0;
            const updated = applyPopstateToStack(stored, preUrl);
            writeStored(updated.stack, updated.index);
            markPopstateReconciled();
          }
          return false;
        }
        const preState = history.state;
        const isPendingStartup = !featureActive && pendingNativeFlag;
        if (trackPhysicalUntilRestore) {
          let traversed = false;
          const navIdx = physicalNavStartIndex !== null ? getNavigationEntryIndex(win) : null;
          if (navIdx !== null && physicalNavStartIndex !== null) {
            traversed = navIdx !== physicalNavStartIndex + physicalBaseOffset + physicalIndex;
          } else if (physicalStack.length > 0) {
            const currentPhysicalUrl = physicalStack[physicalIndex];
            if (preUrl !== currentPhysicalUrl) {
              traversed = true;
            } else {
              const preFingerprint = fingerprintHistoryState(preState);
              const hasOtherSameUrl = physicalStack.some((u3, i) => i !== physicalIndex && u3 === preUrl);
              traversed = hasOtherSameUrl && preFingerprint !== physicalStateFingerprints[physicalIndex];
            }
          }
          if (traversed) {
            reconcileStartupPopstate(preUrl, true, preState, preState, isPendingStartup);
            markPopstateReconciled();
          }
          return false;
        }
        const targetHistory = isPendingStartup ? pendingHistory : readStored();
        const currentTracked = targetHistory.index >= 0 ? targetHistory.stack[targetHistory.index] : void 0;
        if (currentTracked && preUrl !== currentTracked) {
          reconcileStartupPopstate(preUrl, true, preState, preState, isPendingStartup);
          markPopstateReconciled();
        }
        return false;
      };
      const popstateHandler = (event) => {
        if (isRestoring || isRewinding || !featureActive && !pendingNativeFlag) {
          return;
        }
        if (ignoreNextRestorePopstate) {
          ignoreNextRestorePopstate = false;
          return;
        }
        if (lateRewindActive) {
          if (lateRewindPendingPushes > 0) {
            lateRewindPendingPushes -= 1;
            return;
          }
          if (lateRewindDeferredPushes > 0) {
            const navIdx = lateRewindTargetNavIndex !== null ? getNavigationEntryIndex(win) : null;
            if (navIdx !== null && navIdx === lateRewindTargetNavIndex) {
              clearLateRewind();
              restoreHistory();
              return;
            }
            const remainingOffset = lateRewindDeferredPushes;
            const targetUrl = lateRewindTargetUrl;
            const targetNavIndex = lateRewindTargetNavIndex;
            const targetStateFingerprint = lateRewindTargetStateFingerprint;
            clearLateRewind();
            startRewindBeforeRestore(remainingOffset, targetUrl, targetNavIndex, targetStateFingerprint);
            return;
          }
          const matchedBeforeMutation = pendingRewindMatchToken !== 0;
          clearPendingRewindMatchMarker();
          const hasEventState2 = event !== void 0 && "state" in event;
          const eventState2 = hasEventState2 ? event.state : void 0;
          if (matchedBeforeMutation || matchesRewindDestination(lateRewindTargetUrl, lateRewindTargetNavIndex, lateRewindTargetStateFingerprint, hasEventState2, eventState2)) {
            clearLateRewind();
            restoreHistory();
            return;
          }
          clearLateRewind();
          clearStartupMetadata();
          hasRestored = true;
          restoredEntryCount = 0;
        }
        if (pendingReconciledToken !== 0) {
          clearPendingReconciledMarker();
          return;
        }
        const normalized = normalize();
        if (!normalized) {
          return;
        }
        const hasEventState = event !== void 0 && "state" in event;
        const eventState = hasEventState ? event.state : void 0;
        const isPendingStartup = !featureActive && pendingNativeFlag;
        const shouldTrackStartupPopstate = isPendingStartup || !hasRestored;
        if (shouldTrackStartupPopstate) {
          reconcileStartupPopstate(normalized, hasEventState, eventState, history.state, isPendingStartup);
          return;
        }
        restoredEntryCount = 0;
        const updated = applyPopstateToStack(readStored(), normalized);
        writeStored(updated.stack, updated.index);
      };
      const patchHistory = () => {
        if (patchedPushState && patchedReplaceState) {
          return;
        }
        const nativePushState = history.pushState;
        const nativeReplaceState = history.replaceState;
        const generation2 = ++patchGeneration;
        originalPushState = nativePushState;
        originalReplaceState = nativeReplaceState;
        const pushWrapper = function pushStatePatched(state3, title, url) {
          let shouldCancelRewind = false;
          if (generation2 === patchGeneration) {
            shouldCancelRewind = reconcileBeforeWrappedNavigation(false);
          }
          const result = nativePushState.call(history, state3, title, url);
          if (generation2 === patchGeneration) {
            if (shouldCancelRewind) {
              clearPendingRewind();
              clearStartupMetadata();
              hasRestored = true;
              restoredEntryCount = 0;
            }
            record(url, false);
            if (!shouldCancelRewind) {
              if (isRewinding) {
                compensateRewindPush === null || compensateRewindPush === void 0 ? void 0 : compensateRewindPush();
              } else if (lateRewindActive) {
                lateRewindDeferredPushes += 1;
              }
            }
          }
          return result;
        };
        const replaceWrapper = function replaceStatePatched(state3, title, url) {
          if (generation2 === patchGeneration) {
            reconcileBeforeWrappedNavigation(true);
          }
          const result = nativeReplaceState.call(history, state3, title, url);
          if (generation2 === patchGeneration) {
            record(url, true);
          }
          return result;
        };
        patchedPushState = pushWrapper;
        patchedReplaceState = replaceWrapper;
        history.pushState = pushWrapper;
        history.replaceState = replaceWrapper;
        window.addEventListener("popstate", popstateHandler);
      };
      const unpatchHistory = () => {
        patchGeneration += 1;
        if (originalPushState && history.pushState === patchedPushState) {
          history.pushState = originalPushState;
        }
        if (originalReplaceState && history.replaceState === patchedReplaceState) {
          history.replaceState = originalReplaceState;
        }
        originalPushState = null;
        originalReplaceState = null;
        patchedPushState = null;
        patchedReplaceState = null;
        window.removeEventListener("popstate", popstateHandler);
      };
      const setFeatureActive = (enabled) => {
        if (featureActive === enabled) {
          if (featureActive) {
            scheduleRestore();
          }
          return;
        }
        featureActive = enabled;
        if (featureActive) {
          patchHistory();
          ensureCurrentTracked();
          scheduleRestore();
        } else {
          clearPhysicalTracking();
          clearPendingRewind();
          clearStartupMetadata();
          clearPendingReconciledMarker();
          clearPendingRewindMatchMarker();
          hasRestored = false;
          restoredEntryCount = 0;
          ignoreNextRestorePopstate = false;
          unpatchHistory();
          clearStored();
        }
      };
      const discardPendingCapture = () => {
        resetPendingState();
        clearPhysicalTracking();
        clearPendingRewind();
        clearStartupMetadata();
        clearPendingReconciledMarker();
        clearPendingRewindMatchMarker();
        if (!featureActive) {
          unpatchHistory();
        }
      };
      const applyKeepUrlPathFlag = (nextEnabled) => {
        const wasPending = pendingNativeFlag;
        const hadSaved = pendingHadSavedHistory;
        const touched = pendingTouched;
        const bufferedHistory = pendingHistory;
        resetPendingState();
        try {
          if (nextEnabled) {
            window.localStorage.setItem(KEEP_FLAG_KEY, "1");
          } else {
            window.localStorage.removeItem(KEEP_FLAG_KEY);
          }
        } catch (_a3) {
        }
        if (nextEnabled) {
          if (wasPending) {
            if (!hadSaved) {
              clearPhysicalTracking();
              if (bufferedHistory.stack.length > 0) {
                writeStored(bufferedHistory.stack, bufferedHistory.index);
                hasRestored = true;
              }
            } else if (touched && bufferedHistory.stack.length > 0) {
              writeStored(bufferedHistory.stack, bufferedHistory.index);
            }
          }
          win.__capgoKeepUrlPathAfterReload = true;
          setFeatureActive(true);
          return;
        }
        delete win.__capgoKeepUrlPathAfterReload;
        clearPhysicalTracking();
        clearPendingRewind();
        setFeatureActive(false);
        if (wasPending) {
          unpatchHistory();
          clearStored();
        }
      };
      const state2 = {
        epoch: 0,
        handle: null,
        resubscribe: () => void 0
      };
      const subscribeNativeKeepUrlPathSync = () => {
        const MAX_RETRIES = 20;
        const RETRY_MS = 100;
        let retries = 0;
        const queueRetry = () => {
          if (retries >= MAX_RETRIES) {
            discardPendingCapture();
            return;
          }
          retries += 1;
          setTimeout(scheduleRetry, RETRY_MS);
        };
        const trySubscribe = () => {
          var _a3, _b;
          if (win.__capgoKeepUrlPathNativeSubscribed) {
            return true;
          }
          if (!isNativeIosWindow(win)) {
            return false;
          }
          const plugin = (_b = (_a3 = win.Capacitor) === null || _a3 === void 0 ? void 0 : _a3.Plugins) === null || _b === void 0 ? void 0 : _b.CapacitorUpdater;
          if (!plugin || typeof plugin.addListener !== "function") {
            return false;
          }
          const epoch = ++state2.epoch;
          win.__capgoKeepUrlPathNativeSubscribed = true;
          try {
            const result = plugin.addListener("__capgoKeepUrlPathAfterReload", (payload) => {
              if (epoch !== state2.epoch) {
                return;
              }
              if (payload && typeof payload.enabled === "boolean") {
                applyKeepUrlPathFlag(payload.enabled);
              }
            });
            if (isThenableHandle(result)) {
              result.then((handle) => {
                if (epoch !== state2.epoch) {
                  removeListenerHandleQuietly(handle !== null && handle !== void 0 ? handle : null);
                  return;
                }
                state2.handle = handle !== null && handle !== void 0 ? handle : null;
              }, () => {
                if (epoch !== state2.epoch) {
                  return;
                }
                win.__capgoKeepUrlPathNativeSubscribed = false;
                queueRetry();
              });
            } else if (result && typeof result === "object") {
              state2.handle = result;
            }
          } catch (_c) {
            win.__capgoKeepUrlPathNativeSubscribed = false;
            return false;
          }
          return true;
        };
        const scheduleRetry = () => {
          if (trySubscribe()) {
            return;
          }
          queueRetry();
        };
        if (!trySubscribe()) {
          if (typeof document.addEventListener === "function") {
            document.addEventListener("deviceready", () => {
              trySubscribe();
            });
          }
          scheduleRetry();
        }
      };
      state2.resubscribe = () => {
        state2.epoch += 1;
        removeListenerHandleQuietly(state2.handle);
        state2.handle = null;
        win.__capgoKeepUrlPathNativeSubscribed = false;
        subscribeNativeKeepUrlPathSync();
      };
      win.__capgoKeepUrlPathState = state2;
      window.addEventListener("CapacitorUpdaterKeepUrlPathAfterReload", (event) => {
        var _a3;
        const evt = event;
        const enabled = (_a3 = evt === null || evt === void 0 ? void 0 : evt.detail) === null || _a3 === void 0 ? void 0 : _a3.enabled;
        applyKeepUrlPathFlag(typeof enabled === "boolean" ? enabled : true);
      });
      let hasLiveWindowFlag;
      try {
        hasLiveWindowFlag = win.__capgoKeepUrlPathAfterReload === true;
      } catch (_b) {
        hasLiveWindowFlag = false;
      }
      const configured = isFeatureConfigured();
      const deferForNativeAuth = isNativeIosWindow(win) && !hasLiveWindowFlag;
      if (deferForNativeAuth) {
        pendingNativeFlag = true;
        const existing = readStored();
        const initial = normalize();
        if (existing.stack.length > 0) {
          pendingHadSavedHistory = true;
          pendingHistory = clampHistoryIndex(existing);
        } else {
          pendingHadSavedHistory = false;
          pendingHistory = initial ? { stack: [initial], index: 0 } : { stack: [], index: -1 };
        }
        pendingTouched = false;
        if (existing.stack.length > 0) {
          initStartupMetadata(pendingHistory.stack.length, pendingHistory.index, history.state);
          trackPhysicalUntilRestore = true;
          physicalNavStartIndex = getNavigationEntryIndex(win);
          physicalOriginUrl = initial || null;
          physicalOriginStateFingerprint = fingerprintRewindState(history.state);
          physicalStack = [initial !== null && initial !== void 0 ? initial : ""];
          physicalStateFingerprints = [fingerprintHistoryState(history.state)];
          physicalEntryIds = [(_a = logicalEntryIds[pendingHistory.index]) !== null && _a !== void 0 ? _a : 0];
          physicalIndex = 0;
          physicalBaseOffset = 0;
          physicalOffsetAmbiguous = false;
        }
        patchHistory();
      } else {
        setFeatureActive(configured);
      }
      subscribeNativeKeepUrlPathSync();
    }
  }
  function resubscribeKeepUrlPathSync() {
    var _a3;
    if (!isBrowser) {
      return;
    }
    const win = window;
    if (!isNativeIosWindow(win)) {
      return;
    }
    (_a3 = win.__capgoKeepUrlPathState) === null || _a3 === void 0 ? void 0 : _a3.resubscribe();
  }

  // node_modules/@capgo/capacitor-updater/dist/esm/js-logger.js
  var ALLOWED_LEVELS = /* @__PURE__ */ new Set(["error", "warn", "info", "debug"]);
  var MAX_SUBSCRIBE_RETRIES = 20;
  var SUBSCRIBE_RETRY_MS = 100;
  function isNativeIos(win) {
    var _a3, _b;
    const cap = win.Capacitor;
    return ((_a3 = cap === null || cap === void 0 ? void 0 : cap.isNativePlatform) === null || _a3 === void 0 ? void 0 : _a3.call(cap)) === true && ((_b = cap === null || cap === void 0 ? void 0 : cap.getPlatform) === null || _b === void 0 ? void 0 : _b.call(cap)) === "ios";
  }
  function forwardLogDetail(detail) {
    if (!detail || typeof detail !== "object") {
      return;
    }
    const level = detail.level;
    const message = detail.message;
    if (typeof level !== "string" || !ALLOWED_LEVELS.has(level) || typeof message !== "string") {
      return;
    }
    switch (level) {
      case "error":
        console.error(message);
        break;
      case "warn":
        console.warn(message);
        break;
      case "info":
        console.info(message);
        break;
      case "debug":
        console.debug(message);
        break;
    }
  }
  function getLoggerState(win) {
    if (!win.__capgoJSLoggerState) {
      win.__capgoJSLoggerState = { epoch: 0, handle: null };
    }
    return win.__capgoJSLoggerState;
  }
  function isThenable(value) {
    return value !== null && typeof value === "object" && typeof value.then === "function";
  }
  function removeHandleQuietly(handle) {
    if (!handle || typeof handle.remove !== "function") {
      return;
    }
    try {
      const res = handle.remove();
      if (res && typeof res.catch === "function") {
        res.catch(() => void 0);
      }
    } catch (_a3) {
    }
  }
  function subscribeNativeJSLogSync(win) {
    const state2 = getLoggerState(win);
    let retries = 0;
    const queueRetry = () => {
      if (retries >= MAX_SUBSCRIBE_RETRIES) {
        return;
      }
      retries += 1;
      setTimeout(scheduleRetry, SUBSCRIBE_RETRY_MS);
    };
    const trySubscribe = () => {
      var _a3, _b;
      if (win.__capgoJSLoggerNativeSubscribed) {
        return true;
      }
      const plugin = (_b = (_a3 = win.Capacitor) === null || _a3 === void 0 ? void 0 : _a3.Plugins) === null || _b === void 0 ? void 0 : _b.CapacitorUpdater;
      if (!plugin || typeof plugin.addListener !== "function") {
        return false;
      }
      const epoch = ++state2.epoch;
      win.__capgoJSLoggerNativeSubscribed = true;
      try {
        const result = plugin.addListener("__capgoJSLog", (payload) => {
          if (epoch !== state2.epoch) {
            return;
          }
          forwardLogDetail(payload);
        });
        if (isThenable(result)) {
          result.then((handle) => {
            if (epoch !== state2.epoch) {
              removeHandleQuietly(handle !== null && handle !== void 0 ? handle : null);
              return;
            }
            state2.handle = handle !== null && handle !== void 0 ? handle : null;
          }, () => {
            if (epoch !== state2.epoch) {
              return;
            }
            win.__capgoJSLoggerNativeSubscribed = false;
            queueRetry();
          });
        } else if (result && typeof result === "object") {
          state2.handle = result;
        }
      } catch (_c) {
        win.__capgoJSLoggerNativeSubscribed = false;
        return false;
      }
      return true;
    };
    const scheduleRetry = () => {
      if (trySubscribe()) {
        return;
      }
      queueRetry();
    };
    if (!trySubscribe()) {
      if (typeof document !== "undefined" && typeof document.addEventListener === "function") {
        document.addEventListener("deviceready", () => {
          trySubscribe();
        });
      }
      scheduleRetry();
    }
  }
  function resubscribeJSLogListener() {
    if (typeof window === "undefined") {
      return;
    }
    const win = window;
    if (!isNativeIos(win) || !win.__capgoJSLoggerInstalled) {
      return;
    }
    const state2 = getLoggerState(win);
    state2.epoch += 1;
    removeHandleQuietly(state2.handle);
    state2.handle = null;
    win.__capgoJSLoggerNativeSubscribed = false;
    subscribeNativeJSLogSync(win);
  }
  function installJSLogListener() {
    if (typeof window === "undefined") {
      return;
    }
    const win = window;
    if (!isNativeIos(win) || win.__capgoJSLoggerInstalled) {
      return;
    }
    win.__capgoJSLoggerInstalled = true;
    win.addEventListener("CapacitorUpdaterLog", (event) => {
      forwardLogDetail(event === null || event === void 0 ? void 0 : event.detail);
    });
    subscribeNativeJSLogSync(win);
  }
  installJSLogListener();

  // node_modules/@capgo/capacitor-updater/dist/esm/webview-stats-shared.js
  var MAX_REPORTS = 20;
  var MAX_FLUSH_RETRIES = 40;
  var FLUSH_RETRY_MS = 250;
  var MAX_FIELD_CHARS = 2048;
  var MAX_STACK_CHARS = 4096;
  function truncateText(text, maxChars) {
    return text.length <= maxChars ? text : `${text.slice(0, maxChars)}...`;
  }
  function isNativeIos2(win) {
    var _a3, _b;
    const cap = win.Capacitor;
    return ((_a3 = cap === null || cap === void 0 ? void 0 : cap.isNativePlatform) === null || _a3 === void 0 ? void 0 : _a3.call(cap)) === true && ((_b = cap === null || cap === void 0 ? void 0 : cap.getPlatform) === null || _b === void 0 ? void 0 : _b.call(cap)) === "ios";
  }
  function getReportDedupeKey(payload) {
    var _a3, _b, _c, _d, _e, _f;
    return JSON.stringify([
      (_a3 = payload.type) !== null && _a3 !== void 0 ? _a3 : "",
      (_b = payload.message) !== null && _b !== void 0 ? _b : "",
      (_c = payload.source) !== null && _c !== void 0 ? _c : "",
      (_d = payload.line) !== null && _d !== void 0 ? _d : "",
      (_e = payload.column) !== null && _e !== void 0 ? _e : "",
      (_f = payload.tag_name) !== null && _f !== void 0 ? _f : ""
    ]);
  }
  function getReportsSentCount(win) {
    const count = win.__capgoWebViewReportsSent;
    return typeof count === "number" && Number.isFinite(count) && count >= 0 ? count : 0;
  }
  function formatObjectValue(value) {
    if ("message" in value) {
      const msg = value.message;
      if (typeof msg === "string") {
        return truncateText(msg, MAX_FIELD_CHARS);
      }
    }
    if (value instanceof Date) {
      return truncateText(value.toISOString(), MAX_FIELD_CHARS);
    }
    if (typeof URL !== "undefined" && value instanceof URL) {
      return truncateText(value.href, MAX_FIELD_CHARS);
    }
    if (Array.isArray(value)) {
      return truncateText(value.join(","), MAX_FIELD_CHARS);
    }
    const customToString = value.toString;
    if (typeof customToString === "function" && customToString !== Object.prototype.toString) {
      const rendered = customToString.call(value);
      if (typeof rendered === "string") {
        return truncateText(rendered, MAX_FIELD_CHARS);
      }
    }
    return truncateText(Object.prototype.toString.call(value), MAX_FIELD_CHARS);
  }
  function asString(value) {
    try {
      if (value === void 0) {
        return "";
      }
      if (value === null) {
        return "null";
      }
      if (typeof value === "string") {
        return truncateText(value, MAX_FIELD_CHARS);
      }
      if (typeof value === "number" || typeof value === "boolean" || typeof value === "bigint") {
        return truncateText(`${value}`, MAX_FIELD_CHARS);
      }
      if (typeof value === "symbol") {
        return truncateText(value.toString(), MAX_FIELD_CHARS);
      }
      if (typeof value === "object") {
        return formatObjectValue(value);
      }
      return truncateText(Object.prototype.toString.call(value), MAX_FIELD_CHARS);
    } catch (_a3) {
      return "";
    }
  }
  function asStack(value) {
    try {
      if (typeof value === "object" && value !== null && "stack" in value) {
        const stack = value.stack;
        return typeof stack === "string" ? truncateText(stack, MAX_STACK_CHARS) : "";
      }
      return "";
    } catch (_a3) {
      return "";
    }
  }
  function installErrorCaptureListeners(win, emit) {
    win.addEventListener("error", (event) => {
      const errorEvent = event;
      const target = errorEvent === null || errorEvent === void 0 ? void 0 : errorEvent.target;
      if (target && target !== win && (target.src || target.href)) {
        emit({
          type: "resource_error",
          message: "Resource failed to load",
          source: asString(target.src || target.href),
          tag_name: asString(target.tagName)
        });
        return;
      }
      emit({
        type: "javascript_error",
        message: asString((errorEvent === null || errorEvent === void 0 ? void 0 : errorEvent.message) || (errorEvent === null || errorEvent === void 0 ? void 0 : errorEvent.error)),
        source: asString(errorEvent === null || errorEvent === void 0 ? void 0 : errorEvent.filename),
        line: asString(errorEvent === null || errorEvent === void 0 ? void 0 : errorEvent.lineno),
        column: asString(errorEvent === null || errorEvent === void 0 ? void 0 : errorEvent.colno),
        stack: asStack(errorEvent === null || errorEvent === void 0 ? void 0 : errorEvent.error)
      });
    }, true);
    win.addEventListener("unhandledrejection", (event) => {
      const reason = event === null || event === void 0 ? void 0 : event.reason;
      emit({
        type: "unhandled_rejection",
        message: asString(reason),
        stack: asStack(reason)
      });
    }, true);
    document.addEventListener("securitypolicyviolation", (event) => {
      const cspEvent = event;
      emit({
        type: "security_policy_violation",
        message: asString(cspEvent === null || cspEvent === void 0 ? void 0 : cspEvent.violatedDirective),
        source: asString(cspEvent === null || cspEvent === void 0 ? void 0 : cspEvent.blockedURI)
      });
    }, true);
  }

  // node_modules/@capgo/capacitor-updater/dist/esm/webview-stats.js
  var HEARTBEAT_MS = 15e3;
  var SESSION_KEY = "CapacitorUpdater.webViewSession";
  function getNavigationStartMs() {
    try {
      if (typeof performance !== "undefined") {
        if (typeof performance.timeOrigin === "number" && Number.isFinite(performance.timeOrigin) && performance.timeOrigin > 0) {
          return Math.round(performance.timeOrigin);
        }
        const legacy = performance.timing;
        if (typeof (legacy === null || legacy === void 0 ? void 0 : legacy.navigationStart) === "number" && Number.isFinite(legacy.navigationStart) && legacy.navigationStart > 0) {
          return Math.round(legacy.navigationStart);
        }
      }
    } catch (_a3) {
    }
    return Date.now();
  }
  function getNavigationTiming() {
    var _a3;
    try {
      if (typeof performance !== "undefined" && typeof performance.getEntriesByType === "function") {
        const entry = (_a3 = performance.getEntriesByType("navigation")) === null || _a3 === void 0 ? void 0 : _a3[0];
        return entry && typeof entry === "object" ? entry : null;
      }
    } catch (_b) {
    }
    return null;
  }
  var fallbackSessionCounter = 0;
  function generateSessionId() {
    var _a3, _b;
    if (typeof globalThis !== "undefined") {
      if (typeof ((_a3 = globalThis.crypto) === null || _a3 === void 0 ? void 0 : _a3.randomUUID) === "function") {
        return globalThis.crypto.randomUUID();
      }
      if (typeof ((_b = globalThis.crypto) === null || _b === void 0 ? void 0 : _b.getRandomValues) === "function") {
        const bytes = new Uint8Array(16);
        globalThis.crypto.getRandomValues(bytes);
        return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
      }
    }
    fallbackSessionCounter += 1;
    return `${Date.now()}-${fallbackSessionCounter}`;
  }
  function drainStartupQueue(win, send) {
    if (!Array.isArray(win.__capgoWebViewStartupQueue) || win.__capgoWebViewStartupQueue.length === 0) {
      return;
    }
    const pendingStartup = win.__capgoWebViewStartupQueue.splice(0, MAX_REPORTS);
    win.__capgoWebViewStartupQueue.length = 0;
    for (const item2 of pendingStartup) {
      if (item2 && typeof item2 === "object") {
        send(Object.assign({}, item2));
      }
    }
  }
  function installLoadTimingReporters(win, navigationStartMs, resolveDurationMs, send) {
    let domContentLoadedSent = false;
    const sendDomContentLoaded = (recordedMs) => {
      if (domContentLoadedSent) {
        return;
      }
      domContentLoadedSent = true;
      send({
        type: "webview_dom_content_loaded",
        message: "WebView DOM content loaded",
        duration_ms: resolveDurationMs(recordedMs),
        page_started_at: String(navigationStartMs)
      });
    };
    let pageLoadedSent = false;
    const sendPageLoaded = (recordedMs) => {
      if (pageLoadedSent) {
        return;
      }
      pageLoadedSent = true;
      send({
        type: "webview_page_loaded",
        message: "WebView page loaded",
        duration_ms: resolveDurationMs(recordedMs),
        page_started_at: String(navigationStartMs)
      });
    };
    const initialNav = getNavigationTiming();
    const domAlreadyLoaded = document.readyState === "complete" || typeof (initialNav === null || initialNav === void 0 ? void 0 : initialNav.domContentLoadedEventStart) === "number" && initialNav.domContentLoadedEventStart > 0;
    if (domAlreadyLoaded) {
      sendDomContentLoaded((initialNav === null || initialNav === void 0 ? void 0 : initialNav.domContentLoadedEventEnd) || (initialNav === null || initialNav === void 0 ? void 0 : initialNav.domContentLoadedEventStart));
    } else {
      document.addEventListener("DOMContentLoaded", () => {
        const nav = getNavigationTiming();
        sendDomContentLoaded((nav === null || nav === void 0 ? void 0 : nav.domContentLoadedEventEnd) || (nav === null || nav === void 0 ? void 0 : nav.domContentLoadedEventStart));
      }, true);
      if (document.readyState === "interactive") {
        setTimeout(() => {
          if (domContentLoadedSent) {
            return;
          }
          const nav = getNavigationTiming();
          if (document.readyState === "complete" || typeof (nav === null || nav === void 0 ? void 0 : nav.domContentLoadedEventStart) === "number" && nav.domContentLoadedEventStart > 0) {
            sendDomContentLoaded((nav === null || nav === void 0 ? void 0 : nav.domContentLoadedEventEnd) || (nav === null || nav === void 0 ? void 0 : nav.domContentLoadedEventStart));
          }
        }, 0);
      }
    }
    if (document.readyState === "complete") {
      sendPageLoaded((initialNav === null || initialNav === void 0 ? void 0 : initialNav.loadEventEnd) || (initialNav === null || initialNav === void 0 ? void 0 : initialNav.loadEventStart));
    } else {
      win.addEventListener("load", () => {
        const nav = getNavigationTiming();
        if (!domContentLoadedSent) {
          sendDomContentLoaded((nav === null || nav === void 0 ? void 0 : nav.domContentLoadedEventEnd) || (nav === null || nav === void 0 ? void 0 : nav.domContentLoadedEventStart));
        }
        sendPageLoaded((nav === null || nav === void 0 ? void 0 : nav.loadEventEnd) || (nav === null || nav === void 0 ? void 0 : nav.loadEventStart));
      }, true);
    }
  }
  function installWebViewStatsReporter() {
    var _a3;
    if (typeof window === "undefined" || typeof document === "undefined") {
      return;
    }
    const win = window;
    if (!isNativeIos2(win) || win.__capgoWebViewErrorReporterInstalled) {
      return;
    }
    win.__capgoWebViewErrorReporterInstalled = true;
    win.__capgoWebViewReportsSent = getReportsSentCount(win);
    let retries = 0;
    const queue = [];
    const seen = (_a3 = win.__capgoWebViewSeenKeys) !== null && _a3 !== void 0 ? _a3 : {};
    win.__capgoWebViewSeenKeys = seen;
    const sessionId = generateSessionId();
    const getUpdater = () => {
      var _a4, _b, _c;
      return (_c = (_b = (_a4 = win.Capacitor) === null || _a4 === void 0 ? void 0 : _a4.Plugins) === null || _b === void 0 ? void 0 : _b.CapacitorUpdater) !== null && _c !== void 0 ? _c : null;
    };
    const flush = () => {
      const plugin = getUpdater();
      if (!plugin || typeof plugin.reportWebViewError !== "function") {
        return false;
      }
      while (queue.length > 0) {
        const payload = queue.shift();
        if (!payload) {
          continue;
        }
        try {
          const result = plugin.reportWebViewError(payload);
          if (result && typeof result.catch === "function") {
            result.catch(() => void 0);
          }
        } catch (_a4) {
        }
      }
      return true;
    };
    const scheduleFlush = () => {
      if (flush()) {
        return;
      }
      if (retries < MAX_FLUSH_RETRIES) {
        retries += 1;
        setTimeout(scheduleFlush, FLUSH_RETRY_MS);
      }
    };
    const send = (payload) => {
      var _a4;
      try {
        const sentCount = getReportsSentCount(win);
        if (sentCount >= MAX_REPORTS) {
          return;
        }
        payload.href = payload.href || ((_a4 = win.location) === null || _a4 === void 0 ? void 0 : _a4.href) || "";
        payload.user_agent = typeof navigator !== "undefined" ? navigator.userAgent || "" : "";
        payload.session_id = sessionId;
        const key = getReportDedupeKey(payload);
        if (seen[key]) {
          return;
        }
        seen[key] = true;
        win.__capgoWebViewReportsSent = sentCount + 1;
        queue.push(payload);
        scheduleFlush();
      } catch (_b) {
      }
    };
    const readSession = () => {
      try {
        const raw = win.localStorage.getItem(SESSION_KEY);
        if (!raw) {
          return null;
        }
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed === "object" ? parsed : null;
      } catch (_a4) {
        return null;
      }
    };
    const writeSession = (active2) => {
      var _a4;
      try {
        win.localStorage.setItem(SESSION_KEY, JSON.stringify({
          id: sessionId,
          active: active2,
          href: ((_a4 = win.location) === null || _a4 === void 0 ? void 0 : _a4.href) || "",
          started_at: win.__capgoWebViewSessionStartedAt,
          updated_at: String(Date.now())
        }));
      } catch (_b) {
      }
    };
    const navigationStartMs = getNavigationStartMs();
    const resolveDurationMs = (recordedMs) => {
      if (typeof recordedMs === "number" && Number.isFinite(recordedMs) && recordedMs > 0) {
        return String(Math.max(0, Math.round(recordedMs)));
      }
      try {
        if (typeof performance !== "undefined" && typeof performance.now === "function") {
          const now = performance.now();
          if (Number.isFinite(now)) {
            return String(Math.max(0, Math.round(now)));
          }
        }
      } catch (_a4) {
      }
      return String(Math.max(0, Date.now() - navigationStartMs));
    };
    win.__capgoWebViewSessionStartedAt = String(navigationStartMs);
    const previous = readSession();
    if (previous === null || previous === void 0 ? void 0 : previous.active) {
      send({
        type: "webview_unclean_restart",
        message: "WebView restarted without a clean page unload",
        previous_session_id: asString(previous.id),
        previous_href: asString(previous.href),
        previous_started_at: asString(previous.started_at),
        previous_updated_at: asString(previous.updated_at)
      });
    }
    drainStartupQueue(win, send);
    writeSession(true);
    setInterval(() => {
      writeSession(true);
    }, HEARTBEAT_MS);
    const markClean = () => {
      writeSession(false);
    };
    win.addEventListener("pagehide", markClean, true);
    win.addEventListener("beforeunload", markClean, true);
    installErrorCaptureListeners(win, send);
    installLoadTimingReporters(win, navigationStartMs, resolveDurationMs, send);
    document.addEventListener("deviceready", scheduleFlush, false);
    setTimeout(scheduleFlush, 0);
  }
  installWebViewStatsReporter();

  // node_modules/@capgo/capacitor-updater/dist/esm/index.js
  init_definitions2();
  var rawPlugin = registerPlugin("CapacitorUpdater", {
    web: () => Promise.resolve().then(() => (init_web2(), web_exports2)).then((m) => new m.CapacitorUpdaterWeb())
  });
  var fallbackTokenCounter = 0;
  function generatePageToken() {
    var _a3, _b;
    if (typeof globalThis !== "undefined") {
      if (typeof ((_a3 = globalThis.crypto) === null || _a3 === void 0 ? void 0 : _a3.randomUUID) === "function") {
        return globalThis.crypto.randomUUID();
      }
      if (typeof ((_b = globalThis.crypto) === null || _b === void 0 ? void 0 : _b.getRandomValues) === "function") {
        const bytes = new Uint8Array(16);
        globalThis.crypto.getRandomValues(bytes);
        return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
      }
    }
    fallbackTokenCounter += 1;
    return `${Date.now()}-${fallbackTokenCounter}`;
  }
  var pageToken = generatePageToken();
  var pageOriginMs = typeof performance !== "undefined" && typeof performance.timeOrigin === "number" ? performance.timeOrigin : Date.now();
  var pageReloading = false;
  if (typeof window !== "undefined") {
    window.addEventListener("CapacitorUpdaterReloading", () => {
      pageReloading = true;
    });
  }
  function isUnimplementedIosError(error) {
    if (!error || typeof error !== "object") {
      return false;
    }
    const code = error.code;
    if (code === "UNIMPLEMENTED") {
      return true;
    }
    const message = error.message;
    return typeof message === "string" && /is not implemented on ios/i.test(message);
  }
  var DISABLED_IOS_REJECTIONS = Object.assign(/* @__PURE__ */ Object.create(null), {
    setUpdateUrl: "setUpdateUrl called without allowModifyUrl set allowModifyUrl in your config to true to allow it",
    setStatsUrl: "setStatsUrl called without allowModifyUrl set allowModifyUrl in your config to true to allow it",
    setChannelUrl: "setChannelUrl called without allowModifyUrl set allowModifyUrl in your config to true to allow it",
    setAppId: "setAppId called without allowModifyAppId set allowModifyAppId in your config to true to allow it"
  });
  var DISABLED_IOS_FALLBACKS = Object.assign(/* @__PURE__ */ Object.create(null), {
    isShakeMenuEnabled: () => ({ enabled: false, gesture: "shake" }),
    isShakeChannelSelectorEnabled: () => ({ enabled: false }),
    resetPreview: () => void 0
  });
  function wrapCapacitorUpdaterPlugin(plugin, options = {}) {
    var _a3, _b;
    const getPlatform = (_a3 = options.getPlatform) !== null && _a3 !== void 0 ? _a3 : (() => Capacitor.getPlatform());
    const getReadyMetadata = (_b = options.getReadyMetadata) !== null && _b !== void 0 ? _b : (() => ({
      pageToken,
      pageOriginMs,
      stalePage: pageReloading
    }));
    return new Proxy(plugin, {
      get(target, prop, receiver) {
        if (prop === "notifyAppReady" && getPlatform() === "ios") {
          return () => target.notifyAppReady(getReadyMetadata());
        }
        if (prop === "removeAllListeners" && getPlatform() === "ios") {
          return async (...args) => {
            const fn = Reflect.get(target, prop, receiver);
            try {
              return await fn.apply(target, args);
            } finally {
              resubscribeJSLogListener();
              resubscribeKeepUrlPathSync();
            }
          };
        }
        if (typeof prop === "string" && getPlatform() === "ios") {
          if (Object.prototype.hasOwnProperty.call(DISABLED_IOS_REJECTIONS, prop)) {
            const rejectionMessage = DISABLED_IOS_REJECTIONS[prop];
            return async (...args) => {
              try {
                const fn = Reflect.get(target, prop, receiver);
                return await fn.apply(target, args);
              } catch (error) {
                if (isUnimplementedIosError(error)) {
                  const wrapped = new Error(rejectionMessage);
                  wrapped.cause = error;
                  throw wrapped;
                }
                throw error;
              }
            };
          }
          if (Object.prototype.hasOwnProperty.call(DISABLED_IOS_FALLBACKS, prop)) {
            const fallback = DISABLED_IOS_FALLBACKS[prop];
            return async (...args) => {
              try {
                const fn = Reflect.get(target, prop, receiver);
                return await fn.apply(target, args);
              } catch (error) {
                if (isUnimplementedIosError(error)) {
                  return fallback();
                }
                throw error;
              }
            };
          }
        }
        return Reflect.get(target, prop, receiver);
      }
    });
  }
  var CapacitorUpdater = wrapCapacitorUpdaterPlugin(rawPlugin);

  // node_modules/@capacitor-community/file-opener/dist/esm/index.js
  init_dist();
  var FileOpener = registerPlugin("FileOpener");

  // src/update.js
  var INFO_URL = "https://github.com/youssef22emara/quran/releases/download/web-latest/update.json";
  var APK_URL = "https://github.com/youssef22emara/quran/releases/download/web-latest/apk.json";
  var LATER = "nh-apk-later";
  var CHECKED = "nh-update-checked";
  var BUSY = "nh-update-busy";
  async function getJson(url) {
    const response = await CapacitorHttp.get({ url: `${url}?t=${Date.now()}` });
    if (response.status !== 200) return null;
    return typeof response.data === "string" ? JSON.parse(response.data) : response.data;
  }
  async function installApk(url, label) {
    const { uri } = await Filesystem.getUri({ path: "update.apk", directory: Directory.Cache });
    const listener = await g.addListener("progress", (p) => {
      if (p.url === url && p.contentLength) label.textContent = `\u062C\u0627\u0631\u064D \u0627\u0644\u062A\u0646\u0632\u064A\u0644 ${Math.floor(p.bytes / p.contentLength * 100)}%`;
    });
    try {
      await g.downloadFile({ url, path: uri, progress: true });
      await FileOpener.open({ filePath: uri, contentType: "application/vnd.android.package-archive" });
      label.textContent = "\u0623\u0643\u0645\u0644 \u0627\u0644\u062A\u062B\u0628\u064A\u062A \u0645\u0646 \u0627\u0644\u0646\u0627\u0641\u0630\u0629 \u0627\u0644\u062A\u064A \u0638\u0647\u0631\u062A";
    } finally {
      listener.remove();
    }
  }
  async function checkApk(mine) {
    const apk = await getJson(APK_URL);
    if (!apk || !(apk.native > mine.native) || document.getElementById("nh-update")) return;
    if (Date.now() - Number(localStorage.getItem(LATER) || 0) < 864e5) return;
    const bar = document.createElement("div");
    bar.id = "nh-update";
    bar.innerHTML = '<span>\u064A\u0648\u062C\u062F \u062A\u062D\u062F\u064A\u062B \u062C\u062F\u064A\u062F \u0644\u0644\u062A\u0637\u0628\u064A\u0642</span><button data-a="go">\u062A\u062D\u062F\u064A\u062B</button><button data-a="later">\u0644\u0627\u062D\u0642\u064B\u0627</button>';
    let busy = false;
    bar.addEventListener("click", (event) => {
      const action = event.target.dataset.a;
      if (action === "go" && !busy) {
        busy = true;
        const label = bar.querySelector("span");
        installApk(apk.url, label).catch(() => {
          label.textContent = "\u062A\u0639\u0630\u0651\u0631 \u0627\u0644\u062A\u0646\u0632\u064A\u0644\u060C \u062D\u0627\u0648\u0644 \u0645\u0631\u0629 \u0623\u062E\u0631\u0649";
        }).finally(() => {
          busy = false;
        });
      }
      if (action === "later") {
        localStorage.setItem(LATER, String(Date.now()));
        bar.remove();
      }
    });
    document.body.append(bar);
  }
  var currentVersion = async () => (await fetch("/vendor/version.json")).json();
  async function readyBundle() {
    const mine = await currentVersion();
    const { bundles } = await CapacitorUpdater.list();
    return bundles.filter((b) => (b.status === "success" || b.status === "pending") && Number(b.version) > mine.version).sort((x2, y) => Number(y.version) - Number(x2.version))[0];
  }
  function showReady(bundle) {
    if (!document.body || document.getElementById("nh-update") || sessionStorage.getItem("nh-ready-later")) return;
    const bar = document.createElement("div");
    bar.id = "nh-update";
    bar.innerHTML = '<span>\u0648\u0635\u0644 \u062A\u062D\u062F\u064A\u062B \u062C\u062F\u064A\u062F</span><button data-a="go">\u062A\u0637\u0628\u064A\u0642 \u0627\u0644\u0622\u0646</button><button data-a="later">\u0644\u0627\u062D\u0642\u064B\u0627</button>';
    bar.addEventListener("click", (event) => {
      const action = event.target.dataset.a;
      if (action === "go") CapacitorUpdater.set({ id: bundle.id }).catch((e) => console.warn("apply failed", e));
      if (action === "later") sessionStorage.setItem("nh-ready-later", "1");
      if (action) bar.remove();
    });
    document.body.append(bar);
  }
  async function checkUpdate(toast2, force = false, manual = false) {
    const say = (message) => {
      if (manual) toast2(message);
    };
    if (!navigator.onLine) return say("\u0644\u0627 \u064A\u0648\u062C\u062F \u0627\u062A\u0635\u0627\u0644 \u0628\u0627\u0644\u0625\u0646\u062A\u0631\u0646\u062A");
    const now = Date.now();
    if (!force && now - Number(localStorage.getItem(CHECKED) || 0) < 3e4) return;
    if (now - Number(localStorage.getItem(BUSY) || 0) < 18e4) return say("\u062C\u0627\u0631\u064D \u062A\u0646\u0632\u064A\u0644 \u0627\u0644\u062A\u062D\u062F\u064A\u062B\u060C \u0627\u0646\u062A\u0638\u0631 \u0642\u0644\u064A\u0644\u064B\u0627");
    localStorage.setItem(CHECKED, String(now));
    try {
      const mine = await currentVersion();
      await checkApk(mine);
      const info = await getJson(INFO_URL);
      if (!info) return say("\u062A\u0639\u0630\u0651\u0631 \u0627\u0644\u0648\u0635\u0648\u0644 \u0625\u0644\u0649 \u0627\u0644\u062A\u062D\u062F\u064A\u062B\u0627\u062A");
      if (info.native > mine.native) return say("\u0627\u0644\u062A\u062D\u062F\u064A\u062B \u064A\u062D\u062A\u0627\u062C \u062A\u062B\u0628\u064A\u062A \u0646\u0633\u062E\u0629 \u062C\u062F\u064A\u062F\u0629 \u0645\u0646 \u0627\u0644\u062A\u0637\u0628\u064A\u0642");
      if (!(info.version > mine.version)) return say("\u0623\u0646\u062A \u0639\u0644\u0649 \u0623\u062D\u062F\u062B \u0646\u0633\u062E\u0629");
      const version = String(info.version);
      const { bundles } = await CapacitorUpdater.list();
      let bundle = bundles.find((b) => b.version === version);
      if (bundle?.status === "error") return say("\u062A\u0639\u0630\u0651\u0631 \u062A\u0634\u063A\u064A\u0644 \u0622\u062E\u0631 \u062A\u062D\u062F\u064A\u062B");
      if (!bundle || bundle.status !== "success" && bundle.status !== "pending") {
        localStorage.setItem(BUSY, String(now));
        say("\u062C\u0627\u0631\u064D \u062A\u0646\u0632\u064A\u0644 \u0627\u0644\u062A\u062D\u062F\u064A\u062B\u2026");
        bundle = await CapacitorUpdater.download({ url: info.url, version, checksum: info.checksum });
      }
      showReady(bundle);
    } catch (error) {
      console.warn("update check failed", error);
      say("\u062A\u0639\u0630\u0651\u0631 \u0627\u0644\u062A\u062D\u062F\u064A\u062B\u060C \u062D\u0627\u0648\u0644 \u0645\u0631\u0629 \u0623\u062E\u0631\u0649");
    } finally {
      localStorage.removeItem(BUSY);
    }
  }
  function startUpdates(toast2) {
    CapacitorUpdater.notifyAppReady().catch(() => {
    });
    const coldStart = !sessionStorage.getItem("nh-session");
    sessionStorage.setItem("nh-session", "1");
    if (coldStart) {
      localStorage.removeItem(BUSY);
      readyBundle().then((b) => b && CapacitorUpdater.set({ id: b.id })).catch((e) => console.warn("apply failed", e));
    }
    window.addEventListener("online", () => checkUpdate(toast2, true));
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) checkUpdate(toast2);
    });
    document.addEventListener("DOMContentLoaded", () => {
      readyBundle().then((b) => {
        if (b && !coldStart) showReady(b);
      }).catch(() => {
      });
      checkUpdate(toast2, coldStart);
    });
  }

  // node_modules/@capgo/capacitor-media-session/dist/esm/index.js
  init_dist();

  // node_modules/@capgo/capacitor-media-session/dist/esm/action-handler-state.js
  var actionHandlers = /* @__PURE__ */ new Map();
  var turn = Promise.resolve();
  function runListenerTurn(work) {
    const run = turn.then(work);
    turn = run.then(() => void 0, () => void 0);
    return run;
  }

  // node_modules/@capgo/capacitor-media-session/dist/esm/action-handler-bridge.js
  function setBridgeActionHandler(action, handler) {
    if (handler) {
      actionHandlers.set(action, handler);
      return;
    }
    actionHandlers.delete(action);
  }
  function dispatchBridgeActionHandler(event) {
    var _a3;
    (_a3 = actionHandlers.get(event.action)) === null || _a3 === void 0 ? void 0 : _a3(event);
  }

  // node_modules/@capgo/capacitor-media-session/dist/esm/android-legacy-action-callbacks.js
  init_dist();
  async function release(entry) {
    var _a3, _b;
    const registration = entry === null || entry === void 0 ? void 0 : entry.registration;
    if (typeof registration !== "string")
      return registration === null || registration === void 0 ? void 0 : registration.remove();
    if (!registration || registration === "-1")
      return;
    const bridge2 = (_a3 = globalThis.Capacitor) !== null && _a3 !== void 0 ? _a3 : Capacitor;
    if (bridge2.removeListener) {
      bridge2.removeListener("MediaSession", registration, "setActionHandler", () => void 0);
    } else {
      (_b = bridge2.nativeCallback) === null || _b === void 0 ? void 0 : _b.call(bridge2, "MediaSession", "removeListener", {
        callbackId: registration,
        eventName: "setActionHandler"
      });
    }
  }
  async function retire(entry) {
    const releases = [];
    while (entry && !entry.retired) {
      const { previous } = entry;
      entry.retired = true;
      entry.previous = void 0;
      releases.push(release(entry));
      entry = previous;
    }
    await Promise.all(releases);
  }
  function retireOlder(entry) {
    const older = entry === null || entry === void 0 ? void 0 : entry.previous;
    if (entry)
      entry.previous = void 0;
    return retire(older);
  }
  function legacyAndroidActions(register, confirm) {
    const active2 = /* @__PURE__ */ new Map();
    async function retireAfterSwitch(entry) {
      let base = entry.previous;
      while ((base === null || base === void 0 ? void 0 : base.previous) && !base.live)
        base = base.previous;
      try {
        await confirm();
        if (entry.retired)
          return;
        entry.live = true;
        await retireOlder(base);
        const replaced = [];
        for (let older = entry.previous; older; older = older.previous)
          replaced.push(older);
        entry.previous = replaced.pop();
        for (const older of replaced)
          older.previous = void 0;
        await Promise.all(replaced.map(retire));
      } catch (_a3) {
      }
    }
    async function set(options, handler) {
      const { action } = options;
      const entry = { previous: active2.get(action) };
      const callback = (event) => {
        if (entry.retired)
          return;
        void retireOlder(entry).catch(() => void 0);
        handler === null || handler === void 0 ? void 0 : handler(event);
      };
      entry.registration = await register(options, handler && callback);
      if (!handler) {
        active2.delete(action);
        await retire(entry.previous);
        return;
      }
      active2.set(action, entry);
      if (entry.previous)
        void retireAfterSwitch(entry);
    }
    async function reset(removeListeners = async () => void 0) {
      const entries = Array.from(active2);
      active2.clear();
      try {
        await removeListeners();
      } finally {
        try {
          await Promise.all(entries.map(([action]) => register({ action, enabled: false }, null)));
          if (entries.length) {
            await removeListeners();
            await removeListeners();
          }
        } finally {
          await Promise.all(entries.map(([, entry]) => retire(entry)));
        }
      }
    }
    return { set, reset };
  }

  // node_modules/@capgo/capacitor-media-session/dist/esm/native-action-listener.js
  init_dist();
  var _a2;
  var generation = 0;
  var bridge;
  var current;
  async function release2(handles = []) {
    await Promise.all(handles.map(async (handle) => (await handle).remove()));
  }
  async function resetNativeActionListeners() {
    var _a3;
    const listener = current;
    current = void 0;
    actionHandlers.clear();
    if (listener === null || listener === void 0 ? void 0 : listener.legacy) {
      await Promise.all([...listener.legacy.values()].map(({ handles }) => release2(handles)));
    } else {
      await ((_a3 = await (listener === null || listener === void 0 ? void 0 : listener.handle)) === null || _a3 === void 0 ? void 0 : _a3.remove());
    }
  }
  (_a2 = globalThis.addEventListener) === null || _a2 === void 0 ? void 0 : _a2.call(globalThis, "capgoMediaSessionListenersRemoved", (event) => {
    if (event.generation !== void 0) {
      if (event.generation <= generation)
        return;
      generation = event.generation;
    }
    void resetNativeActionListeners().catch(() => void 0);
  });
  async function removeNativeActionListeners(native) {
    try {
      await resetNativeActionListeners();
    } finally {
      await native.removeAllListeners();
    }
  }
  function listen(native, dispatch) {
    const eventName = Capacitor.getPlatform() === "android" ? "capgoActionHandler" : "actionHandler";
    const handle = native.addListener(eventName, (event) => {
      var _a3;
      if (!(current === null || current === void 0 ? void 0 : current.legacy)) {
        if ((current === null || current === void 0 ? void 0 : current.handle) === handle)
          dispatch(event);
        return;
      }
      const active2 = current.legacy.get(event.action);
      const index = (_a3 = active2 === null || active2 === void 0 ? void 0 : active2.handles.indexOf(handle)) !== null && _a3 !== void 0 ? _a3 : -1;
      if (!active2 || index < 0)
        return;
      const repeated = index > 0 && active2.delivered;
      void release2(active2.handles.splice(0, index)).catch(() => void 0);
      active2.delivered = true;
      if (!repeated)
        dispatch(event);
    });
    return handle;
  }
  function subscribe(native, dispatch) {
    if ((current === null || current === void 0 ? void 0 : current.native) === native)
      return current;
    if (bridge !== native) {
      bridge = native;
      generation = 0;
    }
    const subscription = {
      native,
      handle: listen(native, dispatch)
    };
    subscription.handle.catch(() => {
      if (current === subscription)
        current = void 0;
    });
    current = subscription;
    return subscription;
  }
  async function addLegacyListener(subscription, action, dispatch) {
    const next = listen(subscription.native, dispatch);
    const handle = await next;
    if (subscription !== current || !subscription.legacy) {
      await handle.remove();
      return;
    }
    const active2 = subscription.legacy.get(action);
    if (active2)
      active2.handles.push(next);
    else
      subscription.legacy.set(action, { handles: [next] });
  }
  async function ensureNativeActionListenerWithDispatch(native, dispatch, register, requireStampedListener = false, options) {
    var _a3, _b;
    let known;
    for (let attempt = 0; attempt < 2; attempt += generation > known ? 0 : 1) {
      const listener = subscribe(native, dispatch);
      known = generation;
      await listener.handle;
      if (listener !== current)
        continue;
      const early = (options === null || options === void 0 ? void 0 : options.enabled) && listener.legacy && ((_a3 = listener.legacy.get(options.action)) === null || _a3 === void 0 ? void 0 : _a3.handles.length) !== 1;
      if (early)
        await addLegacyListener(listener, options.action, dispatch);
      const result = await register(generation);
      if ((result === null || result === void 0 ? void 0 : result.resetGeneration) !== void 0 && result.resetGeneration > result.generation) {
        generation = Math.max(generation, result.resetGeneration);
        if (listener === current)
          await resetNativeActionListeners();
        continue;
      }
      if (listener === current) {
        if ((result === null || result === void 0 ? void 0 : result.generation) !== void 0)
          generation = result.generation;
        else if (requireStampedListener && options) {
          const { action, enabled } = options;
          const first = !listener.legacy;
          (_b = listener.legacy) !== null && _b !== void 0 ? _b : listener.legacy = /* @__PURE__ */ new Map([[action, { handles: [listener.handle] }]]);
          const active2 = listener.legacy.get(action);
          if (!enabled) {
            listener.legacy.delete(action);
            await release2(active2 === null || active2 === void 0 ? void 0 : active2.handles);
          } else if (active2) {
            active2.delivered = false;
            await release2(active2.handles.splice(1, active2.handles.length - 2));
            if (!first && !early) {
              await addLegacyListener(listener, action, dispatch);
              if (listener !== current)
                continue;
            }
          }
        }
        return;
      }
    }
    throw new Error("Media session listeners reset during registration");
  }

  // node_modules/@capgo/capacitor-media-session/dist/esm/set-action-handler-commit.js
  async function commitBridgeActionHandlerAfterNative(action, handler, native) {
    await native();
    setBridgeActionHandler(action, handler);
  }

  // node_modules/@capgo/capacitor-media-session/dist/esm/index.js
  var web;
  var loadWeb = () => web !== null && web !== void 0 ? web : web = Promise.resolve().then(() => (init_web3(), web_exports3)).then((m) => new m.MediaSessionWeb());
  var iosWeb;
  var loadIosWeb = () => iosWeb !== null && iosWeb !== void 0 ? iosWeb : iosWeb = loadWeb().then((instance) => {
    let generation2 = 0;
    return {
      addListener: (eventName, listenerFunc) => instance.addListener(eventName, listenerFunc),
      setMetadata: (options) => instance.setMetadata(options),
      setPlaybackState: (options) => instance.setPlaybackState(options),
      setPositionState: (options) => instance.setPositionState(options),
      getPluginVersion: () => instance.getPluginVersion(),
      getDiagnosticState: () => instance.getDiagnosticState(),
      async setActionHandler(options, handler) {
        await instance.setActionHandler(options, handler);
        return { generation: generation2 };
      },
      async setActionHandlerListener() {
        throw Object.assign(new Error("setActionHandlerListener is not implemented on web."), {
          code: "UNIMPLEMENTED"
        });
      },
      async removeAllListeners() {
        generation2++;
        await instance.removeAllListeners();
      }
    };
  });
  var MediaSessionNative = registerPlugin("MediaSession", {
    web: loadWeb,
    ios: loadIosWeb
  });
  var android = legacyAndroidActions(MediaSessionNative.setActionHandler, () => MediaSessionNative.getPluginVersion());
  var MediaSession = {
    addListener(event, listener) {
      const handle = runListenerTurn(() => MediaSessionNative.addListener(event, listener));
      const remove2 = async () => {
        console.warn(`Using addListener() without 'await' is deprecated.`);
        await (await handle).remove();
      };
      return Object.assign(handle, { remove: remove2 });
    },
    setMetadata: (options) => MediaSessionNative.setMetadata(options),
    setPlaybackState: (options) => MediaSessionNative.setPlaybackState(options),
    setPositionState: (options) => MediaSessionNative.setPositionState(options),
    getPluginVersion: () => MediaSessionNative.getPluginVersion(),
    getDiagnosticState: async () => {
      var _a3, _b;
      return (_b = (_a3 = MediaSessionNative.getDiagnosticState) === null || _a3 === void 0 ? void 0 : _a3.call(MediaSessionNative)) !== null && _b !== void 0 ? _b : { orphanMediaButtonGuardCount: 0 };
    },
    removeAllListeners() {
      const isAndroid = Capacitor.getPlatform() === "android";
      return runListenerTurn(async () => {
        var _a3;
        const removeListeners = () => removeNativeActionListeners(MediaSessionNative);
        if (!isAndroid)
          return removeListeners();
        await ((_a3 = MediaSessionNative.clearActionHandlers) === null || _a3 === void 0 ? void 0 : _a3.call(MediaSessionNative).catch(() => void 0));
        await android.reset(removeListeners);
      });
    },
    async setActionHandler(options, handler) {
      const action = options.action;
      const nativeOptions = Object.assign(Object.assign({}, options), { enabled: handler != null });
      const platform = Capacitor.getPlatform();
      if (platform !== "ios" && platform !== "android") {
        return runListenerTurn(async () => {
          await MediaSessionNative.setActionHandler({ action }, handler);
        });
      }
      const register = async (expectedGeneration) => {
        const stamped = Object.assign(Object.assign({}, nativeOptions), { expectedGeneration });
        if (platform === "android") {
          try {
            return await MediaSessionNative.setActionHandlerListener(stamped);
          } catch (error) {
            const failure = error;
            if ((failure === null || failure === void 0 ? void 0 : failure.code) !== "UNIMPLEMENTED" && (failure === null || failure === void 0 ? void 0 : failure.message) !== '"MediaSession.setActionHandlerListener()" is not implemented on android') {
              throw error;
            }
          }
          return android.set(nativeOptions, handler);
        }
        return MediaSessionNative.setActionHandler(stamped, handler);
      };
      const apply = () => commitBridgeActionHandlerAfterNative(action, handler, () => ensureNativeActionListenerWithDispatch(MediaSessionNative, dispatchBridgeActionHandler, register, platform === "ios", nativeOptions));
      return runListenerTurn(apply);
    }
  };

  // src/media.js
  var ignore = () => {
  };
  var lastPosition = 0;
  var lastTrack = "";
  var state = (playbackState) => MediaSession.setPlaybackState({ playbackState }).catch(ignore);
  function trackInfo(reciter) {
    const title = (document.getElementById("current-surah") || document.getElementById("currentSurahName"))?.textContent.trim();
    const artist = reciter || document.getElementById("miniReciterName")?.textContent.trim() || document.querySelector("h1:not(.sr-only)")?.textContent.trim();
    return { title: title || "\u062A\u0644\u0627\u0648\u0629", artist: artist || "\u0646\u0648\u0631 \u0627\u0644\u062D\u064A\u0627\u0629", album: "\u0646\u0648\u0631 \u0627\u0644\u062D\u064A\u0627\u0629" };
  }
  function artwork() {
    const img = document.querySelector('.disc-image, #currentReciterAvatar, .scholar-image, .gl-disc img, h1 ~ img, img[src*="imges/"]:not([src*="logo"])');
    if (!img?.complete || !img.naturalWidth) return [];
    try {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 256;
      const side = Math.min(img.naturalWidth, img.naturalHeight);
      canvas.getContext("2d").drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, 256, 256);
      return [{ src: canvas.toDataURL("image/jpeg", 0.85), sizes: "256x256", type: "image/jpeg" }];
    } catch {
      return [];
    }
  }
  function step(direction) {
    const button = document.getElementById(direction > 0 ? "next-btn" : "prev-btn");
    if (button) return button.click();
    if (typeof currentSurahNumber === "number" && typeof playCurrentSurah === "function") {
      const n = currentSurahNumber + direction;
      if (n >= 1 && n <= 114) {
        currentSurahNumber = n;
        playCurrentSurah();
      }
      return;
    }
    const title = document.getElementById("current-surah")?.textContent.trim();
    const items = [...document.querySelectorAll("li")].filter((li) => li.textContent.trim().startsWith("\u0633\u0648\u0631\u0629"));
    const index = items.findIndex((li) => li.textContent.trim() === title);
    if (index !== -1) items[index + direction]?.click();
  }
  function startMedia(reciterOf) {
    state("none");
    const audio = () => document.querySelector("audio");
    const actions = {
      play: () => audio()?.play().catch(ignore),
      pause: () => audio()?.pause(),
      stop: () => {
        audio()?.pause();
        state("none");
      },
      nexttrack: () => step(1),
      previoustrack: () => step(-1),
      seekto: ({ seekTime }) => {
        if (audio() && seekTime != null) audio().currentTime = seekTime;
      }
    };
    for (const [action, handler] of Object.entries(actions)) {
      MediaSession.setActionHandler({ action }, handler)?.catch(ignore);
    }
    const on = (name, handler) => document.addEventListener(name, (event) => {
      if (event.target instanceof HTMLAudioElement) handler(event.target);
    }, true);
    const position = (player) => {
      if (!Number.isFinite(player.duration) || !player.duration) return;
      MediaSession.setPositionState({ duration: player.duration, position: player.currentTime, playbackRate: player.playbackRate }).catch(ignore);
    };
    on("playing", (player) => {
      const info = trackInfo(player.nhRemote && reciterOf(player.nhRemote));
      const track = `${info.artist}|${info.title}`;
      if (track !== lastTrack) {
        lastTrack = track;
        MediaSession.setMetadata({ ...info, artwork: artwork() }).catch(ignore);
      }
      state("playing");
      position(player);
    });
    on("pause", () => state("paused"));
    on("seeked", position);
    on("loadedmetadata", position);
    on("timeupdate", (player) => {
      if (Date.now() - lastPosition < 5e3) return;
      lastPosition = Date.now();
      position(player);
    });
  }

  // src/screen.js
  init_dist();
  function startScreen() {
    document.addEventListener("DOMContentLoaded", () => {
      const top = document.createElement("div");
      top.id = "nh-statusbg";
      const bottom = document.createElement("div");
      bottom.id = "nh-navbg";
      document.body.append(top, bottom);
      let last;
      const paint = () => {
        const light = document.documentElement.getAttribute("data-theme") !== "dark" && top.offsetHeight > 0 && isLight(getComputedStyle(top).backgroundColor);
        const style = light ? SystemBarsStyle.Light : SystemBarsStyle.Dark;
        if (style === last) return;
        last = style;
        SystemBars.setStyle({ style }).catch(() => {
        });
      };
      new MutationObserver(() => setTimeout(paint, 450)).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
      setTimeout(paint, 300);
      window.addEventListener("load", paint);
    });
  }
  function isLight(color) {
    const [r, g2, b, a = 1] = (color.match(/[\d.]+/g) || []).map(Number);
    return a > 0.5 && (r * 299 + g2 * 587 + b * 114) / 1e3 > 150;
  }

  // node_modules/@capacitor/local-notifications/dist/esm/index.js
  init_dist();

  // node_modules/@capacitor/local-notifications/dist/esm/definitions.js
  var Weekday;
  (function(Weekday2) {
    Weekday2[Weekday2["Sunday"] = 1] = "Sunday";
    Weekday2[Weekday2["Monday"] = 2] = "Monday";
    Weekday2[Weekday2["Tuesday"] = 3] = "Tuesday";
    Weekday2[Weekday2["Wednesday"] = 4] = "Wednesday";
    Weekday2[Weekday2["Thursday"] = 5] = "Thursday";
    Weekday2[Weekday2["Friday"] = 6] = "Friday";
    Weekday2[Weekday2["Saturday"] = 7] = "Saturday";
  })(Weekday || (Weekday = {}));

  // node_modules/@capacitor/local-notifications/dist/esm/index.js
  var LocalNotifications = registerPlugin("LocalNotifications", {
    web: () => Promise.resolve().then(() => (init_web4(), web_exports4)).then((m) => new m.LocalNotificationsWeb())
  });

  // node_modules/adhan/lib/esm/Madhab.js
  var Madhab = {
    Shafi: "shafi",
    Hanafi: "hanafi"
  };
  function shadowLength(madhab) {
    switch (madhab) {
      case Madhab.Shafi:
        return 1;
      case Madhab.Hanafi:
        return 2;
      default:
        throw "Invalid Madhab";
    }
  }

  // node_modules/adhan/lib/esm/HighLatitudeRule.js
  var HighLatitudeRule = {
    MiddleOfTheNight: "middleofthenight",
    SeventhOfTheNight: "seventhofthenight",
    TwilightAngle: "twilightangle",
    recommended(coordinates) {
      if (coordinates.latitude > 48) {
        return HighLatitudeRule.SeventhOfTheNight;
      } else {
        return HighLatitudeRule.MiddleOfTheNight;
      }
    }
  };
  var HighLatitudeRule_default = HighLatitudeRule;

  // node_modules/adhan/lib/esm/Coordinates.js
  var Coordinates = class {
    constructor(latitude, longitude) {
      this.latitude = latitude;
      this.longitude = longitude;
    }
  };

  // node_modules/adhan/lib/esm/Rounding.js
  var Rounding = {
    Nearest: "nearest",
    Up: "up",
    None: "none"
  };

  // node_modules/adhan/lib/esm/DateUtils.js
  function dateByAddingDays(date, days) {
    const year = date.getFullYear();
    const month = date.getMonth();
    const day = date.getDate() + days;
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const seconds = date.getSeconds();
    return new Date(year, month, day, hours, minutes, seconds);
  }
  function dateByAddingMinutes(date, minutes) {
    return dateByAddingSeconds(date, minutes * 60);
  }
  function dateByAddingSeconds(date, seconds) {
    return new Date(date.getTime() + seconds * 1e3);
  }
  function roundedMinute(date, rounding = Rounding.Nearest) {
    const seconds = date.getUTCSeconds();
    let offset = seconds >= 30 ? 60 - seconds : -1 * seconds;
    if (rounding === Rounding.Up) {
      offset = 60 - seconds;
    } else if (rounding === Rounding.None) {
      offset = 0;
    }
    return dateByAddingSeconds(date, offset);
  }
  function isLeapYear(year) {
    if (year % 4 !== 0) {
      return false;
    }
    if (year % 100 === 0 && year % 400 !== 0) {
      return false;
    }
    return true;
  }
  function dayOfYear(date) {
    let returnedDayOfYear = 0;
    const feb = isLeapYear(date.getFullYear()) ? 29 : 28;
    const months = [31, feb, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    for (let i = 0; i < date.getMonth(); i++) {
      returnedDayOfYear += months[i];
    }
    returnedDayOfYear += date.getDate();
    return returnedDayOfYear;
  }
  function isValidDate(date) {
    return date instanceof Date && !isNaN(date.valueOf());
  }

  // node_modules/adhan/lib/esm/MathUtils.js
  function degreesToRadians(degrees) {
    return degrees * Math.PI / 180;
  }
  function radiansToDegrees(radians) {
    return radians * 180 / Math.PI;
  }
  function normalizeToScale(num, max) {
    return num - max * Math.floor(num / max);
  }
  function unwindAngle(angle) {
    return normalizeToScale(angle, 360);
  }
  function quadrantShiftAngle(angle) {
    if (angle >= -180 && angle <= 180) {
      return angle;
    }
    return angle - 360 * Math.round(angle / 360);
  }

  // node_modules/adhan/lib/esm/Shafaq.js
  var Shafaq = {
    // General is a combination of Ahmer and Abyad.
    General: "general",
    // Ahmer means the twilight is the red glow in the sky. Used by the Shafi, Maliki, and Hanbali madhabs.
    Ahmer: "ahmer",
    // Abyad means the twilight is the white glow in the sky. Used by the Hanafi madhab.
    Abyad: "abyad"
  };

  // node_modules/adhan/lib/esm/Astronomical.js
  var Astronomical = {
    /* The geometric mean longitude of the sun in degrees. */
    meanSolarLongitude(julianCentury) {
      const T = julianCentury;
      const term1 = 280.4664567;
      const term2 = 36000.76983 * T;
      const term3 = 3032e-7 * Math.pow(T, 2);
      const L0 = term1 + term2 + term3;
      return unwindAngle(L0);
    },
    /* The geometric mean longitude of the moon in degrees. */
    meanLunarLongitude(julianCentury) {
      const T = julianCentury;
      const term1 = 218.3165;
      const term2 = 481267.8813 * T;
      const Lp = term1 + term2;
      return unwindAngle(Lp);
    },
    ascendingLunarNodeLongitude(julianCentury) {
      const T = julianCentury;
      const term1 = 125.04452;
      const term2 = 1934.136261 * T;
      const term3 = 20708e-7 * Math.pow(T, 2);
      const term4 = Math.pow(T, 3) / 45e4;
      const Omega = term1 - term2 + term3 + term4;
      return unwindAngle(Omega);
    },
    /* The mean anomaly of the sun. */
    meanSolarAnomaly(julianCentury) {
      const T = julianCentury;
      const term1 = 357.52911;
      const term2 = 35999.05029 * T;
      const term3 = 1537e-7 * Math.pow(T, 2);
      const M = term1 + term2 - term3;
      return unwindAngle(M);
    },
    /* The Sun's equation of the center in degrees. */
    solarEquationOfTheCenter(julianCentury, meanAnomaly) {
      const T = julianCentury;
      const Mrad = degreesToRadians(meanAnomaly);
      const term1 = (1.914602 - 4817e-6 * T - 14e-6 * Math.pow(T, 2)) * Math.sin(Mrad);
      const term2 = (0.019993 - 101e-6 * T) * Math.sin(2 * Mrad);
      const term3 = 289e-6 * Math.sin(3 * Mrad);
      return term1 + term2 + term3;
    },
    /* The apparent longitude of the Sun, referred to the
          true equinox of the date. */
    apparentSolarLongitude(julianCentury, meanLongitude) {
      const T = julianCentury;
      const L0 = meanLongitude;
      const longitude = L0 + Astronomical.solarEquationOfTheCenter(T, Astronomical.meanSolarAnomaly(T));
      const Omega = 125.04 - 1934.136 * T;
      const Lambda = longitude - 569e-5 - 478e-5 * Math.sin(degreesToRadians(Omega));
      return unwindAngle(Lambda);
    },
    /* The mean obliquity of the ecliptic, formula
          adopted by the International Astronomical Union.
          Represented in degrees. */
    meanObliquityOfTheEcliptic(julianCentury) {
      const T = julianCentury;
      const term1 = 23.439291;
      const term2 = 0.013004167 * T;
      const term3 = 1639e-10 * Math.pow(T, 2);
      const term4 = 5036e-10 * Math.pow(T, 3);
      return term1 - term2 - term3 + term4;
    },
    /* The mean obliquity of the ecliptic, corrected for
          calculating the apparent position of the sun, in degrees. */
    apparentObliquityOfTheEcliptic(julianCentury, meanObliquityOfTheEcliptic) {
      const T = julianCentury;
      const Epsilon0 = meanObliquityOfTheEcliptic;
      const O = 125.04 - 1934.136 * T;
      return Epsilon0 + 256e-5 * Math.cos(degreesToRadians(O));
    },
    /* Mean sidereal time, the hour angle of the vernal equinox, in degrees. */
    meanSiderealTime(julianCentury) {
      const T = julianCentury;
      const JD = T * 36525 + 2451545;
      const term1 = 280.46061837;
      const term2 = 360.98564736629 * (JD - 2451545);
      const term3 = 387933e-9 * Math.pow(T, 2);
      const term4 = Math.pow(T, 3) / 3871e4;
      const Theta = term1 + term2 + term3 - term4;
      return unwindAngle(Theta);
    },
    nutationInLongitude(julianCentury, solarLongitude, lunarLongitude, ascendingNode) {
      const L0 = solarLongitude;
      const Lp = lunarLongitude;
      const Omega = ascendingNode;
      const term1 = -17.2 / 3600 * Math.sin(degreesToRadians(Omega));
      const term2 = 1.32 / 3600 * Math.sin(2 * degreesToRadians(L0));
      const term3 = 0.23 / 3600 * Math.sin(2 * degreesToRadians(Lp));
      const term4 = 0.21 / 3600 * Math.sin(2 * degreesToRadians(Omega));
      return term1 - term2 - term3 + term4;
    },
    nutationInObliquity(julianCentury, solarLongitude, lunarLongitude, ascendingNode) {
      const L0 = solarLongitude;
      const Lp = lunarLongitude;
      const Omega = ascendingNode;
      const term1 = 9.2 / 3600 * Math.cos(degreesToRadians(Omega));
      const term2 = 0.57 / 3600 * Math.cos(2 * degreesToRadians(L0));
      const term3 = 0.1 / 3600 * Math.cos(2 * degreesToRadians(Lp));
      const term4 = 0.09 / 3600 * Math.cos(2 * degreesToRadians(Omega));
      return term1 + term2 + term3 - term4;
    },
    altitudeOfCelestialBody(observerLatitude, declination, localHourAngle) {
      const Phi = observerLatitude;
      const delta = declination;
      const H = localHourAngle;
      const term1 = Math.sin(degreesToRadians(Phi)) * Math.sin(degreesToRadians(delta));
      const term2 = Math.cos(degreesToRadians(Phi)) * Math.cos(degreesToRadians(delta)) * Math.cos(degreesToRadians(H));
      return radiansToDegrees(Math.asin(term1 + term2));
    },
    approximateTransit(longitude, siderealTime, rightAscension) {
      const L = longitude;
      const Theta0 = siderealTime;
      const a2 = rightAscension;
      const Lw = L * -1;
      const m0 = normalizeToScale((a2 + Lw - Theta0) / 360, 1);
      const expectedTransit = normalizeToScale((12 - L / 15) / 24, 1);
      if (m0 - expectedTransit > 0.5) {
        return m0 - 1;
      } else if (expectedTransit - m0 > 0.5) {
        return m0 + 1;
      } else {
        return m0;
      }
    },
    /* The time at which the sun is at its highest point in the sky (in universal time) */
    correctedTransit(approximateTransit, longitude, siderealTime, rightAscension, previousRightAscension, nextRightAscension) {
      const m0 = approximateTransit;
      const L = longitude;
      const Theta0 = siderealTime;
      const a2 = rightAscension;
      const a1 = previousRightAscension;
      const a3 = nextRightAscension;
      const Lw = L * -1;
      const Theta = unwindAngle(Theta0 + 360.985647 * m0);
      const a = unwindAngle(Astronomical.interpolateAngles(a2, a1, a3, m0));
      const H = quadrantShiftAngle(Theta - Lw - a);
      const dm = H / -360;
      return (m0 + dm) * 24;
    },
    correctedHourAngle(approximateTransit, angle, coordinates, afterTransit, siderealTime, rightAscension, previousRightAscension, nextRightAscension, declination, previousDeclination, nextDeclination) {
      const m0 = approximateTransit;
      const h0 = angle;
      const Theta0 = siderealTime;
      const a2 = rightAscension;
      const a1 = previousRightAscension;
      const a3 = nextRightAscension;
      const d2 = declination;
      const d1 = previousDeclination;
      const d3 = nextDeclination;
      const Lw = coordinates.longitude * -1;
      const term1 = Math.sin(degreesToRadians(h0)) - Math.sin(degreesToRadians(coordinates.latitude)) * Math.sin(degreesToRadians(d2));
      const term2 = Math.cos(degreesToRadians(coordinates.latitude)) * Math.cos(degreesToRadians(d2));
      const H0 = radiansToDegrees(Math.acos(term1 / term2));
      const m = afterTransit ? m0 + H0 / 360 : m0 - H0 / 360;
      const Theta = unwindAngle(Theta0 + 360.985647 * m);
      const a = unwindAngle(Astronomical.interpolateAngles(a2, a1, a3, m));
      const delta = Astronomical.interpolate(d2, d1, d3, m);
      const H = Theta - Lw - a;
      const h = Astronomical.altitudeOfCelestialBody(coordinates.latitude, delta, H);
      const term3 = h - h0;
      const term4 = 360 * Math.cos(degreesToRadians(delta)) * Math.cos(degreesToRadians(coordinates.latitude)) * Math.sin(degreesToRadians(H));
      const dm = term3 / term4;
      return (m + dm) * 24;
    },
    /* Interpolation of a value given equidistant
          previous and next values and a factor
          equal to the fraction of the interpolated
          point's time over the time between values. */
    interpolate(y2, y1, y3, n) {
      const a = y2 - y1;
      const b = y3 - y2;
      const c = b - a;
      return y2 + n / 2 * (a + b + n * c);
    },
    /* Interpolation of three angles, accounting for
          angle unwinding. */
    interpolateAngles(y2, y1, y3, n) {
      const a = unwindAngle(y2 - y1);
      const b = unwindAngle(y3 - y2);
      const c = b - a;
      return y2 + n / 2 * (a + b + n * c);
    },
    /* The Julian Day for the given Gregorian date components. */
    julianDay(year, month, day, hours = 0) {
      const trunc = Math.trunc;
      const Y = trunc(month > 2 ? year : year - 1);
      const M = trunc(month > 2 ? month : month + 12);
      const D = day + hours / 24;
      const A = trunc(Y / 100);
      const B = trunc(2 - A + trunc(A / 4));
      const i0 = trunc(365.25 * (Y + 4716));
      const i1 = trunc(30.6001 * (M + 1));
      return i0 + i1 + D + B - 1524.5;
    },
    /* Julian century from the epoch. */
    julianCentury(julianDay) {
      return (julianDay - 2451545) / 36525;
    },
    seasonAdjustedMorningTwilight(latitude, dayOfYear2, year, sunrise) {
      const a = 75 + 28.65 / 55 * Math.abs(latitude);
      const b = 75 + 19.44 / 55 * Math.abs(latitude);
      const c = 75 + 32.74 / 55 * Math.abs(latitude);
      const d = 75 + 48.1 / 55 * Math.abs(latitude);
      const adjustment = (function() {
        const dyy = Astronomical.daysSinceSolstice(dayOfYear2, year, latitude);
        if (dyy < 91) {
          return a + (b - a) / 91 * dyy;
        } else if (dyy < 137) {
          return b + (c - b) / 46 * (dyy - 91);
        } else if (dyy < 183) {
          return c + (d - c) / 46 * (dyy - 137);
        } else if (dyy < 229) {
          return d + (c - d) / 46 * (dyy - 183);
        } else if (dyy < 275) {
          return c + (b - c) / 46 * (dyy - 229);
        } else {
          return b + (a - b) / 91 * (dyy - 275);
        }
      })();
      return dateByAddingSeconds(sunrise, Math.round(adjustment * -60));
    },
    seasonAdjustedEveningTwilight(latitude, dayOfYear2, year, sunset, shafaq) {
      let a, b, c, d;
      if (shafaq === Shafaq.Ahmer) {
        a = 62 + 17.4 / 55 * Math.abs(latitude);
        b = 62 - 7.16 / 55 * Math.abs(latitude);
        c = 62 + 5.12 / 55 * Math.abs(latitude);
        d = 62 + 19.44 / 55 * Math.abs(latitude);
      } else if (shafaq === Shafaq.Abyad) {
        a = 75 + 25.6 / 55 * Math.abs(latitude);
        b = 75 + 7.16 / 55 * Math.abs(latitude);
        c = 75 + 36.84 / 55 * Math.abs(latitude);
        d = 75 + 81.84 / 55 * Math.abs(latitude);
      } else {
        a = 75 + 25.6 / 55 * Math.abs(latitude);
        b = 75 + 2.05 / 55 * Math.abs(latitude);
        c = 75 - 9.21 / 55 * Math.abs(latitude);
        d = 75 + 6.14 / 55 * Math.abs(latitude);
      }
      const adjustment = (function() {
        const dyy = Astronomical.daysSinceSolstice(dayOfYear2, year, latitude);
        if (dyy < 91) {
          return a + (b - a) / 91 * dyy;
        } else if (dyy < 137) {
          return b + (c - b) / 46 * (dyy - 91);
        } else if (dyy < 183) {
          return c + (d - c) / 46 * (dyy - 137);
        } else if (dyy < 229) {
          return d + (c - d) / 46 * (dyy - 183);
        } else if (dyy < 275) {
          return c + (b - c) / 46 * (dyy - 229);
        } else {
          return b + (a - b) / 91 * (dyy - 275);
        }
      })();
      return dateByAddingSeconds(sunset, Math.round(adjustment * 60));
    },
    daysSinceSolstice(dayOfYear2, year, latitude) {
      let daysSinceSolstice;
      const northernOffset = 10;
      const southernOffset = isLeapYear(year) ? 173 : 172;
      const daysInYear = isLeapYear(year) ? 366 : 365;
      if (latitude >= 0) {
        daysSinceSolstice = dayOfYear2 + northernOffset;
        if (daysSinceSolstice >= daysInYear) {
          daysSinceSolstice = daysSinceSolstice - daysInYear;
        }
      } else {
        daysSinceSolstice = dayOfYear2 - southernOffset;
        if (daysSinceSolstice < 0) {
          daysSinceSolstice = daysSinceSolstice + daysInYear;
        }
      }
      return daysSinceSolstice;
    }
  };
  var Astronomical_default = Astronomical;

  // node_modules/adhan/lib/esm/SolarCoordinates.js
  var SolarCoordinates = class {
    constructor(julianDay) {
      const T = Astronomical_default.julianCentury(julianDay);
      const L0 = Astronomical_default.meanSolarLongitude(T);
      const Lp = Astronomical_default.meanLunarLongitude(T);
      const Omega = Astronomical_default.ascendingLunarNodeLongitude(T);
      const Lambda = degreesToRadians(Astronomical_default.apparentSolarLongitude(T, L0));
      const Theta0 = Astronomical_default.meanSiderealTime(T);
      const dPsi = Astronomical_default.nutationInLongitude(T, L0, Lp, Omega);
      const dEpsilon = Astronomical_default.nutationInObliquity(T, L0, Lp, Omega);
      const Epsilon0 = Astronomical_default.meanObliquityOfTheEcliptic(T);
      const EpsilonApparent = degreesToRadians(Astronomical_default.apparentObliquityOfTheEcliptic(T, Epsilon0));
      this.declination = radiansToDegrees(Math.asin(Math.sin(EpsilonApparent) * Math.sin(Lambda)));
      this.rightAscension = unwindAngle(radiansToDegrees(Math.atan2(Math.cos(EpsilonApparent) * Math.sin(Lambda), Math.cos(Lambda))));
      this.apparentSiderealTime = Theta0 + dPsi * 3600 * Math.cos(degreesToRadians(Epsilon0 + dEpsilon)) / 3600;
    }
  };

  // node_modules/adhan/lib/esm/SolarTime.js
  var SolarTime = class {
    constructor(date, coordinates) {
      const julianDay = Astronomical_default.julianDay(date.getFullYear(), date.getMonth() + 1, date.getDate(), 0);
      this.observer = coordinates;
      this.solar = new SolarCoordinates(julianDay);
      this.prevSolar = new SolarCoordinates(julianDay - 1);
      this.nextSolar = new SolarCoordinates(julianDay + 1);
      const m0 = Astronomical_default.approximateTransit(coordinates.longitude, this.solar.apparentSiderealTime, this.solar.rightAscension);
      const solarAltitude = -50 / 60;
      this.approxTransit = m0;
      this.transit = Astronomical_default.correctedTransit(m0, coordinates.longitude, this.solar.apparentSiderealTime, this.solar.rightAscension, this.prevSolar.rightAscension, this.nextSolar.rightAscension);
      this.sunrise = Astronomical_default.correctedHourAngle(m0, solarAltitude, coordinates, false, this.solar.apparentSiderealTime, this.solar.rightAscension, this.prevSolar.rightAscension, this.nextSolar.rightAscension, this.solar.declination, this.prevSolar.declination, this.nextSolar.declination);
      this.sunset = Astronomical_default.correctedHourAngle(m0, solarAltitude, coordinates, true, this.solar.apparentSiderealTime, this.solar.rightAscension, this.prevSolar.rightAscension, this.nextSolar.rightAscension, this.solar.declination, this.prevSolar.declination, this.nextSolar.declination);
    }
    hourAngle(angle, afterTransit) {
      return Astronomical_default.correctedHourAngle(this.approxTransit, angle, this.observer, afterTransit, this.solar.apparentSiderealTime, this.solar.rightAscension, this.prevSolar.rightAscension, this.nextSolar.rightAscension, this.solar.declination, this.prevSolar.declination, this.nextSolar.declination);
    }
    afternoon(shadowLength2) {
      const tangent = Math.abs(this.observer.latitude - this.solar.declination);
      const inverse = shadowLength2 + Math.tan(degreesToRadians(tangent));
      const angle = radiansToDegrees(Math.atan(1 / inverse));
      return this.hourAngle(angle, true);
    }
  };

  // node_modules/adhan/lib/esm/PolarCircleResolution.js
  var PolarCircleResolution = {
    AqrabBalad: "AqrabBalad",
    AqrabYaum: "AqrabYaum",
    Unresolved: "Unresolved"
  };
  var LATITUDE_VARIATION_STEP = 0.5;
  var UNSAFE_LATITUDE = 65;
  var isValidSolarTime = (solarTime) => !isNaN(solarTime.sunrise) && !isNaN(solarTime.sunset);
  var aqrabYaumResolver = (coordinates, date, daysAdded = 1, direction = 1) => {
    if (daysAdded > Math.ceil(365 / 2)) {
      return null;
    }
    const testDate = new Date(date.getTime());
    testDate.setDate(testDate.getDate() + direction * daysAdded);
    const tomorrow = dateByAddingDays(testDate, 1);
    const solarTime = new SolarTime(testDate, coordinates);
    const tomorrowSolarTime = new SolarTime(tomorrow, coordinates);
    if (!isValidSolarTime(solarTime) || !isValidSolarTime(tomorrowSolarTime)) {
      return aqrabYaumResolver(coordinates, date, daysAdded + (direction > 0 ? 0 : 1), -direction);
    }
    return {
      date,
      tomorrow,
      coordinates,
      solarTime,
      tomorrowSolarTime
    };
  };
  var aqrabBaladResolver = (coordinates, date, latitude) => {
    const solarTime = new SolarTime(date, {
      ...coordinates,
      latitude
    });
    const tomorrow = dateByAddingDays(date, 1);
    const tomorrowSolarTime = new SolarTime(tomorrow, {
      ...coordinates,
      latitude
    });
    if (!isValidSolarTime(solarTime) || !isValidSolarTime(tomorrowSolarTime)) {
      return Math.abs(latitude) >= UNSAFE_LATITUDE ? aqrabBaladResolver(coordinates, date, latitude - Math.sign(latitude) * LATITUDE_VARIATION_STEP) : null;
    }
    return {
      date,
      tomorrow,
      coordinates: new Coordinates(latitude, coordinates.longitude),
      solarTime,
      tomorrowSolarTime
    };
  };
  var polarCircleResolvedValues = (resolver, date, coordinates) => {
    const defaultReturn = {
      date,
      tomorrow: dateByAddingDays(date, 1),
      coordinates,
      solarTime: new SolarTime(date, coordinates),
      tomorrowSolarTime: new SolarTime(dateByAddingDays(date, 1), coordinates)
    };
    switch (resolver) {
      case PolarCircleResolution.AqrabYaum: {
        return aqrabYaumResolver(coordinates, date) || defaultReturn;
      }
      case PolarCircleResolution.AqrabBalad: {
        const {
          latitude
        } = coordinates;
        return aqrabBaladResolver(coordinates, date, latitude - Math.sign(latitude) * LATITUDE_VARIATION_STEP) || defaultReturn;
      }
      default: {
        return defaultReturn;
      }
    }
  };

  // node_modules/adhan/lib/esm/CalculationParameters.js
  var CalculationParameters = class {
    // Madhab to determine how Asr is calculated.
    madhab = Madhab.Shafi;
    // Rule to determine the earliest time for Fajr and latest time for Isha
    // needed for high latitude locations where Fajr and Isha may not truly exist
    // or may present a hardship unless bound to a reasonable time.
    highLatitudeRule = HighLatitudeRule_default.MiddleOfTheNight;
    // Manual adjustments (in minutes) to be added to each prayer time.
    adjustments = {
      fajr: 0,
      sunrise: 0,
      dhuhr: 0,
      asr: 0,
      maghrib: 0,
      isha: 0
    };
    // Adjustments set by a calculation method. This value should not be manually modified.
    methodAdjustments = {
      fajr: 0,
      sunrise: 0,
      dhuhr: 0,
      asr: 0,
      maghrib: 0,
      isha: 0
    };
    // Rule to determine how to resolve prayer times inside the Polar Circle
    // where daylight or night may persist for more than 24 hours depending
    // on the season
    polarCircleResolution = PolarCircleResolution.Unresolved;
    // How seconds are rounded when calculating prayer times
    rounding = Rounding.Nearest;
    // Used by the MoonsightingCommittee method to determine how to calculate Isha
    shafaq = Shafaq.General;
    constructor(method, fajrAngle = 0, ishaAngle = 0, ishaInterval = 0, maghribAngle = 0) {
      this.method = method;
      this.fajrAngle = fajrAngle;
      this.ishaAngle = ishaAngle;
      this.ishaInterval = ishaInterval;
      this.maghribAngle = maghribAngle;
      if (this.method === null) {
        this.method = "Other";
      }
    }
    nightPortions() {
      switch (this.highLatitudeRule) {
        case HighLatitudeRule_default.MiddleOfTheNight:
          return {
            fajr: 1 / 2,
            isha: 1 / 2
          };
        case HighLatitudeRule_default.SeventhOfTheNight:
          return {
            fajr: 1 / 7,
            isha: 1 / 7
          };
        case HighLatitudeRule_default.TwilightAngle:
          return {
            fajr: this.fajrAngle / 60,
            isha: this.ishaAngle / 60
          };
        default:
          throw `Invalid high latitude rule found when attempting to compute night portions: ${this.highLatitudeRule}`;
      }
    }
  };

  // node_modules/adhan/lib/esm/CalculationMethod.js
  var CalculationMethod = {
    // Muslim World League
    MuslimWorldLeague() {
      const params = new CalculationParameters("MuslimWorldLeague", 18, 17);
      params.methodAdjustments.dhuhr = 1;
      return params;
    },
    // Egyptian General Authority of Survey
    Egyptian() {
      const params = new CalculationParameters("Egyptian", 19.5, 17.5);
      params.methodAdjustments.dhuhr = 1;
      return params;
    },
    // University of Islamic Sciences, Karachi
    Karachi() {
      const params = new CalculationParameters("Karachi", 18, 18);
      params.methodAdjustments.dhuhr = 1;
      return params;
    },
    // Umm al-Qura University, Makkah
    UmmAlQura() {
      return new CalculationParameters("UmmAlQura", 18.5, 0, 90);
    },
    // Dubai
    Dubai() {
      const params = new CalculationParameters("Dubai", 18.2, 18.2);
      params.methodAdjustments = {
        ...params.methodAdjustments,
        sunrise: -3,
        dhuhr: 3,
        asr: 3,
        maghrib: 3
      };
      return params;
    },
    // Moonsighting Committee
    MoonsightingCommittee() {
      const params = new CalculationParameters("MoonsightingCommittee", 18, 18);
      params.methodAdjustments = {
        ...params.methodAdjustments,
        dhuhr: 5,
        maghrib: 3
      };
      return params;
    },
    // ISNA
    NorthAmerica() {
      const params = new CalculationParameters("NorthAmerica", 15, 15);
      params.methodAdjustments.dhuhr = 1;
      return params;
    },
    // Kuwait
    Kuwait() {
      return new CalculationParameters("Kuwait", 18, 17.5);
    },
    // Qatar
    Qatar() {
      return new CalculationParameters("Qatar", 18, 0, 90);
    },
    // Singapore
    Singapore() {
      const params = new CalculationParameters("Singapore", 20, 18);
      params.methodAdjustments.dhuhr = 1;
      params.rounding = Rounding.Up;
      return params;
    },
    // Institute of Geophysics, University of Tehran
    Tehran() {
      const params = new CalculationParameters("Tehran", 17.7, 14, 0, 4.5);
      return params;
    },
    // Dianet
    Turkey() {
      const params = new CalculationParameters("Turkey", 18, 17);
      params.methodAdjustments = {
        ...params.methodAdjustments,
        sunrise: -7,
        dhuhr: 5,
        asr: 4,
        maghrib: 7
      };
      return params;
    },
    // Other
    Other() {
      return new CalculationParameters("Other", 0, 0);
    }
  };
  var CalculationMethod_default = CalculationMethod;

  // node_modules/adhan/lib/esm/Prayer.js
  var Prayer = {
    Fajr: "fajr",
    Sunrise: "sunrise",
    Dhuhr: "dhuhr",
    Asr: "asr",
    Maghrib: "maghrib",
    Isha: "isha",
    None: "none"
  };
  var Prayer_default = Prayer;

  // node_modules/adhan/lib/esm/TimeComponents.js
  var TimeComponents = class {
    constructor(num) {
      this.hours = Math.floor(num);
      this.minutes = Math.floor((num - this.hours) * 60);
      this.seconds = Math.floor((num - (this.hours + this.minutes / 60)) * 60 * 60);
      return this;
    }
    utcDate(year, month, date) {
      return new Date(Date.UTC(year, month, date, this.hours, this.minutes, this.seconds));
    }
  };

  // node_modules/adhan/lib/esm/PrayerTimes.js
  var HIGH_LATITUDE_THRESHOLD = 55;
  var PrayerTimes = class {
    constructor(coordinates, date, calculationParameters) {
      this.coordinates = coordinates;
      this.date = date;
      this.calculationParameters = calculationParameters;
      let solarTime = new SolarTime(date, coordinates);
      let fajrTime;
      let sunriseTime;
      let dhuhrTime;
      let asrTime;
      let sunsetTime;
      let maghribTime;
      let ishaTime;
      let nightFraction;
      dhuhrTime = new TimeComponents(solarTime.transit).utcDate(date.getFullYear(), date.getMonth(), date.getDate());
      sunriseTime = new TimeComponents(solarTime.sunrise).utcDate(date.getFullYear(), date.getMonth(), date.getDate());
      sunsetTime = new TimeComponents(solarTime.sunset).utcDate(date.getFullYear(), date.getMonth(), date.getDate());
      const tomorrow = dateByAddingDays(date, 1);
      let tomorrowSolarTime = new SolarTime(tomorrow, coordinates);
      const polarCircleResolver = calculationParameters.polarCircleResolution;
      if ((!isValidDate(sunriseTime) || !isValidDate(sunsetTime) || isNaN(tomorrowSolarTime.sunrise)) && polarCircleResolver !== PolarCircleResolution.Unresolved) {
        const resolved = polarCircleResolvedValues(polarCircleResolver, date, coordinates);
        solarTime = resolved.solarTime;
        tomorrowSolarTime = resolved.tomorrowSolarTime;
        const dateComponents = [date.getFullYear(), date.getMonth(), date.getDate()];
        dhuhrTime = new TimeComponents(solarTime.transit).utcDate(...dateComponents);
        sunriseTime = new TimeComponents(solarTime.sunrise).utcDate(...dateComponents);
        sunsetTime = new TimeComponents(solarTime.sunset).utcDate(...dateComponents);
      }
      asrTime = new TimeComponents(solarTime.afternoon(shadowLength(calculationParameters.madhab))).utcDate(date.getFullYear(), date.getMonth(), date.getDate());
      const tomorrowSunrise = new TimeComponents(tomorrowSolarTime.sunrise).utcDate(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate());
      const night = (Number(tomorrowSunrise) - Number(sunsetTime)) / 1e3;
      fajrTime = new TimeComponents(solarTime.hourAngle(-1 * calculationParameters.fajrAngle, false)).utcDate(date.getFullYear(), date.getMonth(), date.getDate());
      if (calculationParameters.method === "MoonsightingCommittee" && coordinates.latitude >= HIGH_LATITUDE_THRESHOLD) {
        nightFraction = night / 7;
        fajrTime = dateByAddingSeconds(sunriseTime, -nightFraction);
      }
      const safeFajr = (function() {
        if (calculationParameters.method === "MoonsightingCommittee") {
          return Astronomical_default.seasonAdjustedMorningTwilight(coordinates.latitude, dayOfYear(date), date.getFullYear(), sunriseTime);
        } else {
          const portion = calculationParameters.nightPortions().fajr;
          nightFraction = portion * night;
          return dateByAddingSeconds(sunriseTime, -nightFraction);
        }
      })();
      if (isNaN(fajrTime.getTime()) || safeFajr > fajrTime) {
        fajrTime = safeFajr;
      }
      if (calculationParameters.ishaInterval > 0) {
        ishaTime = dateByAddingMinutes(sunsetTime, calculationParameters.ishaInterval);
      } else {
        ishaTime = new TimeComponents(solarTime.hourAngle(-1 * calculationParameters.ishaAngle, true)).utcDate(date.getFullYear(), date.getMonth(), date.getDate());
        if (calculationParameters.method === "MoonsightingCommittee" && coordinates.latitude >= HIGH_LATITUDE_THRESHOLD) {
          nightFraction = night / 7;
          ishaTime = dateByAddingSeconds(sunsetTime, nightFraction);
        }
        const safeIsha = (function() {
          if (calculationParameters.method === "MoonsightingCommittee") {
            return Astronomical_default.seasonAdjustedEveningTwilight(coordinates.latitude, dayOfYear(date), date.getFullYear(), sunsetTime, calculationParameters.shafaq);
          } else {
            const portion = calculationParameters.nightPortions().isha;
            nightFraction = portion * night;
            return dateByAddingSeconds(sunsetTime, nightFraction);
          }
        })();
        if (isNaN(ishaTime.getTime()) || safeIsha < ishaTime) {
          ishaTime = safeIsha;
        }
      }
      maghribTime = sunsetTime;
      if (calculationParameters.maghribAngle) {
        const angleBasedMaghrib = new TimeComponents(solarTime.hourAngle(-1 * calculationParameters.maghribAngle, true)).utcDate(date.getFullYear(), date.getMonth(), date.getDate());
        if (sunsetTime < angleBasedMaghrib && ishaTime > angleBasedMaghrib) {
          maghribTime = angleBasedMaghrib;
        }
      }
      const fajrAdjustment = (calculationParameters.adjustments.fajr || 0) + (calculationParameters.methodAdjustments.fajr || 0);
      const sunriseAdjustment = (calculationParameters.adjustments.sunrise || 0) + (calculationParameters.methodAdjustments.sunrise || 0);
      const dhuhrAdjustment = (calculationParameters.adjustments.dhuhr || 0) + (calculationParameters.methodAdjustments.dhuhr || 0);
      const asrAdjustment = (calculationParameters.adjustments.asr || 0) + (calculationParameters.methodAdjustments.asr || 0);
      const maghribAdjustment = (calculationParameters.adjustments.maghrib || 0) + (calculationParameters.methodAdjustments.maghrib || 0);
      const ishaAdjustment = (calculationParameters.adjustments.isha || 0) + (calculationParameters.methodAdjustments.isha || 0);
      this.fajr = roundedMinute(dateByAddingMinutes(fajrTime, fajrAdjustment), calculationParameters.rounding);
      this.sunrise = roundedMinute(dateByAddingMinutes(sunriseTime, sunriseAdjustment), calculationParameters.rounding);
      this.dhuhr = roundedMinute(dateByAddingMinutes(dhuhrTime, dhuhrAdjustment), calculationParameters.rounding);
      this.asr = roundedMinute(dateByAddingMinutes(asrTime, asrAdjustment), calculationParameters.rounding);
      this.sunset = roundedMinute(sunsetTime, calculationParameters.rounding);
      this.maghrib = roundedMinute(dateByAddingMinutes(maghribTime, maghribAdjustment), calculationParameters.rounding);
      this.isha = roundedMinute(dateByAddingMinutes(ishaTime, ishaAdjustment), calculationParameters.rounding);
    }
    timeForPrayer(prayer) {
      if (prayer === Prayer_default.Fajr) {
        return this.fajr;
      } else if (prayer === Prayer_default.Sunrise) {
        return this.sunrise;
      } else if (prayer === Prayer_default.Dhuhr) {
        return this.dhuhr;
      } else if (prayer === Prayer_default.Asr) {
        return this.asr;
      } else if (prayer === Prayer_default.Maghrib) {
        return this.maghrib;
      } else if (prayer === Prayer_default.Isha) {
        return this.isha;
      } else {
        return null;
      }
    }
    currentPrayer(date = /* @__PURE__ */ new Date()) {
      if (date >= this.isha) {
        return Prayer_default.Isha;
      } else if (date >= this.maghrib) {
        return Prayer_default.Maghrib;
      } else if (date >= this.asr) {
        return Prayer_default.Asr;
      } else if (date >= this.dhuhr) {
        return Prayer_default.Dhuhr;
      } else if (date >= this.sunrise) {
        return Prayer_default.Sunrise;
      } else if (date >= this.fajr) {
        return Prayer_default.Fajr;
      } else {
        return Prayer_default.None;
      }
    }
    nextPrayer(date = /* @__PURE__ */ new Date()) {
      if (date >= this.isha) {
        return Prayer_default.None;
      } else if (date >= this.maghrib) {
        return Prayer_default.Isha;
      } else if (date >= this.asr) {
        return Prayer_default.Maghrib;
      } else if (date >= this.dhuhr) {
        return Prayer_default.Asr;
      } else if (date >= this.sunrise) {
        return Prayer_default.Dhuhr;
      } else if (date >= this.fajr) {
        return Prayer_default.Sunrise;
      } else {
        return Prayer_default.Fajr;
      }
    }
  };

  // src/adhan.js
  init_dist();
  var Adhan = registerPlugin("Adhan");
  var SITE = "https://app-nouralhayat.vercel.app";
  var KEY = "nh-adhan";
  var DEFAULT = "sounds/adhan.mp3";
  async function syncAdhan() {
    if (!navigator.onLine) return;
    const response = await CapacitorHttp.get({ url: `${SITE}/data/adhan.json?t=${Date.now()}` });
    if (response.status !== 200) return;
    const wanted = typeof response.data === "string" ? JSON.parse(response.data) : response.data;
    let saved = {};
    try {
      saved = JSON.parse(localStorage.getItem(KEY)) || {};
    } catch {
    }
    for (const kind of ["normal", "fajr"]) {
      const src = wanted[kind] || "";
      if (saved[kind]?.src === src) continue;
      if (!src || src === DEFAULT) {
        saved[kind] = { src, uri: "" };
        continue;
      }
      const path = `adhan/${kind}-${src.split("/").pop()}`;
      await Filesystem.mkdir({ path: "adhan", directory: Directory.Data, recursive: true }).catch(() => {
      });
      const { uri } = await Filesystem.getUri({ path, directory: Directory.Data });
      await g.downloadFile({ url: `${SITE}/${encodeURI(src)}`, path: uri });
      saved[kind] = { src, uri };
    }
    localStorage.setItem(KEY, JSON.stringify(saved));
    const filePath = (kind) => saved[kind]?.uri ? decodeURIComponent(saved[kind].uri.replace(/^file:\/\//, "")) : "";
    await Adhan.setSounds({ normal: filePath("normal"), fajr: filePath("fajr") });
  }

  // src/notify.js
  var SETTINGS = "nh-notify";
  var LOCATION = "noor_prayer_loc_v1";
  var CAIRO = { lat: 30.0444, lon: 31.2357 };
  var DAYS = 14;
  var PRAYERS = [["fajr", "\u0627\u0644\u0641\u062C\u0631"], ["dhuhr", "\u0627\u0644\u0638\u0647\u0631"], ["asr", "\u0627\u0644\u0639\u0635\u0631"], ["maghrib", "\u0627\u0644\u0645\u063A\u0631\u0628"], ["isha", "\u0627\u0644\u0639\u0634\u0627\u0621"]];
  var AZKAR = [["morning", "\u0623\u0630\u0643\u0627\u0631 \u0627\u0644\u0635\u0628\u0627\u062D", "fajr"], ["evening", "\u0623\u0630\u0643\u0627\u0631 \u0627\u0644\u0645\u0633\u0627\u0621", "asr"]];
  var readJson = (key) => {
    try {
      return JSON.parse(localStorage.getItem(key));
    } catch {
      return null;
    }
  };
  var settings = () => ({ prayers: true, adhan: true, azkar: true, news: true, ...readJson(SETTINGS) });
  function location_() {
    const saved = readJson(LOCATION);
    return typeof saved?.lat === "number" && typeof saved?.lon === "number" ? saved : CAIRO;
  }
  function buildSchedule(now = /* @__PURE__ */ new Date(), options = settings(), place = location_()) {
    const list = [];
    const coordinates = new Coordinates(place.lat, place.lon);
    for (let day = 0; day < DAYS; day++) {
      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + day);
      const times = new PrayerTimes(coordinates, date, CalculationMethod_default.Egyptian());
      const add = (slot, at, channelId, title, body, url) => {
        if (at > now) list.push({ id: 1e3 + day * 10 + slot, channelId, title, body, extra: { url }, schedule: { at, allowWhileIdle: true } });
      };
      if (options.prayers) PRAYERS.forEach(([key, name], i) => add(i, times[key], "prayers", `\u062D\u0627\u0646 \u0627\u0644\u0622\u0646 \u0645\u0648\u0639\u062F \u0635\u0644\u0627\u0629 ${name}`, "\u062D\u064A \u0639\u0644\u0649 \u0627\u0644\u0635\u0644\u0627\u0629\u060C \u062D\u064A \u0639\u0644\u0649 \u0627\u0644\u0641\u0644\u0627\u062D", "/prayer-times.html"));
      if (options.azkar) AZKAR.forEach(([key, name, after], i) => add(5 + i, new Date(times[after].getTime() + 30 * 6e4), "azkar", name, `\u0644\u0627 \u062A\u0646\u0633 ${name}`, `/zekr/azkar.html?c=${key}`));
    }
    return list;
  }
  async function reschedule() {
    const { display } = await LocalNotifications.checkPermissions();
    if (display !== "granted") return false;
    const { notifications } = await LocalNotifications.getPending();
    const old = notifications.filter((n) => n.id >= 1e3 && n.id < 2e3).map((n) => ({ id: n.id }));
    if (old.length) await LocalNotifications.cancel({ notifications: old });
    const all = buildSchedule();
    const options = settings();
    const useAdhan = options.prayers && options.adhan;
    const prayers = useAdhan ? all.filter((n) => n.channelId === "prayers") : [];
    await Adhan.schedule({ items: prayers.map((n) => ({
      id: n.id,
      at: n.schedule.at.getTime(),
      title: n.title,
      fajr: n.id % 10 === 0
    })) });
    const list = useAdhan ? all.filter((n) => n.channelId !== "prayers") : all;
    if (list.length) await LocalNotifications.schedule({ notifications: list });
    return true;
  }
  async function setup(ask) {
    await LocalNotifications.createChannel({ id: "prayers", name: "\u0645\u0648\u0627\u0642\u064A\u062A \u0627\u0644\u0635\u0644\u0627\u0629", importance: 5, visibility: 1 });
    await LocalNotifications.createChannel({ id: "azkar", name: "\u0627\u0644\u0623\u0630\u0643\u0627\u0631", importance: 4, visibility: 1 });
    await LocalNotifications.createChannel({ id: "news", name: "\u062C\u062F\u064A\u062F \u0627\u0644\u062A\u0637\u0628\u064A\u0642", importance: 3, visibility: 1 });
    if (ask && (await LocalNotifications.checkPermissions()).display !== "granted") await LocalNotifications.requestPermissions();
    syncAdhan().catch((e) => console.warn("adhan sync failed", e));
    return reschedule();
  }
  function notifyMenu(toast2) {
    const box = document.createElement("div");
    box.id = "nh-notify";
    const rows = [
      ["prayers", "fa-clock", "\u0645\u0648\u0627\u0642\u064A\u062A \u0627\u0644\u0635\u0644\u0627\u0629", "\u062A\u0646\u0628\u064A\u0647 \u0639\u0646\u062F \u062F\u062E\u0648\u0644 \u0643\u0644 \u0648\u0642\u062A"],
      ["adhan", "fa-volume-high", "\u0635\u0648\u062A \u0627\u0644\u0623\u0630\u0627\u0646", "\u064A\u062A\u0628\u0639 \u0635\u0648\u062A \u0627\u0644\u0645\u0646\u0628\u0651\u0647 \u0641\u064A \u0627\u0644\u0647\u0627\u062A\u0641"],
      ["azkar", "fa-sun", "\u0623\u0630\u0643\u0627\u0631 \u0627\u0644\u0635\u0628\u0627\u062D \u0648\u0627\u0644\u0645\u0633\u0627\u0621", "\u0628\u0639\u062F \u0627\u0644\u0641\u062C\u0631 \u0648\u0628\u0639\u062F \u0627\u0644\u0639\u0635\u0631"]
    ].map(([key, icon, title, note]) => `<label class="st-item"><span class="st-ic"><i class="fa-solid ${icon}" aria-hidden="true"></i></span><span class="st-lb">${title}<small>${note}</small></span><input type="checkbox" role="switch" class="st-switch" data-k="${key}"></label>`).join("");
    box.innerHTML = `<h2 class="st-title">\u0627\u0644\u0625\u0634\u0639\u0627\u0631\u0627\u062A</h2><section class="st-card">${rows}<div class="st-tests"><button type="button" data-test="normal">\u062C\u0631\u0651\u0628 \u0627\u0644\u0623\u0630\u0627\u0646</button><button type="button" data-test="fajr">\u062C\u0631\u0651\u0628 \u0623\u0630\u0627\u0646 \u0627\u0644\u0641\u062C\u0631</button></div></section>`;
    box.addEventListener("click", async (event) => {
      const kind = event.target.dataset.test;
      if (!kind) return;
      await syncAdhan().catch(() => {
      });
      await Adhan.test({ fajr: kind === "fajr" });
      toast2("\u0623\u0648\u0642\u0641 \u0627\u0644\u0623\u0630\u0627\u0646 \u0645\u0646 \u0627\u0644\u0625\u0634\u0639\u0627\u0631\u060C \u0648\u0644\u0646 \u064A\u064F\u0633\u0645\u0639 \u0625\u0630\u0627 \u0643\u0627\u0646 \u0627\u0644\u0647\u0627\u062A\u0641 \u0635\u0627\u0645\u062A\u064B\u0627");
    });
    box.querySelectorAll("input").forEach((input) => {
      input.checked = settings()[input.dataset.k];
    });
    box.addEventListener("change", async (event) => {
      localStorage.setItem(SETTINGS, JSON.stringify({ ...settings(), [event.target.dataset.k]: event.target.checked }));
      const ok = await setup(event.target.checked).catch(() => false);
      toast2(ok ? "\u062A\u0645 \u062D\u0641\u0638 \u0627\u0644\u0625\u0634\u0639\u0627\u0631\u0627\u062A" : "\u0641\u0639\u0651\u0644 \u0625\u0634\u0639\u0627\u0631\u0627\u062A \u0627\u0644\u062A\u0637\u0628\u064A\u0642 \u0645\u0646 \u0625\u0639\u062F\u0627\u062F\u0627\u062A \u0627\u0644\u0647\u0627\u062A\u0641");
    });
    return box;
  }
  function startNotifications() {
    LocalNotifications.addListener("localNotificationActionPerformed", ({ notification }) => {
      const url = notification.extra?.url;
      if (url?.startsWith("/")) location.href = url;
    });
    const coldStart = !sessionStorage.getItem("nh-notified");
    sessionStorage.setItem("nh-notified", "1");
    if (coldStart) setup(true).catch((e) => console.warn("notifications failed", e));
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) reschedule().catch(() => {
      });
    });
  }

  // src/app.js
  var SURAHS = "\u0627\u0644\u0641\u0627\u062A\u062D\u0629,\u0627\u0644\u0628\u0642\u0631\u0629,\u0622\u0644 \u0639\u0645\u0631\u0627\u0646,\u0627\u0644\u0646\u0633\u0627\u0621,\u0627\u0644\u0645\u0627\u0626\u062F\u0629,\u0627\u0644\u0623\u0646\u0639\u0627\u0645,\u0627\u0644\u0623\u0639\u0631\u0627\u0641,\u0627\u0644\u0623\u0646\u0641\u0627\u0644,\u0627\u0644\u062A\u0648\u0628\u0629,\u064A\u0648\u0646\u0633,\u0647\u0648\u062F,\u064A\u0648\u0633\u0641,\u0627\u0644\u0631\u0639\u062F,\u0625\u0628\u0631\u0627\u0647\u064A\u0645,\u0627\u0644\u062D\u062C\u0631,\u0627\u0644\u0646\u062D\u0644,\u0627\u0644\u0625\u0633\u0631\u0627\u0621,\u0627\u0644\u0643\u0647\u0641,\u0645\u0631\u064A\u0645,\u0637\u0647,\u0627\u0644\u0623\u0646\u0628\u064A\u0627\u0621,\u0627\u0644\u062D\u062C,\u0627\u0644\u0645\u0624\u0645\u0646\u0648\u0646,\u0627\u0644\u0646\u0648\u0631,\u0627\u0644\u0641\u0631\u0642\u0627\u0646,\u0627\u0644\u0634\u0639\u0631\u0627\u0621,\u0627\u0644\u0646\u0645\u0644,\u0627\u0644\u0642\u0635\u0635,\u0627\u0644\u0639\u0646\u0643\u0628\u0648\u062A,\u0627\u0644\u0631\u0648\u0645,\u0644\u0642\u0645\u0627\u0646,\u0627\u0644\u0633\u062C\u062F\u0629,\u0627\u0644\u0623\u062D\u0632\u0627\u0628,\u0633\u0628\u0623,\u0641\u0627\u0637\u0631,\u064A\u0633,\u0627\u0644\u0635\u0627\u0641\u0627\u062A,\u0635,\u0627\u0644\u0632\u0645\u0631,\u063A\u0627\u0641\u0631,\u0641\u0635\u0644\u062A,\u0627\u0644\u0634\u0648\u0631\u0649,\u0627\u0644\u0632\u062E\u0631\u0641,\u0627\u0644\u062F\u062E\u0627\u0646,\u0627\u0644\u062C\u0627\u062B\u064A\u0629,\u0627\u0644\u0623\u062D\u0642\u0627\u0641,\u0645\u062D\u0645\u062F,\u0627\u0644\u0641\u062A\u062D,\u0627\u0644\u062D\u062C\u0631\u0627\u062A,\u0642,\u0627\u0644\u0630\u0627\u0631\u064A\u0627\u062A,\u0627\u0644\u0637\u0648\u0631,\u0627\u0644\u0646\u062C\u0645,\u0627\u0644\u0642\u0645\u0631,\u0627\u0644\u0631\u062D\u0645\u0646,\u0627\u0644\u0648\u0627\u0642\u0639\u0629,\u0627\u0644\u062D\u062F\u064A\u062F,\u0627\u0644\u0645\u062C\u0627\u062F\u0644\u0629,\u0627\u0644\u062D\u0634\u0631,\u0627\u0644\u0645\u0645\u062A\u062D\u0646\u0629,\u0627\u0644\u0635\u0641,\u0627\u0644\u062C\u0645\u0639\u0629,\u0627\u0644\u0645\u0646\u0627\u0641\u0642\u0648\u0646,\u0627\u0644\u062A\u063A\u0627\u0628\u0646,\u0627\u0644\u0637\u0644\u0627\u0642,\u0627\u0644\u062A\u062D\u0631\u064A\u0645,\u0627\u0644\u0645\u0644\u0643,\u0627\u0644\u0642\u0644\u0645,\u0627\u0644\u062D\u0627\u0642\u0629,\u0627\u0644\u0645\u0639\u0627\u0631\u062C,\u0646\u0648\u062D,\u0627\u0644\u062C\u0646,\u0627\u0644\u0645\u0632\u0645\u0644,\u0627\u0644\u0645\u062F\u062B\u0631,\u0627\u0644\u0642\u064A\u0627\u0645\u0629,\u0627\u0644\u0625\u0646\u0633\u0627\u0646,\u0627\u0644\u0645\u0631\u0633\u0644\u0627\u062A,\u0627\u0644\u0646\u0628\u0623,\u0627\u0644\u0646\u0627\u0632\u0639\u0627\u062A,\u0639\u0628\u0633,\u0627\u0644\u062A\u0643\u0648\u064A\u0631,\u0627\u0644\u0627\u0646\u0641\u0637\u0627\u0631,\u0627\u0644\u0645\u0637\u0641\u0641\u064A\u0646,\u0627\u0644\u0627\u0646\u0634\u0642\u0627\u0642,\u0627\u0644\u0628\u0631\u0648\u062C,\u0627\u0644\u0637\u0627\u0631\u0642,\u0627\u0644\u0623\u0639\u0644\u0649,\u0627\u0644\u063A\u0627\u0634\u064A\u0629,\u0627\u0644\u0641\u062C\u0631,\u0627\u0644\u0628\u0644\u062F,\u0627\u0644\u0634\u0645\u0633,\u0627\u0644\u0644\u064A\u0644,\u0627\u0644\u0636\u062D\u0649,\u0627\u0644\u0634\u0631\u062D,\u0627\u0644\u062A\u064A\u0646,\u0627\u0644\u0639\u0644\u0642,\u0627\u0644\u0642\u062F\u0631,\u0627\u0644\u0628\u064A\u0646\u0629,\u0627\u0644\u0632\u0644\u0632\u0644\u0629,\u0627\u0644\u0639\u0627\u062F\u064A\u0627\u062A,\u0627\u0644\u0642\u0627\u0631\u0639\u0629,\u0627\u0644\u062A\u0643\u0627\u062B\u0631,\u0627\u0644\u0639\u0635\u0631,\u0627\u0644\u0647\u0645\u0632\u0629,\u0627\u0644\u0641\u064A\u0644,\u0642\u0631\u064A\u0634,\u0627\u0644\u0645\u0627\u0639\u0648\u0646,\u0627\u0644\u0643\u0648\u062B\u0631,\u0627\u0644\u0643\u0627\u0641\u0631\u0648\u0646,\u0627\u0644\u0646\u0635\u0631,\u0627\u0644\u0645\u0633\u062F,\u0627\u0644\u0625\u062E\u0644\u0627\u0635,\u0627\u0644\u0641\u0644\u0642,\u0627\u0644\u0646\u0627\u0633".split(",");
  var DONE = "nh-downloads";
  var PENDING = "nh-pending";
  var read = (key) => {
    try {
      return JSON.parse(localStorage.getItem(key)) || {};
    } catch {
      return {};
    }
  };
  var write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
  var put = (key, url, item2) => {
    const all = read(key);
    if (item2) all[url] = item2;
    else delete all[url];
    write(key, all);
  };
  var absolute = (url) => {
    try {
      return new URL(url, location.href).href;
    } catch {
      return url;
    }
  };
  var mb = (bytes) => `${(bytes / 1048576).toFixed(1)} \u0645.\u0628`;
  var active = /* @__PURE__ */ new Map();
  var srcProperty = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, "src");
  Object.defineProperty(HTMLMediaElement.prototype, "src", {
    configurable: true,
    enumerable: true,
    get() {
      return srcProperty.get.call(this);
    },
    set(value) {
      const url = absolute(value);
      this.nhRemote = /^https?:/.test(url) && !url.startsWith(location.origin) ? url : null;
      const saved = read(DONE)[url];
      srcProperty.set.call(this, saved ? Capacitor.convertFileSrc(saved.uri) : value);
      setTimeout(refresh, 0);
    }
  });
  function toast(message) {
    let box = document.getElementById("nh-toast");
    if (!box) {
      box = document.createElement("div");
      box.id = "nh-toast";
      document.body.append(box);
    }
    box.textContent = message;
    box.classList.add("show");
    clearTimeout(box.timer);
    box.timer = setTimeout(() => box.classList.remove("show"), 2800);
  }
  function surahNumber(text) {
    const name = (text || "").replace(/^.*?سورة\s+/, "").trim();
    return SURAHS.indexOf(name) + 1;
  }
  function groupName(url) {
    const picked = url && [...document.querySelectorAll("[data-server]")].find((el) => el.dataset.server && url.startsWith(absolute(el.dataset.server)))?.querySelector(".scholar-name")?.textContent.trim();
    const name = picked || document.getElementById("miniReciterName")?.textContent.trim() || document.querySelector("h1:not(.sr-only)")?.textContent || "\u0642\u0627\u0631\u0626";
    const tab = document.querySelector("#rec-tabs .gl-tab.active");
    return tab && tab.dataset.rec !== "main" ? `${name.trim()} \u2014 \u062A\u0644\u0627\u0648\u0629 \u0623\u062E\u0631\u0649` : name.trim();
  }
  function current2() {
    const audio = document.querySelector("audio");
    if (!audio?.nhRemote) return null;
    const url = audio.nhRemote;
    const title = document.getElementById("current-surah") || document.getElementById("currentSurahName");
    const n = surahNumber(title?.textContent) || Number((decodeURIComponent(url).match(/(\d{3})[^/]*\.mp3$/) || [])[1]);
    return n ? { url, n, group: groupName(url) } : null;
  }
  async function sizeOf(uri) {
    try {
      return (await Filesystem.stat({ path: uri })).size;
    } catch {
      return 0;
    }
  }
  async function remove(url) {
    const item2 = read(DONE)[url] || read(PENDING)[url];
    if (item2) await Filesystem.deleteFile({ path: item2.uri }).catch(() => {
    });
    put(DONE, url);
    put(PENDING, url);
  }
  function complete(url, item2, size) {
    put(DONE, url, { ...item2, size });
    put(PENDING, url);
  }
  async function download({ url, n, group }) {
    if (read(DONE)[url]) return toast("\u0627\u0644\u0633\u0648\u0631\u0629 \u0645\u0646\u0632\u0651\u0644\u0629 \u0628\u0627\u0644\u0641\u0639\u0644");
    if (active.has(url)) return toast("\u0627\u0644\u0633\u0648\u0631\u0629 \u0642\u064A\u062F \u0627\u0644\u062A\u0646\u0632\u064A\u0644");
    if (!navigator.onLine) return toast("\u062A\u062D\u062A\u0627\u062C \u0625\u0644\u0649 \u0627\u0644\u0625\u0646\u062A\u0631\u0646\u062A \u0644\u062A\u0646\u0632\u064A\u0644 \u0627\u0644\u0633\u0648\u0631\u0629");
    active.set(url, 0);
    refresh();
    const hash = [...url].reduce((h, c) => Math.imul(h, 31) + c.charCodeAt(0) >>> 0, 7).toString(16);
    let listener;
    try {
      await Filesystem.mkdir({ path: "surahs", directory: Directory.Data, recursive: true }).catch(() => {
      });
      const { uri } = await Filesystem.getUri({ path: `surahs/${hash}-${n}.mp3`, directory: Directory.Data });
      const item2 = { uri, n, group, total: 0 };
      put(PENDING, url, item2);
      listener = await g.addListener("progress", (p) => {
        if (p.url !== url || !p.lengthComputable || !p.contentLength) return;
        if (item2.total !== p.contentLength) {
          item2.total = p.contentLength;
          put(PENDING, url, item2);
        }
        active.set(url, Math.floor(p.bytes / p.contentLength * 100));
        refresh();
      });
      await g.downloadFile({ url, path: uri, progress: true });
      const size = await sizeOf(uri);
      if (size < 1e4 || item2.total && size < item2.total) throw new Error("incomplete");
      complete(url, item2, size);
      toast(`\u062A\u0645 \u062A\u0646\u0632\u064A\u0644 \u0633\u0648\u0631\u0629 ${SURAHS[n - 1]}`);
    } catch {
      await remove(url);
      toast("\u062A\u0639\u0630\u0651\u0631 \u0627\u0644\u062A\u0646\u0632\u064A\u0644\u060C \u062A\u0623\u0643\u062F \u0645\u0646 \u0627\u0644\u0627\u062A\u0635\u0627\u0644 \u0648\u0645\u0633\u0627\u062D\u0629 \u0627\u0644\u0647\u0627\u062A\u0641");
    } finally {
      listener?.remove();
      active.delete(url);
      refresh();
    }
  }
  async function reconcile() {
    for (const [url, item2] of Object.entries(read(PENDING))) {
      if (active.has(url)) continue;
      const size = await sizeOf(item2.uri);
      if (item2.total && size >= item2.total) complete(url, item2, size);
    }
  }
  function refresh() {
    if (!document.body || location.pathname.endsWith("/downloads.html")) return;
    const done = read(DONE);
    const now = current2();
    const percent = now && active.get(now.url);
    const text = now && done[now.url] ? "\u0645\u0646\u0632\u0651\u0644\u0629 \u2713" : percent !== void 0 && percent !== null ? `${percent}%` : "\u062A\u0646\u0632\u064A\u0644";
    const button = document.getElementById("download-btn");
    if (button) {
      const label = button.parentElement.querySelector(".control-label");
      if (label && label.textContent !== text) label.textContent = text;
      button.classList.toggle("nh-saved", text === "\u0645\u0646\u0632\u0651\u0644\u0629 \u2713");
      const icon = button.querySelector("i");
      if (icon) {
        icon.classList.toggle("fa-check", text === "\u0645\u0646\u0632\u0651\u0644\u0629 \u2713");
        icon.classList.toggle("fa-download", text !== "\u0645\u0646\u0632\u0651\u0644\u0629 \u2713");
      }
    }
    let chip = document.getElementById("nh-chip");
    if (!button && now) {
      if (!chip) {
        chip = document.createElement("button");
        chip.id = "nh-chip";
        chip.addEventListener("click", () => {
          const s3 = current2();
          if (s3) download(s3);
        });
        document.body.append(chip);
      }
      const chipText = text === "\u062A\u0646\u0632\u064A\u0644" ? `\u062A\u0646\u0632\u064A\u0644 \u0633\u0648\u0631\u0629 ${SURAHS[now.n - 1]}` : `\u0633\u0648\u0631\u0629 ${SURAHS[now.n - 1]}: ${text}`;
      if (chip.textContent !== chipText) chip.textContent = chipText;
    }
    const group = button ? groupName() : null;
    const saved = new Set(Object.values(done).filter((d) => d.group === group).map((d) => d.n));
    document.querySelectorAll("li").forEach((li) => {
      const n = Number(li.dataset.n) || surahNumber(li.textContent.trim().startsWith("\u0633\u0648\u0631\u0629") ? li.textContent : "");
      if (n) li.classList.toggle("nh-downloaded", saved.has(n));
    });
  }
  document.addEventListener("click", (event) => {
    if (!event.target.closest?.("#download-btn")) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const now = current2();
    if (now) download(now);
    else toast("\u0627\u062E\u062A\u0631 \u0633\u0648\u0631\u0629 \u0623\u0648\u0644\u064B\u0627");
  }, true);
  var item = (icon, title, note) => `<span class="st-ic"><i class="fa-solid ${icon}" aria-hidden="true"></i></span><span class="st-lb">${title}<small>${note}</small></span>`;
  function menuLink() {
    const foot = document.querySelector(".drawer .dr-foot");
    if (!foot || document.getElementById("nh-menu")) return;
    const link = document.createElement("a");
    link.id = "nh-menu";
    link.className = "dr-item";
    link.href = "/downloads.html";
    link.innerHTML = '<span class="dr-ic"><i class="fa-solid fa-circle-down" aria-hidden="true"></i></span><span class="dr-lb">\u0627\u0644\u062A\u0646\u0632\u064A\u0644\u0627\u062A</span>';
    foot.prepend(link);
  }
  function appSettings() {
    const box = document.getElementById("nh-app-settings");
    if (!box) return;
    box.innerHTML = `<h2 class="st-title">\u0627\u0644\u062A\u0637\u0628\u064A\u0642</h2><section class="st-card">
    <a class="st-item" href="/downloads.html">${item("fa-circle-down", "\u0627\u0644\u062A\u0646\u0632\u064A\u0644\u0627\u062A", "\u0627\u0644\u0633\u0648\u0631 \u0627\u0644\u0645\u062D\u0641\u0648\u0638\u0629 \u0648\u0645\u0633\u0627\u062D\u062A\u0647\u0627")}</a>
    <button type="button" class="st-item" id="nh-check">${item("fa-rotate", "\u062A\u062D\u0642\u0642 \u0645\u0646 \u0627\u0644\u062A\u062D\u062F\u064A\u062B", "")}</button>
  </section>`;
    box.prepend(notifyMenu(toast));
    box.querySelector("#nh-check").addEventListener("click", () => checkUpdate(toast, true, true));
    fetch("/vendor/version.json").then((r) => r.json()).then(({ version }) => {
      box.querySelector("#nh-check small").textContent = `\u0646\u0633\u062E\u0629 \u0627\u0644\u0645\u062D\u062A\u0648\u0649: ${new Date(version * 1e3).toLocaleString("ar-EG", { dateStyle: "medium", timeStyle: "short" })}`;
    }).catch(() => {
    });
  }
  startUpdates(toast);
  startScreen();
  startNotifications();
  startMedia((url) => groupName(url));
  document.addEventListener("DOMContentLoaded", () => {
    let timer;
    new MutationObserver(() => {
      menuLink();
      clearTimeout(timer);
      timer = setTimeout(refresh, 100);
    }).observe(document.body, { childList: true, subtree: true });
    menuLink();
    appSettings();
    reconcile().then(refresh);
  });
  window.NurDownloads = { read: () => ({ done: read(DONE), pending: read(PENDING) }), download, remove, reconcile, mb, SURAHS, active };
})();
/*! Bundled license information:

@capacitor/core/dist/index.js:
  (*! Capacitor: https://capacitorjs.com/ - MIT License *)
*/
