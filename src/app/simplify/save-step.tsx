'use client';

import Link from 'next/link';
import { useState, useTransition } from 'react';

import { addProject } from '@/app/actions';
import Unlock from '@/components/unlock';
import { skeinsFor } from '@/lib/calc';
import { fabricCounts } from '@/lib/fabric-count';
import { patternPdf } from '@/lib/pattern/export-pdf';
import { Chart, Simplified, Swaps } from '@/lib/pattern/types';

interface SaveStepProps {
  chart: Chart;
  result: Simplified;
  swaps: Swaps;
  editable: boolean;
  unlockable: boolean;
}

const SaveStep = ({
  chart,
  result,
  swaps,
  editable,
  unlockable,
}: SaveStepProps) => {
  const [message, setMessage] = useState('');
  const [name, setName] = useState('');
  const [count, setCount] = useState(14);
  const [strands, setStrands] = useState(2);
  const [saved, setSaved] = useState<number | null>(null);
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
      const answer = await addProject(
        name,
        Object.entries(stitches).map(([code, n]) => ({
          code,
          skeins: Math.ceil(skeinsFor(n, strands, count)),
        })),
      );
      if (answer.ok) setSaved(answer.id!);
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
            Saves the name and the skeins you need. The pattern itself isn’t
            saved, so keep the PDF.
          </p>
          {saved ? (
            <p className='mb-0' role='status'>
              Saved. <Link href={`/projects/${saved}`}>Open {name}</Link>
            </p>
          ) : editable ? (
            <form action={saveProject}>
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
                {busy ? 'Saving…' : 'Save project'}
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
