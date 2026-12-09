const world = document.querySelector('[data-studio-world]');
if (world) mountStudioWorld(world);

function mountStudioWorld(section) {
  const canvas = section.querySelector('[data-world-canvas]');
  const context = canvas.getContext('2d', { alpha: false });
  const steps = [...section.querySelectorAll('[data-scene-step]')];
  const links = [...section.querySelectorAll('.world-nav a')];
  const sceneNav = section.querySelector('.world-nav');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const quickContact = document.querySelector('.studio-quick-contact');
  const projectList = document.querySelector('#mais-projetos');

  if (quickContact && projectList && 'IntersectionObserver' in window) {
    let overProjects = false;
    let overSceneNav = false;
    const syncShortcut = () => { quickContact.hidden = overProjects || overSceneNav; };
    const contactObserver = new IntersectionObserver(([entry]) => {
      overProjects = entry.isIntersecting;
      syncShortcut();
    });
    const sceneNavObserver = new IntersectionObserver(([entry]) => {
      overSceneNav = entry.isIntersecting;
      syncShortcut();
    }, { rootMargin: '-78% 0px 0px' });
    contactObserver.observe(projectList);
    sceneNavObserver.observe(sceneNav);
  }
  if (!context) return;

  const palette = {
    dark: '#201e1a', wall: '#34302a', beam: '#554b3d', edge: '#8d7d64',
    floor: '#403a30', stone: '#807461', sand: '#b0a089', paper: '#ded1b5',
    shadow: '#26231d', rail: '#665b4a', accent: '#2447ba', brass: '#aa987a',
  };
  const path = [
    { x: -.71, y: 1.69, z: -.42, yaw: -.09, pitch: .042 },
    { x: .98, y: 1.72, z: 8.9, yaw: .09, pitch: .045 },
    { x: -.54, y: 1.75, z: 19.8, yaw: -.04, pitch: .05 },
  ];
  const geometry = [];
  const grain = makeGrain();
  let size = { width: 0, height: 0, pixelRatio: 1 };
  let markers = [];
  let currentScene = -1;
  let visible = true;
  let frame = 0;

  function face(vertices, color, image) {
    geometry.push({ vertices, color, image });
  }

  function box(x, y, z, w, h, d, colors) {
    const a = [x, y, z], b = [x + w, y, z], c = [x + w, y + h, z], e = [x, y + h, z];
    const aBack = [x, y, z + d], bBack = [x + w, y, z + d], cBack = [x + w, y + h, z + d], eBack = [x, y + h, z + d];
    face([a, b, c, e], colors[0]);
    face([b, bBack, cBack, c], colors[1]);
    face([aBack, a, e, eBack], colors[2]);
    face([e, c, cBack, eBack], colors[3]);
  }

  function ground(x, z, width, depth, color, height = 0) {
    face([[x, height, z], [x + width, height, z], [x + width, height, z + depth], [x, height, z + depth]], color);
  }

  function makeGrain() {
    const tile = document.createElement('canvas');
    tile.width = tile.height = 96;
    const texture = tile.getContext('2d');
    if (!texture) return null;
    const pixels = texture.createImageData(tile.width, tile.height);
    let seed = 19;
    for (let index = 0; index < pixels.data.length; index += 4) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const value = 87 + (seed >>> 25);
      pixels.data[index] = pixels.data[index + 1] = pixels.data[index + 2] = value;
      pixels.data[index + 3] = 255;
    }
    texture.putImageData(pixels, 0, 0);
    return context.createPattern(tile, 'repeat');
  }

  function poster(x, y, z, width, height, source) {
    const image = new Image();
    image.decoding = 'async';
    image.addEventListener('load', schedule, { once: true });
    image.src = source;
    face([[x, y + height, z], [x + width, y + height, z], [x + width, y, z], [x, y, z]], null, image);
  }

  function studioMark(x, y, z, width) {
    const outlines = [
      [[214, 204], [402, 0], [482, 0], [294, 204]],
      [[249, 0], [282, 0], [296, 3], [308, 14], [460, 204], [385, 204], [271, 58], [236, 18]],
      [[0, 0], [78, 0], [157, 105], [232, 8], [241, 2], [249, 0], [282, 0], [296, 3], [308, 14], [157, 204]],
    ];
    const scale = width / 482;
    for (const outline of outlines) {
      face(outline.map(([u, v]) => [x + u * scale, y + (204 - v) * scale, z]), palette.paper);
    }
  }

  const stone = [palette.stone, palette.wall, palette.beam, palette.sand];
  const sandstone = [palette.sand, palette.beam, palette.stone, palette.paper];
  const darkStone = [palette.beam, palette.dark, palette.wall, palette.edge];

  for (let z = -3; z < 43; z += 2) {
    ground(-5.4, z, 10.8, 1.995, z % 4 === 1 ? palette.floor : palette.wall);
    ground(-4.3, z, .025, 1.99, palette.rail, .01);
    ground(4.3, z, .025, 1.99, palette.rail, .01);
    ground(-1.63, z, .012, 1.99, palette.rail, .01);
    ground(1.63, z, .012, 1.99, palette.rail, .01);
    ground(-5.1, z + .015, 10.2, .014, palette.rail, .01);
  }

  for (const z of [4.7, 11.8, 19.6, 27.4, 35.2]) {
    box(-4.8, 0, z, .64, 4.3, .9, stone);
    box(4.16, 0, z, .64, 4.3, .9, darkStone);
    box(-4.8, 4.12, z, 9.6, .46, .9, darkStone);
    box(-3.77, 3.86, z + .16, 7.54, .09, .16, sandstone);
    ground(-4.8, z + .9, 9.6, 1.35, palette.shadow, .016);
    ground(-3.1, z + 2.27, 3.16, 2.3, '#544b3d', .013);
    box(-5.05, .02, z + 1.15, .25, 3.63, 5.66, darkStone);
    box(4.83, .02, z + 1.15, .23, 3.63, 5.66, darkStone);
  }

  box(-3.82, 0, 6.3, 2.96, .34, 1.05, darkStone);
  box(-3.56, .34, 6.47, 2.48, 2.39, .24, [palette.dark, palette.rail, palette.beam, palette.edge]);
  studioMark(-3.29, 1.09, 6.27, 1.94);
  box(-.83, 0, 6.48, .13, 3.02, .19, [palette.accent, '#172975', palette.accent, '#7188de']);
  box(2.13, 0, 7.68, 1.6, .72, .58, sandstone);
  box(2.72, .72, 7.65, .14, 1.65, .14, stone);
  box(2.34, 2.34, 7.6, 1.15, .14, .28, sandstone);

  box(1.07, 0, 14.9, 3.02, .28, 1.17, darkStone);
  box(1.19, .28, 15.05, 2.78, 2.20, .22, sandstone);
  poster(1.36, .53, 15.03, 2.44, 1.53, 'assets/images/projects/as-beauty-desktop-480.webp');
  box(-3.88, 0, 15.4, 1.51, 2.75, .58, stone);
  box(-3.48, .92, 15.36, .62, .044, .05, sandstone);
  box(-3.48, 1.13, 15.36, .38, .044, .05, sandstone);
  box(-3.48, 1.34, 15.36, .74, .044, .05, sandstone);
  box(-3.48, 1.55, 15.36, .53, .044, .05, sandstone);

  box(-2.65, 0, 26.2, 3.37, .32, 1.03, darkStone);
  box(-2.48, .32, 26.34, 3.03, 2.48, .19, sandstone);
  poster(-2.30, .56, 26.32, 2.67, 1.67, 'assets/images/projects/dra-siglena-desktop-480.webp');
  box(1.65, 0, 26.7, 1.78, 2.51, .49, stone);
  box(1.82, .26, 26.67, 1.44, 1.98, .08, darkStone);
  box(2.46, .29, 26.64, .075, 1.92, .06, [palette.accent, '#172975', palette.accent, '#7188de']);
  box(-5.2, 0, 39, 10.4, 4.8, 1, darkStone);

  function interpolate(from, to, amount) {
    return from + (to - from) * amount;
  }

  function cameraAt(progress) {
    const index = Math.min(Math.floor(progress), path.length - 2);
    const amount = progress - index;
    const eased = amount * amount * (3 - 2 * amount);
    return Object.fromEntries(Object.keys(path[index]).map(key => [
      key, interpolate(path[index][key], path[index + 1][key], eased),
    ]));
  }

  function toCamera([x, y, z], camera) {
    const dx = x - camera.x;
    const dy = y - camera.y;
    const dz = z - camera.z;
    const yawX = dx * camera.cosYaw - dz * camera.sinYaw;
    const yawZ = dx * camera.sinYaw + dz * camera.cosYaw;
    return [
      yawX,
      dy * camera.cosPitch + yawZ * camera.sinPitch,
      yawZ * camera.cosPitch - dy * camera.sinPitch,
    ];
  }

  function nearClip(vertices) {
    const near = .2;
    const clipped = [];
    for (let index = 0; index < vertices.length; index++) {
      const current = vertices[index];
      const previous = vertices.at(index - 1);
      const currentInView = current[2] >= near;
      const previousInView = previous[2] >= near;
      if (currentInView !== previousInView) {
        const edge = (near - previous[2]) / (current[2] - previous[2]);
        clipped.push([interpolate(previous[0], current[0], edge), interpolate(previous[1], current[1], edge), near]);
      }
      if (currentInView) clipped.push(current);
    }
    return clipped;
  }

  function project([x, y, z], lens) {
    return [size.width * .505 + x * lens / z, size.height * .44 - y * lens / z];
  }

  function drawPolygon(points) {
    context.beginPath();
    context.moveTo(...points[0]);
    points.slice(1).forEach(point => context.lineTo(...point));
    context.closePath();
  }

  function drawPoster(points, image) {
    const [a, b, , d] = points;
    context.save();
    context.clip();
    context.transform(
      (b[0] - a[0]) / image.naturalWidth, (b[1] - a[1]) / image.naturalWidth,
      (d[0] - a[0]) / image.naturalHeight, (d[1] - a[1]) / image.naturalHeight,
      a[0], a[1],
    );
    context.drawImage(image, 0, 0);
    context.restore();
  }

  function paint(progress) {
    const camera = cameraAt(progress);
    Object.assign(camera, {
      cosYaw: Math.cos(camera.yaw), sinYaw: Math.sin(camera.yaw),
      cosPitch: Math.cos(camera.pitch), sinPitch: Math.sin(camera.pitch),
    });
    const lens = Math.max(size.width * .76, size.height * .65);
    context.setTransform(size.pixelRatio, 0, 0, size.pixelRatio, 0, 0);
    const background = context.createLinearGradient(0, 0, 0, size.height);
    background.addColorStop(0, palette.dark);
    background.addColorStop(.66, palette.dark);
    background.addColorStop(1, palette.floor);
    context.fillStyle = background;
    context.fillRect(0, 0, size.width, size.height);

    const surfaces = [];
    for (const surface of geometry) {
      const space = surface.vertices.map(vertex => toCamera(vertex, camera));
      if (surface.image && (!surface.image.naturalWidth || space.some(vertex => vertex[2] < .2))) continue;
      const vertices = nearClip(space);
      if (vertices.length < 3) continue;
      surfaces.push({
        color: surface.color,
        image: surface.image,
        depth: vertices.reduce((sum, vertex) => sum + vertex[2], 0) / vertices.length,
        points: vertices.map(vertex => project(vertex, lens)),
      });
    }

    surfaces.sort((a, b) => b.depth - a.depth);
    for (const surface of surfaces) {
      drawPolygon(surface.points);
      if (surface.image) {
        drawPoster(surface.points, surface.image);
      } else {
        context.fillStyle = surface.color;
        context.fill();
      }
    }

    const falloff = context.createRadialGradient(
      size.width * .53, size.height * .42, 0,
      size.width * .53, size.height * .42, Math.hypot(size.width, size.height) * .55,
    );
    falloff.addColorStop(.4, '#18130c00');
    falloff.addColorStop(1, '#17130c66');
    context.fillStyle = falloff;
    context.fillRect(0, 0, size.width, size.height);
    const ceilingLight = context.createRadialGradient(
      size.width * .3, 0, 0, size.width * .3, 0, size.height * .8,
    );
    ceilingLight.addColorStop(0, '#eec79629');
    ceilingLight.addColorStop(1, '#eec79600');
    context.fillStyle = ceilingLight;
    context.fillRect(0, 0, size.width, size.height);
    if (grain) {
      context.save();
      context.globalCompositeOperation = 'soft-light';
      context.globalAlpha = .16;
      context.fillStyle = grain;
      context.fillRect(0, 0, size.width, size.height);
      context.restore();
    }
    canvas.setAttribute('data-painted', '');
  }

  function measure() {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.4, 1050 / width);
    if (width !== size.width || height !== size.height || pixelRatio !== size.pixelRatio) {
      size = { width, height, pixelRatio };
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
    }
    const scrollPadding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    markers = steps.map((step, index) => {
      if (index === 0) return 0;
      const margin = parseFloat(getComputedStyle(step).scrollMarginTop) || 0;
      const top = step.getBoundingClientRect().top + window.scrollY - margin - scrollPadding;
      return Math.max(top, 1);
    });
    schedule();
  }

  function draw() {
    frame = 0;
    if (!visible || document.hidden || !size.width || markers.length !== path.length) return;
    const scroll = window.scrollY;
    const first = scroll < markers[1];
    const start = first ? 0 : 1;
    const travel = (scroll - markers[start]) / Math.max(1, markers[start + 1] - markers[start]);
    const progress = start + Math.max(0, Math.min(1, travel));
    const active = Math.round(progress);
    if (active !== currentScene) {
      links[currentScene]?.removeAttribute('aria-current');
      links[active].setAttribute('aria-current', 'location');
      currentScene = active;
    }
    if (reducedMotion.matches) {
      canvas.removeAttribute('data-painted');
    } else {
      paint(progress);
    }
  }

  function schedule() {
    if (!frame && visible && !document.hidden) frame = requestAnimationFrame(draw);
  }

  const stage = section.querySelector('.world-stage');
  if ('IntersectionObserver' in window) {
    const stageObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    stageObserver.observe(stage);
  }
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(section);
  window.addEventListener('resize', measure, { passive: true });
  window.addEventListener('scroll', schedule, { passive: true });
  document.addEventListener('visibilitychange', schedule);
  reducedMotion.addEventListener('change', measure);
  document.fonts?.ready.then(measure);
  measure();
}
