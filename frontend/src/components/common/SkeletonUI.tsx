import { useEffect, useState, type PropsWithChildren } from 'react';

interface FadeInContentProps extends PropsWithChildren {
  animate?: boolean;
  className?: string;
}

export const FadeInContent = ({ animate = false, className = '', children }: FadeInContentProps) => {
  const [visible, setVisible] = useState(!animate);

  useEffect(() => {
    if (!animate) return undefined;
    const frame = window.requestAnimationFrame(() => {
      setVisible(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [animate]);

  return (
    <div
      className={`transition-opacity duration-150 motion-reduce:transition-none ${
        visible ? 'opacity-100' : 'opacity-0'
      } ${className}`.trim()}
    >
      {children}
    </div>
  );
};

export const ColdStartStatusLine = ({ visible, className = '' }: { visible: boolean; className?: string }) => (
  <div className={`flex min-h-5 items-center ${className}`.trim()}>
    <p
      role={visible ? 'status' : undefined}
      aria-live={visible ? 'polite' : undefined}
      className={`text-xs text-slate-400 transition-opacity duration-150 motion-reduce:transition-none ${
        visible ? 'opacity-100' : 'pointer-events-none select-none opacity-0'
      }`}
    >
      Waking up the server, this can take a moment...
    </p>
  </div>
);

export const DashboardSkeleton = ({ showWakeMessage }: { showWakeMessage: boolean }) => (
  <div
    className="dashboard-page mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8"
    role="status"
    aria-busy="true"
    aria-label="Loading dashboard"
  >
    {/* Page Header Skeleton */}
    <div className="mb-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="h-8 w-44 animate-pulse rounded-lg bg-slate-800/60 motion-reduce:animate-none" />
          <div className="mt-1.5 h-4 w-60 animate-pulse rounded-lg bg-slate-800/60 motion-reduce:animate-none" />
        </div>
        <div className="flex items-center justify-start gap-2 sm:justify-end">
          <div className="hidden h-9 w-9 animate-pulse rounded-lg bg-slate-800/60 motion-reduce:animate-none xl:block" />
          <div className="h-9 w-full animate-pulse rounded-lg bg-slate-800/60 motion-reduce:animate-none sm:w-24" />
        </div>
      </div>
      <ColdStartStatusLine visible={showWakeMessage} className="mt-2" />
    </div>

    {/* Status / Stats Row Skeleton */}
    <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div className="rounded-lg border border-[#2a2d3a] bg-[#1a1d27] p-5">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 animate-pulse rounded-lg bg-slate-800/60 motion-reduce:animate-none" />
            <div>
              <div className="h-4 w-28 animate-pulse rounded-lg bg-slate-800/60 motion-reduce:animate-none" />
              <div className="mt-1.5 h-3 w-32 animate-pulse rounded-lg bg-slate-800/60 motion-reduce:animate-none" />
            </div>
          </div>
          <div className="h-5 w-20 animate-pulse rounded-lg bg-slate-800/60 motion-reduce:animate-none" />
        </div>
        <div className="mb-4 h-14 w-full animate-pulse rounded-lg bg-slate-800/60 motion-reduce:animate-none" />
        <div className="flex items-center justify-between gap-3">
          <div className="h-3.5 w-28 animate-pulse rounded-lg bg-slate-800/60 motion-reduce:animate-none" />
          <div className="h-7 w-24 animate-pulse rounded-lg bg-slate-800/60 motion-reduce:animate-none" />
        </div>
      </div>

      <div className="rounded-lg border border-[#2a2d3a] bg-[#1a1d27] p-5">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 animate-pulse rounded-lg bg-slate-800/60 motion-reduce:animate-none" />
            <div>
              <div className="h-4 w-24 animate-pulse rounded-lg bg-slate-800/60 motion-reduce:animate-none" />
              <div className="mt-1.5 h-3 w-20 animate-pulse rounded-lg bg-slate-800/60 motion-reduce:animate-none" />
            </div>
          </div>
        </div>
        <div className="mb-4">
          <div className="mb-2 h-8 w-32 animate-pulse rounded-lg bg-slate-800/60 motion-reduce:animate-none" />
          <div className="h-2 w-full animate-pulse rounded-lg bg-slate-800/60 motion-reduce:animate-none" />
          <div className="mt-2 h-4 w-48 animate-pulse rounded-lg bg-slate-800/60 motion-reduce:animate-none" />
        </div>
      </div>
    </div>

    {/* Spreadsheet Configuration Skeleton */}
    <div className="mb-4 rounded-lg border border-[#2a2d3a] bg-[#1a1d27] p-5 sm:p-6">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 animate-pulse rounded-lg bg-slate-800/60 motion-reduce:animate-none" />
          <div>
            <div className="h-4 w-28 animate-pulse rounded-lg bg-slate-800/60 motion-reduce:animate-none" />
            <div className="mt-1.5 h-3 w-36 animate-pulse rounded-lg bg-slate-800/60 motion-reduce:animate-none" />
          </div>
        </div>
        <div className="h-8 w-28 animate-pulse rounded-lg bg-slate-800/60 motion-reduce:animate-none" />
      </div>
      <div className="mb-5 grid grid-cols-1 gap-4 md:grid-cols-12">
        <div className="md:col-span-8">
          <div className="mb-2 h-3.5 w-28 animate-pulse rounded-lg bg-slate-800/60 motion-reduce:animate-none" />
          <div className="h-10 w-full animate-pulse rounded-lg bg-slate-800/60 motion-reduce:animate-none" />
        </div>
        <div className="md:col-span-4">
          <div className="mb-2 h-3.5 w-24 animate-pulse rounded-lg bg-slate-800/60 motion-reduce:animate-none" />
          <div className="h-10 w-full animate-pulse rounded-lg bg-slate-800/60 motion-reduce:animate-none" />
        </div>
      </div>
      <div className="flex flex-col justify-between gap-3 border-t border-[#2a2d3a] pt-4 sm:flex-row sm:items-center">
        <div className="h-8 w-44 animate-pulse rounded-lg bg-slate-800/60 motion-reduce:animate-none" />
        <div className="h-9 w-20 animate-pulse rounded-lg bg-slate-800/60 motion-reduce:animate-none" />
      </div>
    </div>

    {/* Process Leads Skeleton */}
    <div className="mb-4 rounded-lg border border-[#2a2d3a] bg-[#1a1d27] p-5">
      <div className="mb-5">
        <div className="h-4 w-28 animate-pulse rounded-lg bg-slate-800/60 motion-reduce:animate-none" />
        <div className="mt-1.5 h-3.5 w-full max-w-lg animate-pulse rounded-lg bg-slate-800/60 motion-reduce:animate-none" />
      </div>
      <div className="mb-5 grid grid-cols-1 gap-2 md:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="h-[58px] animate-pulse rounded-lg bg-slate-800/60 motion-reduce:animate-none"
          />
        ))}
      </div>
      <div className="h-10 w-full animate-pulse rounded-lg bg-slate-800/60 motion-reduce:animate-none" />
    </div>
  </div>
);

export const LeadsTableSkeleton = ({ showWakeMessage }: { showWakeMessage: boolean }) => (
  <div role="status" aria-busy="true" aria-label="Loading leads">
    <ColdStartStatusLine visible={showWakeMessage} className="mb-2" />
    <div className="w-full min-w-0 overflow-x-auto">
      <table className="w-full min-w-0 table-fixed text-left text-sm">
        <colgroup>
          <col className="w-[66%]" />
          <col className="w-[34%]" />
        </colgroup>
        <thead className="text-xs text-slate-500">
          <tr>
            <th scope="col" className="px-3 py-2 font-medium">
              <div className="h-3.5 w-12 animate-pulse rounded-lg bg-slate-800/60 motion-reduce:animate-none" />
            </th>
            <th scope="col" className="px-3 py-2 text-right font-medium">
              <div className="ml-auto h-3.5 w-14 animate-pulse rounded-lg bg-slate-800/60 motion-reduce:animate-none" />
            </th>
          </tr>
        </thead>
        <tbody>
          {[0, 1, 2, 3, 4, 5].map((row) => (
            <tr key={row} className="border-t border-[#2a2d3a]">
              <td className="min-w-0 px-3 py-3.5">
                <div className="h-4 w-40 max-w-full animate-pulse rounded-lg bg-slate-800/60 motion-reduce:animate-none" />
                <div className="mt-1.5 h-3 w-52 max-w-full animate-pulse rounded-lg bg-slate-800/60 motion-reduce:animate-none" />
              </td>
              <td className="px-2 py-3 text-right sm:px-3">
                <div className="ml-auto h-9 w-24 animate-pulse rounded-lg bg-slate-800/60 motion-reduce:animate-none" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

export const SettingsSkeleton = ({ showWakeMessage }: { showWakeMessage: boolean }) => (
  <div
    className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8"
    role="status"
    aria-busy="true"
    aria-label="Loading settings"
  >
    <div className="mb-6">
      <div className="h-8 w-28 animate-pulse rounded-lg bg-slate-800/60 motion-reduce:animate-none" />
      <div className="mt-1.5 h-4 w-52 animate-pulse rounded-lg bg-slate-800/60 motion-reduce:animate-none" />
      <ColdStartStatusLine visible={showWakeMessage} className="mt-2" />
    </div>

    <section className="rounded-lg border border-[#2a2d3a] bg-[#1a1d27] p-5 sm:p-6">
      <div className="mb-5">
        <div className="h-5 w-40 animate-pulse rounded-lg bg-slate-800/60 motion-reduce:animate-none" />
        <div className="mt-1.5 h-4 w-64 animate-pulse rounded-lg bg-slate-800/60 motion-reduce:animate-none" />
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="min-h-[108px] animate-pulse rounded-lg bg-slate-800/60 motion-reduce:animate-none" />
        <div className="min-h-[108px] animate-pulse rounded-lg bg-slate-800/60 motion-reduce:animate-none" />
      </div>
      <div className="mt-4 h-4 w-3/4 animate-pulse rounded-lg bg-slate-800/60 motion-reduce:animate-none" />
    </section>

    <section className="mt-4 flex flex-col gap-3 rounded-lg border border-[#2a2d3a] bg-[#1a1d27] p-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="h-4 w-28 animate-pulse rounded-lg bg-slate-800/60 motion-reduce:animate-none" />
        <div className="mt-1.5 h-3.5 w-48 animate-pulse rounded-lg bg-slate-800/60 motion-reduce:animate-none" />
      </div>
      <div className="h-10 w-28 animate-pulse rounded-lg bg-slate-800/60 motion-reduce:animate-none" />
    </section>
  </div>
);
