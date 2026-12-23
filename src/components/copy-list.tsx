'use client';

import { useState } from 'react';

const CopyList = ({ text }: { text: string }) => {
  const [label, setLabel] = useState('Copy shopping list');

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setLabel('Copied');
    } catch {
      setLabel('Couldn’t copy');
    }
    setTimeout(() => setLabel('Copy shopping list'), 2500);
  };

  return (
    <button type='button' className='btn btn-quiet' onClick={copy}>
      {label}
    </button>
  );
};

export default CopyList;
