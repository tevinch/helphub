import React, { useEffect, useId, useRef, useState } from "react";
import { Button, Modal } from "@heroui/react";

export default function HoldForDetails() {
  const [isOpen, setOpen] = useState(false);
  const instructionsId = useId();
  const timer = useRef(null);

  function cancelHold() {
    clearTimeout(timer.current);
    timer.current = null;
  }

  useEffect(() => cancelHold, []);

  return (
    <>
      <Button
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-describedby={instructionsId}
        onPressStart={({ pointerType }) => {
          cancelHold();
          if (["mouse", "touch", "pen"].includes(pointerType)) {
            timer.current = setTimeout(() => setOpen(true), 550);
          }
        }}
        onPressEnd={cancelHold}
        onPress={({ pointerType }) => {
          if (pointerType === "keyboard" || pointerType === "virtual") {
            setOpen(true);
          }
        }}
      >
        File details
      </Button>
      <p id={instructionsId}>Press and hold, or use Enter or Space.</p>
      <Modal.Backdrop isOpen={isOpen} onOpenChange={setOpen}>
        <Modal.Container>
          <Modal.Dialog>
            <Modal.Header>
              <Modal.Heading>File details</Modal.Heading>
            </Modal.Header>
            <Modal.Body>Updated on Tuesday.</Modal.Body>
            <Modal.Footer>
              <Button onPress={() => setOpen(false)}>Close</Button>
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </>
  );
}
