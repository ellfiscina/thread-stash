'use client';

import Link from 'next/link';
import { useState, useTransition } from 'react';

import { addProject, addProjectThreads } from '@/app/actions';
import Unlock from '@/components/unlock';
import { skeinsFor } from '@/lib/calc';
import { fabricCounts } from '@/lib/fabric-count';
import { patternPdf } from '@/lib/pattern/export-pdf';
import { Chart, Simplified, Swaps } from '@/lib/pattern/types';

export interface SaveTarget {
  id: number;
  name: string;
}

interface SaveStepProps {
  chart: Chart;
  result: Simplified;
  swaps: Swaps;
  projects: SaveTarget[];
  projectId?: number;
  editable: boolean;
  unlockable: boolean;
}

const SaveStep = ({
  chart,
  result,
  swaps,
  projects,
  projectId,
  editable,
  unlockable,
}: SaveStepProps) => {
  const [message, setMessage] = useState('');
  const [name, setName] = useState('');
  const [count, setCount] = useState(14);
  const [strands, setStrands] = useState(2);
  // An id from the list, or empty for a new project
  const [target, setTarget] = useState(projectId ? String(projectId) : '');
  const [saved, setSaved] = useState<SaveTarget | null>(null);
  const [problem, setProblem] = useState('');
  const [busy, startSaving] = useTransition();

  const savePdf = async () => {
    setMessage('Making the PDF…');
    await new Promise((resolve) => setTimeout(resolve, 50));
    try {
      const blob = await patternPdf(chart, result, swaps);
      const file = new File([blob], 'Simplified pattern.pdf', {
        type: 'application/pdf',
      });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(file);
      link.download = file.name;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 60000);
      setMessage('Saved with your downloads.');
    } catch (error) {
      console.error(error);
      setMessage('The PDF couldn’t be made. Try again.');
    }
  };

  const saveProject = () =>
    startSaving(async () => {
      // Only thread numbers and skeins leave this page, never the pattern.
      const stitches: Record<string, number> = {};
      for (const id of result.list) {
        const code = swaps[id] ?? chart.colors[id].code;
        if (code) stitches[code] = (stitches[code] ?? 0) + result.count[id];
      }
      const needs = Object.entries(stitches).map(([code, n]) => ({
        code,
        skeins: Math.ceil(skeinsFor(n, strands, count)),
      }));
      const existing = projects.find(({ id }) => String(id) === target);
      const answer = existing
        ? await addProjectThreads(existing.id, needs)
        : await addProject(name, needs);
      if (answer.ok) setSaved(existing ?? { id: answer.id!, name });
      setProblem(answer.message ?? '');
    });

  return (
    <div className='row g-3 mt-1'>
      <div className='col-lg-6'>
        <div className='panel h-100'>
          <h3>Pattern as a PDF</h3>
          <p className='soft'>The new chart, with a new key at the end.</p>
          <button type='button' className='btn btn-primary' onClick={savePdf}>
            Save as PDF
          </button>
          <p className='mb-0 mt-2' role='status'>
            {message}
          </p>
        </div>
      </div>
      <div className='col-lg-6'>
        <div className='panel h-100'>
          <h3>Threads as a project</h3>
          <p className='soft'>
            Saves the threads and the skeins you need. The pattern itself isn’t
            saved, so keep the PDF.
          </p>
          {saved ? (
            <p className='mb-0' role='status'>
              Saved.{' '}
              <Link href={`/projects/${saved.id}`}>Open {saved.name}</Link>
            </p>
          ) : editable ? (
            <form action={saveProject}>
              {projects.length > 0 && (
                <>
                  <label htmlFor='target' className='form-label'>
                    Save to
                  </label>
                  <select
                    id='target'
                    className='form-select mb-2'
                    value={target}
                    onChange={(event) => setTarget(event.target.value)}
                  >
                    <option value=''>A new project</option>
                    {projects.map((project) => (
                      <option key={project.id} value={project.id}>
                        {project.name}
                      </option>
                    ))}
                  </select>
                </>
              )}
              {target ? (
                <p className='soft mb-2'>
                  Threads already on this project stay. Where the pattern uses
                  the same one, its skeins are updated.
                </p>
              ) : (
                <>
                  <label htmlFor='project' className='form-label'>
                    Project name
                  </label>
                  <input
                    id='project'
                    className='form-control'
                    maxLength={120}
                    required
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                  />
                </>
              )}
              <div className='row g-2 mt-1'>
                <div className='col-6'>
                  <label htmlFor='cloth' className='form-label'>
                    Fabric
                  </label>
                  <select
                    id='cloth'
                    className='form-select'
                    value={count}
                    onChange={(event) => setCount(Number(event.target.value))}
                  >
                    {fabricCounts.map((option) => (
                      <option key={option} value={option}>
                        {option} count
                      </option>
                    ))}
                  </select>
                </div>
                <div className='col-6'>
                  <label htmlFor='strand' className='form-label'>
                    Strands
                  </label>
                  <select
                    id='strand'
                    className='form-select'
                    value={strands}
                    onChange={(event) => setStrands(Number(event.target.value))}
                  >
                    {[1, 2, 3, 4].map((option) => (
                      <option key={option}>{option}</option>
                    ))}
                  </select>
                </div>
              </div>
              <button className='btn btn-primary mt-3' disabled={busy}>
                {busy ? 'Saving…' : target ? 'Save threads' : 'Save project'}
              </button>
              <p className='warn-text mb-0 mt-2' role='status'>
                {problem}
              </p>
            </form>
          ) : (
            <Unlock ready={unlockable} what='save projects' />
          )}
        </div>
      </div>
      <p className='soft mb-0'>
        Thread colours are screen approximations compiled by{' '}
        <a href='https://makebead.com/dmc-color-chart/'>MakeBead</a> (CC BY
        4.0). Hold two skeins together before you drop one.
      </p>
    </div>
  );
};

export default SaveStep;
