import Image from 'next/image';

import PageHeader from '@/components/layout/page-header';
import { fetchThreads } from '@/lib/data';
import { groupedByCollection } from '@/lib/utils';

const ThreadList = async () => {
  const data = groupedByCollection(await fetchThreads());

  return (
    <>
      <PageHeader
        title='Thread Inventory'
        subtitle='Your embroidery floss collection, organised by brand.'
      />
      <div className='page-content'>
        <div className='container py-4'>
          {data.map((rows, index) => (
            <div key={`collection-${index}`} className='mb-4'>
              <h6 className='text-uppercase fw-semibold text-primary-dark mb-2 small'>
                {rows.collection}
              </h6>
              <ul className='list-group list-group-flush shadow-sm rounded'>
                {rows.threads.map((thread, index) => (
                  <li key={`thread-${index}`} className='list-group-item'>
                    <div className='d-flex justify-content-start align-items-center gap-3'>
                      <Image
                        alt={thread.name}
                        src={thread.color}
                        width={44}
                        height={44}
                        className='rounded'
                      />
                      <div>
                        <p className='mb-0 fw-medium'>{`${thread.number} — ${thread.name}`}</p>
                        <small className='text-primary-dark'>{`Owned: ${thread.amount}`}</small>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

export default ThreadList;
