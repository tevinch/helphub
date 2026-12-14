"use client";

import { useState } from "react";
import { Puck, FieldTab, type Config, type Data, type Slot } from "@puckeditor/core";
import "@puckeditor/core/no-external.css";
import { RightPanels } from "./RightPanels";

type Blocks = {
  Group: { children: Slot };
  Card: { title: string; space: number; action: string };
};

const config: Config<Blocks> = {
  components: {
    Group: {
      fields: { children: { type: "slot" } },
      render: ({ children: Children }) => (
        <div style={{ padding: 24 }}><Children /></div>
      ),
    },
    Card: {
      fields: {
        title: { type: "text", label: "Card title" },
        space: { type: "number", label: "Spacing" },
        action: { type: "text", label: "On click" },
      },
      defaultProps: { title: "New card", space: 12, action: "Expand" },
      renderFields: ({ fields }) => (
        <>
          <FieldTab label="Content">{fields.title}</FieldTab>
          <FieldTab label="Layout">{fields.space}</FieldTab>
        </>
      ),
      render: ({ title, space, action }) => (
        <article style={{ padding: space }}>{title} / {action}</article>
      ),
    },
  },
};

const data: Data<Blocks> = {
  root: { props: { title: "Draft" } },
  content: [{
    type: "Group",
    props: {
      id: "group",
      children: [
        { type: "Card", props: { id: "oak", title: "Oak", space: 10, action: "Expand" } },
        {
          type: "Card",
          props: { id: "ash", title: "Ash", space: 16, action: "Details" },
          readOnly: { action: true },
        },
      ],
    },
  }],
};

const overrides = { fields: RightPanels };

export default function Editor() {
  const [snapshot, setSnapshot] = useState("");
  return (
    <>
      <Puck
        config={config}
        data={data}
        overrides={overrides}
        height="85vh"
        onPublish={(next) => setSnapshot(JSON.stringify(next, null, 2))}
      />
      {snapshot && (
        <details open>
          <summary>Published data (local preview)</summary>
          <pre>{snapshot}</pre>
        </details>
      )}
    </>
  );
}
