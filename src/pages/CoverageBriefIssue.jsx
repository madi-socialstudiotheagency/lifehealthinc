import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import CoverageBriefReader from '@/components/CoverageBriefReader';
import {
  DEFAULT_COVERAGE_BRIEF_SETTINGS,
  fetchPublicCoverageBrief,
} from '@/lib/coverageBrief';

export default function CoverageBriefIssue() {
  const { slug } = useParams();
  const [issues, setIssues] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_COVERAGE_BRIEF_SETTINGS);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchPublicCoverageBrief()
      .then((data) => {
        if (cancelled) return;
        setIssues(data.issues);
        setSettings(data.settings);
      })
      .catch(() => {
        if (cancelled) return;
        setIssues([]);
        setSettings(DEFAULT_COVERAGE_BRIEF_SETTINGS);
      })
      .finally(() => {
        if (!cancelled) setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!loaded) {
    return <div className="px-4 py-16" style={{ minHeight: '50vh' }} aria-busy="true" />;
  }

  const index = issues.findIndex((issue) => issue.slug === slug);
  const issue = index === -1 ? null : issues[index];
  const newer = index > 0 ? issues[index - 1] : null;
  const older = index >= 0 && index < issues.length - 1 ? issues[index + 1] : null;

  return (
    <CoverageBriefReader
      issue={issue}
      newer={newer}
      older={older}
      settings={settings}
    />
  );
}
