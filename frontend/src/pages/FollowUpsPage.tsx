import { useState } from 'react';
import { LeadList } from '../components/dashboard/FollowUpList';
import { FadeInContent } from '../components/common/SkeletonUI';
import { useAuth } from '../context/AuthContext';

export const LeadsPage = () => {
  const { user, verifying } = useAuth();
  const showHeaderSkeleton = verifying || !user;
  const [shouldFade] = useState(showHeaderSkeleton);

  return (
    <div className="mx-auto w-full min-w-0 max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-5 flex w-full min-w-0 items-center gap-3">
        {showHeaderSkeleton ? (
          <div className="min-w-0 flex-1">
            <div className="h-8 w-28 animate-pulse rounded-lg bg-slate-800/60 motion-reduce:animate-none" />
            <div className="mt-1.5 h-4 w-72 max-w-full animate-pulse rounded-lg bg-slate-800/60 motion-reduce:animate-none" />
          </div>
        ) : (
          <FadeInContent animate={shouldFade} className="min-w-0 flex-1">
            <h1 className="text-2xl font-semibold text-slate-100">Leads</h1>
            <p className="mt-0.5 text-sm text-slate-500">Browse the leads imported from your Google Sheet.</p>
          </FadeInContent>
        )}
      </div>
      <div className="w-full min-w-0"><LeadList /></div>
    </div>
  );
};
