// Getting started page: copy buttons and the startup.jl builder.
(function () {
  function copyText(button, text) {
    var original = button.getAttribute('data-label') || button.textContent;
    button.setAttribute('data-label', original);
    var done = function (label) {
      button.textContent = label;
      button.classList.toggle('is-done', label === 'Copied');
      setTimeout(function () {
        button.textContent = original;
        button.classList.remove('is-done');
      }, 1800);
    };
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(function () { done('Copied'); }, function () { done('Press Ctrl+C'); });
    } else {
      done('Press Ctrl+C');
    }
  }

  document.addEventListener('click', function (e) {
    var button = e.target.closest('.gs-copy, .gs-pill');
    if (!button) return;
    var from = button.getAttribute('data-copy-from');
    copyText(button, from ? document.getElementById(from).textContent : button.getAttribute('data-copy'));
  });

  // Toolbelt: build the add line and startup.jl from the ticked tools.
  // Revise must load before the code it should track, so it always comes first.
  var order = ['Revise', 'DocBrowser', 'BenchmarkTools', 'Infiltrator'];
  var boxes = document.querySelectorAll('.gs-tool input');
  var addEl = document.getElementById('gs-belt-add');
  var startupEl = document.querySelector('#gs-startup code');

  function updateBelt() {
    var picked = [];
    boxes.forEach(function (box) { if (box.checked) picked.push(box.value); });
    var inOrder = order.filter(function (name) { return picked.indexOf(name) !== -1; });

    addEl.textContent = picked.length ? 'add ' + picked.join(' ') : '# pick a tool on the left';
    startupEl.textContent = inOrder.length
      ? 'if isinteractive()\n' + inOrder.map(function (name) { return '    using ' + name; }).join('\n') + '\nend'
      : '# nothing picked yet';

    if (window.hljs) {
      startupEl.removeAttribute('data-highlighted');
      startupEl.className = 'language-julia';
      window.hljs.highlightElement(startupEl);
    }
  }

  boxes.forEach(function (box) { box.addEventListener('change', updateBelt); });
})();
