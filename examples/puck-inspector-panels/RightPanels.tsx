"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { createUsePuck, type Overrides } from "@puckeditor/core";
import "./right-panels.css";

const useEditor = createUsePuck();

export const RightPanels: Overrides["fields"] = ({ children, fields, isLoading }) => {
  const card = useEditor(({ selectedItem }) =>
    selectedItem?.type === "Card" ? selectedItem : null
  );
  if (!card) return <>{children}</>;

  return (
    <Panels
      key={card.props.id}
      title={String(card.props.title || "Card")}
      action={fields.action}
      busy={isLoading}
    >
      {children}
    </Panels>
  );
};

type PanelProps = {
  title: string;
  children: ReactNode;
  action: ReactNode;
  busy: boolean;
};

function Panels({ title, children, action, busy }: PanelProps) {
  const marker = useRef<HTMLSpanElement>(null);
  const [host, setHost] = useState<HTMLDivElement | "mobile">();
  const [wide, setWide] = useState(false);
  const [interactions, setInteractions] = useState(false);

  useLayoutEffect(() => {
    // Both copies of Fields can stay mounted across a viewport change.
    const desktop = window.matchMedia("(min-width: 638px)");
    const sync = () => setWide(desktop.matches);
    sync();
    desktop.addEventListener("change", sync);
    return () => desktop.removeEventListener("change", sync);
  }, []);

  useLayoutEffect(() => {
    // In Puck 0.24.2–0.24.3 the desktop section contains a heading
    // followed by a content div containing the fields form.
    if (!CSS.supports("selector(:has(*))")) return;
    const form = marker.current?.closest("form");
    if (form?.previousElementSibling) {
      setHost("mobile");
      return;
    }
    const content = form?.parentElement;
    const heading = content?.previousElementSibling;
    const section = content?.parentElement;
    if (!section || !heading?.querySelector("h2") ||
        section.childElementCount !== 2 || content?.firstElementChild !== form) {
      return;
    }

    const mount = document.createElement("div");
    mount.className = "card-panel-host";
    section.before(mount);
    setHost(mount);
    return () => mount.remove();
  }, []);

  const showAction = interactions && !!action;
  return (
    <>
      <span hidden ref={marker} />
      {children}
      {(!host || (host === "mobile" && !wide)) && action}
      {wide && host && host !== "mobile" && createPortal(
        <>
          <div role="group" aria-label="Card panel" className="card-panel-switch">
            <button type="button" aria-pressed={!showAction}
              onClick={() => setInteractions(false)}>Inspector</button>
            <button type="button" aria-pressed={showAction}
              disabled={busy || !action} onClick={() => setInteractions(true)}>
              Interactions
            </button>
          </div>
          {showAction && (
            <div className="card-interactions">
              <h2 title={title}>{title}</h2>
              <fieldset disabled={busy}>{action}</fieldset>
            </div>
          )}
        </>,
        host
      )}
    </>
  );
}
