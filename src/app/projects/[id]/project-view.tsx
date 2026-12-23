import AppLink from '@/components/app-link';
import CopyList from '@/components/copy-list';
import Skein from '@/components/skein';
import { codeOf, labelOf } from '@/lib/dmc';
import { ProjectDetails } from '@/lib/types';
import { byLabel } from '@/lib/utils';

import styles from '../projects.module.scss';
import DeleteProject from './delete-project';
import EditProject from './edit-project';
import StatusPicker from './status-picker';

const skeins = (n: number) => `${n} ${n === 1 ? 'skein' : 'skeins'}`;

// Nothing for the usual single skein, so the amounts that matter stand out.
const amountOf = (thread: { needed: number; amount: number; short: number }) =>
  thread.short && thread.amount
    ? `Buy ${thread.short} more, you have ${thread.amount}`
    : thread.short > 1
      ? `Buy ${skeins(thread.short)}`
      : thread.needed > 1
        ? `Needs ${skeins(thread.needed)}`
        : '';

const ProjectView = ({ project }: { project: ProjectDetails }) => {
  const all = project.threads.map((thread) => {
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
  const threads = all.sort(byLabel);
  const buy = threads.filter((thread) => thread.short);
  const have = threads.filter((thread) => !thread.short);

  const list = (items: typeof threads) => (
    <ul className='rows panel py-1'>
      {items.map((thread) => (
        <li key={thread.id} className={styles.thread}>
          {thread.code && (
            <Skein code={thread.code} size='small' owned={!thread.short} />
          )}
          <span>
            <strong>{thread.label}</strong> {thread.name}
            {amountOf(thread) && (
              <span className='soft d-block'>{amountOf(thread)}</span>
            )}
          </span>
        </li>
      ))}
    </ul>
  );

  return (
    <>
      <AppLink href='/projects' className='soft'>
        ← Projects
      </AppLink>
      <h1 className='mt-2'>{project.name}</h1>
      <div className='d-flex flex-wrap align-items-center column-gap-3 row-gap-2'>
        <StatusPicker id={project.id} status={project.status} />
        <EditProject
          id={project.id}
          name={project.name}
          threads={threads.map(({ id, code, label, name, needed }) => ({
            id,
            code,
            label,
            name,
            needed,
          }))}
        />
      </div>
      {!threads.length && (
        <p className='lead-note mt-4'>
          No threads yet. Choose Edit to type in their numbers, or{' '}
          <AppLink href={`/simplify?project=${project.id}`}>
            open its pattern
          </AppLink>{' '}
          to get the list filled in.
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
          {!buy.every(amountOf) && (
            <p className='soft mb-2'>
              {buy.some(amountOf)
                ? 'One skein each, unless it says otherwise.'
                : 'One skein each.'}
            </p>
          )}
          {list(buy)}
        </section>
      )}
      {have.length > 0 && (
        <section className='mt-4'>
          <h2>In your stash ({have.length})</h2>
          {list(have)}
        </section>
      )}
      <div className='mt-5'>
        <DeleteProject
          id={project.id}
          name={project.name}
          count={threads.length}
        />
      </div>
    </>
  );
};

export default ProjectView;
