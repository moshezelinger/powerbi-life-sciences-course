/* גרירה אחת לעכבר, לעט ולאצבע (Pointer Events).
   draggable של HTML5 אינו עובד במגע ברוב הטלפונים, ולכן אין להשתמש בו בדפי תלמידים.
   TouchDrag.attach(el, { drop: '.selector', onDrop: target => {}, hold: 0 })
   hold: אלפיות שנייה של לחיצה לפני הגרירה במגע. נחוץ לפריטים רחבים, כדי שאפשר יהיה לגלול מעליהם. */
(function () {
  'use strict';
  var EDGE = 70, STEP = 12;
  function outer() { // הדף יכול להיטען בתוך iframe בדוח הלמידה, ואז הגלילה שייכת לחלון ההורה
    try { if (window.frameElement) return { win: window.parent, top: window.frameElement.getBoundingClientRect().top }; } catch (e) { }
    return { win: window, top: 0 };
  }
  function attach(el, opt) {
    var hold = opt.hold || 0, dragging = false, armed = false;
    el.style.touchAction = hold ? 'manipulation' : 'none';
    el.style.userSelect = el.style.webkitUserSelect = 'none';
    el.style.webkitTouchCallout = 'none';
    el.draggable = false;
    el.addEventListener('touchmove', function (e) { if (armed && e.cancelable) e.preventDefault(); }, { passive: false });
    el.addEventListener('dragstart', function (e) { e.preventDefault(); }); // גרירת תמונה של הדפדפן מבטלת את הגרירה שלנו
    el.addEventListener('contextmenu', function (e) { if (armed) e.preventDefault(); });
    el.addEventListener('click', function (e) { if (dragging) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
    el.addEventListener('pointerdown', function (e) {
      if (el.disabled || e.button > 0 || e.target.closest('[data-no-drag]')) return;
      var sx = e.clientX, sy = e.clientY, x = sx, y = sy, ghost = null, over = null, raf = 0, timer = 0;
      var wait = hold && e.pointerType !== 'mouse';
      armed = !wait;
      if (wait) timer = setTimeout(function () { armed = true; el.classList.add('drag-ready'); }, hold);
      try { el.setPointerCapture(e.pointerId); } catch (err) { }
      function target() { var t = document.elementFromPoint(x, y); return t && t.closest(opt.drop); }
      function paint() {
        ghost.style.left = x + 'px'; ghost.style.top = y + 'px';
        var t = target();
        if (t !== over) { if (over) over.classList.remove('drag-over'); over = t; if (over) over.classList.add('drag-over'); }
      }
      function scroll() {
        var o = outer(), oy = y + o.top, d = oy < EDGE ? -STEP : oy > o.win.innerHeight - EDGE ? STEP : 0;
        if (d) { var was = o.win.scrollY; o.win.scrollBy(0, d); if (o.win !== window) y += o.win.scrollY - was; paint(); }
        raf = requestAnimationFrame(scroll);
      }
      function move(ev) {
        if (ev.pointerId !== e.pointerId) return;
        x = ev.clientX; y = ev.clientY;
        if (!armed) { if (Math.hypot(x - sx, y - sy) > 8) clearTimeout(timer); return; }
        if (!ghost) {
          if (Math.hypot(x - sx, y - sy) < 8) return;
          ghost = el.cloneNode(true); ghost.removeAttribute('id'); ghost.setAttribute('aria-hidden', 'true');
          ghost.style.cssText += ';position:fixed;z-index:9999;pointer-events:none;margin:0;width:' + el.offsetWidth + 'px;transform:translate(-50%,-60%);opacity:.92;box-shadow:0 6px 18px rgba(0,0,0,.25)';
          document.body.appendChild(ghost); el.classList.add('dragging'); raf = requestAnimationFrame(scroll);
        }
        paint();
      }
      function end(ev) {
        if (ev.pointerId !== e.pointerId) return;
        clearTimeout(timer); cancelAnimationFrame(raf); armed = false;
        el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', end); el.removeEventListener('pointercancel', end);
        el.classList.remove('dragging', 'drag-ready'); if (over) over.classList.remove('drag-over');
        if (!ghost) return;
        ghost.remove(); dragging = true; setTimeout(function () { dragging = false; }, 60);
        var t = ev.type === 'pointerup' && target();
        if (t) opt.onDrop(t);
      }
      el.addEventListener('pointermove', move); el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    });
  }
  window.TouchDrag = { attach: attach };
})();
