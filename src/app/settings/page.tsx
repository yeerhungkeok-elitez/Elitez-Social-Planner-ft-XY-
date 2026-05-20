'use client';

import { useState, useRef, useEffect } from 'react';
import { Download, Upload, Trash2, CheckCircle, AlertTriangle, Database, Cpu, Users } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { exportAllDataAsJson, importAllDataFromJson, clearAllData, getAllDrafts, getWorkspaceSettings, saveWorkspaceSettings } from '@/lib/storage';
import { WorkspaceSettings } from '@/types';

type AIStatus = {
  provider: 'claude' | 'openai' | 'mock';
  claude: boolean;
  openai: boolean;
  model: string | null;
};

export default function SettingsPage() {
  const [importStatus, setImportStatus] = useState<{ success: boolean; message: string } | null>(null);
  const [clearConfirm, setClearConfirm] = useState(false);
  const [cleared, setCleared] = useState(false);
  const [aiStatus, setAiStatus] = useState<AIStatus | null>(null);
  const [workspace, setWorkspace] = useState<WorkspaceSettings>({ creatorName: '', reviewerName: '' });
  const [workspaceSaved, setWorkspaceSaved] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const draftCount = typeof window !== 'undefined' ? getAllDrafts().length : 0;

  useEffect(() => {
    fetch('/api/ai/status')
      .then((r) => r.json())
      .then(setAiStatus)
      .catch(() => setAiStatus({ provider: 'mock', claude: false, openai: false, model: null }));
    setWorkspace(getWorkspaceSettings());
  }, []);

  const handleSaveWorkspace = () => {
    saveWorkspaceSettings(workspace);
    setWorkspaceSaved(true);
    setTimeout(() => setWorkspaceSaved(false), 2000);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const json = ev.target?.result as string;
      const result = importAllDataFromJson(json);
      setImportStatus(result);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleClear = () => {
    clearAllData();
    setClearConfirm(false);
    setCleared(true);
    setImportStatus({
      success: true,
      message: 'All data cleared. Reload the page to see the empty state.',
    });
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Settings</h1>
        <p className="text-sm text-slate-500 mt-1">
          Manage your data backups and workspace preferences.
        </p>
      </div>

      {/* Workspace Settings */}
      <Card>
        <div className="flex items-start gap-3">
          <Users className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
          <div className="flex-1 space-y-3">
            <div>
              <p className="text-sm font-medium text-slate-700">Workspace Settings</p>
              <p className="text-xs text-slate-500 mt-0.5">
                Names used in review history and comments. No login required.
              </p>
            </div>
            <Input
              label="Default Creator Name"
              value={workspace.creatorName}
              onChange={(e) => setWorkspace((w) => ({ ...w, creatorName: e.target.value }))}
              placeholder="e.g. Sarah Chen"
            />
            <Input
              label="Default Reviewer Name"
              value={workspace.reviewerName}
              onChange={(e) => setWorkspace((w) => ({ ...w, reviewerName: e.target.value }))}
              placeholder="e.g. Marketing Manager"
            />
            <Button
              variant={workspaceSaved ? 'primary' : 'outline'}
              size="sm"
              icon={workspaceSaved ? <CheckCircle className="w-3.5 h-3.5" /> : undefined}
              onClick={handleSaveWorkspace}
            >
              {workspaceSaved ? 'Saved!' : 'Save Names'}
            </Button>
          </div>
        </div>
      </Card>

      {/* AI Status */}
      <Card>
        <div className="flex items-start gap-3">
          <Cpu className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-medium text-slate-700 mb-2">AI Provider</p>
            {!aiStatus ? (
              <p className="text-xs text-slate-400">Checking…</p>
            ) : aiStatus.provider === 'claude' ? (
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                  Claude connected
                </span>
                {aiStatus.model && (
                  <span className="text-xs text-slate-400">Model: {aiStatus.model}</span>
                )}
              </div>
            ) : aiStatus.provider === 'openai' ? (
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                  OpenAI connected
                </span>
                {aiStatus.model && (
                  <span className="text-xs text-slate-400">Model: {aiStatus.model}</span>
                )}
              </div>
            ) : (
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  Mock mode — no API key
                </span>
                <p className="text-xs text-slate-500">
                  Add <code className="bg-slate-100 px-1 rounded">ANTHROPIC_API_KEY</code> or{' '}
                  <code className="bg-slate-100 px-1 rounded">OPENAI_API_KEY</code> to{' '}
                  <code className="bg-slate-100 px-1 rounded">.env.local</code> to enable real AI generation.
                </p>
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Storage info */}
      <Card className="bg-slate-50 border-slate-200">
        <div className="flex items-center gap-3">
          <Database className="w-5 h-5 text-slate-400 shrink-0" />
          <div>
            <p className="text-sm font-medium text-slate-700">Local Storage</p>
            <p className="text-xs text-slate-500 mt-0.5">
              {draftCount} draft{draftCount !== 1 ? 's' : ''} stored in your browser.
              Data is private and never leaves your device.
            </p>
          </div>
        </div>
      </Card>

      {/* Export */}
      <Card>
        <CardTitle className="mb-1">Export Backup</CardTitle>
        <p className="text-sm text-slate-500 mb-4">
          Download all your drafts and Brand Brain settings as a JSON file. Use this to
          back up your work or transfer it to another device.
        </p>
        <Button
          variant="outline"
          size="sm"
          icon={<Download className="w-3.5 h-3.5" />}
          onClick={exportAllDataAsJson}
        >
          Download Backup JSON
        </Button>
      </Card>

      {/* Import */}
      <Card>
        <CardTitle className="mb-1">Import Backup</CardTitle>
        <p className="text-sm text-slate-500 mb-4">
          Restore from a previously exported backup file. All existing drafts and Brand
          Brain settings will be replaced with the backup contents.
        </p>

        {importStatus && (
          <div
            className={`flex items-start gap-2 p-3 rounded-lg mb-4 text-sm ${
              importStatus.success
                ? 'bg-green-50 text-green-800 border border-green-200'
                : 'bg-red-50 text-red-800 border border-red-200'
            }`}
          >
            {importStatus.success ? (
              <CheckCircle className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <span>{importStatus.message}</span>
          </div>
        )}

        <input
          ref={fileRef}
          type="file"
          accept=".json"
          className="hidden"
          onChange={handleImport}
        />
        <Button
          variant="outline"
          size="sm"
          icon={<Upload className="w-3.5 h-3.5" />}
          onClick={() => fileRef.current?.click()}
        >
          Select Backup File
        </Button>
      </Card>

      {/* Danger zone */}
      <Card className="border-red-200">
        <CardTitle className="mb-1 text-red-700">Danger Zone</CardTitle>
        <p className="text-sm text-slate-500 mb-4">
          Permanently delete all drafts and reset Brand Brain settings to their defaults.
          This action cannot be undone.
        </p>

        {cleared ? (
          <p className="text-sm text-green-700 font-medium flex items-center gap-1.5">
            <CheckCircle className="w-4 h-4" />
            Data cleared — reload to continue from scratch.
          </p>
        ) : !clearConfirm ? (
          <Button
            variant="outline"
            size="sm"
            className="text-red-600 border-red-200 hover:bg-red-50"
            icon={<Trash2 className="w-3.5 h-3.5" />}
            onClick={() => setClearConfirm(true)}
          >
            Clear All Data
          </Button>
        ) : (
          <div className="space-y-3">
            <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                This will permanently delete all {draftCount} drafts and reset Brand
                Brain to defaults. Are you sure?
              </span>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setClearConfirm(false)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                className="bg-red-600 hover:bg-red-700 border-red-600 focus:ring-red-500"
                onClick={handleClear}
              >
                Yes, Delete Everything
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
