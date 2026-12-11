// Compiles a dart2wasm-generated main module from `source` which can then
// be instantiated via the `instantiate` method.
//
// `source` needs to be a `Response` object (or promise thereof) e.g. created
// via the `fetch()` JS API.
export async function compileStreaming(source) {
  const builtins = {builtins: ['js-string']};
  return new CompiledApp(
      await WebAssembly.compileStreaming(source, builtins), builtins);
}

// Compiles a dart2wasm-generated wasm module from `bytes` which is then
// instantiable via the `instantiate` method.
export async function compile(bytes) {
  const builtins = {builtins: ['js-string']};
  return new CompiledApp(await WebAssembly.compile(bytes, builtins), builtins);
}

class CompiledApp {
  constructor(module, builtins) {
    this.module = module;
    this.builtins = builtins;
  }

  // The second argument is an options object containing:
  // `loadDeferredModules` is a JS function that takes an array of module names
  //   matching wasm files produced by the dart2wasm compiler. It also takes a
  //   callback that should be invoked for each loaded module with 2 arguments:
  //   (1) the module name, (2) the loaded module in a format supported by
  //   `WebAssembly.compile` or `WebAssembly.compileStreaming`. The callback
  //   returns a Promise that resolves when the module is instantiated.
  //   loadDeferredModules should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  // `loadDeferredId` is a JS function that takes load ID produced by the
  //   compiler when the `use-load-ids` option is passed. Each load ID maps to
  //   one or more wasm files as specified in the emitted JSON file. It also
  //   takes a callback that should be invoked for each loaded module with 2
  //   arguments: (1) the module name, (2) the loaded module in a format
  //   supported by `WebAssembly.compile` or `WebAssembly.compileStreaming`.
  //   The callback returns a Promise that resolves when the module is
  //   instantiated.
  //   loadDeferredId should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  async instantiate(additionalImports, {loadDeferredModules, loadDeferredId} = {}) {
    let dartInstance;

    // Prints to the console
    function printToConsole(value) {
      if (typeof dartPrint == "function") {
        dartPrint(value);
        return;
      }
      if (typeof console == "object" && typeof console.log != "undefined") {
        console.log(value);
        return;
      }
      if (typeof print == "function") {
        print(value);
        return;
      }

      throw "Unable to print message: " + value;
    }

    // A special symbol attached to functions that wrap Dart functions.
    const jsWrappedDartFunctionSymbol = Symbol("JSWrappedDartFunction");

    function finalizeWrapper(dartFunction, wrapped) {
      wrapped.dartFunction = dartFunction;
      wrapped[jsWrappedDartFunctionSymbol] = true;
      return wrapped;
    }

