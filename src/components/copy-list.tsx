'use client';

import { faCopy } from '@fortawesome/free-regular-svg-icons';
import { faCheck } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useState } from 'react';

interface CopyListProps {
  text: string;
  // Only an icon, for beside a heading that says which list it is
  icon?: boolean;
}

const CopyList = ({ text, icon }: CopyListProps) => {
  const [message, setMessage] = useState('');

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setMessage('Copied');
    } catch {
      setMessage('Couldn’t copy');
    }
    setTimeout(() => setMessage(''), 2500);
  };

  if (!icon) {
    return (
      <button type='button' className='btn btn-quiet' onClick={copy}>
        {message || 'Copy shopping list'}
      </button>
    );
  }

  return (
    <>
      <button
        type='button'
        className='btn px-3'
        aria-label='Copy shopping list'
        title='Copy shopping list'
        onClick={copy}
      >
        <FontAwesomeIcon icon={message === 'Copied' ? faCheck : faCopy} />
      </button>
      <span className='soft' role='status'>
        {message}
      </span>
    </>
  );
};

export default CopyList;
