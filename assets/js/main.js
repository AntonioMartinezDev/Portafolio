/* =========================================================
   Antonio Martínez — Portafolio 2027
   Menú móvil · demo Cuenta Clara · luz en tarjetas · fondo WebGL
   ========================================================= */
(() => {
  'use strict';

  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const themeToggle = document.getElementById('theme-toggle');
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  let themeValue = root.dataset.theme === 'light' ? 1 : 0;

  /* ---------- Cabecera, progreso y menú móvil ---------- */
  const header = document.querySelector('[data-header]');
  const progressBar = document.getElementById('progress-bar');
  const menuBtn = document.querySelector('.menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');

  function closeMenu() {
    if (!menuBtn || !mobileMenu || mobileMenu.hidden) return;
    mobileMenu.hidden = true;
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Abrir menú');
    document.body.classList.remove('menu-open');
  }

  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', () => {
      const open = mobileMenu.hidden;
      mobileMenu.hidden = !open;
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      document.body.classList.toggle('menu-open', open);
      if (open) {
        const first = mobileMenu.querySelector('a');
        if (first) first.focus({ preventScroll: true });
      }
    });
    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !mobileMenu.hidden) {
        closeMenu();
        menuBtn.focus({ preventScroll: true });
      }
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 980) closeMenu();
    });
  }

  let scrollTicking = false;
  function onScroll() {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(() => {
      scrollTicking = false;
      const y = window.scrollY || 0;
      if (header) header.classList.toggle('is-scrolled', y > 24);
      if (progressBar) {
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, y / max))})`;
      }
      if (onPageScroll) onPageScroll(y);
    });
  }
  let onPageScroll = null;
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Demo interactiva: Cuenta Clara ---------- */
  const phone = document.querySelector('.phone');
  const tabs = Array.from(document.querySelectorAll('.app-tab'));
  const panels = Array.from(document.querySelectorAll('.app-screen'));

  function selectTab(tab, moveFocus = false) {
    const name = tab.dataset.tab;
    tabs.forEach((item) => {
      const active = item === tab;
      item.setAttribute('aria-selected', String(active));
      item.tabIndex = active ? 0 : -1;
    });
    panels.forEach((panel) => {
      panel.hidden = panel.dataset.appScreen !== name;
    });
    if (moveFocus) tab.focus({ preventScroll: true });
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', (event) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      let next = index;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      selectTab(tabs[next], true);
    });
  });

  const swatches = Array.from(document.querySelectorAll('.swatch'));
  swatches.forEach((swatch) => {
    swatch.addEventListener('click', () => {
      if (!phone) return;
      const palette = swatch.dataset.palette;
      phone.dataset.appPalette = palette;
      swatches.forEach((item) => item.setAttribute('aria-pressed', String(item === swatch)));
    });
  });

  /* ---------- Luz que sigue al puntero en las tarjetas ---------- */
  document.querySelectorAll('.project').forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch') return;
      const rect = card.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      card.style.setProperty('--mx', `${x.toFixed(1)}%`);
      card.style.setProperty('--my', `${y.toFixed(1)}%`);
    });
  });

  /* ---------- Fondo WebGL ---------- */
  const canvas = document.getElementById('bg-shader');
  const motionToggle = document.getElementById('motion-toggle');
  const motionLabel = motionToggle ? motionToggle.querySelector('.motion-toggle__label') : null;

  let paused = reduceMotion.matches;
  let shader = null;

  const VERT = `
    attribute vec2 a_pos;
    void main() {
      gl_Position = vec4(a_pos, 0.0, 1.0);
    }
  `;

  const FRAG = `
    precision highp float;
    uniform vec2 u_res;
    uniform float u_time;
    uniform vec2 u_mouse;
    uniform float u_scroll;
    uniform float u_theme;

    float hash(vec2 p) {
      p = fract(p * vec2(123.34, 456.21));
      p += dot(p, p + 45.32);
      return fract(p.x * p.y);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }

    float fbm(vec2 p) {
      float v = 0.0;
      float a = 0.5;
      mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
      for (int i = 0; i < 4; i++) {
        v += a * noise(p);
        p = rot * p * 2.02 + 17.0;
        a *= 0.5;
      }
      return v;
    }

    void main() {
      vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
      vec2 p = uv * 1.55;
      p.x += u_scroll * 0.55;
      p += u_mouse * 0.22;

      float t = u_time * 0.055;

      vec2 q = vec2(
        fbm(p + vec2(0.0, -t * 1.25)),
        fbm(p + vec2(5.2, t * 1.1) + 1.8)
      );
      vec2 r = vec2(
        fbm(p + 1.9 * q + vec2(1.7, 9.2) + t * 0.9),
        fbm(p + 1.9 * q + vec2(8.3, 2.8) - t * 0.75)
      );
      float f = fbm(p + 2.1 * r);

      float poolA = smoothstep(0.22, 0.95, f);
      float poolB = smoothstep(0.28, 0.95, fbm(p * 1.45 + r * 1.2 + vec2(t * 1.3, -t * 0.8)));
      float poolC = smoothstep(0.22, 0.92, q.x * 0.65 + r.y * 0.62);

      float warp = f * 2.3 + r.x * 1.7 - r.y * 1.05;
      float bandA = sin(warp * 6.2831 + uv.y * 3.4 + t * 2.4);
      float bandB = sin(warp * 9.0 - uv.y * 4.2 - t * 1.6 + q.y * 2.6);
      float ribbonA = smoothstep(0.55, 0.96, bandA) * smoothstep(0.34, 0.9, f + 0.06 * uv.x);
      float ribbonB = smoothstep(0.74, 0.99, bandB) * smoothstep(0.42, 0.92, poolC);
      float bandC = sin(warp * 4.6 + uv.x * 2.2 - t * 1.8);
      float ribbonC = smoothstep(0.7, 0.98, bandC) * smoothstep(0.44, 0.9, poolA);
      float lines = smoothstep(0.9, 1.0, 0.5 + 0.5 * sin((f * 8.5 + q.x * 2.6 + uv.y * 2.0 + t * 1.0) * 6.2831));
      float md = length(uv - u_mouse);

      // Tema oscuro
      vec3 deepBlue = vec3(0.02, 0.10, 0.46);
      vec3 blue = vec3(0.0, 0.36, 1.0);
      vec3 lightBlue = vec3(0.32, 0.58, 1.0);
      vec3 ember = vec3(0.95, 0.34, 0.13);
      vec3 ice = vec3(0.78, 0.9, 1.0);

      vec3 colDark = vec3(0.010, 0.016, 0.032);
      colDark += deepBlue * poolC * 0.68;
      colDark += blue * poolB * 0.22;
      colDark += lightBlue * pow(poolB, 3.0) * 0.22;
      colDark += ember * pow(poolA, 3.2) * 0.18;
      colDark += mix(lightBlue, ice, 0.35 + 0.25 * sin(uv.x * 1.4 + t * 1.8)) * ribbonA * 0.5;
      colDark += blue * ribbonB * 0.46;
      colDark += ember * ribbonC * 0.16;
      colDark += vec3(0.72, 0.86, 1.0) * lines * 0.055;
      colDark += vec3(0.3, 0.6, 1.0) * exp(-md * 2.5) * 0.095;
      colDark += ember * u_scroll * 0.12 * exp(-length(uv - vec2(-0.15, 0.25)) * 1.7);
      colDark *= mix(0.54, 1.0, smoothstep(-1.05, 0.28, uv.x));
      colDark *= 1.0 - 0.42 * smoothstep(0.35, 1.2, length(uv));
      colDark *= 1.05;
      colDark += (hash(gl_FragCoord.xy + fract(u_time) * 97.0) - 0.5) * 0.028;
      colDark = colDark / (1.0 + colDark * 0.5);

      // Tema claro: acuarela azul sobre blanco
      vec3 colLight = vec3(0.952, 0.968, 0.994);
      float washBlue = clamp(poolC * 0.72 + poolB * 0.25, 0.0, 1.0);
      colLight = mix(colLight, colLight * vec3(0.62, 0.81, 1.0), washBlue);
      float washDeep = clamp(ribbonB * 0.42 + ribbonA * 0.3, 0.0, 1.0);
      colLight = mix(colLight, vec3(0.08, 0.42, 0.98), washDeep);
      colLight = mix(colLight, vec3(0.44, 0.68, 1.0), ribbonA * 0.24);
      colLight = mix(colLight, vec3(0.94, 0.57, 0.36), ribbonC * 0.16);
      colLight = mix(colLight, colLight * vec3(0.60, 0.79, 1.0), lines * 0.55);
      colLight = mix(colLight, colLight * vec3(0.72, 0.86, 1.0), pow(poolA, 3.2) * 0.35);
      colLight -= vec3(0.06, 0.10, 0.17) * exp(-md * 2.5) * 0.22;
      colLight = mix(colLight, colLight * vec3(0.86, 0.91, 0.98), smoothstep(0.42, 1.2, length(uv)));
      colLight += (hash(gl_FragCoord.xy + fract(u_time) * 97.0) - 0.5) * 0.014;

      vec3 col = mix(colDark, colLight, clamp(u_theme, 0.0, 1.0));
      gl_FragColor = vec4(col, 1.0);
    }
  `;

  function failShader() {
    root.classList.remove('has-shader');
    root.classList.add('no-shader');
  }

  function createRenderer() {
    if (!canvas) return null;
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' })
      || canvas.getContext('experimental-webgl');
    if (!gl) return null;

    function compile(type, source) {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    }

    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return null;

    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(program, 'a_pos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uniforms = {
      res: gl.getUniformLocation(program, 'u_res'),
      time: gl.getUniformLocation(program, 'u_time'),
      mouse: gl.getUniformLocation(program, 'u_mouse'),
      scroll: gl.getUniformLocation(program, 'u_scroll'),
      theme: gl.getUniformLocation(program, 'u_theme')
    };

    return { gl, uniforms };
  }

  const renderer = createRenderer();

  if (!renderer) {
    failShader();
  } else {
    const gl = renderer.gl;
    let rafId = 0;
    const state = {
      w: 1,
      h: 1,
      time: 16,
      mouseX: 0,
      mouseY: 0,
      targetX: 0,
      targetY: 0,
      hasPointer: false,
      scroll: 0,
      last: 0
    };

    function resize() {
      const cssW = Math.max(1, window.innerWidth);
      const cssH = Math.max(1, window.innerHeight);
      const scale = cssW < 720 ? 0.55 : 0.68;
      const w = Math.max(1, Math.round(cssW * scale));
      const h = Math.max(1, Math.round(cssH * scale));
      if (w === state.w && h === state.h) return;
      state.w = w;
      state.h = h;
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
      draw();
    }

    function draw() {
      gl.uniform2f(renderer.uniforms.res, state.w, state.h);
      gl.uniform1f(renderer.uniforms.time, state.time);
      gl.uniform2f(renderer.uniforms.mouse, state.mouseX, state.mouseY);
      gl.uniform1f(renderer.uniforms.scroll, state.scroll);
      gl.uniform1f(renderer.uniforms.theme, themeValue);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      root.classList.add('has-shader');
      root.classList.remove('no-shader');
    }

    function frame(now) {
      if (paused) return;
      if (!state.last) state.last = now;
      const dt = Math.min(0.05, (now - state.last) / 1000);
      state.last = now;
      state.time += dt;

      if (!state.hasPointer) {
        state.targetX = Math.sin(state.time * 0.12) * 0.32;
        state.targetY = Math.cos(state.time * 0.09) * 0.16;
      }
      state.mouseX += (state.targetX - state.mouseX) * 0.055;
      state.mouseY += (state.targetY - state.mouseY) * 0.055;

      draw();
      rafId = requestAnimationFrame(frame);
    }

    function start() {
      if (rafId) return;
      state.last = 0;
      rafId = requestAnimationFrame(frame);
    }

    function stop() {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
    }

    window.addEventListener('pointermove', (event) => {
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      state.hasPointer = true;
      state.targetX = (event.clientX - w / 2) / h;
      state.targetY = (h / 2 - event.clientY) / h;
    }, { passive: true });

    let resizeTicking = false;
    window.addEventListener('resize', () => {
      if (resizeTicking) return;
      resizeTicking = true;
      requestAnimationFrame(() => {
        resizeTicking = false;
        resize();
      });
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        stop();
      } else if (!paused) {
        state.last = 0;
        start();
      }
    });

    canvas.addEventListener('webglcontextlost', (event) => {
      event.preventDefault();
      stop();
      failShader();
    });

    shader = {
      start,
      stop,
      draw,
      setScroll(value) {
        state.scroll = value;
      }
    };

    resize();
    if (!paused) start();

    let lastScrollY = -1;
    onPageScroll = (y) => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const value = Math.min(1, Math.max(0, y / max));
      state.scroll = value;
      if (paused && lastScrollY !== y) draw();
      lastScrollY = y;
    };
  }

  /* ---------- Control de movimiento ---------- */
  function syncMotionUI() {
    root.dataset.motion = paused ? 'paused' : 'on';
    if (!motionToggle) return;
    motionToggle.setAttribute('aria-pressed', String(paused));
    if (motionLabel) motionLabel.textContent = paused ? 'Reanudar fondo' : 'Pausar fondo';
  }

  if (motionToggle) {
    motionToggle.addEventListener('click', () => {
      paused = !paused;
      syncMotionUI();
      if (!shader) return;
      if (paused) {
        shader.stop();
        shader.draw();
      } else {
        shader.start();
      }
    });
  }

  /* ---------- Tema claro / oscuro ---------- */
  function applyTheme(theme, persist = true) {
    const next = theme === 'light' ? 'light' : 'dark';
    root.dataset.theme = next;
    themeValue = next === 'light' ? 1 : 0;
    if (themeMeta) themeMeta.setAttribute('content', next === 'light' ? '#F4F7FC' : '#05070D');
    if (themeToggle) {
      themeToggle.setAttribute('aria-label', next === 'light' ? 'Cambiar a tema oscuro' : 'Cambiar a tema claro');
    }
    if (persist) {
      try { localStorage.setItem('am-theme', next); } catch (error) { /* sin almacenamiento */ }
    }
    if (shader && paused) shader.draw();
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      applyTheme(root.dataset.theme === 'light' ? 'dark' : 'light');
    });
  }
  applyTheme(root.dataset.theme === 'light' ? 'light' : 'dark', false);

  syncMotionUI();
  reduceMotion.addEventListener('change', (event) => {
    if (event.matches) {
      paused = true;
      syncMotionUI();
      if (shader) {
        shader.stop();
        shader.draw();
      }
    }
  });
  onScroll();
})();
