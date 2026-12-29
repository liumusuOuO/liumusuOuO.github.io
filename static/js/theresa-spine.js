/* 左下角：官方 Spine 动态立绘「特蕾西娅 · 追悼」
   需要 /vendor/spine-webgl-3.8.js 先加载。
   素材：/spine/theresa/theresa.{skel,atlas,png}  © 鹰角网络（提取自 Ark-Models） */
(function () {
  'use strict';

  var root = document.getElementById('theresa-spine');
  var canvas = document.getElementById('theresa-spine-canvas');
  if (!root || !canvas || typeof spine === 'undefined') return;

  var gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true })
        || canvas.getContext('experimental-webgl', { alpha: true, premultipliedAlpha: true });
  if (!gl) return; // 无 WebGL 的环境直接不显示，不报错

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 取景窗口（Spine 世界坐标，y 向上）：完整立绘，不裁剪。
     即 setup pose 的全幅 bounds：x[-771.8, 859.2] × y[-225.9, 1734.1]。
     画面宽高比 1631:1960，CSS 里 aspect-ratio 与此保持一致。 */
  var VIEW = { x: -771.8, y: -225.9, width: 1631, height: 1960 };

  var shader, batcher, mvp, skeletonRenderer, assets;
  var skeleton = null, state = null, bounds = null;
  var last = 0, rafId = 0;

  function setupRenderer() {
    shader = spine.webgl.Shader.newTwoColoredTextured(gl);
    batcher = new spine.webgl.PolygonBatcher(gl);
    mvp = new spine.webgl.Matrix4();
    skeletonRenderer = new spine.webgl.SkeletonRenderer(gl);
    assets = new spine.webgl.AssetManager(gl, '/spine/theresa/');
    assets.loadTextureAtlas('theresa.atlas');
    assets.loadBinary('theresa.skel');
  }

  function onLoaded() {
    if (!assets.isLoadingComplete()) { requestAnimationFrame(onLoaded); return; }
    if (assets.hasErrors && assets.hasErrors()) { return; }
    try {
      var atlas = assets.get('theresa.atlas');
      var atlasLoader = new spine.AtlasAttachmentLoader(atlas);
      var binary = new spine.SkeletonBinary(atlasLoader);
      var data = binary.readSkeletonData(assets.get('theresa.skel'));

      skeleton = new spine.Skeleton(data);
      var skinNames = data.skins.map(function (s) { return s.name; });
      if (skinNames.indexOf('default') >= 0) skeleton.setSkinByName('default');
      else if (skinNames.length) skeleton.setSkinByName(skinNames[0]);

      skeleton.setToSetupPose();
      skeleton.updateWorldTransform();
      var offset = new spine.Vector2(), size = new spine.Vector2();
      skeleton.getBounds(offset, size, []);
      bounds = { offset: offset, size: size };

      var stateData = new spine.AnimationStateData(data);
      state = new spine.AnimationState(stateData);

      // 入场：Start 播一遍，然后接 Idle 循环；没有 Start 就直接 Idle
      var names = data.animations.map(function (a) { return a.name; });
      var idle = names.indexOf('Idle') >= 0 ? 'Idle' : names[0];
      if (!reduceMotion && names.indexOf('Start') >= 0) {
        state.setAnimation(0, 'Start', false);
        state.addAnimation(0, idle, true, 0);
      } else if (idle) {
        state.setAnimation(0, idle, true);
      }

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

      resize();
      last = Date.now() / 1000;
      root.classList.add('is-ready');

      if (reduceMotion) {
        state.update(0);
        state.apply(skeleton);
        skeleton.updateWorldTransform();
        draw();
      } else {
        rafId = requestAnimationFrame(render);
      }
    } catch (e) {
      /* 渲染失败就安静隐藏，不影响正文 */
    }
  }

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (!w || !h) return;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    var scale = Math.min(canvas.width / VIEW.width, canvas.height / VIEW.height);
    var vw = canvas.width / scale, vh = canvas.height / scale;
    var cx = VIEW.x + VIEW.width / 2, cy = VIEW.y + VIEW.height / 2;
    mvp.ortho2d(cx - vw / 2, cy - vh / 2, vw, vh);
    gl.viewport(0, 0, canvas.width, canvas.height);
  }

  function draw() {
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    shader.bind();
    shader.setUniformi(spine.webgl.Shader.SAMPLER, 0);
    shader.setUniform4x4f(spine.webgl.Shader.MVP_MATRIX, mvp.values);
    batcher.begin(shader);
    skeletonRenderer.premultipliedAlpha = true;
    skeletonRenderer.draw(batcher, skeleton);
    batcher.end();
    shader.unbind();
  }

  function render() {
    rafId = requestAnimationFrame(render);
    var now = Date.now() / 1000;
    var delta = now - last; last = now;
    if (delta > 0.1) delta = 0.1; // 切回标签页时不跳帧

    resize();
    state.update(delta);
    state.apply(skeleton);
    skeleton.updateWorldTransform();
    draw();
  }

  window.addEventListener('resize', function () {
    if (!bounds) return;
    resize();
    if (reduceMotion && skeleton) {
      state.update(0);
      state.apply(skeleton);
      skeleton.updateWorldTransform();
      draw();
    }
  });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    } else if (bounds && !reduceMotion && !rafId) {
      last = Date.now() / 1000;
      rafId = requestAnimationFrame(render);
    }
  });

  setupRenderer();
  onLoaded();
})();
