// TASK: boot — wire the world, the input and the render loop together.
// In ?shot= mode the game draws exactly one staged frame and flags itself
// ready; otherwise it runs a fixed-step loop at 60 updates a second.
(function () {
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var status = document.getElementById('status');
  var world = wcCreateWorld(wcRunSeed());
  window.__world = world; // the live run, exposed for playtests and debugging

  function render() {
    if (world.screen === 'howto') wcDrawHowTo(ctx, world);
    else if (world.screen === 'complete') wcDrawComplete(ctx, world);
    else {
      wcDrawBoardScene(ctx, world);
      wcDrawHUD(ctx, world);
    }
    if (status) {
      status.textContent = world.screen === 'play'
        ? 'Score ' + world.score + ', wave ' + world.wave + ', beacon energy ' + Math.ceil(world.energy) + '. ' + world.message
        : world.screen;
    }
  }

  function drainEvents() {
    for (var i = 0; i < world.events.length; i++) {
      var t = world.events[i].type;
      if (t === 'submit') wcAudio.valid();
      else if (t === 'invalid') wcAudio.invalid();
      else if (t === 'wave') wcAudio.wave();
      else if (t === 'win') wcAudio.win();
      else if (t === 'gameover') wcAudio.invalid();
    }
    world.events.length = 0;
  }

  var shot = wcShotName();
  if (shot && WC_SHOT_SCRIPTS[shot]) {
    WC_SHOT_SCRIPTS[shot](world);
    render();
    document.body.dataset.ready = '1';
    window.__shotReady = true;
    return;
  }

  wcAttachInput(canvas, world, {
    onStart: function () {
      wcAudio.ensure();
      wcAudio.click();
      wcStartRun(world);
    },
    onSubmit: function () {
      var before = world.screen;
      wcSubmitSelection(world);
      drainEvents();
      if (before === 'play' && world.screen === 'complete') render();
    },
  });

  window.addEventListener('keydown', function (ev) {
    if (ev.code === 'Space' || ev.code === 'Enter') {
      ev.preventDefault();
      wcAudio.ensure();
      if (world.screen !== 'play') wcStartRun(world);
    }
    if (ev.code === 'Escape') wcClearSelection(world);
  });

  var last = performance.now();
  var acc = 0;
  var STEP = 1000 / 60;
  function frame(now) {
    var dt = now - last;
    last = now;
    if (dt > 250) dt = 250;
    acc += dt;
    while (acc >= STEP) {
      wcUpdateWorld(world, STEP / 1000);
      acc -= STEP;
    }
    drainEvents();
    render();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
