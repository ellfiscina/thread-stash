import Image from 'next/image';

import { fetchThreads } from '@/lib/data';
import { groupedByCollection } from '@/lib/utils';

const ThreadList = async () => {
  const data = groupedByCollection(await fetchThreads());

  return (
    <div className='container my-4'>
      {data.map((rows, index) => (
        <div key={`collection-${index}`} className='my-2'>
          <h6>{rows.collection}</h6>
          <ul className='list-group'>
            {rows.threads.map((thread, index) => (
              <li key={`thread-${index}`} className='list-group-item'>
                <div className='d-flex justify-content-start gap-2'>
                  <Image
                    alt={thread.name}
                    src={thread.color}
                    width={50}
                    height={50}
                  />
                  <div>
                    <p className='mb-1'>{`${thread.number} - ${thread.name}`}</p>
                    <small className='text-primary-dark'>{`Owned: ${thread.amount}`}</small>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
};

export default ThreadList;
