import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus, ChevronLeft, ChevronRight, Clock, User, MoreHorizontal,
  Calendar, ArrowRight, MessageSquare, Trash2, X, GripVertical,
} from 'lucide-react';
import { DashboardLayout } from '@/components/dashboard-layout';
import { PageHeader } from '@/components/page-header';
import { CompanyLogo } from '@/components/company-logo';
import { DeadlineBadge } from '@/components/deadline-badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import {
  applications as initialApps, jobs, stageOrder, stageLabels, stageColors,
  getJobById, type ApplicationStage, type Application,
} from '@/lib/mock-data';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

export default function TrackerPage() {
  const { toast } = useToast();
  const [apps, setApps] = useState<Application[]>(initialApps);
  const [view, setView] = useState<'board' | 'list'>('board');
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [newNote, setNewNote] = useState('');

  const moveStage = (appId: string, direction: 1 | -1) => {
    setApps((prev) =>
      prev.map((a) => {
        if (a.id !== appId) return a;
        const idx = stageOrder.indexOf(a.stage);
        const next = stageOrder[idx + direction];
        if (!next) return a;
        toast({ title: 'Application moved', description: `Moved to ${stageLabels[next]}` });
        return { ...a, stage: next, updatedDate: '2026-08-20' };
      })
    );
  };

  const moveToStage = (appId: string, stage: ApplicationStage) => {
    setApps((prev) => prev.map((a) => (a.id === appId ? { ...a, stage, updatedDate: '2026-08-20' } : a)));
    toast({ title: 'Application moved', description: `Moved to ${stageLabels[stage]}` });
  };

  const openDetail = (app: Application) => {
    setSelectedApp(app);
    setDetailOpen(true);
    setNewNote('');
  };

  const addNote = () => {
    if (!selectedApp || !newNote.trim()) return;
    const updated = {
      ...selectedApp,
      notes: [...selectedApp.notes, { id: `n${Date.now()}`, text: newNote, timestamp: '2026-08-20', author: 'You' }],
    };
    setSelectedApp(updated);
    setApps((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
    setNewNote('');
    toast({ title: 'Note added' });
  };

  const appsByStage = (stage: ApplicationStage) => apps.filter((a) => a.stage === stage);

  return (
    <DashboardLayout>
      <PageHeader title="Application Tracker" description="Track every application from saved to offer.">
        <div className="flex items-center gap-1 rounded-lg border border-border p-0.5">
          <button
            onClick={() => setView('board')}
            className={cn('rounded-md px-3 py-1.5 text-xs font-medium transition-colors', view === 'board' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground')}
          >
            Board
          </button>
          <button
            onClick={() => setView('list')}
            className={cn('rounded-md px-3 py-1.5 text-xs font-medium transition-colors', view === 'list' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground')}
          >
            List
          </button>
        </div>
      </PageHeader>

      {view === 'board' ? (
        <div className="overflow-x-auto pb-4">
          <div className="flex gap-4" style={{ minWidth: 'min-content' }}>
            {stageOrder.map((stage) => {
              const stageApps = appsByStage(stage);
              const color = stageColors[stage];
              return (
                <div key={stage} className="flex w-[280px] shrink-0 flex-col">
                  {/* Column header */}
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={cn('h-2 w-2 rounded-full', color.dot)} />
                      <h3 className="text-sm font-semibold">{stageLabels[stage]}</h3>
                      <Badge variant="secondary" className="h-5 px-1.5 text-[10px]">{stageApps.length}</Badge>
                    </div>
                    <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0">
                      <Plus className="h-3.5 w-3.5" />
                    </Button>
                  </div>

                  {/* Cards */}
                  <div className="flex flex-col gap-2.5">
                    {stageApps.map((app) => {
                      const job = getJobById(app.jobId);
                      if (!job) return null;
                      return (
                        <div
                          key={app.id}
                          className="group cursor-pointer rounded-xl border border-border bg-card p-3.5 transition-all duration-200 hover:border-primary/30 hover:shadow-md"
                          onClick={() => openDetail(app)}
                        >
                          <div className="flex items-start gap-2.5">
                            <CompanyLogo letter={job.logo} color={job.logoColor} size="sm" />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-medium leading-tight">{job.title}</p>
                              <p className="truncate text-xs text-muted-foreground">{job.company}</p>
                            </div>
                            <GripVertical className="h-4 w-4 shrink-0 text-muted-foreground/30 opacity-0 transition-opacity group-hover:opacity-100" />
                          </div>

                          {/* Meta */}
                          <div className="mt-3 space-y-1.5">
                            <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                              <Calendar className="h-3 w-3" />
                              {app.appliedDate ? `Applied ${app.appliedDate}` : 'Not yet applied'}
                            </p>
                            {app.deadline && <DeadlineBadge deadline={app.deadline} />}
                            {app.nextStep && (
                              <p className="line-clamp-2 rounded-md bg-muted/40 px-2 py-1 text-[11px] text-muted-foreground">
                                {app.nextStep}
                              </p>
                            )}
                          </div>

                          {/* Footer */}
                          <div className="mt-3 flex items-center justify-between border-t border-border pt-2.5">
                            <div className="flex items-center gap-2">
                              {app.notes.length > 0 && (
                                <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                                  <MessageSquare className="h-3 w-3" /> {app.notes.length}
                                </span>
                              )}
                              {app.contacts.length > 0 && (
                                <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                                  <User className="h-3 w-3" /> {app.contacts.length}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6"
                                onClick={(e) => { e.stopPropagation(); moveStage(app.id, -1); }}
                                disabled={stageOrder.indexOf(app.stage) === 0}
                              >
                                <ChevronLeft className="h-3.5 w-3.5" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6"
                                onClick={(e) => { e.stopPropagation(); moveStage(app.id, 1); }}
                                disabled={stageOrder.indexOf(app.stage) === stageOrder.length - 1}
                              >
                                <ChevronRight className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    {stageApps.length === 0 && (
                      <div className="rounded-xl border border-dashed border-border py-8 text-center text-xs text-muted-foreground">
                        No applications
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* List view */
        <Card className="overflow-hidden p-0">
          <div className="divide-y divide-border">
            {apps.map((app) => {
              const job = getJobById(app.jobId);
              if (!job) return null;
              const color = stageColors[app.stage];
              return (
                <div
                  key={app.id}
                  className="group flex items-center gap-3 p-4 transition-colors hover:bg-muted/30 cursor-pointer"
                  onClick={() => openDetail(app)}
                >
                  <CompanyLogo letter={job.logo} color={job.logoColor} size="sm" />
                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/app/jobs/${job.id}`}
                      className="block truncate text-sm font-medium hover:text-primary"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {job.title}
                    </Link>
                    <p className="truncate text-xs text-muted-foreground">{job.company} · {job.location}</p>
                  </div>
                  <div className="hidden items-center gap-2 sm:flex">
                    {app.appliedDate && <span className="text-xs text-muted-foreground">{app.appliedDate}</span>}
                    {app.deadline && <DeadlineBadge deadline={app.deadline} />}
                  </div>
                  <span className={cn('inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium', color.bg, color.text, color.border)}>
                    <span className={cn('h-1.5 w-1.5 rounded-full', color.dot)} />
                    {stageLabels[app.stage]}
                  </span>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(e) => e.stopPropagation()}>
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
                      <DropdownMenuItem onClick={() => openDetail(app)}>View details</DropdownMenuItem>
                      <DropdownMenuSeparator />
                      {stageOrder.filter((s) => s !== app.stage).map((s) => (
                        <DropdownMenuItem key={s} onClick={() => moveToStage(app.id, s)}>
                          Move to {stageLabels[s]}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Detail dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-lg overflow-y-auto">
          {selectedApp && (() => {
            const job = getJobById(selectedApp.jobId);
            if (!job) return null;
            const color = stageColors[selectedApp.stage];
            return (
              <>
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-3">
                    <CompanyLogo letter={job.logo} color={job.logoColor} size="sm" />
                    <div>
                      <div className="text-base font-semibold">{job.title}</div>
                      <div className="text-sm font-normal text-muted-foreground">{job.company}</div>
                    </div>
                  </DialogTitle>
                </DialogHeader>

                <div className="space-y-4 py-2">
                  {/* Stage badge */}
                  <div className="flex items-center gap-2">
                    <span className={cn('inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium', color.bg, color.text, color.border)}>
                      <span className={cn('h-1.5 w-1.5 rounded-full', color.dot)} />
                      {stageLabels[selectedApp.stage]}
                    </span>
                    {selectedApp.deadline && <DeadlineBadge deadline={selectedApp.deadline} />}
                  </div>

                  {/* Move stage */}
                  <div>
                    <p className="mb-2 text-xs font-semibold text-muted-foreground">Move to stage</p>
                    <div className="flex flex-wrap gap-1.5">
                      {stageOrder.filter((s) => s !== selectedApp.stage).map((s) => (
                        <button
                          key={s}
                          onClick={() => { moveToStage(selectedApp.id, s); setSelectedApp({ ...selectedApp, stage: s }); }}
                          className={cn('inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors hover:bg-muted', stageColors[s].border, stageColors[s].text)}
                        >
                          {stageLabels[s]} <ArrowRight className="h-3 w-3" />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Next step */}
                  {selectedApp.nextStep && (
                    <div className="rounded-lg border border-warning/20 bg-warning/5 p-3">
                      <p className="flex items-center gap-1.5 text-xs font-semibold text-warning"><Clock className="h-3.5 w-3.5" /> Next step</p>
                      <p className="mt-1 text-xs text-muted-foreground">{selectedApp.nextStep}</p>
                    </div>
                  )}

                  {/* Contacts */}
                  {selectedApp.contacts.length > 0 && (
                    <div>
                      <p className="mb-2 text-xs font-semibold text-muted-foreground">Contacts</p>
                      <div className="space-y-1.5">
                        {selectedApp.contacts.map((c) => (
                          <div key={c.name} className="flex items-center gap-2 text-sm">
                            <div className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-primary to-accent text-[10px] font-semibold text-primary-foreground">
                              {c.name.split(' ').map((n) => n[0]).join('')}
                            </div>
                            <span className="font-medium">{c.name}</span>
                            <span className="text-xs text-muted-foreground">{c.role}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Dates */}
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    {selectedApp.appliedDate && (
                      <div className="rounded-lg border border-border p-3">
                        <p className="text-muted-foreground">Applied</p>
                        <p className="mt-0.5 font-medium">{selectedApp.appliedDate}</p>
                      </div>
                    )}
                    <div className="rounded-lg border border-border p-3">
                      <p className="text-muted-foreground">Last updated</p>
                      <p className="mt-0.5 font-medium">{selectedApp.updatedDate}</p>
                    </div>
                  </div>

                  {/* Notes */}
                  <div>
                    <p className="mb-2 text-xs font-semibold text-muted-foreground">Notes</p>
                    <div className="space-y-2">
                      {selectedApp.notes.map((note) => (
                        <div key={note.id} className="rounded-lg bg-muted/40 p-3">
                          <p className="text-sm">{note.text}</p>
                          <p className="mt-1.5 text-[10px] text-muted-foreground">{note.timestamp} · {note.author}</p>
                        </div>
                      ))}
                      {selectedApp.notes.length === 0 && (
                        <p className="text-xs text-muted-foreground">No notes yet.</p>
                      )}
                    </div>

                    {/* Add note */}
                    <div className="mt-2 flex gap-2">
                      <Textarea
                        value={newNote}
                        onChange={(e) => setNewNote(e.target.value)}
                        placeholder="Add a note..."
                        className="min-h-[60px] resize-none text-sm"
                        onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); addNote(); } }}
                      />
                      <Button size="sm" onClick={addNote} disabled={!newNote.trim()} className="shrink-0">
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 border-t border-border pt-3">
                    <Button variant="outline" size="sm" asChild className="flex-1">
                      <Link to={`/app/jobs/${job.id}`}>View job</Link>
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-destructive hover:text-destructive"
                      onClick={() => {
                        setApps((prev) => prev.filter((a) => a.id !== selectedApp.id));
                        setDetailOpen(false);
                        toast({ title: 'Application removed' });
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </>
            );
          })()}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
