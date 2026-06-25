import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Download, Loader2, Database, CheckCircle, AlertCircle } from 'lucide-react';

const ENTITY_NAMES = [
  'UserItinerary', 'Tour', 'AppConfig', 'Bundle', 'Product',
  'EarlyAccessLead', 'InfoSpot', 'AuditEvent', 'TestResult', 'TourStop',
  'KnownLandmark', 'Neighborhood', 'NeighborhoodPOI', 'TourRating',
  'UserEntitlement', 'Purchase', 'AccessibilityProfile', 'GroupSession',
  'MemberPresence', 'Team', 'LeaderboardEvent', 'CreatorProfile',
  'SupportTransaction', 'UnlockGrant', 'Organization', 'Event',
  'EventTour', 'EventParticipant', 'EventTeam', 'EventAnalytics',
  'QuestPack', 'QARunbook', 'TestRun', 'QAIssue', 'POIRating',
  'UserProgress', 'Achievement', 'ItineraryItem', 'Notification',
  'MapLayerAsset', 'NeighborhoodRoute'
];

function flattenRecord(record) {
  const flat = {};
  // Top-level built-in fields
  ['id', 'created_date', 'updated_date', 'created_by_id', 'created_by', 'is_deleted'].forEach(k => {
    if (record[k] !== undefined) flat[k] = record[k];
  });
  // Data payload fields
  if (record.data && typeof record.data === 'object') {
    Object.keys(record.data).forEach(k => {
      flat[k] = record.data[k];
    });
  }
  return flat;
}

function convertToCSV(records) {
  if (!records || records.length === 0) return '';

  const flattened = records.map(flattenRecord);

  // Collect all unique keys across all records
  const keySet = new Set();
  flattened.forEach(r => Object.keys(r).forEach(k => keySet.add(k)));
  const headers = Array.from(keySet);

  const escapeValue = (val) => {
    if (val === null || val === undefined) return '';
    if (val instanceof Date) val = val.toISOString();
    if (typeof val === 'object') val = JSON.stringify(val);
    const str = String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = flattened.map(r => headers.map(h => escapeValue(r[h])).join(','));
  return [headers.join(','), ...rows].join('\n');
}

function downloadCSV(filename, csv) {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function DataExport() {
  const [exporting, setExporting] = useState(null);
  const [results, setResults] = useState({});
  const [exportingAll, setExportingAll] = useState(false);

  const handleExport = async (entityName) => {
    setExporting(entityName);
    try {
      const records = await base44.entities[entityName].list('-created_date', 10000);
      const csv = convertToCSV(records);
      downloadCSV(`${entityName}_export.csv`, csv);
      setResults(prev => ({ ...prev, [entityName]: { count: records.length, error: null } }));
    } catch (err) {
      setResults(prev => ({ ...prev, [entityName]: { count: 0, error: err.message } }));
    } finally {
      setExporting(null);
    }
  };

  const handleExportAll = async () => {
    setExportingAll(true);
    for (const name of ENTITY_NAMES) {
      await handleExport(name);
      await new Promise(r => setTimeout(r, 400));
    }
    setExportingAll(false);
  };

  return (
    <div className="min-h-screen bg-[#e0e0e0] p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800 mb-2">Data Export</h1>
          <p className="text-gray-600 mb-4">Download CSV backups of all your data tables.</p>
          <Button
            onClick={handleExportAll}
            disabled={exportingAll}
            className="neumorphic-button-coral"
          >
            {exportingAll ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            {exportingAll ? 'Exporting All...' : 'Download All CSVs'}
          </Button>
        </div>

        <div className="grid gap-3">
          {ENTITY_NAMES.map(name => {
            const result = results[name];
            const isExporting = exporting === name || exportingAll;
            return (
              <Card key={name} className="p-4 neumorphic-card flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Database className="text-gray-500 w-5 h-5" />
                  <div>
                    <p className="font-medium text-gray-800">{name}</p>
                    {result && !result.error && (
                      <p className="text-sm text-green-600 flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" /> {result.count} records exported
                      </p>
                    )}
                    {result && result.error && (
                      <p className="text-sm text-red-500 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" /> {result.error}
                      </p>
                    )}
                  </div>
                </div>
                <Button
                  onClick={() => handleExport(name)}
                  disabled={isExporting}
                  variant="outline"
                  size="sm"
                >
                  {exporting === name ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                  CSV
                </Button>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}