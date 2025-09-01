'use client';

import { faEye } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';

const ProjectSelector = ({ projectId }: { projectId: number }) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);

  const handleOpen = async () => {
    setLoading(true);
    const params = new URLSearchParams(searchParams);
    params.set('id', projectId.toString());
    router.push(`/projects?${params.toString()}`);
    setLoading(false);
  };

  return (
    <button
      type='button'
      className='btn btn-outline-secondary'
      onClick={handleOpen}
      disabled={loading}
    >
      {loading ? (
        'Loading…'
      ) : (
        <FontAwesomeIcon icon={faEye} size='sm' className='text-muted' />
      )}
    </button>
  );
};

export default ProjectSelector;
