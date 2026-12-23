import DemoSimplifier from './demo-simplifier';

const DemoSimplify = async ({
  searchParams,
}: {
  searchParams: Promise<{ project?: string }>;
}) => <DemoSimplifier project={Number((await searchParams).project)} />;

export default DemoSimplify;
