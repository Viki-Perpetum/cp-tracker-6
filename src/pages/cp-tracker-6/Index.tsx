import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertTriangle, CheckCircle2, Clock, Search, Eye, Building2, FileText, Banknote } from "lucide-react";

type Status = "On Track" | "At Risk" | "Blocked" | "Complete";

interface CPRow {
  id: string;
  cp: string;
  contractor: string;
  milestone: string;
  dueDate: string;
  drawdownDate: string;
  status: Status;
  missingDocs: string[];
  belfiusCondition: string;
  belfiusMet: boolean;
  owner: string;
}

const DATA: CPRow[] = [
  { id: "1", cp: "CP-01", contractor: "Structura NV", milestone: "Foundation Complete", dueDate: "2024-07-15", drawdownDate: "2024-07-30", status: "Complete", missingDocs: [], belfiusCondition: "Notarial deed signed", belfiusMet: true, owner: "Marc Dupont" },
  { id: "2", cp: "CP-02", contractor: "BetonBouw BV", milestone: "Structural Frame", dueDate: "2024-09-01", drawdownDate: "2024-09-20", status: "On Track", missingDocs: ["Inspection report"], belfiusCondition: "Insurance certificate", belfiusMet: true, owner: "Sara Leclercq" },
  { id: "3", cp: "CP-03", contractor: "Tectra SA", milestone: "Façade & Roofing", dueDate: "2024-10-10", drawdownDate: "2024-10-25", status: "At Risk", missingDocs: ["Architect sign-off", "Fire safety cert"], belfiusCondition: "Progress report ≥ 60%", belfiusMet: false, owner: "Jonas Vermeersch" },
  { id: "4", cp: "CP-04", contractor: "InstallPro NV", milestone: "MEP Rough-in", dueDate: "2024-11-15", drawdownDate: "2024-12-01", status: "Blocked", missingDocs: ["Permit renewal", "Subcontractor insurance", "Works schedule update"], belfiusCondition: "Municipal permit active", belfiusMet: false, owner: "Elke Martens" },
  { id: "5", cp: "CP-05", contractor: "FinishCo BV", milestone: "Interior Fit-out", dueDate: "2025-01-20", drawdownDate: "2025-02-05", status: "On Track", missingDocs: [], belfiusCondition: "Cost-to-complete ≤ budget", belfiusMet: true, owner: "Rémi Fontaine" },
  { id: "6", cp: "CP-06", contractor: "GreenTech SA", milestone: "HVAC & Commissioning", dueDate: "2025-03-01", drawdownDate: "2025-03-18", status: "At Risk", missingDocs: ["Performance test log"], belfiusCondition: "Energy performance cert", belfiusMet: false, owner: "Sara Leclercq" },
  { id: "7", cp: "CP-07", contractor: "Structura NV", milestone: "Final Handover", dueDate: "2025-04-30", drawdownDate: "2025-05-15", status: "On Track", missingDocs: [], belfiusCondition: "Occupancy permit issued", belfiusMet: false, owner: "Marc Dupont" }
];

const STATUS_CONFIG: Record<Status, { color: string; icon: React.ReactNode }> = {
  Complete: { color: "bg-emerald-500/15 text-emerald-600 border-emerald-300", icon: <CheckCircle2 className="w-3.5 h-3.5" /> },
  "On Track": { color: "bg-blue-500/15 text-blue-600 border-blue-300", icon: <Clock className="w-3.5 h-3.5" /> },
  "At Risk": { color: "bg-amber-500/15 text-amber-600 border-amber-300", icon: <AlertTriangle className="w-3.5 h-3.5" /> },
  Blocked: { color: "bg-red-500/15 text-red-600 border-red-300", icon: <AlertTriangle className="w-3.5 h-3.5" /> }
};

