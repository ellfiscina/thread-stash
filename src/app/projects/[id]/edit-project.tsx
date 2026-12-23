'use client';

import { useState } from 'react';

import Sheet from '@/components/sheet';
import Unlock from '@/components/unlock';

import EditForm, { EditableThread } from './edit-form';

interface EditProjectProps {
  id: number;
  name: string;
  threads: EditableThread[];
  editable: boolean;
  unlockable: boolean;
}

const EditProject = ({
  id,
  name,
  threads,
  editable,
  unlockable,
}: EditProjectProps) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type='button'
        className='btn btn-quiet'
        onClick={() => setOpen(true)}
      >
        Edit project
      </button>
      <Sheet open={open} title='Edit project' onClose={() => setOpen(false)}>
        {editable ? (
          <EditForm
            id={id}
            name={name}
            threads={threads}
            onDone={() => setOpen(false)}
          />
        ) : (
          <Unlock ready={unlockable} what='edit this project' />
        )}
      </Sheet>
    </>
  );
};

export default EditProject;
