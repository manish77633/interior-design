"use client";

import { useCarouselAutoplay } from "./use-carousel-autoplay";
import { Children, useEffect, useRef, type ReactNode } from "react";

export function RoomGallery({ children }: { children: ReactNode }) {
  const viewport = useRef<HTMLUListElement>(null);
  const items = Children.toArray(children);

  useCarouselAutoplay(viewport, items.length > 1, () => {
    const list = viewport.current;
    if (!list || list.dataset.dragging) return;
    const end = list.scrollWidth - list.clientWidth;
    if (end < 2) return;
    if (list.scrollLeft >= end - 2) {
      list.scrollTo({ left: 0, behavior: "instant" });
      return;
    }

    const first = list.children[0] as HTMLElement;
    const second = list.children[1] as HTMLElement;
    list.scrollBy({
      left: second.offsetLeft - first.offsetLeft,
      behavior: "smooth",
    });
  });

  useEffect(() => {
    const list = viewport.current;
    if (!list) return;
    const scrollOnWheel = (event: WheelEvent) => {
      if (
        !event.cancelable ||
        event.ctrlKey ||
        event.shiftKey ||
        Math.abs(event.deltaY) <= Math.abs(event.deltaX)
      )
        return;

      const left = list.scrollLeft;
      const end = list.scrollWidth - list.clientWidth;
      if (event.deltaY < 0 ? left <= 1 : left >= end - 1) return;

      const unit =
        event.deltaMode === WheelEvent.DOM_DELTA_LINE
          ? 16
          : event.deltaMode === WheelEvent.DOM_DELTA_PAGE
            ? list.clientWidth
            : 1;
      event.preventDefault();
      event.stopPropagation();
      list.scrollLeft = left + event.deltaY * unit;
    };

    list.addEventListener("wheel", scrollOnWheel, { passive: false });
    return () => list.removeEventListener("wheel", scrollOnWheel);
  }, []);

  const drag = useRef({ id: -1, x: 0, left: 0, moved: false });

  return (
    <div className="room-gallery">
      <ul
        ref={viewport}
        className="room-track"
        aria-label="PVC interiors by room"
        tabIndex={0}
        data-lenis-prevent-horizontal
        onDragStart={(event) => event.preventDefault()}
        onPointerDown={(event) => {
          if (event.pointerType !== "mouse" || event.button !== 0) return;
          drag.current = {
            id: event.pointerId,
            x: event.clientX,
            left: event.currentTarget.scrollLeft,
            moved: false,
          };
        }}
        onPointerMove={(event) => {
          const gesture = drag.current;
          if (gesture.id !== event.pointerId || !(event.buttons & 1)) return;
          const offset = gesture.x - event.clientX;
          if (!gesture.moved && Math.abs(offset) < 6) return;
          if (!gesture.moved) {
            gesture.moved = true;
            event.currentTarget.dataset.dragging = "true";
            event.currentTarget.setPointerCapture(event.pointerId);
          }
          event.currentTarget.scrollLeft = gesture.left + offset;
        }}
        onPointerUp={() => {
          drag.current.id = -1;
        }}
        onLostPointerCapture={(event) => {
          delete event.currentTarget.dataset.dragging;
        }}
        onClickCapture={(event) => {
          if (!drag.current.moved || event.detail === 0) return;
          event.preventDefault();
          event.stopPropagation();
          drag.current.moved = false;
        }}
      >
        {items.map((item, index) => (
          <li key={index} className="room-slide">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
