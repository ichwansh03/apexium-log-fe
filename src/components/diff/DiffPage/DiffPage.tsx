import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import DiffViewer from '../DiffViewer/DiffViewer';
import LoadingSpinner from '../../common/LoadingSpinner/LoadingSpinner';
import type { MetadataDiffDto, MetadataHistoryEntry } from '../../../types';
import './DiffPage.css';

const formatRevisionLabel = (revision: MetadataHistoryEntry): string => {
  const date = revision.changedAt ? new Date(revision.changedAt).toLocaleString() : 'unknown date';
  const author = revision.changedByName ? ` by ${revision.changedByName}` : '';
  return `v${revision.revisionNo} — ${date}${author}`;
};

const DiffPage: React.FC = () => {
  const { entityType, entityId } = useParams<{ entityType: string; entityId: string }>();
  const navigate = useNavigate();
  const [history, setHistory] = useState<MetadataHistoryEntry[]>([]);
  const [fromRevision, setFromRevision] = useState<number | null>(null);
  const [toRevision, setToRevision] = useState<number | null>(null);
  const [diff, setDiff] = useState<MetadataDiffDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [noHistory, setNoHistory] = useState(false);

  useEffect(() => {
    const fetchHistory = async () => {
      setLoading(true);
      setError(null);
      setNoHistory(false);
      try {
        const response = await fetch(`/api/sfdc/metadata/history/${entityType}/${entityId}`);
        if (!response.ok) throw new Error('Failed to fetch history');
        const data: MetadataHistoryEntry[] = await response.json();
        setHistory(data);

        if (!data || data.length === 0) {
          setNoHistory(true);
          setDiff(null);
          return;
        }

        const latest = data[0];
        const previous = data[1] ?? latest;
        setFromRevision(previous.id);
        setToRevision(latest.id);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [entityType, entityId]);

  useEffect(() => {
    if (fromRevision === null || toRevision === null) return;

    const fetchDiff = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(
          `/api/sfdc/metadata/history/${entityType}/${entityId}/diff?fromRevision=${fromRevision}&toRevision=${toRevision}`
        );
        if (!response.ok) throw new Error('Failed to fetch diff');
        const data = await response.json();
        setDiff(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };
    fetchDiff();
  }, [entityType, entityId, fromRevision, toRevision]);

  if (loading) return <LoadingSpinner message="Loading Diff..." />;
  if (error) return <div>Error: {error}</div>;

  return (
    <div className="diff-page-container">
      <div className="diff-page-header">
        <button onClick={() => navigate(-1)}>Back</button>
        <h3>Diff View: {entityId}</h3>
      </div>

      {noHistory ? (
        <div className="diff-empty">No metadata revisions captured for this {entityType} yet.</div>
      ) : (
        <>
          <div className="diff-controls">
            <label>
              From
              <select
                value={fromRevision ?? ''}
                onChange={(e) => setFromRevision(Number(e.target.value))}
              >
                {history.map((revision) => (
                  <option key={`from-${revision.id}`} value={revision.id}>
                    {formatRevisionLabel(revision)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              To
              <select
                value={toRevision ?? ''}
                onChange={(e) => setToRevision(Number(e.target.value))}
              >
                {history.map((revision) => (
                  <option key={`to-${revision.id}`} value={revision.id}>
                    {formatRevisionLabel(revision)}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="diff-viewer-wrapper">
            {diff && diff.previousBody === diff.latestBody ? (
              <div className="diff-empty">No changes between the selected revisions.</div>
            ) : diff ? (
              <DiffViewer oldValue={diff.previousBody} newValue={diff.latestBody} />
            ) : null}
          </div>
        </>
      )}
    </div>
  );
};

export default DiffPage;
