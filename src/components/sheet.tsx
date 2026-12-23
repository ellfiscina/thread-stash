'use client';

import { faXmark } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useEffect, useRef } from 'react';

import styles from './sheet.module.scss';

interface SheetProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

// Slides up from the bottom on a phone, sits in the middle on a wide screen.
const Sheet = ({ open, title, onClose, children }: SheetProps) => {
  const ref = useRef<HTMLDialogElement>(null);
  // Selecting text can end outside the sheet. Only a press that also started
  // there is meant to close it.
  const pressedOutside = useRef(false);

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog?.open) dialog?.showModal();
    if (!open && dialog?.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={styles.sheet}
      aria-label={title}
      onClose={onClose}
      onPointerDown={(event) => {
        pressedOutside.current = event.target === ref.current;
      }}
      onClick={(event) =>
        pressedOutside.current && event.target === ref.current && onClose()
      }
    >
      <div className={styles.body}>
        <button
          type='button'
          className={styles.close}
          aria-label='Close'
          onClick={onClose}
        >
          <FontAwesomeIcon icon={faXmark} />
        </button>
        {open && children}
      </div>
    </dialog>
  );
};

export default Sheet;