    // Imports
    const dart2wasm = {
            AB: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      AC: Function.prototype.call.bind(DataView.prototype.setUint16),
      AD: x0 => x0.width,
      AE: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      AF: x0 => x0.wheelDeltaX,
      AG: x0 => x0.state,
      AH: (x0,x1) => x0.createEvent(x1),
      AI: (x0,x1) => x0.get(x1),
      AJ: x0 => x0.deref(),
      AK: x0 => x0.completed,
      AL: x0 => x0.length,
      AM: x0 => x0.createStereoPanner(),
      B: s => printToConsole(s),
      BB: b => !!b,
      BC: Function.prototype.call.bind(DataView.prototype.setUint8),
      BD: x0 => x0.screen,
      BE: x0 => new ResizeObserver(x0),
      BF: x0 => x0.key,
      BG: (x0,x1) => x0.go(x1),
      BH: (x0,x1,x2,x3) => x0.initEvent(x1,x2,x3),
      BI: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      BJ: () => globalThis.WeakRef,
      BK: x0 => x0.ready,
      BL: (x0,x1) => x0.canShare(x1),
      BM: (x0,x1) => x0.connect(x1),
      C: Function.prototype.call.bind(Number.prototype.toString),
      CB: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      CC: Function.prototype.call.bind(DataView.prototype.setInt8),
      CD: o => {
        if (o === null || o === undefined) return 0;
        if (typeof(o) === 'string') return 1;
        return 2;
      },
      CE: (x0,x1) => x0.getPropertyValue(x1),
      CF: x0 => x0.identifier,
      CG: x0 => x0.parentElement,
      CH: x0 => x0.readText(),
      CI: (x0,x1) => x0.forEach(x1),
      CJ: (a, i) => a.splice(i, 1),
      CK: x0 => x0.tracks,
      CL: (x0,x1) => x0.share(x1),
      CM: x0 => x0.load(),
      D: Function.prototype.call.bind(BigInt.prototype.toString),
      DB: (x0,x1) => x0.focus(x1),
      DC: Function.prototype.call.bind(DataView.prototype.getInt8),
      DD: x0 => x0.tabIndex,
      DE: x0 => globalThis.parseFloat(x0),
      DF: x0 => x0.touches,
      DG: (x0,x1) => x0.querySelectorAll(x1),
      DH: x0 => x0.clipboard,
      DI: x0 => x0.name,
      DJ: a => a.pop(),
      DK: () => globalThis.window.ImageDecoder,
      DL: x0 => x0.message,
      DM: x0 => x0.destination,
      E: (exn) => {
        let stackString = exn.toString();
        let frames = stackString.split('\n');
        let drop = 4;
        if (frames[0].startsWith('Error')) {
            drop += 1;
        }
        return frames.slice(drop).join('\n');
      },
      EB: () => ({}),
      EC: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int8Array) return 1;
        return 2;
      },
      ED: (x0,x1) => x0.contains(x1),
      EE: (x0,x1) => x0.getComputedStyle(x1),
      EF: x0 => x0.pressure,
      EG: (x0,x1) => x0.requestAnimationFrame(x1),
      EH: (x0,x1) => x0.writeText(x1),
      EI: x0 => x0.statusText,
      EJ: (o, offsetInBytes, lengthInBytes) => {
        var dst = new ArrayBuffer(lengthInBytes);
        new Uint8Array(dst).set(new Uint8Array(o, offsetInBytes, lengthInBytes));
        return new DataView(dst);
      },
      EK: x0 => globalThis.URL.createObjectURL(x0),
      EL: (x0,x1) => x0.createElement(x1),
      EM: x0 => x0.code,
      F: () => new Error().stack,
      FB: (o, p, v) => o[p] = v,
      FC: (o, start, length) => new Float64Array(o.buffer, o.byteOffset + start, length),
      FD: x0 => x0.activeElement,
      FE: x0 => x0.documentElement,
      FF: x0 => x0.tiltY,
      FG: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      FH: x0 => x0.unlock(),
      FI: x0 => x0.url,
      FJ: (a, s, e) => a.slice(s, e),
      FK: x0 => ({type: x0}),
      FL: x0 => x0.click(),
      FM: x0 => x0.message,
      G: s => JSON.stringify(s),
      GB: () => [],
      GC: (o, start, length) => new Float32Array(o.buffer, o.byteOffset + start, length),
      GD: x0 => x0.parentNode,
      GE: x0 => x0.computedStyleMap(),
      GF: x0 => x0.tiltX,
      GG: x0 => x0.now(),
      GH: (x0,x1) => x0.lock(x1),
      GI: x0 => x0.status,
      GJ: (x0,x1,x2) => x0.insertBefore(x1,x2),
      GK: (x0,x1) => new Blob(x0,x1),
      GL: x0 => x0.remove(),
      GM: x0 => x0.error,
      H: Function.prototype.call.bind(Number.prototype.toString),
      HB: (a, i) => a.push(i),
      HC: (o, start, length) => new Uint32Array(o.buffer, o.byteOffset + start, length),
      HD: x0 => x0.tagName,
      HE: (x0,x1) => x0.get(x1),
      HF: x0 => x0.pointerType,
      HG: x0 => x0.performance,
      HH: x0 => x0.orientation,
      HI: x0 => x0.getReader(),
      HJ: x0 => x0.id,
      HK: o => o.byteLength,
      HL: (o, a) => o + a,
      HM: x0 => x0.duration,
      I: Function.prototype.call.bind(String.prototype.indexOf),
      IB: x0 => new Int8Array(x0),
      IC: (o, start, length) => new Int32Array(o.buffer, o.byteOffset + start, length),
      ID: x0 => x0.target,
      IE: (o, p) => p in o,
      IF: x0 => x0.pointerId,
      IG: (d, digits) => d.toFixed(digits),
      IH: (x0,x1) => x0.querySelector(x1),
      II: x0 => x0.read(),
      IJ: x0 => x0.offsetHeight,
      IK: () => new FileReader(),
      IL: x0 => x0.children,
      IM: (x0,x1) => { x0.playbackRate = x1 },
      J: (s, p, i) => s.lastIndexOf(p, i),
      JB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI8ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      JC: (o, start, length) => new Uint16Array(o.buffer, o.byteOffset + start, length),
      JD: x0 => x0.clientY,
      JE: (x0,x1) => { x0.textContent = x1 },
      JF: x0 => x0.getCoalescedEvents(),
      JG: x0 => x0.maxHeight,
      JH: (x0,x1) => { x0.title = x1 },
      JI: x0 => x0.value,
      JJ: x0 => x0.offsetWidth,
      JK: (x0,x1) => x0.readAsArrayBuffer(x1),
      JL: x0 => x0.body,
      JM: (x0,x1) => { x0.crossOrigin = x1 },
      K: o => o,
      KB: x0 => new Uint8Array(x0),
      KC: (o, start, length) => new Int16Array(o.buffer, o.byteOffset + start, length),
      KD: x0 => x0.clientX,
      KE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      KF: (x0,x1) => x0.getModifierState(x1),
      KG: x0 => x0.maxWidth,
      KH: (x0,x1) => x0.vibrate(x1),
      KI: x0 => x0.done,
      KJ: x0 => x0.stopPropagation(),
      KK: x0 => x0.result,
      KL: (x0,x1) => { x0.download = x1 },
      KM: (x0,x1) => { x0.preload = x1 },
      L: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'number') return 1;
        return 2;
      },
      LB: x0 => new Uint8ClampedArray(x0),
      LC: (o, start, length) => new Uint8ClampedArray(o.buffer, o.byteOffset + start, length),
      LD: (x0,x1,x2) => x0.setAttribute(x1,x2),
      LE: x0 => x0.matches,
      LF: s => s.trimLeft(),
      LG: x0 => x0.minHeight,
      LH: x0 => x0.arrayBuffer(),
      LI: x0 => x0.cancel(),
      LJ: x0 => x0.disabled,
      LK: () => new XMLHttpRequest(),
      LL: (x0,x1) => { x0.display = x1 },
      LM: x0 => x0.length,
      M: x0 => x0.index,
      MB: x0 => new Int16Array(x0),
      MC: (o, start, length) => new Uint8Array(o.buffer, o.byteOffset + start, length),
      MD: x0 => x0.getBoundingClientRect(),
      ME: (x0,x1) => x0.matchMedia(x1),
      MF: s => s.toUpperCase(),
      MG: x0 => x0.minWidth,
      MH: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof ArrayBuffer) return 1;
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
          return 2;
        }
        return 3;
      },
      MI: x0 => x0.body,
      MJ: (x0,x1) => { x0.min = x1 },
      MK: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      ML: x0 => x0.style,
      MM: x0 => x0.getReader(),
      N: o => String(o),
      NB: x0 => new Uint16Array(x0),
      NC: (o, start, length) => new Int8Array(o.buffer, o.byteOffset + start, length),
      ND: (ms, c) =>
      setTimeout(() => dartInstance.exports.$invokeCallback(c),ms),
      NE: x0 => x0.matches,
      NF: x0 => x0.pop(),
      NG: (x0,x1) => x0.removeProperty(x1),
      NH: x0 => x0.status,
      NI: x0 => x0.headers,
      NJ: (x0,x1) => { x0.max = x1 },
      NK: x0 => x0.send(),
      NL: (x0,x1) => { x0.href = x1 },
      NM: x0 => x0.value,
      O: o => o === undefined,
      OB: x0 => new Int32Array(x0),
      OC: (x0,x1) => x0.querySelector(x1),
      OD: s => new Date(s * 1000).getTimezoneOffset() * 60,
      OE: o => typeof o === 'function' && o[jsWrappedDartFunctionSymbol] === true,
      OF: x0 => x0.flags,
      OG: (x0,x1) => x0.add(x1),
      OH: (x0,x1) => x0.fetch(x1),
      OI: x0 => x0.signal,
      OJ: (x0,x1) => { x0.disabled = x1 },
      OK: x0 => x0.type,
      OL: () => globalThis.document,
      OM: x0 => x0.done,
      P: (x0,x1) => x0.exec(x1),
      PB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      PC: (x0,x1) => x0.item(x1),
      PD: Date.now,
      PE: f => f.dartFunction,
      PF: (a, s) => a.join(s),
      PG: x0 => x0.data,
      PH: x0 => x0.content,
      PI: x0 => x0.abort(),
      PJ: (x0,x1) => { x0.scrollLeft = x1 },
      PK: x0 => x0.response,
      PL: (x0,x1) => ({files: x0,text: x1}),
      PM: x0 => x0.read(),
      Q: (x0,x1) => { x0.lastIndex = x1 },
      QB: x0 => new Uint32Array(x0),
      QC: x0 => x0.length,
      QD: (handle) => clearTimeout(handle),
      QE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      QF: (x0,x1) => x0.error(x1),
      QG: (x0,x1) => { x0.scrollTop = x1 },
      QH: x0 => x0.document,
      QI: (map, o, v) => map.set(o, v),
      QJ: (x0,x1) => { x0.spellcheck = x1 },
      QK: (x0,x1) => { x0.responseType = x1 },
      QL: x0 => ({files: x0}),
      QM: x0 => x0.body,
      R: o => o,
      RB: x0 => new Float32Array(x0),
      RC: (x0,x1) => x0.querySelectorAll(x1),
      RD: (a, l) => a.length = l,
      RE: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      RF: () => globalThis.console,
      RG: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      RH: x0 => new Uint8Array(x0),
      RI: () => new WeakMap(),
      RJ: (x0,x1) => { x0.disabled = x1 },
      RK: x0 => x0.vendor,
      RL: x0 => ({text: x0}),
      RM: x0 => x0.assetBase,
      S: (s, m) => {
        try {
          return new RegExp(s, m);
        } catch (e) {
          return String(e);
        }
      },
      SB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      SC: (x0,x1) => x0.getAttribute(x1),
      SD: (x0,x1) => x0.closest(x1),
      SE: (p, s, f) => p.then(s, (e) => f(e, e === undefined)),
      SF: s => s.trimRight(),
      SG: (x0,x1) => { x0.value = x1 },
      SH: (x0,x1,x2) => x0.slice(x1,x2),
      SI: (map, o) => map.get(o),
      SJ: (x0,x1) => x0.transferFromImageBitmap(x1),
      SK: x0 => x0.navigator,
      SL: () => ({}),
      SM: x0 => x0.loader,
      T: o => o instanceof RegExp,
      TB: x0 => new Float64Array(x0),
      TC: x0 => x0.remove(),
      TD: x0 => x0.bottom,
      TE: (o, i) => o[i],
      TF: x0 => x0.blur(),
      TG: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      TH: (x0,x1) => x0.decode(x1),
      TI: (x0,x1) => x0.getItem(x1),
      TJ: (x0,x1) => x0.getContext(x1),
      TK: (x0,x1) => x0.getRandomValues(x1),
      TL: (x0,x1,x2) => new File(x0,x1,x2),
      TM: () => globalThis._flutter,
      U: (string, times) => string.repeat(times),
      UB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF64ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      UC: (x0,x1) => x0.appendChild(x1),
      UD: x0 => x0.top,
      UE: o => o.length,
      UF: x0 => x0.button,
      UG: (x0,x1) => { x0.value = x1 },
      UH: (x0,x1) => x0.adoptText(x1),
      UI: x0 => x0.localStorage,
      UJ: (x0,x1) => { x0.height = x1 },
      UK: () => globalThis.crypto,
      UL: (x0,x1) => { x0.type = x1 },
      V: o => o,
      VB: x0 => new ArrayBuffer(x0),
      VC: (x0,x1) => x0.append(x1),
      VD: x0 => x0.right,
      VE: o => {
        if (o === undefined) return 1;
        var type = typeof o;
        if (type === 'boolean') return 2;
        if (type === 'number') return 3;
        if (type === 'string') return 4;
        if (o instanceof Array) return 5;
        if (ArrayBuffer.isView(o)) {
          if (o instanceof Int8Array) return 6;
          if (o instanceof Uint8Array) return 7;
          if (o instanceof Uint8ClampedArray) return 8;
          if (o instanceof Int16Array) return 9;
          if (o instanceof Uint16Array) return 10;
          if (o instanceof Int32Array) return 11;
          if (o instanceof Uint32Array) return 12;
          if (o instanceof Float32Array) return 13;
          if (o instanceof Float64Array) return 14;
          if (o instanceof DataView) return 15;
        }
        if (o instanceof ArrayBuffer) return 16;
        // Feature check for `SharedArrayBuffer` before doing a type-check.
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
            return 17;
        }
        if (o instanceof Promise) return 18;
        return 19;
      },
      VF: x0 => x0.innerHeight,
      VG: s => {
        if (/[[\]{}()*+?.\\^$|]/.test(s)) {
            s = s.replace(/[[\]{}()*+?.\\^$|]/g, '\\$&');
        }
        return s;
      },
      VH: x0 => x0.first(),
      VI: () => globalThis.window,
      VJ: (x0,x1) => { x0.width = x1 },
      VK: l => new DataView(new ArrayBuffer(l)),
      VL: x0 => x0.baseURI,
      W: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'boolean') return 1;
        return 2;
      },
      WB: (x0,x1,x2) => new Uint8Array(x0,x1,x2),
      WC: (x0,x1,x2,x3) => x0.setProperty(x1,x2,x3),
      WD: x0 => x0.left,
      WE: x0 => x0.language,
      WF: x0 => x0.innerWidth,
      WG: x0 => x0.value,
      WH: x0 => x0.next(),
      WI: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      WJ: x0 => x0.height,
      WK: (x0,x1,x2,x3) => x0.putImageData(x1,x2,x3),
      WL: x0 => x0.document,
      X: x0 => x0.dotAll,
      XB: (x0,x1,x2) => new DataView(x0,x1,x2),
      XC: x0 => x0.style,
      XD: x0 => x0.clientY,
      XE: (x0,x1,x2,x3) => x0.register(x1,x2,x3),
      XF: x0 => x0.height,
      XG: x0 => x0.selectionDirection,
      XH: x0 => x0.current(),
      XI: x0 => x0.history,
      XJ: x0 => x0.width,
      XK: x0 => x0.arrayBuffer(),
      XL: x0 => x0.message,
      Y: x0 => x0.unicode,
      YB: (o, p) => o[p],
      YC: x0 => x0.debugShowSemanticsNodes,
      YD: x0 => x0.clientX,
      YE: () => globalThis.window.FinalizationRegistry,
      YF: x0 => x0.width,
      YG: x0 => x0.selectionStart,
      YH: (x0,x1) => new Intl.v8BreakIterator(x0,x1),
      YI: x0 => x0.href,
      YJ: x0 => x0.rasterEndMilliseconds,
      YK: (x0,x1) => { x0.height = x1 },
      YL: x0 => x0.code,
      Z: x0 => x0.ignoreCase,
      ZB: (o) => new DataView(o.buffer, o.byteOffset, o.byteLength),
      ZC: (x0,x1) => x0.warn(x1),
      ZD: x0 => x0.changedTouches,
      ZE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      ZF: x0 => x0.clientHeight,
      ZG: x0 => x0.selectionEnd,
      ZH: x0 => x0.v8BreakIterator,
      ZI: x0 => x0.location,
      ZJ: x0 => x0.rasterStartMilliseconds,
      ZK: (x0,x1) => { x0.width = x1 },
      ZL: x0 => x0.name,
      a: x0 => x0.multiline,
      aB: Function.prototype.call.bind(Object.getOwnPropertyDescriptor(DataView.prototype, 'byteLength').get),
      aC: x0 => x0.console,
      aD: x0 => x0.offsetY,
      aE: x0 => new window.FinalizationRegistry(x0),
      aF: x0 => x0.clientWidth,
      aG: x0 => x0.value,
      aH: () => globalThis.Intl,
      aI: (x0,x1) => x0.removeItem(x1),
      aJ: x0 => x0.imageBitmaps,
      aK: x0 => x0.convertToBlob(),
      aL: x0 => x0.measurementId,
      b: (exn) => {
        if (exn instanceof Error) {
          return exn.stack;
        } else {
          return null;
        }
      },
      bB: o => o.byteOffset,
      bC: () => globalThis.window,
      bD: x0 => x0.offsetX,
      bE: (x0,x1) => x0.unregister(x1),
      bF: (x0,x1) => { x0.content = x1 },
      bG: x0 => x0.selectionDirection,
      bH: (x0,x1) => x0.segment(x1),
      bI: (x0,x1,x2) => x0.setItem(x1,x2),
      bJ: x0 => x0.canvasKitMaximumSurfaces,
      bK: (x0,x1,x2) => new ImageData(x0,x1,x2),
      bL: x0 => x0.appId,
      c: (c) =>
      queueMicrotask(() => dartInstance.exports.$invokeCallback(c)),
      cB: o => o.buffer,
      cC: (o, c) => o instanceof c,
      cD: x0 => x0.type,
      cE: (x0,x1) => x0.contains(x1),
      cF: (x0,x1) => { x0.name = x1 },
      cG: x0 => x0.selectionStart,
      cH: x0 => x0.index,
      cI: () => new Array(),
      cJ: (x0,x1) => x0.revokeObjectURL(x1),
      cK: (x0,x1) => x0.getContext(x1),
      cL: x0 => x0.messagingSenderId,
      d: (x0,x1) => x0.didCreateEngineInitializer(x1),
      dB: Function.prototype.call.bind(DataView.prototype.getUint8),
      dC: (x0,x1) => x0[x1],
      dD: x0 => x0.maxTouchPoints,
      dE: (s) => +s,
      dF: x0 => x0.head,
      dG: x0 => x0.selectionEnd,
      dH: x0 => x0.next(),
      dI: (x0,x1) => new WebSocket(x0,x1),
      dJ: (x0,x1) => { x0.src = x1 },
      dK: (x0,x1) => new OffscreenCanvas(x0,x1),
      dL: x0 => x0.storageBucket,
      e: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      eB: (b, o) => new DataView(b, o),
      eC: x0 => x0.length,
      eD: x0 => x0.platform,
      eE: s => {
        if (!/^\s*[+-]?(?:Infinity|NaN|(?:\.\d+|\d+(?:\.\d*)?)(?:[eE][+-]?\d+)?)\s*$/.test(s)) {
          return NaN;
        }
        return parseFloat(s);
      },
      eF: (x0,x1) => x0.removeChild(x1),
      eG: x0 => x0.keyCode,
      eH: x0 => x0.value,
      eI: x0 => x0.reason,
      eJ: (x0,x1,x2,x3,x4) => globalThis.createImageBitmap(x0,x1,x2,x3,x4),
      eK: x0 => x0.allocationSize(),
      eL: x0 => x0.databaseURL,
      f: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      fB: (b, o, l) => new DataView(b, o, l),
      fC: (string, token) => string.split(token),
      fD: x0 => x0.body,
      fE: s => s.trim(),
      fF: x0 => x0.firstChild,
      fG: (x0,x1) => x0.scrollIntoView(x1),
      fH: x0 => x0.done,
      fI: x0 => x0.code,
      fJ: x0 => x0.naturalHeight,
      fK: (x0,x1) => x0.copyTo(x1),
      fL: x0 => x0.authDomain,
      g: (x0,x1) => ({initializeEngine: x0,autoStart: x1}),
      gB: Function.prototype.call.bind(DataView.prototype.getFloat64),
      gC: o => o instanceof Array,
      gD: () => globalThis.document,
      gE: x0 => x0.classList,
      gF: x0 => x0.viewConstraints,
      gG: x0 => x0.multiViewEnabled,
      gH: (o, m, a) => o[m].apply(o, a),
      gI: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      gJ: x0 => x0.naturalWidth,
      gK: (x0,x1) => x0.toDataURL(x1),
      gL: x0 => x0.projectId,
      h: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      hB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float64Array) return 1;
        return 2;
      },
      hC: (a, i) => a[i],
      hD: (x0,x1,x2) => x0.addEventListener(x1,x2),
      hE: x0 => x0.preventDefault(),
      hF: x0 => x0.hostElement,
      hG: (x0,x1) => x0.replaceWith(x1),
      hH: x0 => x0.iterator,
      hI: (x0,x1,x2,x3) => x0.removeEventListener(x1,x2,x3),
      hJ: x0 => x0.decode(),
      hK: (x0,x1,x2,x3) => x0.drawImage(x1,x2,x3),
      hL: x0 => x0.apiKey,
      i: x0 => new Promise(x0),
      iB: Function.prototype.call.bind(DataView.prototype.setFloat64),
      iC: a => a.length,
      iD: x0 => x0.hasFocus(),
      iE: x0 => x0.parent,
      iF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      iG: (x0,x1) => { x0.type = x1 },
      iH: () => globalThis.Symbol,
      iI: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      iJ: (x0,x1) => { x0.decoding = x1 },
      iK: x0 => x0.format,
      iL: x0 => x0.options,
      j: (x0,x1,x2) => x0.call(x1,x2),
      jB: (t, s) => t.set(s),
      jC: (x0,x1) => x0.test(x1),
      jD: x0 => x0.relatedTarget,
      jE: x0 => x0.timeStamp,
      jF: x0 => ({runApp: x0}),
      jG: (x0,x1) => { x0.className = x1 },
      jH: (x0,x1) => new Intl.Segmenter(x0,x1),
      jI: (o, t) => typeof o === t,
      jJ: (x0,x1) => { x0.crossOrigin = x1 },
      jK: (a, l) => a.length = l,
      jL: x0 => x0.name,
      k: (constructor, args) => {
        const factoryFunction = constructor.bind.apply(
            constructor, [null, ...args]);
        return new factoryFunction();
      },
      kB: Function.prototype.call.bind(DataView.prototype.setFloat32),
      kC: x0 => x0.userAgent,
      kD: x0 => x0.shiftKey,
      kE: (x0,x1) => x0.hasAttribute(x1),
      kF: () => Date.now(),
      kG: (x0,x1) => { x0.tabIndex = x1 },
      kH: x0 => x0.Segmenter,
      kI: x0 => x0.data,
      kJ: (x0,x1) => x0.createObjectURL(x1),
      kK: x0 => ({text: x0}),
      kL: x0 => globalThis.firebase_core.getApp(x0),
      l: x0 => new Array(x0),
      lB: Function.prototype.call.bind(DataView.prototype.getFloat32),
      lC: x0 => x0.navigator,
      lD: (decoder, codeUnits) => decoder.decode(codeUnits),
      lE: x0 => x0.buttons,
      lF: () => typeof dartUseDateNowForTicks !== "undefined",
      lG: (x0,x1) => { x0.name = x1 },
      lH: x0 => x0.buffer,
      lI: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      lJ: x0 => x0.URL,
      lK: (x0,x1) => x0.share(x1),
      lL: x0 => x0.close(),
      m: o => [o],
      mB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float32Array) return 1;
        return 2;
      },
      mC: Function.prototype.call.bind(String.prototype.toLowerCase),
      mD: () => new TextDecoder("utf-8", {fatal: true}),
      mE: x0 => x0.ctrlKey,
      mF: () => 1000 * performance.now(),
      mG: (x0,x1) => { x0.placeholder = x1 },
      mH: x0 => x0.wasmMemory,
      mI: (x0,x1,x2) => x0.close(x1,x2),
      mJ: x0 => new Blob(x0),
      mK: () => globalThis.navigator,
      mL: x0 => x0.disconnect(),
      n: (o0, o1) => [o0, o1],
      nB: Function.prototype.call.bind(DataView.prototype.getUint32),
      nC: Object.is,
      nD: () => new TextDecoder("utf-8", {fatal: false}),
      nE: x0 => x0.y,
      nF: Function.prototype.call.bind(DataView.prototype.getBigInt64),
      nG: (x0,x1) => { x0.autocomplete = x1 },
      nH: () => globalThis.window._flutter_skwasmInstance,
      nI: (x0,x1) => x0.close(x1),
      nJ: x0 => x0.close(),
      nK: x0 => x0.hostElement,
      nL: (x0,x1) => { x0.src = x1 },
      o: (o0, o1, o2) => [o0, o1, o2],
      oB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint32Array) return 1;
        return 2;
      },
      oC: x0 => x0.vendor,
      oD: (a, i, v) => a[i] = v,
      oE: x0 => x0.x,
      oF: Function.prototype.call.bind(DataView.prototype.setBigInt64),
      oG: (x0,x1) => { x0.name = x1 },
      oH: () => new TextDecoder(),
      oI: x0 => x0.close(),
      oJ: (x0,x1) => ({frameIndex: x0,completeFramesOnly: x1}),
      oK: x0 => x0.location,
      oL: x0 => x0.pause(),
      p: (o0, o1, o2, o3) => [o0, o1, o2, o3],
      pB: Function.prototype.call.bind(DataView.prototype.getInt32),
      pC: (x0,x1) => x0.createTextNode(x1),
      pD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI8ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      pE: x0 => x0.scrollTop,
      pF: (o, start, length) => new BigInt64Array(o.buffer, o.byteOffset + start, length),
      pG: (x0,x1) => { x0.placeholder = x1 },
      pH: x0 => x0.debugSkipFontRetryDelay,
      pI: (x0,x1) => x0.send(x1),
      pJ: (x0,x1) => x0.decode(x1),
      pK: (x0,x1) => x0.getModifierState(x1),
      pL: x0 => x0.currentTime,
      q: (x0,x1,x2) => { x0[x1] = x2 },
      qB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int32Array) return 1;
        return 2;
      },
      qC: (x0,x1) => { x0.id = x1 },
      qD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      qE: x0 => x0.offsetTop,
      qF: (x0,x1,x2,x3) => x0.pushState(x1,x2,x3),
      qG: (x0,x1) => { x0.action = x1 },
      qH: (x0,x1,x2) => x0.set(x1,x2),
      qI: x0 => x0.readyState,
      qJ: x0 => x0.displayHeight,
      qK: x0 => x0.metaKey,
      qL: (x0,x1) => { x0.currentTime = x1 },
      r: (o, p) => o[p],
      rB: o => o instanceof Uint16Array,
      rC: (x0,x1) => { x0.nonce = x1 },
      rD: x0 => x0.visibilityState,
      rE: x0 => x0.scrollLeft,
      rF: x0 => x0.history,
      rG: (x0,x1) => { x0.method = x1 },
      rH: x0 => x0.fontFallbackBaseUrl,
      rI: (x0,x1) => { x0.binaryType = x1 },
      rJ: x0 => x0.displayWidth,
      rK: x0 => x0.altKey,
      rL: (x0,x1) => { x0.loop = x1 },
      s: () => globalThis,
      sB: Function.prototype.call.bind(DataView.prototype.getUint16),
      sC: x0 => x0.nonce,
      sD: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      sE: x0 => x0.offsetLeft,
      sF: x0 => x0.search,
      sG: (x0,x1) => { x0.noValidate = x1 },
      sH: (handle) => clearInterval(handle),
      sI: x0 => new BroadcastChannel(x0),
      sJ: x0 => x0.duration,
      sK: x0 => x0.ctrlKey,
      sL: (x0,x1) => { x0.value = x1 },
      t: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      tB: o => o instanceof Int16Array,
      tC: () => globalThis.window.flutterConfiguration,
      tD: x0 => x0.disconnect(),
      tE: x0 => x0.offsetParent,
      tF: x0 => x0.location,
      tG: (x0,x1) => x0.removeAttribute(x1),
      tH: (ms, c) =>
      setInterval(() => dartInstance.exports.$invokeCallback(c), ms),
      tI: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      tJ: x0 => x0.image,
      tK: x0 => x0.isComposing,
      tL: x0 => x0.gain,
      u: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      uB: Function.prototype.call.bind(DataView.prototype.getInt16),
      uC: (x0,x1) => x0.attachShadow(x1),
      uD: x0 => new Intl.Locale(x0),
      uE: (o, p, r) => o.replace(p, () => r),
      uF: x0 => x0.pathname,
      uG: x0 => x0.isConnected,
      uH: () => Date.now(),
      uI: x0 => x0.close(),
      uJ: (x0,x1,x2,x3,x4) => ({type: x0,data: x1,premultiplyAlpha: x2,colorSpaceConversion: x3,preferAnimation: x4}),
      uK: x0 => x0.code,
      uL: x0 => x0.resume(),
      v: (x0,x1) => ({addView: x0,removeView: x1}),
      vB: o => o instanceof Uint8ClampedArray,
      vC: (x0,x1) => x0.createElement(x1),
      vD: x0 => x0.region,
      vE: (o, p, r) => o.replaceAll(p, () => r),
      vF: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      vG: x0 => x0.click(),
      vH: () => {
        return typeof process != "undefined" &&
               Object.prototype.toString.call(process) == "[object process]" &&
               process.platform == "win32"
      },
      vI: (x0,x1) => x0.postMessage(x1),
      vJ: x0 => new window.ImageDecoder(x0),
      vK: x0 => x0.repeat,
      vL: x0 => x0.play(),
      w: (l, r) => l === r,
      wB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint8Array) return 1;
        return 2;
      },
      wC: x0 => x0.scale,
      wD: x0 => x0.script,
      wE: x0 => x0.deltaMode,
      wF: o => {
        const proto = Object.getPrototypeOf(o);
        return proto === Object.prototype || proto === null;
      },
      wG: (x0,x1) => x0.getElementsByClassName(x1),
      wH: () => {
        // On browsers return `globalThis.location.href`
        if (globalThis.location != null) {
          return globalThis.location.href;
        }
        return null;
      },
      wI: (x0,x1) => { x0.onmessage = x1 },
      wJ: x0 => x0.name,
      wK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      wL: x0 => x0.state,
      x: x0 => x0.random(),
      xB: Function.prototype.call.bind(DataView.prototype.setInt32),
      xC: x0 => x0.visualViewport,
      xD: x0 => x0.language,
      xE: x0 => x0.deltaY,
      xF: o => Object.keys(o),
      xG: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      xH: () => new AbortController(),
      xI: (o, p) => p in o,
      xJ: x0 => x0.repetitionCount,
      xK: x0 => x0.userAgent,
      xL: () => new AudioContext(),
      y: () => globalThis.Math,
      yB: Function.prototype.call.bind(DataView.prototype.setUint32),
      yC: x0 => x0.devicePixelRatio,
      yD: x0 => x0.languages,
      yE: x0 => x0.deltaX,
      yF: x0 => x0.state,
      yG: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF64ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      yH: (x0,x1,x2,x3,x4,x5) => ({method: x0,headers: x1,body: x2,credentials: x3,redirect: x4,signal: x5}),
      yI: x0 => x0.groups,
      yJ: x0 => x0.frameCount,
      yK: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      yL: (x0,x1) => x0.createMediaElementSource(x1),
      z: (x0,x1) => x0.prepend(x1),
      zB: Function.prototype.call.bind(DataView.prototype.setInt16),
      zC: x0 => x0.height,
      zD: (x0,x1) => x0.observe(x1),
      zE: x0 => x0.wheelDeltaY,
      zF: x0 => x0.hash,
      zG: (x0,x1) => x0.dispatchEvent(x1),
      zH: (x0,x1) => globalThis.fetch(x0,x1),
      zI: x0 => new WeakRef(x0),
      zJ: x0 => x0.selectedTrack,
      zK: (x0,x1) => x0.key(x1),
      zL: x0 => x0.createGain(),

    };

    const baseImports = {
      _: dart2wasm,
      Math: Math,
      Date: Date,
      Object: Object,
      Array: Array,
      Reflect: Reflect,
      WebAssembly: {
        JSTag: WebAssembly.JSTag,
      },
      "": new Proxy({}, { get(_, prop) { return prop; } }),

    };

    const jsStringPolyfill = {
      "charCodeAt": (s, i) => s.charCodeAt(i),
      "compare": (s1, s2) => {
        if (s1 < s2) return -1;
        if (s1 > s2) return 1;
        return 0;
      },
      "concat": (s1, s2) => s1 + s2,
      "equals": (s1, s2) => s1 === s2,
      "fromCharCode": (i) => String.fromCharCode(i),
      "length": (s) => s.length,
      "substring": (s, a, b) => s.substring(a, b),
      "fromCharCodeArray": (a, start, end) => {
        if (end <= start) return '';

        const read = dartInstance.exports.$wasmI16ArrayGet;
        let result = '';
        let index = start;
        const chunkLength = Math.min(end - index, 500);
        let array = new Array(chunkLength);
        while (index < end) {
          const newChunkLength = Math.min(end - index, 500);
          for (let i = 0; i < newChunkLength; i++) {
            array[i] = read(a, index++);
          }
          if (newChunkLength < chunkLength) {
            array = array.slice(0, newChunkLength);
          }
          result += String.fromCharCode(...array);
        }
        return result;
      },
      "intoCharCodeArray": (s, a, start) => {
        if (s === '') return 0;

        const write = dartInstance.exports.$wasmI16ArraySet;
        for (var i = 0; i < s.length; ++i) {
          write(a, start++, s.charCodeAt(i));
        }
        return s.length;
      },
      "test": (s) => typeof s == "string",
    };


    

    dartInstance = await WebAssembly.instantiate(this.module, {
      ...baseImports,
      ...additionalImports,
      
      "wasm:js-string": jsStringPolyfill,
    });

    return new InstantiatedApp(this, dartInstance);
  }
}

class InstantiatedApp {
  constructor(compiledApp, instantiatedModule) {
    this.compiledApp = compiledApp;
    this.instantiatedModule = instantiatedModule;
  }

  // Call the main function with the given arguments.
  invokeMain(...args) {
    this.instantiatedModule.exports.$invokeMain(args);
  }
}
