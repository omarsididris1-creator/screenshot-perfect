import type { ReactNode } from "react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import {
  ArrowUpRight,
  Check,
  AlertTriangle,
  Flame,
  Skull,
  PersonStanding,
  FlaskConical,
  Leaf,
} from "lucide-react";
import { hazardLabels } from "./data";
export function PageHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </div>
  );
}
export function Modal({
  title,
  description,
  open,
  onClose,
  children,
}: {
  title: string;
  description?: string;
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="qhse-dialog">
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description ?? "Smart QHSE · ENPA"}</DialogDescription>
        {children}
      </DialogContent>
    </Dialog>
  );
}
export function Status({
  children,
  tone = "safe",
}: {
  children: ReactNode;
  tone?: "safe" | "warn" | "danger" | "neutral";
}) {
  return (
    <span className={`status status-${tone}`}>
      <span />
      {children}
    </span>
  );
}
export function Hazard({ kind }: { kind: string }) {
  const Icon =
    kind === "flame"
      ? Flame
      : kind === "toxic"
        ? Skull
        : kind === "health"
          ? PersonStanding
          : kind === "environment"
            ? Leaf
            : kind === "corrosive"
              ? FlaskConical
              : AlertTriangle;
  return (
    <span className="hazard" title={hazardLabels[kind]} aria-label={hazardLabels[kind]}>
      <Icon size={20} />
    </span>
  );
}
export function SectionTitle({ title, extra }: { title: string; extra?: ReactNode }) {
  return (
    <div className="section-title">
      <h2>{title}</h2>
      {extra}
    </div>
  );
}
export function ArrowIcon() {
  return <ArrowUpRight size={18} />;
}
export function Confirm({ children }: { children: ReactNode }) {
  return (
    <div className="success-message">
      <Check size={18} />
      {children}
    </div>
  );
}
