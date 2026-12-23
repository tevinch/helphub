import Swiper from 'swiper';
import { Virtual } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/virtual';

// The data stays flat. Only the column start offsets change at the breakpoint.
export function virtualColumns(host, items, renderItem, onChange = () => {}) {
  if (!items.length) throw new RangeError('Provide at least one item');
  const root = document.createElement('div');
  root.className = 'swiper virtual-columns';
  const wrapper = document.createElement('div');
  wrapper.className = 'swiper-wrapper';
  root.append(wrapper);
  host.append(root);

  let swiper, rows;
  let selected = 0;
  let jumping = false;
  let destroyed = false;
  let lastIndex, lastRows;

  function renderSlide(start) {
    const slide = document.createElement('div');
    slide.className = 'swiper-slide';
    for (let i = start; i < Math.min(start + rows, items.length); i++) {
      const card = renderItem(items[i], i);
      card.dataset.item = i;
      slide.append(card);
    }
    return slide;
  }

  function paint() {
    const first = swiper.activeIndex;
    const end = first + swiper.params.slidesPerView;
    for (const slide of wrapper.children) {
      const column = Number(slide.dataset.swiperSlideIndex);
      const hidden = column < first || column >= end;
      if (slide.inert !== hidden) slide.inert = hidden;
      for (const card of slide.children) {
        const current = String(Number(card.dataset.item) === selected);
        if (card.getAttribute('aria-current') !== current) card.setAttribute('aria-current', current);
      }
    }
    if (lastIndex !== selected || lastRows !== rows) {
      lastIndex = selected;
      lastRows = rows;
      onChange({ index: selected, rows });
    }
  }

  function goTo(index) {
    if (destroyed) return;
    if (!Number.isInteger(index) || index < 0 || index >= items.length) {
      throw new RangeError('Invalid item index');
    }
    selected = index;
    if (!swiper) return; // The host can start hidden.
    jumping = true;
    try {
      swiper.slideTo(Math.floor(selected / rows), 0);
    } finally {
      jumping = false;
    }
    // A second row or a clamped last column may not cause a slide change.
    paint();
  }

  function layout() {
    if (destroyed) return;
    const width = host.clientWidth;
    if (!width) return;
    const nextRows = width >= 640 ? 2 : 1;
    if (rows === nextRows) return; // Swiper handles ordinary resizes.
    swiper?.destroy(true, true);
    wrapper.replaceChildren();
    rows = nextRows;
    root.style.setProperty('--rows', rows);
    const count = Math.ceil(items.length / rows);
    swiper = new Swiper(root, {
      modules: [Virtual],
      slidesPerView: Math.min(count, rows === 2 ? 3 : 2),
      spaceBetween: 12,
      initialSlide: Math.floor(selected / rows),
      virtual: {
        enabled: true,
        cache: false,
        slides: Array.from({ length: count }, (_, column) => column * rows),
        renderSlide,
      },
    });
    swiper.on('slideChange', () => {
      if (jumping) return;
      selected = swiper.activeIndex * rows;
      paint();
    });
    swiper.on('virtualUpdate', paint);
    paint();
  }

  const observer = new ResizeObserver(layout);
  observer.observe(host);
  layout();
  return {
    goTo,
    get index() { return selected; },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      observer.disconnect();
      swiper?.destroy(true, true);
      swiper = undefined;
      root.remove();
    },
  };
}
