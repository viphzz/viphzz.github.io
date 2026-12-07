/*
 * QBING · 贪吃蛇自动演示模块
 * 纯装饰：AI 自己寻路吃豆、撞墙自动重开，不接收任何用户输入。
 * 无外部依赖，主题 / 可见性 / 减少动态效果均跟随站点设置。
 */
(function () {
  "use strict";

  var canvas = document.getElementById("snakeCanvas");
  var scoreEl = document.getElementById("snakeScore");
  var bestEl = document.getElementById("snakeBest");
  var statusEl = document.getElementById("snakeStatus");
  var panel = document.querySelector(".playground-panel");
  if (!canvas || !scoreEl || !bestEl || !statusEl) return;

  var context = canvas.getContext("2d");
  if (!context) return;

  var GRID = 20;
  var CELL = 20;
  var SIZE = GRID * CELL; // 400
  var STEP_MS = 145;
  var CRASH_MS = 820;

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var DIRS = [
    { x: 1, y: 0 },
    { x: 0, y: 1 },
    { x: -1, y: 0 },
    { x: 0, y: -1 }
  ];

  var snake = [];
  var previous = [];
  var food = { x: 0, y: 0 };
  var direction = { x: 1, y: 0 };
  var score = 0;
  var best = 0;
  var crashed = false;
  var crashAt = 0;
  var lastStepAt = 0;
  var frameId = null;
  var visible = true;
  var lastFrameAt = 0;
  var pixelRatio = 0;
  var palette = getPalette();

  try {
    best = Math.max(0, parseInt(window.localStorage.getItem("qbing-snake-best") || "0", 10) || 0);
  } catch (error) {
    best = 0;
  }

  function getPalette() {
    var light = document.documentElement.dataset.theme === "light";
    return light ? {
      board: "#f6f9ff",
      boardEdge: "rgba(30,45,72,0.09)",
      grid: "rgba(30,45,72,0.055)",
      glow: "rgba(55,111,192,0.10)",
      head: "#087f7a",
      headGlow: "rgba(8,127,122,0.35)",
      bodyFrom: [8, 127, 122],
      bodyTo: [112, 83, 215],
      eye: "#f6f9ff",
      food: "#9b5d06",
      foodGlow: "rgba(155,93,6,0.28)",
      crash: "rgba(155,93,6,0.10)",
      text: "rgba(30,45,72,0.30)"
    } : {
      board: "#0a1020",
      boardEdge: "rgba(120,170,255,0.12)",
      grid: "rgba(150,190,255,0.055)",
      glow: "rgba(104,238,226,0.07)",
      head: "#68eee2",
      headGlow: "rgba(104,238,226,0.45)",
      bodyFrom: [104, 238, 226],
      bodyTo: [168, 148, 255],
      eye: "#070a12",
      food: "#ffc979",
      foodGlow: "rgba(255,201,121,0.35)",
      crash: "rgba(255,201,121,0.09)",
      text: "rgba(170,200,255,0.22)"
    };
  }

  function pad(value) {
    return String(value).padStart(2, "0");
  }

  function updateStats(state) {
    scoreEl.textContent = pad(score);
    bestEl.textContent = pad(best);
    statusEl.textContent = state;
  }

  function cellKey(x, y) {
    return y * GRID + x;
  }

  function placeFood() {
    var occupied = {};
    snake.forEach(function (segment) {
      occupied[cellKey(segment.x, segment.y)] = true;
    });

    var free = [];
    for (var y = 0; y < GRID; y += 1) {
      for (var x = 0; x < GRID; x += 1) {
        if (!occupied[cellKey(x, y)]) free.push({ x: x, y: y });
      }
    }

    if (!free.length) return false; // 满屏通关，交给调用方开新的一局。
    food = free[Math.floor(Math.random() * free.length)];
    return true;
  }

  function reset(keepStatus) {
    var startY = 9 + Math.floor(Math.random() * 3);
    snake = [
      { x: 7, y: startY },
      { x: 6, y: startY },
      { x: 5, y: startY },
      { x: 4, y: startY }
    ];
    previous = snake.map(function (segment) {
      return { x: segment.x, y: segment.y };
    });
    direction = { x: 1, y: 0 };
    score = 0;
    crashed = false;
    crashAt = 0;
    placeFood();
    updateStats(keepStatus ? "PERFECT" : "RUNNING");
  }

  function isBlocked(x, y, body) {
    if (x < 0 || y < 0 || x >= GRID || y >= GRID) return true;
    return body.some(function (segment) {
      return segment.x === x && segment.y === y;
    });
  }

  // 洪水填充：估算这一格之后还剩多少可活动空间，蛇长了之后优先保命。
  function freeSpace(start, body) {
    var blocked = {};
    body.forEach(function (segment) {
      blocked[cellKey(segment.x, segment.y)] = true;
    });
    var seen = {};
    var queue = [start];
    seen[cellKey(start.x, start.y)] = true;
    var count = 0;

    while (queue.length && count < GRID * GRID) {
      var current = queue.shift();
      count += 1;
      for (var i = 0; i < DIRS.length; i += 1) {
        var nx = current.x + DIRS[i].x;
        var ny = current.y + DIRS[i].y;
        var key = cellKey(nx, ny);
        if (nx < 0 || ny < 0 || nx >= GRID || ny >= GRID || blocked[key] || seen[key]) continue;
        seen[key] = true;
        queue.push({ x: nx, y: ny });
      }
    }
    return count;
  }

  function chooseDirection() {
    var head = snake[0];
    var candidates = [];

    DIRS.forEach(function (dir) {
      if (snake.length > 1 && dir.x === -direction.x && dir.y === -direction.y) return;
      var nx = head.x + dir.x;
      var ny = head.y + dir.y;
      var willEat = nx === food.x && ny === food.y;
      // 不吃豆时尾巴会让位，最后一节不算障碍。
      var body = willEat ? snake : snake.slice(0, -1);
      if (isBlocked(nx, ny, body)) return;

      var nextBody = [{ x: nx, y: ny }].concat(willEat ? snake : snake.slice(0, -1));
      var distance = Math.abs(nx - food.x) + Math.abs(ny - food.y);
      var space = freeSpace({ x: nx, y: ny }, nextBody.slice(1));
      var scoreValue = space * 1.6 - distance * 2.4 + (willEat ? 6 : 0) + Math.random() * 6.5;
      candidates.push({ dir: dir, value: scoreValue, willEat: willEat });
    });

    if (!candidates.length) {
      // 无路可走：保持方向，下一步自然撞上，演示一次“翻车→重开”。
      return;
    }

    candidates.sort(function (a, b) {
      return b.value - a.value;
    });
    // 偶尔走次优解，轨迹更像在玩而不是在算。
    var pick = Math.random() < 0.2 && candidates.length > 1 ? 1 : 0;
    direction = candidates[pick].dir;
  }

  function crash(now) {
    crashed = true;
    crashAt = now;
    if (score > best) {
      best = score;
      try {
        window.localStorage.setItem("qbing-snake-best", String(best));
      } catch (error) {
        // 存储不可用时纪录仍保留在当前页面。
      }
    }
    updateStats("CRASHED");
  }

  function step(now) {
    if (crashed) {
      if (now - crashAt >= CRASH_MS) reset(false);
      return;
    }

    chooseDirection();
    var head = snake[0];
    var next = { x: head.x + direction.x, y: head.y + direction.y };
    var willEat = next.x === food.x && next.y === food.y;
    // 吃到光点会长一节，此时尾巴不让位。
    var body = willEat ? snake : snake.slice(0, -1);

    if (isBlocked(next.x, next.y, body)) {
      crash(now);
      return;
    }

    var oldPositions = snake.map(function (segment) {
      return { x: segment.x, y: segment.y };
    });
    snake.unshift(next);
    if (willEat) {
      // 新长出的那一节原地出现，其余身体保持不动，只有蛇头向前滑。
      previous = [oldPositions[0]].concat(oldPositions);
      score += 1;
      if (score > best) best = score;
      if (!placeFood()) {
        reset(true);
        return;
      }
    } else {
      previous = oldPositions;
      snake.pop();
    }
    updateStats("RUNNING");
  }

  function roundRect(x, y, width, height, radius) {
    context.beginPath();
    if (typeof context.roundRect === "function") {
      context.roundRect(x, y, width, height, radius);
      return;
    }
    var r = Math.min(radius, width / 2, height / 2);
    context.moveTo(x + r, y);
    context.arcTo(x + width, y, x + width, y + height, r);
    context.arcTo(x + width, y + height, x, y + height, r);
    context.arcTo(x, y + height, x, y, r);
    context.arcTo(x, y, x + width, y, r);
    context.closePath();
  }

  function mix(from, to, ratio) {
    return "rgb(" + [0, 1, 2].map(function (i) {
      return Math.round(from[i] + (to[i] - from[i]) * ratio);
    }).join(",") + ")";
  }

  function drawBoard(now) {
    context.clearRect(0, 0, SIZE, SIZE);

    var bg = context.createLinearGradient(0, 0, SIZE, SIZE);
    bg.addColorStop(0, palette.board);
    bg.addColorStop(1, palette.board);
    context.fillStyle = bg;
    context.fillRect(0, 0, SIZE, SIZE);

    var halo = context.createRadialGradient(SIZE * 0.28, SIZE * 0.22, 10, SIZE * 0.28, SIZE * 0.22, SIZE * 0.8);
    halo.addColorStop(0, palette.glow);
    halo.addColorStop(1, "rgba(0,0,0,0)");
    context.fillStyle = halo;
    context.fillRect(0, 0, SIZE, SIZE);

    context.strokeStyle = palette.grid;
    context.lineWidth = 1;
    context.beginPath();
    for (var i = 1; i < GRID; i += 1) {
      var offset = i * CELL + 0.5;
      context.moveTo(offset, 0);
      context.lineTo(offset, SIZE);
      context.moveTo(0, offset);
      context.lineTo(SIZE, offset);
    }
    context.stroke();

    context.strokeStyle = palette.boardEdge;
    context.strokeRect(0.5, 0.5, SIZE - 1, SIZE - 1);

    // 四角准星
    context.fillStyle = palette.text;
    [[12, 12], [SIZE - 12, 12], [12, SIZE - 12], [SIZE - 12, SIZE - 12]].forEach(function (point) {
      context.fillRect(point[0] - 4, point[1] - 0.5, 8, 1);
      context.fillRect(point[0] - 0.5, point[1] - 4, 1, 8);
    });

    if (crashed) {
      context.fillStyle = palette.crash;
      context.fillRect(0, 0, SIZE, SIZE);
    }
    void now;
  }

  function drawFood(now) {
    var pulse = reducedMotion.matches ? 0.5 : (Math.sin(now / 260) + 1) / 2;
    var cx = food.x * CELL + CELL / 2;
    var cy = food.y * CELL + CELL / 2;
    var radius = 5 + pulse * 1.6;

    var glow = context.createRadialGradient(cx, cy, 1, cx, cy, 17 + pulse * 5);
    glow.addColorStop(0, palette.foodGlow);
    glow.addColorStop(1, "rgba(0,0,0,0)");
    context.fillStyle = glow;
    context.beginPath();
    context.arc(cx, cy, 17 + pulse * 5, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = palette.food;
    context.beginPath();
    context.arc(cx, cy, radius, 0, Math.PI * 2);
    context.fill();

    context.strokeStyle = palette.food;
    context.globalAlpha = 0.25 + pulse * 0.25;
    context.lineWidth = 1;
    context.beginPath();
    context.arc(cx, cy, radius + 4 + pulse * 2, 0, Math.PI * 2);
    context.stroke();
    context.globalAlpha = 1;
  }

  function drawEyes(cx, cy) {
    var perpendicular = { x: -direction.y, y: direction.x };
    var forward = 3.4;
    var side = 3.1;
    var radius = 1.65;
    [-1, 1].forEach(function (sign) {
      var ex = cx + direction.x * forward + perpendicular.x * side * sign;
      var ey = cy + direction.y * forward + perpendicular.y * side * sign;
      context.fillStyle = palette.eye;
      context.beginPath();
      context.arc(ex, ey, radius, 0, Math.PI * 2);
      context.fill();
    });
  }

  function drawSnake(progress) {
    var t = reducedMotion.matches || crashed ? 1 : Math.min(1, Math.max(0, progress));

    for (var i = snake.length - 1; i >= 0; i -= 1) {
      var target = snake[i];
      var origin = previous[i] || previous[previous.length - 1] || target;
      var x = (origin.x + (target.x - origin.x) * t) * CELL;
      var y = (origin.y + (target.y - origin.y) * t) * CELL;
      var inset = i === 0 ? 1.5 : 2.6;
      var ratio = snake.length > 1 ? i / (snake.length - 1) : 0;

      if (i === 0) {
        context.save();
        context.shadowColor = palette.headGlow;
        context.shadowBlur = 16;
        context.fillStyle = palette.head;
        roundRect(x + inset, y + inset, CELL - inset * 2, CELL - inset * 2, 6);
        context.fill();
        context.restore();
        drawEyes(x + CELL / 2, y + CELL / 2);
      } else {
        context.fillStyle = mix(palette.bodyFrom, palette.bodyTo, ratio * 0.85);
        context.globalAlpha = 0.55 + (1 - ratio) * 0.42;
        roundRect(x + inset, y + inset, CELL - inset * 2, CELL - inset * 2, 5);
        context.fill();
        context.globalAlpha = 1;
      }
    }
  }

  function draw(now, progress) {
    drawBoard(now);
    drawFood(now);
    drawSnake(progress);
  }

  function resize() {
    var ratio = Math.min(window.devicePixelRatio || 1, 2);
    // 避免 ResizeObserver 因重设画布尺寸被反复触发。
    if (ratio === pixelRatio && canvas.width === Math.round(SIZE * ratio)) {
      draw(performance.now(), 1);
      return;
    }
    pixelRatio = ratio;
    canvas.width = Math.round(SIZE * pixelRatio);
    canvas.height = Math.round(SIZE * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    draw(performance.now(), 1);
  }

  function loop(now) {
    frameId = null;
    if (!visible || document.hidden) return;

    // 完全由 rAF 时间戳驱动，后台节流 / 低帧率设备也能稳定推进。
    if (!lastStepAt) lastStepAt = now;
    lastFrameAt = now;

    // 单帧最多补 8 步，避免长时间挂起后一次性空转。
    var catchUp = Math.min(now - lastStepAt, STEP_MS * 8);
    var steps = Math.floor(catchUp / STEP_MS);
    for (var i = 0; i < steps; i += 1) {
      lastStepAt += STEP_MS;
      step(lastStepAt);
    }
    if (now - lastStepAt > STEP_MS * 8) lastStepAt = now - STEP_MS;

    draw(now, Math.min(1, Math.max(0, (now - lastStepAt) / STEP_MS)));
    frameId = window.requestAnimationFrame(loop);
  }

  function start() {
    if (reducedMotion.matches || frameId !== null) return;
    lastFrameAt = 0;
    lastStepAt = 0;
    frameId = window.requestAnimationFrame(loop);
  }

  function stop() {
    if (frameId !== null) window.cancelAnimationFrame(frameId);
    frameId = null;
  }

  function syncMotion() {
    palette = getPalette();
    if (reducedMotion.matches) {
      stop();
      draw(performance.now(), 1);
      updateStats("PAUSED");
    } else {
      updateStats(crashed ? "CRASHED" : "RUNNING");
      start();
    }
  }

  reset(false);
  resize();

  if ("ResizeObserver" in window) {
    new ResizeObserver(resize).observe(canvas);
  } else {
    window.addEventListener("resize", resize, { passive: true });
  }

  if ("IntersectionObserver" in window && panel) {
    new IntersectionObserver(function (entries) {
      visible = entries.some(function (entry) {
        return entry.isIntersecting;
      });
      if (visible) start();
      else stop();
    }, { threshold: 0.05 }).observe(panel);
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stop();
    else start();
  });

  var themeToggle = document.getElementById("themeToggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      // app.js 会先切换 data-theme；这里下一帧取色即可。
      window.requestAnimationFrame(function () {
        palette = getPalette();
        draw(performance.now(), 1);
      });
    });
  }

  if (typeof reducedMotion.addEventListener === "function") {
    reducedMotion.addEventListener("change", syncMotion);
  } else if (typeof reducedMotion.addListener === "function") {
    reducedMotion.addListener(syncMotion);
  }

  syncMotion();
})();
