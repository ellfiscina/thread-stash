'use client';

import { faAngleDown } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useRouter } from 'next/navigation';

const DismissButton = () => {
  const router = useRouter();

  return (
    <button
      type='button'
      className='btn btn-primary'
      onClick={() => router.push('/projects')}
    >
      <FontAwesomeIcon icon={faAngleDown} size='lg' />
    </button>
  );
};

export default DismissButton;