function StatusBadge({ status }: { status: Status }) {
  const cfg = STATUS_CONFIG[status];
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${cfg.color}`}>
      {cfg.icon}{status}
    </span>
  );
}

export default function CpTracker() {
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [selected, setSelected] = useState<CPRow | null>(null);

  const filtered = useMemo(() => {
    return DATA.filter(r => {
      const matchTab = activeTab === "all" || r.status.toLowerCase().replace(" ", "-") === activeTab;
      const q = search.toLowerCase();
      const matchSearch = !q || r.cp.toLowerCase().includes(q) || r.contractor.toLowerCase().includes(q) || r.milestone.toLowerCase().includes(q) || r.owner.toLowerCase().includes(q);
      return matchTab && matchSearch;
    });
  }, [search, activeTab]);

  const kpis = useMemo(() => ({
    total: DATA.length,
    blocked: DATA.filter(r => r.status === "Blocked").length,
    atRisk: DATA.filter(r => r.status === "At Risk").length,
    missingDocs: DATA.reduce((acc, r) => acc + r.missingDocs.length, 0),
    belfiusOpen: DATA.filter(r => !r.belfiusMet).length
  }), []);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">CP Milestone & Drawdown Tracker</h1>
        <p className="text-muted-foreground mt-1">Single source of truth for Construction Packages, Belfius conditions, and contractor deliverables.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-card border-border">
          <CardHeader className="pb-1 pt-4 px-4"><CardTitle className="text-xs font-medium text-muted-foreground flex items-center gap-1"><Building2 className="w-3.5 h-3.5" />Total CPs</CardTitle></CardHeader>
          <CardContent className="px-4 pb-4"><p className="text-3xl font-bold text-foreground">{kpis.total}</p></CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardHeader className="pb-1 pt-4 px-4"><CardTitle className="text-xs font-medium text-muted-foreground flex items-center gap-1"><AlertTriangle className="w-3.5 h-3.5 text-red-500" />Blocked</CardTitle></CardHeader>
          <CardContent className="px-4 pb-4"><p className="text-3xl font-bold text-red-500">{kpis.blocked}</p></CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardHeader className="pb-1 pt-4 px-4"><CardTitle className="text-xs font-medium text-muted-foreground flex items-center gap-1"><FileText className="w-3.5 h-3.5 text-amber-500" />Missing Docs</CardTitle></CardHeader>
          <CardContent className="px-4 pb-4"><p className="text-3xl font-bold text-amber-500">{kpis.missingDocs}</p></CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardHeader className="pb-1 pt-4 px-4"><CardTitle className="text-xs font-medium text-muted-foreground flex items-center gap-1"><Banknote className="w-3.5 h-3.5 text-primary" />Belfius Open</CardTitle></CardHeader>
          <CardContent className="px-4 pb-4"><p className="text-3xl font-bold text-primary">{kpis.belfiusOpen}</p></CardContent>
        </Card>
      </div>

      <Card className="bg-card border-border">
        <CardHeader className="px-6 pt-5 pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList>
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="blocked">Blocked</TabsTrigger>
                <TabsTrigger value="at-risk">At Risk</TabsTrigger>
                <TabsTrigger value="on-track">On Track</TabsTrigger>
                <TabsTrigger value="complete">Complete</TabsTrigger>
              </TabsList>
            </Tabs>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-2.5 top-2.5 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search CP, contractor, owner…" className="pl-8" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
          </div>
        </CardHeader>
        <CardContent className="px-0 pb-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6">CP</TableHead>
                <TableHead>Contractor</TableHead>
                <TableHead>Milestone</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>Drawdown</TableHead>
                <TableHead>Belfius Condition</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Docs Missing</TableHead>
                <TableHead className="pr-6"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 && (
                <TableRow><TableCell colSpan={9} className="text-center text-muted-foreground py-10">No construction packages match your filters.</TableCell></TableRow>
              )}
              {filtered.map(row => (
                <TableRow key={row.id} className="hover:bg-muted/40 transition-colors">
                  <TableCell className="pl-6 font-semibold text-primary">{row.cp}</TableCell>
                  <TableCell className="text-foreground">{row.contractor}</TableCell>
                  <TableCell className="text-foreground">{row.milestone}</TableCell>
                  <TableCell className="text-muted-foreground text-sm">{row.dueDate}</TableCell>
                  <TableCell className="text-muted-foreground text-sm font-medium">{row.drawdownDate}</TableCell>
                  <TableCell className="text-sm max-w-[160px] truncate" title={row.belfiusCondition}>
                    <span className={row.belfiusMet ? "text-emerald-600" : "text-amber-600"}>{row.belfiusCondition}</span>
                  </TableCell>
                  <TableCell><StatusBadge status={row.status} /></TableCell>
                  <TableCell>
                    {row.missingDocs.length > 0
                      ? <Badge variant="destructive" className="text-xs">{row.missingDocs.length}</Badge>
                      : <span className="text-emerald-600 text-xs font-medium">✓ Clear</span>}
                  </TableCell>
                  <TableCell className="pr-6">
                    <Button size="sm" variant="ghost" onClick={() => setSelected(row)}>
                      <Eye className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={!!selected} onOpenChange={open => !open && setSelected(null)}>
        <DialogContent className="max-w-lg">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <span className="text-primary font-bold">{selected.cp}</span>
                  <span className="text-foreground">— {selected.milestone}</span>
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 text-sm">
                <div className="grid grid-cols-2 gap-3">
                  <div><p className="text-muted-foreground text-xs mb-0.5">Contractor</p><p className="font-medium text-foreground">{selected.contractor}</p></div>
                  <div><p className="text-muted-foreground text-xs mb-0.5">Owner</p><p className="font-medium text-foreground">{selected.owner}</p></div>
                  <div><p className="text-muted-foreground text-xs mb-0.5">Milestone Due</p><p className="font-medium text-foreground">{selected.dueDate}</p></div>
                  <div><p className="text-muted-foreground text-xs mb-0.5">Drawdown Date</p><p className="font-medium text-foreground">{selected.drawdownDate}</p></div>
                  <div><p className="text-muted-foreground text-xs mb-0.5">Status</p><StatusBadge status={selected.status} /></div>
                  <div><p className="text-muted-foreground text-xs mb-0.5">Belfius Met</p><p className={`font-semibold ${selected.belfiusMet ? "text-emerald-600" : "text-red-500"}`}>{selected.belfiusMet ? "Yes" : "No"}</p></div>
                </div>
                <div className="rounded-md bg-muted/50 border border-border p-3">
                  <p className="text-xs text-muted-foreground mb-1 font-medium">Belfius Financing Condition</p>
                  <p className="text-foreground">{selected.belfiusCondition}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1.5 font-medium">Missing Documents</p>
                  {selected.missingDocs.length === 0
                    ? <p className="text-emerald-600 font-medium">✓ All documents received</p>
                    : <ul className="space-y-1">{selected.missingDocs.map(d => <li key={d} className="flex items-center gap-2 text-red-500"><AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />{d}</li>)}</ul>
                  }
                </div>
              </div>
              <DialogFooter><Button variant="outline" onClick={() => setSelected(null)}>Close</Button></DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
