import Link from 'next/link';
import { notFound } from 'next/navigation';

import CopyList from '@/components/copy-list';
import Skein from '@/components/skein';
import { canEdit } from '@/lib/access';
import { getProject } from '@/lib/data';
import { codeOf, labelOf } from '@/lib/dmc';
import { projectStatuses } from '@/lib/project-status';

import styles from '../projects.module.scss';
import StatusPicker from './status-picker';

const skeins = (n: number) => `${n} ${n === 1 ? 'skein' : 'skeins'}`;

const Project = async ({ params }: { params: Promise<{ id: string }> }) => {
  const id = Number((await params).id);
  const project = Number.isInteger(id) && id > 0 && (await getProject(id));
  if (!project) notFound();

  const threads = project.threads.map((thread) => {
    const needed = Math.max(1, thread.needed ?? 1);
    const code = codeOf(thread.number);
    return {
      ...thread,
      code,
      needed,
      short: Math.max(0, needed - thread.amount),
      label: code ? labelOf(code) : thread.number,
    };
  });
  const buy = threads.filter((thread) => thread.short);
  const have = threads.filter((thread) => !thread.short);
  const status = projectStatuses[project.status] ?? project.status;

  const list = (items: typeof threads) => (
    <ul className='rows panel py-1'>
      {items.map((thread) => (
        <li key={thread.id} className={styles.thread}>
          {thread.code && (
            <Skein code={thread.code} size='small' owned={!thread.short} />
          )}
          <span>
            <strong>{thread.label}</strong> {thread.name}
            <span className='soft d-block'>
              {thread.short
                ? `Buy ${skeins(thread.short)}${thread.amount ? `, you have ${thread.amount}` : ''}`
                : `Needs ${skeins(thread.needed)}, you have ${thread.amount}`}
            </span>
          </span>
        </li>
      ))}
    </ul>
  );

  return (
    <>
      <Link href='/projects' className='soft'>
        ← Projects
      </Link>
      <h1 className='mt-2'>{project.name}</h1>
      {(await canEdit()) ? (
        <StatusPicker id={project.id} status={project.status} />
      ) : (
        <p className='soft'>{status}</p>
      )}
      {!threads.length && (
        <p className='lead-note mt-4'>
          No threads yet. <Link href='/simplify'>Open its pattern</Link> and
          save it as a project to get the thread list filled in.
        </p>
      )}
      {buy.length > 0 && (
        <section className='mt-4'>
          <div className='d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2'>
            <h2 className='mb-0'>To buy ({buy.length})</h2>
            <CopyList
              text={buy
                .map((t) => `DMC ${t.label} ${t.name}: ${skeins(t.short)}`)
                .join('\n')}
            />
          </div>
          {list(buy)}
        </section>
      )}
      {have.length > 0 && (
        <section className='mt-4'>
          <h2>In your stash ({have.length})</h2>
          {list(have)}
        </section>
      )}
    </>
  );
};

export default Project;
