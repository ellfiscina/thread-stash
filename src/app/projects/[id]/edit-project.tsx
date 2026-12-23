'use client';

import { faPenToSquare } from '@fortawesome/free-regular-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useState } from 'react';

import Sheet from '@/components/sheet';

import styles from '../projects.module.scss';
import EditForm, { EditableThread } from './edit-form';

interface EditProjectProps {
  id: number;
  name: string;
  threads: EditableThread[];
}

const EditProject = ({ id, name, threads }: EditProjectProps) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type='button'
        className={`btn ${styles.edit}`}
        aria-label='Edit project'
        title='Edit project'
        onClick={() => setOpen(true)}
      >
        <FontAwesomeIcon icon={faPenToSquare} />
      </button>
      <Sheet open={open} title='Edit project' onClose={() => setOpen(false)}>
        <EditForm
          id={id}
          name={name}
          threads={threads}
          onDone={() => setOpen(false)}
        />
      </Sheet>
    </>
  );
};

export default EditProject;
